import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { verifyToken } from '../../../../../lib/auth'
import { db } from '@wm/db'
import type { ApiResponse, TrainingSession } from '@wm/config'

const startSessionSchema = z.object({
  moduleCode: z.string(),
})

export async function POST(request: NextRequest) {
  try {
    const user = await verifyToken(request)
    
    if (!user) {
      return NextResponse.json({
        success: false,
        error: 'Unauthorized'
      } as ApiResponse, { status: 401 })
    }

    const body = await request.json()
    const { moduleCode } = startSessionSchema.parse(body)

    // Get user's locale for module lookup
    const userData = await db.user.findUnique({
      where: { id: user.userId },
      select: { locale: true }
    })

    if (!userData) {
      return NextResponse.json({
        success: false,
        error: 'User not found'
      } as ApiResponse, { status: 404 })
    }

    // Find the training module with user's locale
    const fullModuleCode = `${moduleCode}-${userData.locale}`
    
    const module = await db.trainingModule.findUnique({
      where: { 
        code: fullModuleCode,
        isActive: true 
      },
      include: {
        items: {
          orderBy: { order: 'asc' }
        },
        quizzes: {
          select: {
            id: true,
            question: true,
            options: true,
            order: true
          },
          orderBy: { order: 'asc' }
        }
      }
    })

    if (!module) {
      return NextResponse.json({
        success: false,
        error: 'Training module not found'
      } as ApiResponse, { status: 404 })
    }

    const session: TrainingSession = {
      moduleCode: module.code,
      items: module.items.map(item => ({
        id: item.id,
        kind: item.kind,
        title: item.title,
        contentMD: item.contentMD
      })),
      quizzes: module.quizzes.map(quiz => ({
        id: quiz.id,
        question: quiz.question,
        options: quiz.options as string[]
      }))
    }

    return NextResponse.json({
      success: true,
      data: session
    } as ApiResponse<TrainingSession>)

  } catch (error) {
    console.error('Start training session error:', error)
    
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