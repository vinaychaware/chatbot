# Smart Waste Management Training Chatbot

A production-ready monorepo delivering a multilingual training chatbot for citizens with integrated quiz/grading, vision classification, RAG over CMS content, rewards/badges, and WhatsApp/SMS webhooks.

## Architecture

```
apps/
  rasa-bot/             # Rasa NLU + Core, policies, domain, stories, actions server
  api/                  # Next.js 14 (App Router) – training, quiz, vision, RAG, auth, webhooks
  web/                  # Minimal PWA: chat widget, learn hub, quiz viewer, badges
  cms/                  # Strapi headless CMS (multilingual lessons/FAQs) – minimal models + seed
packages/
  db/                   # Prisma schema + client (PostgreSQL + pgvector)
  ui/                   # shared React components (Tailwind + shadcn/ui)
  config/               # zod env, constants, shared types
infra/
  docker-compose.yml    # postgres(+pgvector), redis, minio, rasa, strapi, mosquitto, mailhog
  init-sql/             # enable pgvector, seed extensions
```

## Tech Stack

- **Bot:** Rasa 3.x, custom actions (Python FastAPI) to call API
- **Web/API:** Next.js 14 (App Router, TS), Prisma ORM, zod, NextAuth (Credentials/JWT)
- **DB:** PostgreSQL 16 + pgvector for embeddings; Prisma migrations + seed
- **CMS:** Strapi (multilingual) for lessons/FAQs/rules; webhook to re-embed on publish
- **RAG:** embeddings via `bge-m3` (local) or stub function; top-k retrieval with citations
- **Storage:** MinIO (S3-compatible) for photos/certificates
- **Queues/Cache:** Redis (for background jobs & rate limits)
- **Notifications:** FCM (push), Exotel/Twilio webhooks (WhatsApp/SMS stubs)
- **UI:** React, Tailwind, shadcn/ui, chat widget using WebSocket to API

## Quick Start

1. **Clone and setup environment:**
```bash
cp .env.example .env
# Edit .env with your configuration
```

2. **Start infrastructure services:**
```bash
cd infra
docker-compose up -d postgres redis minio
```

3. **Setup database:**
```bash
cd packages/db
npx prisma migrate deploy
npx prisma db seed
```

4. **Start all services:**
```bash
# Terminal 1: API
cd apps/api
npm run dev

# Terminal 2: Web
cd apps/web  
npm run dev

# Terminal 3: CMS
cd apps/cms
npm run develop

# Terminal 4: Rasa (after training)
cd apps/rasa-bot
rasa train
rasa run --enable-api --cors "*"
```

## Default Accounts

- **Admin:** admin@example.com / admin123
- **Citizen:** citizen@example.com / citizen123

## Service URLs

- **Web PWA:** http://localhost:3000
- **API:** http://localhost:3001
- **Strapi CMS:** http://localhost:1337/admin  
- **Rasa:** http://localhost:5005
- **MinIO Console:** http://localhost:9001

## WhatsApp/SMS Menu

Send number to trigger intent:
```
1) Learn Segregation
2) Compost at Home  
3) Quiz Now
4) Check ULB Rules
5) Ask a Question
```

## Example API Calls

```bash
# Vision classify
curl -X POST http://localhost:3001/api/vision/classify \
  -H "Content-Type: application/json" \
  -d '{"image": "data:image/jpeg;base64,..."}'

# RAG answer  
curl -X POST http://localhost:3001/api/rag/answer \
  -H "Content-Type: application/json" \
  -d '{"question": "How to segregate kitchen waste?", "locale": "en-IN"}'

# Start training
curl -X POST http://localhost:3001/api/training/session/start \
  -H "Authorization: Bearer <token>" \
  -d '{"moduleCode": "WM101"}'
```

## Testing

```bash
# API tests
cd apps/api
npm test

# Rasa tests  
cd apps/rasa-bot
rasa test

# E2E tests
cd apps/web
npx playwright test
```

## Development

Each app can be developed independently. Shared packages are automatically linked via workspace configuration.

## Deployment

Production deployment uses Docker containers orchestrated via docker-compose with proper secrets management and health checks.