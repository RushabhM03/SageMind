# SageMind 🧠💬  
AI Mental Health Companion (MERN + HF Router + OpenAI SDK)

SageMind is a full‑stack AI mental health companion that provides empathetic, CBT‑inspired conversations, mood tracking, and actionable suggestions based on a user’s chat history.  
The app is built with a React + TypeScript frontend, Node.js/Express backend, MongoDB, and Hugging Face Router using the OpenAI‑compatible SDK.

> ⚠️ Disclaimer: SageMind is **not** a medical device and does **not** provide diagnoses, treatment, or crisis support. It is for reflection, journaling, and wellbeing support only.

---

## Features

- 🤝 **AI Therapy Chat**
  - Empathetic, CBT‑inspired conversations using HF models via OpenAI SDK.
  - System prompt enforces boundaries (no diagnosis / prescriptions).

- 📊 **Mood Tracking & Analytics**
  - Daily mood entries with notes.
  - Simple insight generation and suggestions (breathing, grounding, journaling).

- 🧠 **Conversation‑Based Suggestions**
  - Analyzes recent messages and surfaces actionable next steps.
  - Local keyword analysis plus optional backend LLM analysis.

- 💬 **Chat History**
  - View past conversations.
  - Read‑only “Conversation Preview” card with scrollable messages.

- 📰 **Mental Health News**
  - Curated card with external, reputable mental health articles.

- 🔐 **Auth & Sessions**
  - Email/password authentication with JWT.
  - Token stored in local storage.
  - Auto‑logout after 6 hours.

---

## Tech Stack

**Frontend**
- React + TypeScript
- Vite (or CRA, depending on setup)
- Tailwind CSS + Framer Motion
- Lucide React icons

**Backend**
- Node.js + Express
- MongoDB + Mongoose
- Hugging Face Router (/v1/chat/completions via OpenAI‑compatible client)
- JWT auth

---

## Getting Started

### 1. Clone the repo

git clone https://github.com/<your-username>/<your-repo>.git
cd <your-repo>

### 2. Install dependencies

Frontend

cd client
npm install

Backend

cd server
npm install

---

## Configuration

Create .env files for both frontend and backend.

Backend .env

PORT=5000
MONGO_URI=mongodb://localhost:27017/sagemind
JWT_SECRET=super-secret-key
HF_TOKEN=your_huggingface_token
HF_MODEL=Qwen/Qwen3-4B-Instruct-2507:nscale

Frontend .env

VITE_API_BASE_URL=http://localhost:5000

Never commit real .env files; use .env.example instead.

---

## Running the App

Backend

cd server
npm run dev

Frontend

cd client
npm run dev

Then open:

http://localhost:5173   (or whatever dev server shows)

---

## Project Structure

.
├── client/                       # React + TS frontend
│   ├── src/
│   │   ├── components/
│   │   │   ├── ActiveChatInterface.tsx
│   │   │   ├── NewChatInterface.tsx
│   │   │   ├── ChatHistory.tsx
│   │   │   ├── MentalHealthSummary.tsx
│   │   │   ├── MentalHealthNews.tsx
│   │   │   ├── MoodTracker.tsx
│   │   │   └── MoodAnalytics.tsx
│   │   ├── context/
│   │   │   └── TherapyProvider.tsx
│   │   ├── hooks/
│   │   │   ├── useTherapy.ts
│   │   │   └── useAuth.ts
│   │   └── App.tsx
│   └── ...
└── server/                      # Node + Express backend
    ├── src/
    │   ├── routes/
    │   │   ├── auth.ts
    │   │   ├── therapy.ts
    │   │   └── mood.ts
    │   ├── services/
    │   │   ├── therapyService.ts
    │   │   └── therapySummary.ts
    │   ├── models/
    │   ├── middleware/
    │   └── index.ts
    └── ...

---

## Key Services

Therapy Response

generateTherapyResponse(messages: Message[])
- Calls HF Router via OpenAI‑compatible client.
- System prompt encodes safety, empathy, and boundaries.

Conversation Summary & Suggestions

analyzeConversationForSuggestions(messages: Message[])
- Returns moodTrend, insights[], and suggestions[] based on recent chat.
- Used by MentalHealthSummary to show “Actionable Steps”.

---

## Scripts

Example scripts:

Frontend client/package.json

"scripts": {
  "dev": "vite",
  "build": "vite build",
  "preview": "vite preview",
  "lint": "eslint src --ext .ts,.tsx"
}

Backend server/package.json

"scripts": {
  "dev": "nodemon src/index.ts",
  "build": "tsc",
  "start": "node dist/index.js"
}

---

## Development Notes

- Auto‑logout is triggered after 6 hours using a timer inside the auth hook.
- Scrollbars can be visually hidden while preserving scroll using a .scrollbar-hide utility.
- Conversation previews are read‑only; to continue chatting, switch to Active Chat.

---

## Disclaimer

SageMind is intended for general wellbeing support and reflection.  
It is not a substitute for professional diagnosis, treatment, or emergency help.  
If you are in crisis, contact your local emergency number or crisis hotline immediately.

---

## License

MIT (or another license of your choice).
