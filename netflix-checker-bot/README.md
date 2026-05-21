# Netflix Cookie Checker — Telegram Bot (Render)

Standalone Node.js Express server. Deploys to Render in one click.

## Deploy to Render

1. Push this repo to GitHub.
2. On Render → **New + → Web Service** → connect the repo.
3. Render reads `render.yaml`:
   - **Build:** `npm install`
   - **Start:** `npm start`
   - **Runtime:** Node 20+
4. After the first deploy, open `https://<your-app>.onrender.com/setup` once
   to register the Telegram webhook. (The app also auto-registers on boot
   using `RENDER_EXTERNAL_URL`.)

## Endpoints

- `GET  /`               — health check
- `GET  /setup`          — (re)register Telegram webhook
- `POST /webhook`        — Telegram webhook receiver (secured by secret token)

## Env vars (optional)

- `BOT_TOKEN`         — override hardcoded bot token
- `WEBHOOK_SECRET`    — override hardcoded webhook secret
- `PUBLIC_URL`        — override auto-detected public URL
- `PORT`              — Render sets this automatically
