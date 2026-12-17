// Vercel Function: POST /api/teacher — AI English Teacher.
// Потрібні змінні середовища на Vercel: ANTHROPIC_API_KEY (обов'язково), AI_MODEL, AI_DAILY_LIMIT (необов'язково).
import { handleTeacher } from './_teacher';

interface Req { method?: string; headers: Record<string, string | string[] | undefined>; body?: unknown }
interface Res { status(code: number): Res; setHeader(k: string, v: string): void; json(body: unknown): void }

export default async function handler(req: Req, res: Res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') { res.status(405).json({ ok: false, error: 'method' }); return; }
  let body = req.body;
  if (typeof body === 'string') { try { body = JSON.parse(body); } catch { body = null; } }
  const auth = req.headers.authorization;
  const r = await handleTeacher(body, Array.isArray(auth) ? auth[0] : auth, (globalThis as unknown as { process: { env: Record<string, string | undefined> } }).process.env);
  res.status(r.status).json(r.json);
}
