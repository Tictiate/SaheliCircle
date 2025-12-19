import "dotenv/config";
import express from "express";
import cors from "cors";
import fetch from "node-fetch";
import { z } from "zod";

const app = express();
app.use(express.json());
app.use(cors({
  origin: process.env.ALLOWED_ORIGIN?.split(",") ?? true,
  credentials: false,
}));

const OPENROUTER_URL = "https://openrouter.ai/api/v1/chat/completions";
const API_KEY = process.env.OPENROUTER_API_KEY!;
const DEFAULT_MODEL = "qwen/qwen-2.5-7b-instruct"; // good multilingual starter

const ChatSchema = z.object({
  messages: z.array(z.object({
    role: z.enum(["system","user","assistant"]),
    content: z.string()
  })),
  model: z.string().optional(),
  temperature: z.number().optional(),
  max_tokens: z.number().optional(),
  // optional metadata (good hygiene)
  user_id: z.string().optional(),
  locale: z.string().optional(),
});

app.post("/ai", async (req, res) => {
  const parsed = ChatSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.flatten() });
  }

  const { messages, model, temperature = 0.5, max_tokens = 500 } = parsed.data;

  try {
    const r = await fetch(OPENROUTER_URL, {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${API_KEY}`,
        "Content-Type": "application/json",
        // recommended by OpenRouter:
        "HTTP-Referer": "https://sahelicircle.app", // put your real domain later
        "X-Title": "SaheliCircle",
      },
      body: JSON.stringify({
        model: model ?? DEFAULT_MODEL,
        messages,
        temperature,
        max_tokens,
      })
    });

    if (!r.ok) {
      const text = await r.text();
      return res.status(r.status).json({ error: text });
    }

    type OpenRouterResponse = {
      choices?: Array<{ message?: { content?: string } }>;
      usage?: unknown;
    };
    const data = await r.json() as OpenRouterResponse;
    const reply = data?.choices?.[0]?.message?.content ?? "";
    const usage = data?.usage ?? null;

    return res.json({ reply, usage });
  } catch (e: any) {
    console.error(e);
    return res.status(500).json({ error: "server_error" });
  }
});

const port = Number(process.env.PORT ?? 3001);
app.listen(port, () => {
  console.log(`Saheli backend on http://localhost:${port}`);
});
