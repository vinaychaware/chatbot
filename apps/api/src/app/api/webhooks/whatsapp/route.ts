import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import axios from 'axios'
import type { ApiResponse } from '@wm/config'

const whatsappWebhookSchema = z.object({
  from: z.string(),
  text: z.string(),
  messageId: z.string().optional(),
})

// WhatsApp menu mapping
const MENU_INTENTS = {
  '1': 'learn_segregation_basics',
  '2': 'start_composting', 
  '3': 'quiz_begin',
  '4': 'ulb_rules',
  '5': 'ask_question',
} as const

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { from, text, messageId } = whatsappWebhookSchema.parse(body)

    let rasaPayload: any = {
      sender: from,
      message: text
    }

    // Check if it's a menu selection (number 1-5)
    const menuSelection = text.trim()
    if (MENU_INTENTS[menuSelection as keyof typeof MENU_INTENTS]) {
      // Convert menu number to intent
      rasaPayload = {
        sender: from,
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

    // Send response back via WhatsApp API (stub implementation)
    for (const response of botResponses) {
      await sendWhatsAppMessage(from, response.text)
    }

    return NextResponse.json({
      success: true,
      message: 'Message processed'
    } as ApiResponse)

  } catch (error) {
    console.error('WhatsApp webhook error:', error)
    
    if (error instanceof z.ZodError) {
      return NextResponse.json({
        success: false,
        error: 'Validation error',
        message: error.errors[0].message
      } as ApiResponse, { status: 400 })
    }

    return NextResponse.json({
      success: false,
      error: 'Internal server error'
    } as ApiResponse, { status: 500 })
  }
}

// Stub WhatsApp API call
async function sendWhatsAppMessage(to: string, text: string) {
  // In production, integrate with actual WhatsApp Business API
  console.log(`Sending WhatsApp message to ${to}: ${text}`)
  
  // Example integration:
  // await axios.post('https://graph.facebook.com/v17.0/YOUR_PHONE_NUMBER_ID/messages', {
  //   messaging_product: 'whatsapp',
  //   to,
  //   text: { body: text }
  // }, {
  //   headers: {
  //     'Authorization': `Bearer ${process.env.WHATSAPP_TOKEN}`,
  //     'Content-Type': 'application/json'
  //   }
  // })
}

// Webhook verification endpoint
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const mode = searchParams.get('hub.mode')
  const token = searchParams.get('hub.verify_token')
  const challenge = searchParams.get('hub.challenge')

  // Verify webhook (WhatsApp specific)
  if (mode === 'subscribe' && token === process.env.WHATSAPP_VERIFY_TOKEN) {
    return new Response(challenge, { status: 200 })
  }

  return new Response('Forbidden', { status: 403 })
}