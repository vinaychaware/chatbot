import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { verifyToken } from '../../../../../lib/auth'
import { db } from '@wm/db'
import type { ApiResponse, QuizResult } from '@wm/config'
import { POINTS, BADGE_CODES } from '@wm/config'

const submitQuizSchema = z.object({
  moduleCode: z.string(),
  answers: z.array(z.number()),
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
    const { moduleCode, answers } = submitQuizSchema.parse(body)

    // Get the training module with quizzes
    const module = await db.trainingModule.findUnique({
      where: { code: moduleCode },
      include: {
        quizzes: {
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

    if (answers.length !== module.quizzes.length) {
      return NextResponse.json({
        success: false,
        error: 'Invalid number of answers'
      } as ApiResponse, { status: 400 })
    }

    // Calculate score
    let correctAnswers = 0
    const totalQuestions = module.quizzes.length

    for (let i = 0; i < totalQuestions; i++) {
      if (answers[i] === module.quizzes[i].answerIdx) {
        correctAnswers++
      }
    }

    const score = Math.round((correctAnswers / totalQuestions) * 100)
    const passed = score >= 70 // 70% passing threshold

    // Calculate points
    let pointsEarned = 0
    let badgeEarned: string | undefined

    if (passed) {
      if (score === 100) {
        pointsEarned = POINTS.PERFECT_SCORE
      } else {
        pointsEarned = POINTS.QUIZ_PASS
      }
      
      pointsEarned += POINTS.MODULE_COMPLETE
      
      // Award badges based on module
      if (moduleCode.startsWith('WM101')) {
        badgeEarned = BADGE_CODES.SEGREGATION_CHAMP
      } else if (moduleCode.startsWith('COMP201')) {
        badgeEarned = BADGE_CODES.COMPOST_CERT
      }
    }

    // Start transaction to update user and create log
    const result = await db.$transaction(async (tx) => {
      // Create training log
      await tx.trainingLog.create({
        data: {
          userId: user.userId,
          moduleCode,
          score,
          passed,
          answers: answers
        }
      })

      // Update user points
      if (pointsEarned > 0) {
        await tx.user.update({
          where: { id: user.userId },
          data: {
            points: {
              increment: pointsEarned
            }
          }
        })
      }

      // Award badge if earned
      if (badgeEarned) {
        await tx.userBadge.upsert({
          where: {
            userId_badgeCode: {
              userId: user.userId,
              badgeCode: badgeEarned
            }
          },
          update: {},
          create: {
            userId: user.userId,
            badgeCode: badgeEarned
          }
        })
      }

      return {
        score,
        passed,
        correctAnswers,
        totalQuestions,
        pointsEarned,
        badgeEarned
      }
    })

    const quizResult: QuizResult = result

    return NextResponse.json({
      success: true,
      data: quizResult,
      message: passed ? 'Quiz passed! Well done!' : 'Quiz failed. Please try again.'
    } as ApiResponse<QuizResult>)

  } catch (error) {
    console.error('Submit quiz error:', error)
    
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