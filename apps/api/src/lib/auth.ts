import { NextRequest } from 'next/server'
import jwt from 'jsonwebtoken'

interface TokenPayload {
  userId: string
  email: string
  role: string
}

export async function verifyToken(request: NextRequest): Promise<TokenPayload | null> {
  try {
    const authHeader = request.headers.get('authorization')
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return null
    }

    const token = authHeader.substring(7) // Remove 'Bearer ' prefix
    
    const decoded = jwt.verify(token, process.env.NEXTAUTH_SECRET!) as TokenPayload
    
    return decoded
  } catch (error) {
    console.error('Token verification error:', error)
    return null
  }
}

export function requireAuth(roles: string[] = []) {
  return async (request: NextRequest) => {
    const user = await verifyToken(request)
    
    if (!user) {
      throw new Error('Unauthorized')
    }
    
    if (roles.length > 0 && !roles.includes(user.role)) {
      throw new Error('Forbidden')
    }
    
    return user
  }
}