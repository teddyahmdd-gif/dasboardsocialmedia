import os
from datetime import datetime, timezone
from typing import Literal, Optional

from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException, Query, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import PlainTextResponse
from pydantic import BaseModel

load_dotenv()

app = FastAPI(title="SocialPulse Backend", version="1.0.0")

# Izinkan frontend dashboard mengakses API ini
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

IG_VERIFY_TOKEN = os.getenv("IG_VERIFY_TOKEN", "socialpulse_verify")
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY", "")
SUPABASE_URL = os.getenv("SUPABASE_URL", "")
SUPABASE_KEY = os.getenv("SUPABASE_KEY", "")

# Penyimpanan sementara di memori jika Supabase belum dikonfigurasi
IN_MEMORY_COMMENTS: list[dict] = []


class CommentIn(BaseModel):
    platform: Literal["instagram", "tiktok"]
    username: str
    post_title: str
    comment: str
    likes: int = 0


def analyze_sentiment(text: str) -> Literal["positive", "neutral", "negative"]:
    """Klasifikasi sentimen menggunakan Gemini API (fallback ke rule sederhana jika key kosong)."""
    if GEMINI_API_KEY:
        try:
            from google import genai

            client = genai.Client(api_key=GEMINI_API_KEY)
            prompt = (
                "Klasifikasikan sentimen komentar media sosial berikut hanya dengan satu kata: "
                "positive, neutral, atau negative.\n\nKomentar: " + text
            )
            resp = client.models.generate_content(
                model="gemini-2.5-flash",
                contents=prompt,
            )
            label = (resp.text or "").strip().lower()
            if label in ("positive", "neutral", "negative"):
                return label  # type: ignore[return-value]
        except Exception:
            pass

    lower = text.lower()
    if any(w in lower for w in ["bagus", "suka", "keren", "mantap", "recommended", "jernih"]):
        return "positive"
    if any(w in lower for w in ["lama", "jelek", "gabisa", "rusak", "kecewa", "kurang"]):
        return "negative"
    return "neutral"


def save_comment(record: dict) -> dict:
    """Simpan komentar ke Supabase jika tersedia, atau ke memori lokal."""
    if SUPABASE_URL and SUPABASE_KEY and "your-project" not in SUPABASE_URL:
        try:
            from supabase import create_client

            sb = create_client(SUPABASE_URL, SUPABASE_KEY)
            res = sb.table("comments").insert(record).execute()
            if res.data:
                return res.data[0]
        except Exception:
            pass

    IN_MEMORY_COMMENTS.insert(0, record)
    return record


@app.get("/health")
def health():
    return {"status": "ok", "time": datetime.now(timezone.utc).isoformat()}


@app.get("/api/comments")
def list_comments(platform: Optional[str] = None):
    data = IN_MEMORY_COMMENTS
    if platform in ("instagram", "tiktok"):
        data = [c for c in data if c["platform"] == platform]
    return {"comments": data}


@app.post("/api/comments/ingest")
def ingest_comment(payload: CommentIn):
    """Endpoint manual/polling (misalnya dari worker TikTok) untuk memasukkan komentar baru."""
    sentiment = analyze_sentiment(payload.comment)
    record = {
        "id": f"{payload.platform[:2]}-{int(datetime.now(timezone.utc).timestamp() * 1000)}",
        "platform": payload.platform,
        "username": payload.username,
        "post_title": payload.post_title,
        "comment": payload.comment,
        "sentiment": sentiment,
        "likes": payload.likes,
        "replied": False,
        "reply_text": "",
        "created_at": datetime.now(timezone.utc).isoformat(),
    }
    saved = save_comment(record)
    return {"status": "saved", "data": saved}


@app.get("/webhooks/instagram")
def verify_instagram_webhook(
    hub_mode: str = Query(alias="hub.mode"),
    hub_verify_token: str = Query(alias="hub.verify_token"),
    hub_challenge: str = Query(alias="hub.challenge"),
):
    """Verifikasi Webhook oleh Meta saat pertama kali mendaftarkan URL."""
    if hub_mode == "subscribe" and hub_verify_token == IG_VERIFY_TOKEN:
        return PlainTextResponse(content=hub_challenge, status_code=200)
    raise HTTPException(status_code=403, detail="Verification token mismatch")


@app.post("/webhooks/instagram")
async def receive_instagram_webhook(request: Request):
    """Menerima event komentar baru secara realtime dari Instagram Graph API."""
    body = await request.json()
    for entry in body.get("entry", []):
        for change in entry.get("changes", []):
            if change.get("field") == "comments":
                val = change.get("value", {})
                text = val.get("text", "")
                username = val.get("from", {}).get("username", "@unknown")
                if text:
                    record = {
                        "id": f"ig-{val.get('id', int(datetime.now(timezone.utc).timestamp()))}",
                        "platform": "instagram",
                        "username": f"@{username}" if not username.startswith("@") else username,
                        "post_title": f"IG Media {val.get('media', {}).get('id', '-')}",
                        "comment": text,
                        "sentiment": analyze_sentiment(text),
                        "likes": 0,
                        "replied": False,
                        "reply_text": "",
                        "created_at": datetime.now(timezone.utc).isoformat(),
                    }
                    save_comment(record)
    return {"status": "received"}
