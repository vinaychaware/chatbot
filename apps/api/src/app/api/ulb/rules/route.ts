import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { db } from '@wm/db'
import type { ApiResponse } from '@wm/config'

const rulesQuerySchema = z.object({
  ulb: z.string(),
  locale: z.string().default('en-IN'),
})

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const ulbCode = searchParams.get('ulb')
    const locale = searchParams.get('locale') || 'en-IN'

    if (!ulbCode) {
      return NextResponse.json({
        success: false,
        error: 'ULB code is required'
      } as ApiResponse, { status: 400 })
    }

    const { ulb, locale: validatedLocale } = rulesQuerySchema.parse({
      ulb: ulbCode,
      locale
    })

    // Get ULB rules
    const ulbRule = await db.ulbRule.findUnique({
      where: {
        ulbCode_locale: {
          ulbCode: ulb,
          locale: validatedLocale
        }
      }
    })

    if (!ulbRule) {
      return NextResponse.json({
        success: false,
        error: 'ULB rules not found for this location'
      } as ApiResponse, { status: 404 })
    }

    return NextResponse.json({
      success: true,
      data: ulbRule,
      message: `Rules for ${ulb} retrieved successfully`
    } as ApiResponse)

  } catch (error) {
    console.error('Get ULB rules error:', error)
    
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