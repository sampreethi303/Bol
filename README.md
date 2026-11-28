# Bol — Healthcare Access Through Conversation

Bol is a voice-first multilingual healthcare appointment assistant designed for rural and semi-urban India. Elderly users, parents, and patients with limited digital literacy can speak naturally in **Telugu**, **Hindi**, **Tamil**, or **English** (including mixed languages like Tenglish, Hinglish, and Tanglish) to find nearby doctors, check open clinic slots, book consultations, and hear spoken reminders.

## Quick Start with Docker (Zero Secret Keys Needed)

```bash
docker compose up --build
```

Open `http://localhost:3200` in your browser. Bol starts immediately with zero `.env` file and zero required API keys, powered by its built-in offline multilingual NLU engine and browser Web Speech API (`SpeechRecognition` + `SpeechSynthesis`).

To stop the container:

```bash
docker compose down
```

## Local Development

```bash
npm install
npm run dev
```

Then open `http://localhost:3200`.

## Optional Environment Variables

See `.env.example`. To enable optional server-side Gemini AI conversations (both locally and in Docker Compose), create a `.env` file alongside `docker-compose.yml`:

```bash
cp .env.example .env
```

Set `GEMINI_API_KEY="your_key"` inside `.env` (never commit `.env` or paste keys into `docker-compose.yml`). Without a key, Bol automatically runs on its built-in offline multilingual voice engine.
