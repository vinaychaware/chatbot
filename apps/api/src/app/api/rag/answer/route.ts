import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { db } from '@wm/db'
import type { ApiResponse, RagResponse } from '@wm/config'

const ragQuerySchema = z.object({
  question: z.string(),
  locale: z.string().default('en-IN'),
  ulbCode: z.string().optional(),
})

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { question, locale, ulbCode } = ragQuerySchema.parse(body)

    // Generate embedding for the question (stub implementation)
    const questionEmbedding = await generateEmbedding(question)

    // Search for relevant FAQ chunks using vector similarity
    const relevantChunks = await db.$queryRaw`
      SELECT 
        id, title, "bodyMD", metadata,
        1 - (embedding <=> $1::vector) as similarity
      FROM faq_chunks 
      WHERE locale = $2 
        AND ($3::text IS NULL OR "ulbCode" = $3 OR "ulbCode" IS NULL)
        AND (embedding <=> $1::vector) < 0.5
      ORDER BY similarity DESC 
      LIMIT 3
    ` as Array<{
      id: string
      title: string
      bodyMD: string
      metadata: any
      similarity: number
    }>

    if (relevantChunks.length === 0) {
      return NextResponse.json({
        success: true,
        data: {
          answer: "I don't have specific information about that topic. Please try asking about waste segregation, composting, or disposal methods.",
          citations: []
        } as RagResponse
      })
    }

    // Generate contextual answer using the retrieved chunks
    const context = relevantChunks
      .map(chunk => `Title: ${chunk.title}\n${chunk.bodyMD}`)
      .join('\n\n---\n\n')

    const answer = await generateAnswer(question, context)

    const citations = relevantChunks.map((chunk, index) => ({
      title: chunk.title,
      source: chunk.metadata?.source || 'FAQ',
      relevance: Math.round(chunk.similarity * 100) / 100
    }))

    const response: RagResponse = {
      answer,
      citations
    }

    return NextResponse.json({
      success: true,
      data: response
    } as ApiResponse<RagResponse>)

  } catch (error) {
    console.error('RAG answer error:', error)
    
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

// Stub embedding function - replace with actual model in production
async function generateEmbedding(text: string): Promise<number[]> {
  // In production, use a real embedding model like bge-m3
  // For now, return a random embedding of length 768
  return Array.from({ length: 768 }, () => Math.random())
}

// Stub answer generation - replace with actual LLM in production
async function generateAnswer(question: string, context: string): Promise<string> {
  // In production, use an LLM to generate contextual answers
  // For now, return a simple response based on keywords
  
  const questionLower = question.toLowerCase()
  
  if (questionLower.includes('segregat') || questionLower.includes('separat')) {
    return "Waste segregation involves separating waste into different categories:\n\n• **Wet Waste (Green Bin):** Food scraps, vegetable peels, organic matter\n• **Dry Waste (Blue Bin):** Paper, plastic, glass, metal - recyclable items\n• **Hazardous Waste (Red Bin):** Batteries, electronics, chemicals, medicines\n\nProper segregation helps in recycling, composting, and prevents environmental contamination."
  }
  
  if (questionLower.includes('compost')) {
    return "Home composting is an excellent way to manage wet waste:\n\n• Use vegetable peels, fruit scraps, tea leaves, eggshells\n• Avoid meat, dairy, oils, and cooked food with salt\n• Layer wet waste with dry leaves in a compost bin\n• Turn the pile weekly and keep it moist\n• Compost will be ready in 2-3 months\n\nComposting reduces waste sent to landfills and creates nutrient-rich fertilizer for plants."
  }
  
  if (questionLower.includes('hazard') || questionLower.includes('toxic')) {
    return "Hazardous waste requires special disposal:\n\n• **Electronic items:** Take to authorized e-waste collection centers\n• **Batteries:** Return to retailers or designated collection points\n• **Medicines:** Return expired medicines to pharmacies\n• **Chemicals/Paint:** Contact municipal corporation for disposal\n\n**Never** throw hazardous waste in regular bins or pour chemicals down drains as they can contaminate soil and water."
  }
  
  // Extract key information from context
  const contextLines = context.split('\n').filter(line => line.trim() && !line.startsWith('---'))
  const relevantInfo = contextLines.slice(0, 5).join('\n')
  
  return `Based on the available information:\n\n${relevantInfo}\n\nFor more specific guidance, please contact your local waste management authority or check your ULB's waste management guidelines.`
}