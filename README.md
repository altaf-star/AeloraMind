# Aelora Mind — Mental Health Companion

> A privacy-first mental health companion that pairs AI-powered emotional support with mood tracking, smart journaling, crisis detection, and CBT-based self-help.
>
> **Aelora Mind is not a substitute for professional medical care.** All AI responses are supportive, not diagnostic.

---

## Architecture

```
┌────────────────────┐      REST + WebSocket      ┌────────────────────┐
│  React Native App  │  ───────────────────────▶  │   Node.js / Express │
│  (Expo, TS)        │                            │   (Auth, Routing)   │
└────────────────────┘                            └─────────┬──────────┘
                                                            │
                                          ┌─────────────────┼──────────────────┐
                                          ▼                 ▼                  ▼
                                   ┌────────────┐    ┌─────────────┐    ┌─────────────┐
                                   │  MongoDB   │    │  AI Service │    │  Crisis     │
                                   │ (Mongoose) │    │  FastAPI    │    │  Detector   │
                                   └────────────┘    │  (Python)   │    │  (keywords  │
                                                     └─────────────┘    │   + NLP)    │
                                                                        └─────────────┘
```

| Layer        | Tech                                             |
| ------------ | ------------------------------------------------ |
| Mobile       | React Native (Expo SDK 50), TypeScript           |
| Backend      | Node.js, Express, TypeScript, Socket.IO          |
| AI Service   | Python 3.11, FastAPI, transformers, VADER        |
| Database     | MongoDB (Mongoose)                               |
| Auth         | JWT (access + refresh), bcrypt, anonymous tokens |
| Realtime     | WebSockets (Socket.IO)                           |
| Container    | Docker / Docker Compose                          |
| CI           | GitHub Actions                                   |

---

## Repository layout

```
AeloraMind/
├── backend/          Node.js / Express REST API + Socket.IO gateway
├── ai-service/       Python FastAPI NLP microservice
├── mobile/           React Native (Expo) client
├── docker-compose.yml
├── .github/workflows/ci.yml
└── README.md
```

---

## Quick start (Docker)

```bash
# 1. clone
git clone <repo-url> aelora-mind && cd aelora-mind

# 2. copy env files
cp backend/.env.example backend/.env
cp ai-service/.env.example ai-service/.env
cp mobile/.env.example mobile/.env

# 3. fill in secrets (MONGO_URI, JWT_SECRET, OPENAI_API_KEY, ...)

# 4. boot the stack
docker compose up --build
```

| Service     | URL                          |
| ----------- | ---------------------------- |
| Backend API | http://localhost:4000/api/v1 |
| AI service  | http://localhost:8000/docs   |
| MongoDB     | mongodb://localhost:27017    |

---

## Local development (without Docker)

### 1. MongoDB

```bash
# macOS / Linux
brew services start mongodb-community
# or run a containerised instance
docker run -d -p 27017:27017 --name aelora-mongo mongo:7
```

### 2. Backend

```bash
cd backend
npm install
cp .env.example .env
npm run dev          # nodemon + ts-node
npm test             # jest
```

### 3. AI service

```bash
cd ai-service
python -m venv .venv && source .venv/bin/activate   # Windows: .venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env
uvicorn main:app --reload --port 8000
pytest
```

### 4. Mobile (Expo)

```bash
cd mobile
npm install
cp .env.example .env       # set EXPO_PUBLIC_API_URL
npm start                   # opens Expo Dev Tools
# press `i` for iOS sim, `a` for Android, or scan the QR with Expo Go
```

---

## Core features

| Feature              | Where it lives                                       |
| -------------------- | ---------------------------------------------------- |
| Email + anon login   | `backend/src/controllers/auth.controller.ts`         |
| Realtime AI chat     | `backend/src/sockets/chat.socket.ts` + AI service    |
| Mood logging         | `backend/src/controllers/mood.controller.ts`         |
| Smart journaling     | `backend/src/controllers/journal.controller.ts`      |
| Crisis detection     | `ai-service/app/services/crisis_detector.py`         |
| CBT self-help        | `mobile/src/screens/SelfHelpScreen.tsx`              |
| Breathing animation  | `mobile/src/screens/BreathingScreen.tsx`             |
| Mood analytics       | `mobile/src/screens/InsightsScreen.tsx`              |

---

## API surface (v1)

```
POST   /api/v1/auth/register            email + password
POST   /api/v1/auth/login               email + password
POST   /api/v1/auth/anonymous           anonymous device session
POST   /api/v1/auth/refresh             refresh access token

POST   /api/v1/chat/send                send message + receive AI reply
GET    /api/v1/chat/history             paginated history
WS     /ws/chat                         realtime channel

POST   /api/v1/mood                     log mood (1–5 + emoji + note)
GET    /api/v1/mood/history             range query
GET    /api/v1/mood/insights            weekly + monthly trends

POST   /api/v1/journal                  create (text or transcribed voice)
GET    /api/v1/journal                  list with insights
GET    /api/v1/journal/:id              detail with AI analysis

POST   /api/v1/crisis/analyze           run crisis NLP on free text
GET    /api/v1/crisis/helplines         localised helpline list
```

All authenticated routes require `Authorization: Bearer <jwt>`.

---

## Safety, privacy, and disclaimers

- The AI is presented as a **companion**, never a clinician. Disclaimers ship in the system prompt and on every AI surface.
- **Crisis detection** runs on every user message. On a positive signal the client renders the `CrisisBanner` with regional helplines and a one-tap "notify trusted contact" path.
- Sensitive fields (journal content, chat messages) are encrypted at rest with AES-256-GCM via `backend/src/services/encryption.service.ts`. Keys are pulled from `JWT_SECRET`-distinct env vars and **never** logged.
- Anonymous mode skips email collection entirely; data is keyed only by an opaque device token.
- Passwords are hashed with bcrypt (cost 12). JWTs are short-lived (15 min) with rotating refresh tokens.

---

## Testing

```bash
cd backend     && npm test          # Jest + supertest
cd ai-service  && pytest            # FastAPI TestClient
cd mobile      && npm test          # Jest + React Native Testing Library
```

---

## Deployment

The included `docker-compose.yml` boots the full stack. For production:

1. Push images to your registry (`ghcr.io`, ECR, etc.).
2. Provision MongoDB (Atlas recommended).
3. Set production secrets via your platform's secret manager — **never** commit `.env`.
4. Front the backend with HTTPS (CloudFront, Cloudflare, or an nginx reverse proxy).
5. Build the mobile app with EAS: `eas build --platform all`.

A sample GitHub Actions CI is provided at `.github/workflows/ci.yml`.

---

## License

MIT — see `LICENSE`. Distributed without warranty. **In a mental health emergency, contact local emergency services.**
