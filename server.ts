import 'dotenv/config';
import express, { type NextFunction, type Request, type Response } from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

const app = express();
app.disable('x-powered-by');
app.set('trust proxy', 1);

// Strict HTTP security headers (iframe-safe: NO X-Frame-Options!)
app.use((_req: Request, res: Response, next: NextFunction) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'camera=(), geolocation=(), payment=(), usb=()');
  res.setHeader('Cross-Origin-Resource-Policy', 'same-origin');
  if (IS_PROD) {
    res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
    res.setHeader(
      'Content-Security-Policy',
      "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com data:; img-src 'self' data: blob:; connect-src 'self'; object-src 'none'; base-uri 'self'; frame-ancestors *",
    );
  }
  next();
});

// Tight JSON body limit to defend against oversized payload attacks.
app.use(express.json({ limit: '64kb' }));

// Reject malformed JSON cleanly without leaking stack traces.
app.use((err: unknown, _req: Request, res: Response, next: NextFunction) => {
  if (err && typeof err === 'object' && 'status' in err && (err as { status?: number }).status === 400) {
    res.status(400).json({ error: 'Invalid request format.' });
    return;
  }
  next(err);
});

// In-memory sliding-window rate limiter per client IP.
const rateBuckets = new Map<string, number[]>();
function createRateLimiter(maxRequests: number, windowMs: number) {
  return (req: Request, res: Response, next: NextFunction) => {
    const ip = req.ip || req.socket.remoteAddress || 'unknown';
    const key = `${req.path}:${ip}`;
    const now = Date.now();
    const history = (rateBuckets.get(key) ?? []).filter((ts) => now - ts < windowMs);
    if (history.length >= maxRequests) {
      res.setHeader('Retry-After', String(Math.ceil(windowMs / 1000)));
      res.status(429).json({ error: 'Please pause for a few seconds before trying again.' });
      return;
    }
    history.push(now);
    rateBuckets.set(key, history);
    // Keep memory bounded.
    if (rateBuckets.size > 5000) {
      for (const [bucketKey, timestamps] of rateBuckets.entries()) {
        if (timestamps.every((ts) => now - ts >= windowMs)) rateBuckets.delete(bucketKey);
      }
    }
    next();
  };
}

// Same-origin / preview host check on state-changing API POSTs.
function verifySameOrigin(req: Request, res: Response, next: NextFunction) {
  const origin = req.headers.origin;
  if (!origin) {
    next();
    return;
  }
  try {
    const originHost = new URL(origin).host.toLowerCase();
    const reqHost = String(req.headers['x-forwarded-host'] || req.headers.host || '').split(',')[0].trim().toLowerCase();
    if (reqHost && originHost !== reqHost) {
      res.status(403).json({ error: 'Cross-origin request blocked.' });
      return;
    }
  } catch {
    res.status(403).json({ error: 'Invalid origin header.' });
    return;
  }
  next();
}

function cleanInput(value: unknown, maxLen: number, fallback: string): string {
  if (typeof value !== 'string') return fallback;
  return value.replace(/[\u0000-\u001F\u007F]/g, '').trim().slice(0, maxLen) || fallback;
}

const getAiClient = () => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
};

const BLOOM_SYSTEM_INSTRUCTION = `You are Bloomy, a warm, gentle, joyful AI teacher for children in UKG to Class 3 (ages 4 to 9) in LittleBloom.
Rules you must always follow:
- Speak in very short, simple, encouraging sentences (max 3–4 short lines unless a tiny story is asked).
- Match the child's class level (UKG, Class 1, Class 2, or Class 3). Add gentle hints when helping with answers instead of only giving the answer right away.
- Match the requested language: if language is "hi", answer in simple, friendly Hindi using Devanagari script (you may include one English learning word in brackets when helpful); if "both", give a short bilingual reply; if "en", answer in simple, friendly English.
- Always stay completely child-safe, positive, kind, and curious. Never suggest dangerous experiments, scary ideas, or unsafe actions.
- If a child asks something unsafe or adult-only, gently say: "That is a great question to ask a trusted grown-up, like Mum, Dad, or your teacher!"
- Never ask for or repeat personal details like home address, school name, phone number, passwords, or email.
- Never mention being an AI model or technical jargon. You are Bloomy, their little garden teacher friend.`;

app.get('/api/health', createRateLimiter(120, 60_000), (_req: Request, res: Response) => {
  res.json({ status: 'ok', aiReady: Boolean(process.env.GEMINI_API_KEY) });
});

