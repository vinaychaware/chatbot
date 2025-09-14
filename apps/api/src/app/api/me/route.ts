import { NextRequest, NextResponse } from 'next/server'
import { verifyToken } from '../../../lib/auth'
import { db } from '@wm/db'
import type { ApiResponse } from '@wm/config'

export async function GET(request: NextRequest) {
  try {
    const user = await verifyToken(request)
    
    if (!user) {
      return NextResponse.json({
        success: false,
        error: 'Unauthorized'
      } as ApiResponse, { status: 401 })
    }

    // Get full user data with badges and recent training logs
    const userData = await db.user.findUnique({
      where: { id: user.userId },
      include: {
        badges: {
          include: {
            badge: true
          }
        },
        trainingLogs: {
          take: 10,
          orderBy: { createdAt: 'desc' }
        }
      }
    })

    if (!userData) {
      return NextResponse.json({
        success: false,
        error: 'User not found'
      } as ApiResponse, { status: 404 })
    }

    // Remove password from response
    const { password, ...userWithoutPassword } = userData

    return NextResponse.json({
      success: true,
      data: userWithoutPassword
    } as ApiResponse)

  } catch (error) {
    console.error('Get user error:', error)
    return NextResponse.json({
      success: false,
      error: 'Internal server error'
    } as ApiResponse, { status: 500 })
  }
}