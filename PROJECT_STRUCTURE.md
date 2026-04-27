# Aelora Mind — Project Structure

```
AeloraMind/
├── README.md                       Top-level docs + setup
├── PROJECT_STRUCTURE.md            (this file)
├── docker-compose.yml              Boots mongo + backend + ai-service
├── .gitignore
├── .github/
│   └── workflows/ci.yml            GitHub Actions: backend + ai-service + mobile
│
├── backend/                        Node.js + Express + TypeScript + Socket.IO
│   ├── package.json
│   ├── tsconfig.json
│   ├── jest.config.js
│   ├── Dockerfile
│   ├── .dockerignore
│   ├── .env.example
│   ├── src/
│   │   ├── server.ts               http + ws bootstrap
│   │   ├── app.ts                  express factory (helmet, cors, rate-limit)
│   │   ├── config/
│   │   │   ├── env.ts              zod-validated env
│   │   │   └── db.ts               mongoose connect / disconnect
│   │   ├── models/
│   │   │   ├── User.ts             email + anonymous; bcrypt hash
│   │   │   ├── Chat.ts             messages array, encrypted content
│   │   │   ├── MoodLog.ts          1-5 score, emoji, optional encrypted note
│   │   │   └── JournalEntry.ts     encrypted content, AI insights/themes
│   │   ├── controllers/            auth, chat, mood, journal, crisis
│   │   ├── routes/                 versioned REST routes (mounted at /api/v1)
│   │   ├── middleware/             auth (JWT), rate-limit, error
│   │   ├── services/
│   │   │   ├── token.service.ts    JWT access + refresh
│   │   │   ├── encryption.service.ts AES-256-GCM
│   │   │   ├── ai.service.ts       calls FastAPI service (with fallback)
│   │   │   └── crisis.service.ts   keyword + AI signal blending, helpline list
│   │   ├── sockets/chat.socket.ts  realtime chat gateway
│   │   └── utils/
│   │       ├── logger.ts           winston
│   │       └── crisisKeywords.ts   defense-in-depth lexicon
│   └── tests/
│       ├── setup.ts
│       ├── auth.test.ts            supertest + mongodb-memory-server
│       ├── encryption.test.ts
│       └── crisisKeywords.test.ts
│
├── ai-service/                     FastAPI + sentiment/emotion/crisis/LLM
│   ├── requirements.txt
│   ├── pytest.ini
│   ├── Dockerfile
│   ├── .dockerignore
│   ├── .env.example
│   ├── main.py
│   ├── app/
│   │   ├── config.py               pydantic-settings
│   │   ├── models/schemas.py       pydantic request/response models
│   │   ├── routers/
│   │   │   ├── health.py
│   │   │   ├── analyze.py          POST /analyze
│   │   │   ├── chat.py             POST /chat (intent + LLM reply)
│   │   │   └── journal.py          POST /journal/insights
│   │   └── services/
│   │       ├── sentiment.py        VADER
│   │       ├── emotion.py          NRCLex
│   │       ├── intent.py           regex lexicon
│   │       ├── crisis_detector.py  tiered lexicon + sentiment weighting
│   │       ├── insights.py         CBT distortions + themes
│   │       └── llm.py              OpenAI provider + deterministic stub
│   └── tests/
│       ├── test_analyze.py
│       └── test_chat.py
│
└── mobile/                         React Native (Expo) + TypeScript
    ├── package.json
    ├── tsconfig.json
    ├── babel.config.js
    ├── app.json
    ├── App.tsx
    ├── .env.example
    ├── assets/                     drop icon.png / splash.png here
    ├── __tests__/
    │   └── smoke.test.ts
    └── src/
        ├── api/                    auth, chat, mood, journal, crisis + axios client
        ├── components/             Screen, Button, Input, Card, ChatBubble,
        │                           CrisisBanner, MoodPicker, Disclaimer
        ├── context/
        │   ├── AuthContext.tsx     persisted JWT session, anonymous device token
        │   └── ChatSocketContext.tsx Socket.IO client
        ├── navigation/
        │   ├── RootNavigator.tsx   gates auth vs. app stacks
        │   ├── AuthNavigator.tsx
        │   └── AppNavigator.tsx    bottom tabs + modal stack
        ├── screens/
        │   ├── SplashScreen
        │   ├── LoginScreen / SignupScreen
        │   ├── HomeScreen          greeting + insights summary
        │   ├── ChatScreen          realtime + REST fallback, follow-up chip
        │   ├── MoodScreen          5-emoji picker + 7-day mini chart
        │   ├── JournalListScreen / JournalEditorScreen / JournalDetailScreen
        │   ├── InsightsScreen      30-day sparkline, streak, best/worst day
        │   ├── SelfHelpScreen      CBT-based exercises
        │   ├── BreathingScreen     animated 4-7-8 timer with haptics
        │   ├── SettingsScreen      account, contact, clear chat, sign out
        │   ├── PrivacyScreen
        │   └── TrustedContactScreen sets the "tap to notify" contact
        ├── theme/colors.ts         palette + spacing tokens
        └── utils/
            ├── config.ts           API_URL / WS_URL resolution
            ├── storage.ts          SecureStore wrapper (AsyncStorage on web)
            └── notifications.ts    daily mood reminder
```

## Endpoint quick reference

| Method | Path                              | Auth | Description                          |
| ------ | --------------------------------- | ---- | ------------------------------------ |
| GET    | /api/v1/health                    | —    | Liveness probe                       |
| POST   | /api/v1/auth/register             | —    | Email + password sign-up             |
| POST   | /api/v1/auth/login                | —    | Email + password sign-in             |
| POST   | /api/v1/auth/anonymous            | —    | Anonymous device session             |
| POST   | /api/v1/auth/refresh              | —    | Rotate access token                  |
| POST   | /api/v1/auth/logout               | yes  | Bumps tokenVersion (revokes refresh) |
| POST   | /api/v1/chat/send                 | yes  | Send message, get AI reply + crisis  |
| GET    | /api/v1/chat/history              | yes  | Paginated chat history               |
| DELETE | /api/v1/chat/history              | yes  | Wipe chat history                    |
| POST   | /api/v1/mood                      | yes  | Log today's mood (upsert)            |
| GET    | /api/v1/mood/history              | yes  | Range query                          |
| GET    | /api/v1/mood/insights             | yes  | Trends + streak + best/worst day     |
| POST   | /api/v1/journal                   | yes  | Create entry (text or voice)         |
| GET    | /api/v1/journal                   | yes  | List entries                         |
| GET    | /api/v1/journal/:id               | yes  | Detail with AI insights              |
| PATCH  | /api/v1/journal/:id               | yes  | Update entry                         |
| DELETE | /api/v1/journal/:id               | yes  | Delete entry                         |
| POST   | /api/v1/crisis/analyze            | yes  | Run crisis NLP on free text          |
| GET    | /api/v1/crisis/helplines          | —    | Localised helpline list              |
| GET    | /api/v1/crisis/trusted-contact    | yes  | Read trusted contact                 |
| PUT    | /api/v1/crisis/trusted-contact    | yes  | Set trusted contact                  |
| WS     | /ws/chat                          | yes  | Socket.IO realtime channel           |

## AI service endpoints

| Method | Path               | Description                                |
| ------ | ------------------ | ------------------------------------------ |
| GET    | /health            | Liveness                                   |
| POST   | /analyze           | sentiment + emotion + intent + crisis      |
| POST   | /chat              | empathetic reply + follow-up + disclaimer  |
| POST   | /journal/insights  | CBT-style distortions + themes + emotion   |
