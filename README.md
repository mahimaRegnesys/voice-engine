# Voice Engine POC — Deepgram Aura 2

Minimal Text-to-Speech (TTS) Proof of Concept using **React**, **Node.js / Express**, and the **Deepgram Aura 2** TTS API.

## Project Structure

```text
.
├── backend/
│   ├── .env.example
│   ├── package.json
│   └── server.js        # Express server with POST /api/tts
├── frontend/
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js   # Proxies /api requests to http://localhost:3001
│   └── src/
│       ├── App.css
│       ├── App.jsx      # Text input, Speak button, loading state, audio player & Replay
│       └── main.jsx
└── README.md
```

## Prerequisites

- **Node.js** (v18+ recommended, for built-in `fetch`)
- A **Deepgram API Key** from the [Deepgram Console](https://console.deepgram.com/)

## Setup & Run

### 1. Configure and start the backend

```bash
cd backend
npm install
cp .env.example .env
```

Edit `backend/.env` and set your Deepgram API key:

```env
DEEPGRAM_API_KEY=your_actual_deepgram_api_key
PORT=3001
DEEPGRAM_MODEL=aura-2-thalia-en
```

Start the backend server:

```bash
npm run dev
```

The backend runs on `http://localhost:3001` and exposes `POST /api/tts`.

### 2. Start the frontend

In a new terminal:

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173` in your browser.

## How It Works

1. Enter text into the textarea and click **Speak**.
2. The React frontend sends `POST /api/tts` with `{ "text": "..." }` (proxied by Vite to the Express backend).
3. Express calls `POST https://api.deepgram.com/v1/speak?model=aura-2-thalia-en` with your `DEEPGRAM_API_KEY` from `.env`.
4. The generated audio (`audio/mpeg`) is returned to the browser as a binary response, converted into an object URL, and played automatically.
5. Use **Replay** or the built-in audio controls to listen again.

