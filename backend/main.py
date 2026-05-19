import os
import json
import base64
from pathlib import Path
from typing import AsyncIterator, Optional

import anthropic
from fastapi import FastAPI, File, Form, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
from dotenv import load_dotenv

load_dotenv(Path(__file__).parent.parent / ".env")

API_KEY = os.environ.get("ANTHROPIC_API_KEY")
if not API_KEY:
    raise ValueError("ANTHROPIC_API_KEY belum di-set di file .env!")

client = anthropic.Anthropic(api_key=API_KEY)

DATA_DIR = Path(os.environ.get("DATA_DIR", Path(__file__).parent.parent))
HISTORY_FILE = DATA_DIR / "chat_history.json"
SYSTEM_PROMPT = "Kamu adalah asisten yang helpful dan ramah. Jawab dengan jelas dan natural."

_default_origins = "http://localhost:5173,http://localhost:3000"
ALLOWED_ORIGINS = os.environ.get("ALLOWED_ORIGINS", _default_origins).split(",")

app = FastAPI(title="Chatbot API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_methods=["*"],
    allow_headers=["*"],
)


def load_history() -> list:
    if HISTORY_FILE.exists():
        with open(HISTORY_FILE, "r", encoding="utf-8") as f:
            return json.load(f)
    return []


def save_history(history: list):
    with open(HISTORY_FILE, "w", encoding="utf-8") as f:
        json.dump(history, f, ensure_ascii=False, indent=2)


@app.get("/history")
def get_history():
    return {"history": load_history()}


@app.delete("/history")
def reset_history():
    save_history([])
    return {"message": "History dihapus"}


TEXT_EXTENSIONS = {
    ".txt", ".md", ".csv", ".json", ".py", ".js", ".jsx", ".ts", ".tsx",
    ".html", ".css", ".xml", ".yaml", ".yml", ".toml", ".ini", ".sh", ".sql",
}


def is_text_file(filename: str, content_type: str) -> bool:
    ext = Path(filename).suffix.lower()
    return content_type.startswith("text/") or ext in TEXT_EXTENSIONS


@app.post("/chat")
async def chat(
    message: str = Form(""),
    file: Optional[UploadFile] = File(None),
):
    history = load_history()

    if file and file.filename:
        raw = await file.read()
        fname = file.filename
        ctype = file.content_type or ""

        if ctype.startswith("image/"):
            b64 = base64.standard_b64encode(raw).decode()
            user_content = [
                {"type": "image", "source": {"type": "base64", "media_type": ctype, "data": b64}},
                {"type": "text", "text": message or "Apa yang ada di gambar ini?"},
            ]
            save_text = f"[Gambar: {fname}] {message}".strip() if message else f"[Gambar: {fname}]"

        elif ctype == "application/pdf":
            b64 = base64.standard_b64encode(raw).decode()
            user_content = [
                {"type": "document", "source": {"type": "base64", "media_type": "application/pdf", "data": b64}},
                {"type": "text", "text": message or "Tolong ringkas dokumen ini."},
            ]
            save_text = f"[PDF: {fname}] {message}".strip() if message else f"[PDF: {fname}]"

        elif is_text_file(fname, ctype):
            file_text = raw.decode("utf-8", errors="replace")
            combined = f"{message}\n\nFile: {fname}\n```\n{file_text}\n```" if message else f"File: {fname}\n```\n{file_text}\n```"
            user_content = combined
            save_text = f"[File: {fname}] {message}".strip() if message else f"[File: {fname}]"

        else:
            async def unsupported():
                yield f"data: {json.dumps({'error': f'Tipe file tidak didukung: {ctype or fname}'})}\n\n"
            return StreamingResponse(unsupported(), media_type="text/event-stream")

    else:
        user_content = message
        save_text = message

    # Simpan versi teks ke history file (tanpa base64)
    history.append({"role": "user", "content": save_text})
    # Kirim ke Claude dengan gambar (jika ada) di pesan terakhir
    messages_for_api = history[:-1] + [{"role": "user", "content": user_content}]

    async def stream_response() -> AsyncIterator[str]:
        collected_text = []
        try:
            with client.messages.stream(
                model="claude-opus-4-7",
                max_tokens=1024,
                system=SYSTEM_PROMPT,
                messages=messages_for_api,
            ) as stream:
                for text in stream.text_stream:
                    collected_text.append(text)
                    yield f"data: {json.dumps({'text': text})}\n\n"

            reply = "".join(collected_text)
            history.append({"role": "assistant", "content": reply})
            save_history(history)
            yield f"data: {json.dumps({'done': True})}\n\n"

        except anthropic.AuthenticationError:
            yield f"data: {json.dumps({'error': 'API key tidak valid.'})}\n\n"
        except anthropic.RateLimitError:
            yield f"data: {json.dumps({'error': 'Rate limit tercapai. Tunggu sebentar.'})}\n\n"
        except anthropic.APIError as e:
            yield f"data: {json.dumps({'error': f'API error: {e}'})}\n\n"

    return StreamingResponse(stream_response(), media_type="text/event-stream")
