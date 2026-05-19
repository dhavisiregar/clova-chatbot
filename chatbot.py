import anthropic
import os
import json
from datetime import datetime
from dotenv import load_dotenv

# ── Warna terminal ──────────────────────────────────────────────
CYAN   = "\033[96m"
GREEN  = "\033[92m"
YELLOW = "\033[93m"
RED    = "\033[91m"
GRAY   = "\033[90m"
BOLD   = "\033[1m"
RESET  = "\033[0m"

# ── Setup client ────────────────────────────────────────────────
load_dotenv()  # baca dari .env

API_KEY = os.environ.get("ANTHROPIC_API_KEY")
if not API_KEY:
    raise ValueError("ANTHROPIC_API_KEY belum di-set di file .env!")
client  = anthropic.Anthropic(api_key=API_KEY)

HISTORY_FILE = "chat_history.json"
history      = []

# ── Load history dari file (kalau ada) ─────────────────────────
def load_history():
    if os.path.exists(HISTORY_FILE):
        with open(HISTORY_FILE, "r", encoding="utf-8") as f:
            return json.load(f)
    return []

def save_history():
    with open(HISTORY_FILE, "w", encoding="utf-8") as f:
        json.dump(history, f, ensure_ascii=False, indent=2)

# ── Tampilkan banner ────────────────────────────────────────────
def print_banner():
    print(f"""
{CYAN}{BOLD}╔══════════════════════════════════════╗
║         Claude Chatbot  🤖           ║
╚══════════════════════════════════════╝{RESET}
{GRAY}Perintah: /reset  /history  /help  /keluar{RESET}
""")

def print_help():
    print(f"""
{YELLOW}Perintah yang tersedia:{RESET}
  {BOLD}/reset{RESET}    — Hapus history percakapan
  {BOLD}/history{RESET}  — Tampilkan history percakapan
  {BOLD}/help{RESET}     — Tampilkan perintah ini
  {BOLD}/keluar{RESET}   — Keluar dari chatbot
""")

def print_history():
    if not history:
        print(f"{GRAY}Belum ada history.{RESET}\n")
        return
    print(f"\n{YELLOW}── History Percakapan ──{RESET}")
    for msg in history:
        role  = f"{CYAN}Kamu{RESET}" if msg["role"] == "user" else f"{GREEN}Claude{RESET}"
        print(f"{role}: {msg['content']}")
    print()

# ── Kirim pesan ke Claude ───────────────────────────────────────
def chat(user_input: str) -> str:
    history.append({"role": "user", "content": user_input})

    print(f"{GRAY}Claude sedang mengetik...{RESET}", end="\r")

    try:
        response = client.messages.create(
            model="claude-sonnet-4-5",
            max_tokens=1024,
            system="Kamu adalah asisten yang helpful dan ramah. Jawab dengan jelas dan natural.",
            messages=history
        )
        reply = response.content[0].text
        history.append({"role": "assistant", "content": reply})
        save_history()
        return reply

    except anthropic.AuthenticationError:
        history.pop()
        return f"{RED}❌ API key tidak valid. Cek kembali API key kamu.{RESET}"
    except anthropic.RateLimitError:
        history.pop()
        return f"{RED}❌ Rate limit tercapai. Tunggu sebentar lalu coba lagi.{RESET}"
    except anthropic.APIError as e:
        history.pop()
        return f"{RED}❌ API error: {e}{RESET}"

# ── Main loop ───────────────────────────────────────────────────
def main():
    global history
    history = load_history()

    print_banner()

    if history:
        print(f"{GRAY}📂 Melanjutkan percakapan sebelumnya ({len(history)//2} pesan). Ketik /reset untuk mulai baru.{RESET}\n")

    while True:
        try:
            user_input = input(f"{CYAN}{BOLD}Kamu:{RESET} ").strip()
        except KeyboardInterrupt:
            print(f"\n{YELLOW}Sampai jumpa! 👋{RESET}")
            break

        if not user_input:
            continue

        # Handle commands
        if user_input.lower() in ("/keluar", "keluar"):
            print(f"{YELLOW}Sampai jumpa! 👋{RESET}")
            break
        elif user_input.lower() == "/reset":
            history = []
            save_history()
            print(f"{GREEN}✅ History dihapus. Percakapan baru dimulai.\n{RESET}")
            continue
        elif user_input.lower() == "/history":
            print_history()
            continue
        elif user_input.lower() == "/help":
            print_help()
            continue

        reply = chat(user_input)
        timestamp = datetime.now().strftime("%H:%M")
        print(f"\033[K{GREEN}{BOLD}Claude{RESET} {GRAY}[{timestamp}]{RESET}: {reply}\n")

if __name__ == "__main__":
    main()