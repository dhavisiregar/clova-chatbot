# Clova — AI Chatbot

A conversational AI chatbot powered by Claude (Anthropic). Supports streaming responses, image uploads, and file attachments.

## Tech Stack

- **Backend** — Python, FastAPI, Anthropic SDK
- **Frontend** — React, Vite, Tailwind CSS v4
- **AI Model** — Claude Opus 4 (claude-opus-4-7)

## Features

- Real-time streaming responses via Server-Sent Events (SSE)
- Image upload with Claude Vision analysis
- File attachment support — PDF (full document reading) and text files (`.txt`, `.py`, `.json`, `.csv`, `.md`, and more)
- Persistent chat history across sessions
- Reset conversation with one click

## Prerequisites

- Python 3.9+
- Node.js 18+
- [Anthropic API key](https://console.anthropic.com/)

## Setup

1. **Clone the repo**
   ```bash
   git clone https://github.com/dhavisiregar/clova-chatbot.git
   cd clova-chatbot
   ```

2. **Create `.env` file in the root directory**
   ```
   ANTHROPIC_API_KEY=your_api_key_here
   ```

3. **Install backend dependencies**
   ```bash
   cd backend
   pip install -r requirements.txt
   ```

4. **Install frontend dependencies**
   ```bash
   cd frontend
   npm install
   ```

## Running Locally

Open two terminals:

**Terminal 1 — Backend**
```bash
cd backend
uvicorn main:app --reload
```

**Terminal 2 — Frontend**
```bash
cd frontend
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

## Project Structure

```
clova-chatbot/
├── backend/
│   ├── main.py          # FastAPI app — chat, history, file handling
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── App.jsx               # Main layout and SSE stream logic
│   │   └── components/
│   │       ├── ChatMessage.jsx   # Message bubble with image/file preview
│   │       └── ChatInput.jsx     # Textarea with file attachment
│   └── index.html
├── chatbot.py           # Original terminal-based chatbot
└── .env                 # API key (not committed)
```
