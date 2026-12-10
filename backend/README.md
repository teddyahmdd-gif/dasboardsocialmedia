# SocialPulse Backend (FastAPI)

Backend ini bertugas menerima komentar secara realtime dari **Instagram Webhook** dan endpoint ingest (**TikTok**), menganalisis sentimen dengan **Gemini API**, lalu menyimpannya ke **Supabase** (atau memori sementara jika Supabase belum diisi).

## 1. Persiapan Lokal

```bash
cd backend
python -m venv venv
# Windows:
venv\Scripts\activate
# macOS/Linux:
# source venv/bin/activate

pip install -r requirements.txt
copy .env.example .env
```

Edit `.env` dan isi token yang Anda miliki.

## 2. Jalankan Server

```bash
uvicorn main:app --reload --port 8000
```

Cek di browser: `http://localhost:8000/health`

## 3. Menghubungkan Instagram Webhook (Realtime)

1. Deploy backend ini ke layanan gratis seperti **Render**, **Railway**, atau **Fly.io** agar punya URL HTTPS publik.
2. Di **Meta for Developers** (App Dashboard -> Webhooks -> Instagram):
   - Callback URL: `https://domain-anda.com/webhooks/instagram`
   - Verify Token: sama dengan `IG_VERIFY_TOKEN` di `.env`
   - Subscribe ke field `comments`.

## 4. Publikasi Frontend Dashboard

Upload folder `d:\Motion\social-comment-dashboard` (file `index.html`, `app.js`, `data.js`) ke **Netlify Drop** atau **Vercel** agar bisa diakses dari mana saja.