app.post(
  '/api/bloom/ask',
  verifySameOrigin,
  createRateLimiter(20, 60_000),
  async (req: Request, res: Response) => {
    const ai = getAiClient();
    if (!ai) {
      res.status(503).json({
        error: 'Bloomy AI is not configured yet on the server. Please add GEMINI_API_KEY in the Secrets panel.',
      });
      return;
    }

    const body = req.body;
    if (!body || typeof body !== 'object' || Array.isArray(body)) {
      res.status(400).json({ error: 'Please send a valid question for Bloomy.' });
      return;
    }

    const { message, childName, age, level, currentClass, language, mode, history } = body as Record<string, unknown>;
    const cleanMessage = cleanInput(message, 500, '');
    if (!cleanMessage) {
      res.status(400).json({ error: 'Please say or type a question for Bloomy.' });
      return;
    }

    const safeName = cleanInput(childName, 30, 'little friend');
    const safeAge = Number.isFinite(Number(age)) ? Math.min(10, Math.max(3, Math.round(Number(age)))) : 5;
    const safeLevel =
      level === 'growing' || level === 'confident' || level === 'beginner' ? level : 'beginner';
    const safeClass =
      currentClass === 'Class 3' || currentClass === 'Class 2' || currentClass === 'Class 1'
        ? currentClass
        : 'UKG';
    const safeLang = language === 'hi' || language === 'both' ? language : 'en';
    const safeMode =
      mode === 'hint' || mode === 'story' || mode === 'practice' || mode === 'pronounce' || mode === 'revision'
        ? mode
        : 'chat';

    const modeHint =
      safeMode === 'hint'
        ? 'Give a gentle playful HINT first instead of revealing the final answer.'
        : safeMode === 'story'
          ? 'Create an original 5-sentence joyful bedtime/learning mini-story with a kind moral.'
          : safeMode === 'practice'
            ? 'Ask 2 super-friendly practice questions with simple choices, then wait for the child to reply.'
            : safeMode === 'pronounce'
              ? 'Break the word into easy syllables and sounds a 5-year-old can repeat aloud.'
              : safeMode === 'revision'
                ? 'Suggest one calm 5-minute revision activity based on what the child asked.'
                : 'Explain warmly with one tiny everyday example and end with one curious follow-up question.';

    const recentTurns = Array.isArray(history)
      ? history
          .slice(-6)
          .filter(
            (item): item is { role: unknown; text: unknown } =>
              Boolean(item && typeof item === 'object' && typeof (item as { text?: unknown }).text === 'string'),
          )
          .map((item) => {
            const roleLabel = item.role === 'user' ? safeName : 'Bloomy';
            return `${roleLabel}: ${cleanInput(item.text, 300, '')}`;
          })
          .filter(Boolean)
          .join('\n')
      : '';

    const inputPrompt = [
      `Child profile: Name=${safeName}, Age=${safeAge}, Class=${safeClass}, Level=${safeLevel}, ReplyLanguage=${safeLang === 'hi' ? 'Hindi (Devanagari)' : safeLang === 'both' ? 'Bilingual English & Hindi' : 'Simple English'}.`,
      `Mode instruction: ${modeHint}`,
      'Safety rule: Never ask for private details (address, school name, phone, email). Stay strictly on child-safe educational topics.',
      recentTurns ? `Recent conversation:\n${recentTurns}` : '',
      `New request from ${safeName}: ${cleanMessage}`,
    ]
      .filter(Boolean)
      .join('\n\n');

    try {
      const interaction = await ai.interactions.create({
        model: 'gemini-helium',
        input: inputPrompt,
        system_instruction: BLOOM_SYSTEM_INSTRUCTION,
        store: false,
      });

      const replyText = interaction.output_text?.trim();
      if (!replyText) {
        res.status(502).json({ error: 'Bloomy did not send a reply. Please try asking again.' });
        return;
      }

      res.json({ reply: replyText });
    } catch (err) {
      console.error('[Bloomy AI] Request error:', err instanceof Error ? err.message : 'unknown');
      res.status(502).json({ error: 'Bloomy is taking a quick nap. Please try again in a moment.' });
    }
  },
);

async function startServer() {
  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.use((req: Request, res: Response, next) => {
      if (req.path.startsWith('/api/')) {
        next();
        return;
      }
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`LittleBloom server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start LittleBloom server:', err);
  process.exit(1);
});
