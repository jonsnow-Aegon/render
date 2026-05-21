import express from "express";
import { handleUpdate, setWebhook, WEBHOOK_SECRET, BOT_TOKEN } from "./bot";

const app = express();
app.use(express.json({ limit: "25mb" }));

app.get("/", (_req, res) => {
  res.type("text/html").send(`<!doctype html>
<html><head><meta charset="utf-8"><title>Netflix Cookie Checker Bot</title></head>
<body style="font-family:system-ui;max-width:680px;margin:48px auto;padding:0 16px;color:#111">
<h1>🎬 Netflix Cookie Checker Bot</h1>
<p>Status: <b>online</b></p>
<p>Webhook endpoint: <code>/webhook</code></p>
<p>One-time setup (auto-runs on boot too): <a href="/setup">/setup</a></p>
<p>Bot token ending: <code>...${BOT_TOKEN.slice(-6)}</code></p>
</body></html>`);
});

app.get("/setup", async (req, res) => {
  const publicUrl =
    (req.query.url as string) ||
    process.env.PUBLIC_URL ||
    process.env.RENDER_EXTERNAL_URL ||
    `${req.protocol}://${req.get("host")}`;
  try {
    const result = await setWebhook(publicUrl);
    res.status(result.status).type("application/json").send(JSON.stringify(result, null, 2));
  } catch (e: any) {
    res.status(500).json({ ok: false, error: String(e?.message || e) });
  }
});

app.post("/webhook", (req, res) => {
  const secret = req.header("x-telegram-bot-api-secret-token") || "";
  if (secret !== WEBHOOK_SECRET) return res.status(403).send("forbidden");
  res.status(200).send("ok");
  // Process asynchronously so Telegram gets fast ack
  Promise.resolve()
    .then(() => handleUpdate(req.body))
    .catch((err) => console.error("handler error", err));
});

const PORT = Number(process.env.PORT) || 8080;
app.listen(PORT, async () => {
  console.log(`[bot] listening on :${PORT}`);
  const publicUrl = process.env.PUBLIC_URL || process.env.RENDER_EXTERNAL_URL;
  if (publicUrl) {
    try {
      const r = await setWebhook(publicUrl);
      console.log("[bot] setWebhook ->", r.status, r.target, r.body?.slice?.(0, 200));
    } catch (e: any) {
      console.error("[bot] setWebhook failed:", e?.message || e);
    }
  } else {
    console.log("[bot] no PUBLIC_URL/RENDER_EXTERNAL_URL set — visit /setup to register webhook.");
  }
});
