import { z } from 'zod'

export const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  DATABASE_URL: z.string().url(),
  REDIS_URL: z.string().url(),
  NEXTAUTH_SECRET: z.string(),
  NEXTAUTH_URL: z.string().url(),
  MINIO_ENDPOINT: z.string(),
  MINIO_ACCESS_KEY: z.string(),
  MINIO_SECRET_KEY: z.string(),
  MINIO_BUCKET: z.string().default('wm-media'),
  RASA_REST_URL: z.string().url(),
  EMBEDDINGS_PROVIDER: z.string().default('local-bge-m3'),
  WHATSAPP_TOKEN: z.string().optional(),
  TWILIO_ACCOUNT_SID: z.string().optional(),
  TWILIO_AUTH_TOKEN: z.string().optional(),
  FCM_SERVER_KEY: z.string().optional(),
  STRAPI_URL: z.string().url().optional(),
  STRAPI_API_KEY: z.string().optional(),
})

export type Env = z.infer<typeof envSchema>

// Training module codes
export const TRAINING_MODULES = {
  WM101: 'WM101',
  COMP201: 'COMP201',
  HAZ301: 'HAZ301',
} as const

// Badge codes
export const BADGE_CODES = {
  SEGREGATION_CHAMP: 'SEGREGATION_CHAMP',
  COMPOST_CERT: 'COMPOST_CERT',
  ECO_WARRIOR: 'ECO_WARRIOR',
} as const

// Point rewards
export const POINTS = {
  QUIZ_PASS: 50,
  MODULE_COMPLETE: 100,
  PERFECT_SCORE: 150,
  DAILY_CHAT: 10,
} as const

// Supported locales
export const LOCALES = ['en-IN', 'hi-IN', 'te-IN', 'ta-IN'] as const

export type Locale = typeof LOCALES[number]

// API response types
export interface ApiResponse<T = unknown> {
  success: boolean
  data?: T
  error?: string
  message?: string
}

export interface PaginatedResponse<T> extends ApiResponse<T[]> {
  pagination: {
    page: number
    limit: number
    total: number
    totalPages: number
  }
}

// Training types
export interface TrainingSession {
  moduleCode: string
  items: Array<{
    id: string
    kind: string
    title: string
    contentMD: string
  }>
  quizzes: Array<{
    id: string
    question: string
    options: string[]
  }>
}

export interface QuizSubmission {
  moduleCode: string
  answers: number[]
}

export interface QuizResult {
  score: number
  passed: boolean
  correctAnswers: number
  totalQuestions: number
  pointsEarned: number
  badgeEarned?: string
}

// Vision classification
export interface VisionClassification {
  label: string
  class: 'wet' | 'dry' | 'hazardous'
  confidence: number
  disposal: string
}

// RAG types
export interface RagQuery {
  question: string
  locale: string
  ulbCode?: string
}

export interface RagResponse {
  answer: string
  citations: Array<{
    title: string
    source: string
    relevance: number
  }>
}