import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import axios from 'axios'
import type { ApiResponse } from '@wm/config'

const smsWebhookSchema = z.object({
  From: z.string(),
  Body: z.string(),
  MessageSid: z.string().optional(),
})

// SMS menu mapping (same as WhatsApp)
const MENU_INTENTS = {
  '1': 'learn_segregation_basics',
  '2': 'start_composting',
  '3': 'quiz_begin', 
  '4': 'ulb_rules',
  '5': 'ask_question',
} as const

export async function POST(request: NextRequest) {
  try {
    // Parse Twilio SMS webhook payload
    const formData = await request.formData()
    const body = Object.fromEntries(formData.entries())
    
    const { From, Body, MessageSid } = smsWebhookSchema.parse(body)

    let rasaPayload: any = {
      sender: From,
      message: Body
    }

    // Check if it's a menu selection
    const menuSelection = Body.trim()
    if (MENU_INTENTS[menuSelection as keyof typeof MENU_INTENTS]) {
      rasaPayload = {
        sender: From,
        message: `/${MENU_INTENTS[menuSelection as keyof typeof MENU_INTENTS]}`
      }
    }

    // Forward to Rasa
    const rasaResponse = await axios.post(
      process.env.RASA_REST_URL!,
      rasaPayload,
      {
        headers: {
          'Content-Type': 'application/json'
        }
      }
    )

    const botResponses = rasaResponse.data

    // Send response back via SMS (Twilio)
    for (const response of botResponses) {
      await sendSMS(From, response.text)
    }

    // Return TwiML response for Twilio
    return new Response(
      '<?xml version="1.0" encoding="UTF-8"?><Response></Response>',
      {
        headers: { 'Content-Type': 'application/xml' },
        status: 200
      }
    )

  } catch (error) {
    console.error('SMS webhook error:', error)
    return new Response(
      '<?xml version="1.0" encoding="UTF-8"?><Response><Message>Sorry, there was an error processing your message.</Message></Response>',
      {
        headers: { 'Content-Type': 'application/xml' },
        status: 200
      }
    )
  }
}

// Send SMS via Twilio
async function sendSMS(to: string, message: string) {
  if (!process.env.TWILIO_ACCOUNT_SID || !process.env.TWILIO_AUTH_TOKEN) {
    console.log(`SMS stub: ${to} -> ${message}`)
    return
  }

  try {
    const auth = Buffer.from(`${process.env.TWILIO_ACCOUNT_SID}:${process.env.TWILIO_AUTH_TOKEN}`).toString('base64')
    
    await axios.post(
      `https://api.twilio.com/2010-04-01/Accounts/${process.env.TWILIO_ACCOUNT_SID}/Messages.json`,
      new URLSearchParams({
        From: process.env.TWILIO_PHONE_NUMBER!,
        To: to,
        Body: message
      }),
      {
        headers: {
          'Authorization': `Basic ${auth}`,
          'Content-Type': 'application/x-www-form-urlencoded'
        }
      }
    )
  } catch (error) {
    console.error('Failed to send SMS:', error)
  }
}