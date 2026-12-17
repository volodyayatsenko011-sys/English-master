// ===== AI English Teacher — серверна логіка (Vercel Function) =====
// Ключ AI зберігається ЛИШЕ в змінних середовища сервера (ANTHROPIC_API_KEY) і ніколи не потрапляє в браузер.
// Кожен запит: перевірка вхідних даних → перевірка входу (Supabase JWT) → денний ліміт (RPC ai_take_quota)
// → запит до Claude API → перевірка формату відповіді. Нічого не вигадується: без ключа сервер чесно відповідає 503.

export interface TeacherEnv {
  ANTHROPIC_API_KEY?: string;
  AI_MODEL?: string;        // за замовчуванням claude-haiku-5-5
  AI_DAILY_LIMIT?: string;  // запитів на користувача за день, за замовчуванням 40
  AI_API_BASE?: string;     // лише для тестів (локальний макет API)
  SUPABASE_URL?: string; VITE_SUPABASE_URL?: string;
  SUPABASE_ANON_KEY?: string; VITE_SUPABASE_ANON_KEY?: string;
}
type Fetch = typeof fetch;
export type Mode = 'chat' | 'analyze' | 'exercises' | 'conversation' | 'feedback';
export interface Reply { status: number; json: Record<string, unknown> }

const MODES: Mode[] = ['chat', 'analyze', 'exercises', 'conversation', 'feedback'];
const LANG_NAME = { uk: 'Ukrainian', ru: 'Russian', en: 'English' } as const;
const LEVELS = ['A0', 'A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
export const SCENARIOS: Record<string, string> = {
  cafe: 'ordering food and drinks in a café; you are the waiter',
  travel: 'checking in at a hotel and asking about the city; you are the receptionist',
  airport: 'at the airport check-in desk and security; you are the airline staff member',
  shopping: 'buying clothes in a shop; you are the shop assistant',
  doctor: 'a visit to the doctor about feeling unwell; you are the doctor',
  work: 'a job interview for a position the student chooses; you are the interviewer',
  meeting: 'a business meeting planning a project with a colleague; you are the colleague',
  university: 'talking to a university classmate about courses and exams; you are the classmate',
  smalltalk: 'small talk with a new neighbour about hobbies, weekends and plans; you are the neighbour',
  directions: 'asking for directions in a city; you are a local',
};

const PUBLIC_SUPABASE_URL = 'https://tgqscrrfczafvpvbrmkv.supabase.co';
const PUBLIC_SUPABASE_KEY = 'sb_publishable_J6ieOQbKV95MWqLPJwATiQ_dn-83n-y';

const err = (status: number, error: string, extra: Record<string, unknown> = {}): Reply => ({ status, json: { ok: false, error, ...extra } });
const str = (x: unknown, max: number) => (typeof x === 'string' ? x.slice(0, max) : '');

interface Msg { role: 'user' | 'assistant'; content: string }
interface Input { mode: Mode; lang: 'uk' | 'ru' | 'en'; level: string; profile: string; messages: Msg[]; text: string; context: string; topic: string; count: number; scenario: string }

/** Перевірка і обрізання вхідних даних (захист від зловживань і завеликих запитів). */
export function parseInput(body: unknown): Input | null {
  if (!body || typeof body !== 'object') return null;
  const b = body as Record<string, unknown>;
  if (!MODES.includes(b.mode as Mode)) return null;
  const lang = (['uk', 'ru', 'en'].includes(b.lang as string) ? b.lang : 'uk') as Input['lang'];
  const level = LEVELS.includes(b.level as string) ? (b.level as string) : 'A1';
  const raw = Array.isArray(b.messages) ? b.messages.slice(-20) : [];
  const messages: Msg[] = raw
    .filter((m): m is Msg => !!m && typeof m === 'object' && ((m as Msg).role === 'user' || (m as Msg).role === 'assistant'))
    .map(m => ({ role: m.role, content: str(m.content, 1500) }))
    .filter(m => m.content.trim());
  // Claude API: діалог має починатися з повідомлення користувача
  while (messages.length && messages[0].role !== 'user') messages.shift();
  const scenario = typeof b.scenario === 'string' && SCENARIOS[b.scenario] ? b.scenario : 'smalltalk';
  const count = Math.max(3, Math.min(10, Number(b.count) || 6));
  return { mode: b.mode as Mode, lang, level, profile: str(b.profile, 1500), messages, text: str(b.text, 2000), context: str(b.context, 600), topic: str(b.topic, 120), count, scenario };
}

function system(i: Input): string {
  const L = LANG_NAME[i.lang];
  const base = [
    `You are the AI English teacher inside ENGLISH MASTER, a learning app for speakers of Ukrainian and Russian.`,
    `The student's level is ${i.level} (CEFR). Adapt vocabulary, grammar and length to this level: A0–A1 very simple and short, B1–B2 moderate, C1–C2 rich and precise.`,
    `Write all explanations, instructions and feedback in ${L}. English examples, sentences and target words always stay in English.`,
    `Be accurate. If unsure, say so. Stay on the topic of learning English; politely steer other requests back to English learning.`,
    i.profile ? `What the app knows about the student (real progress data): ${i.profile}` : '',
  ].filter(Boolean).join('\n');
  switch (i.mode) {
    case 'chat':
      return `${base}\nAnswer the student's questions about English grammar, vocabulary, pronunciation and usage. Give clear rules, 2–4 examples with short translations into ${L}, and mention common mistakes when useful. Use short paragraphs and simple lists, no tables. Keep answers under 250 words unless asked for more.`;
    case 'analyze':
      return `${base}\nAnalyse the student's English answer. Find grammar, vocabulary, spelling, word-order and punctuation mistakes. Do not invent mistakes: if the text is correct, return an empty mistakes list.\nReturn ONLY JSON:\n{"verdict":"correct"|"partly"|"incorrect","corrected":"full corrected text in English","mistakes":[{"wrong":"exact fragment","right":"fixed fragment","type":"grammar"|"vocabulary"|"spelling"|"word_order"|"punctuation"|"style","topic":"short English grammar/vocabulary tag, e.g. present simple 3rd person -s","explain":"why it is wrong, in ${L}"}],"examples":["2-3 extra correct English examples of the rule"],"tip":"one short tip in ${L}"}`;
    case 'exercises':
      return `${base}\nCreate ${i.count} exercises for the topic "${i.topic || 'mixed revision'}" at level ${i.level}. Mix multiple choice and gap fill. Every exercise must have exactly one correct answer that a teacher would accept.\nReturn ONLY JSON:\n{"title":"short title in ${L}","exercises":[{"t":"choice","q":"English sentence with ___ or a question","o":["4 options"],"a":0,"why":"explanation in ${L}"},{"t":"gap","q":"English sentence with ___","a":["accepted answer","other accepted variant"],"why":"explanation in ${L}"}]}`;
    case 'conversation':
      return `${base}\nRole-play: ${SCENARIOS[i.scenario]}. Speak only English in the role, 1–3 short sentences, natural and friendly, matched to level ${i.level}. Ask a question to keep the conversation going. Do not stop to teach; just note real mistakes from the student's LAST message (max 2, only clear errors).\nReturn ONLY JSON: {"reply":"your line in English","corrections":[{"wrong":"fragment","right":"fix","explain":"very short, in ${L}"}]}`;
    case 'feedback':
      return `${base}\nThe role-play (${SCENARIOS[i.scenario]}) is over. Evaluate only the student's messages.\nReturn ONLY JSON: {"summary":"2-3 sentences in ${L}","score":0-100,"strengths":["in ${L}"],"mistakes":[{"wrong":"fragment","right":"fix","topic":"short English tag","explain":"in ${L}"}],"next":["1-3 topics to practise, in ${L}"]}`;
  }
}

function userContent(i: Input): Msg[] {
  if (i.mode === 'chat' || i.mode === 'conversation') {
    if (!i.messages.length) return [{ role: 'user', content: i.mode === 'conversation' ? '(The student is ready. Start the conversation with your first line.)' : 'Hello!' }];
    return i.messages;
  }
  if (i.mode === 'feedback') return [{ role: 'user', content: 'Conversation transcript:\n' + i.messages.map(m => `${m.role === 'user' ? 'STUDENT' : 'PARTNER'}: ${m.content}`).join('\n') }];
  if (i.mode === 'analyze') return [{ role: 'user', content: `${i.context ? `Task / context: ${i.context}\n` : ''}Student's answer:\n${i.text}` }];
  return [{ role: 'user', content: `Topic: ${i.topic || 'mixed revision'}. Level: ${i.level}. Number of exercises: ${i.count}.` }];
}

/** Дістає перший JSON-об'єкт із тексту відповіді моделі. */
export function extractJson(s: string): Record<string, unknown> | null {
  const a = s.indexOf('{'), b = s.lastIndexOf('}');
  if (a < 0 || b <= a) return null;
  try { const v = JSON.parse(s.slice(a, b + 1)); return v && typeof v === 'object' && !Array.isArray(v) ? v : null; } catch { return null; }
}

const arr = (x: unknown) => (Array.isArray(x) ? x : []);
const corrections = (x: unknown, n: number) => arr(x).slice(0, n).map(c => ({ wrong: str(c?.wrong, 200), right: str(c?.right, 200), explain: str(c?.explain, 400), topic: str(c?.topic, 80), type: str(c?.type, 20) })).filter(c => c.wrong || c.right);

/** Перевірка структури відповіді — у браузер іде лише валідний результат. */
export function validate(mode: Mode, text: string): Record<string, unknown> | null {
  if (mode === 'chat') return text.trim() ? { reply: text.trim().slice(0, 6000) } : null;
  const j = extractJson(text);
  if (!j) return null;
  if (mode === 'conversation') return typeof j.reply === 'string' && j.reply.trim() ? { reply: str(j.reply, 1200), corrections: corrections(j.corrections, 2) } : null;
  if (mode === 'analyze') {
    if (!['correct', 'partly', 'incorrect'].includes(j.verdict as string) || typeof j.corrected !== 'string') return null;
    return { verdict: j.verdict, corrected: str(j.corrected, 2500), mistakes: corrections(j.mistakes, 12), examples: arr(j.examples).slice(0, 4).map(e => str(e, 300)).filter(Boolean), tip: str(j.tip, 500) };
  }
  if (mode === 'feedback') {
    const score = Math.max(0, Math.min(100, Math.round(Number(j.score) || 0)));
    if (typeof j.summary !== 'string') return null;
    return { summary: str(j.summary, 1200), score, strengths: arr(j.strengths).slice(0, 4).map(s => str(s, 300)), mistakes: corrections(j.mistakes, 8), next: arr(j.next).slice(0, 3).map(s => str(s, 120)) };
  }
  // exercises: лише ті, що мають однозначну правильну відповідь
  const ex = arr(j.exercises).map(e => {
    if (e?.t === 'choice' && Array.isArray(e.o) && e.o.length >= 2 && e.o.length <= 5 && Number.isInteger(e.a) && e.a >= 0 && e.a < e.o.length && typeof e.q === 'string')
      return { t: 'choice', q: str(e.q, 300), o: e.o.map((o: unknown) => str(o, 120)), a: e.a, why: str(e.why, 500) };
    if (e?.t === 'gap' && typeof e.q === 'string' && e.q.includes('___') && Array.isArray(e.a) && e.a.length && e.a.every((x: unknown) => typeof x === 'string' && x.trim()))
      return { t: 'gap', q: str(e.q, 300), a: e.a.slice(0, 4).map((x: string) => x.slice(0, 80)), why: str(e.why, 500) };
    return null;
  }).filter(Boolean);
  return ex.length >= 2 ? { title: str(j.title, 120), exercises: ex.slice(0, 10) } : null;
}

const MAX_TOKENS: Record<Mode, number> = { chat: 900, analyze: 1200, exercises: 1800, conversation: 400, feedback: 900 };

export async function handleTeacher(body: unknown, authHeader: string | undefined, env: TeacherEnv, f: Fetch = fetch): Promise<Reply> {
  const input = parseInput(body);
  if (!input) return err(400, 'bad_request');
  if ((input.mode === 'analyze' && !input.text.trim()) || ((input.mode === 'feedback') && input.messages.filter(m => m.role === 'user').length < 2)) return err(400, 'bad_request');
  if (!env.ANTHROPIC_API_KEY) return err(503, 'not_configured');

  const sbUrl = (env.SUPABASE_URL || env.VITE_SUPABASE_URL || PUBLIC_SUPABASE_URL).replace(/\/+$/, '');
  const sbKey = env.SUPABASE_ANON_KEY || env.VITE_SUPABASE_ANON_KEY || PUBLIC_SUPABASE_KEY;
  const token = /^Bearer\s+(.+)$/i.exec(authHeader ?? '')?.[1];
  if (!token) return err(401, 'auth');

  // 1) хто це — перевіряє сам Supabase
  try {
    const u = await f(`${sbUrl}/auth/v1/user`, { headers: { apikey: sbKey, Authorization: `Bearer ${token}` } });
    if (!u.ok) return err(401, 'auth');
  } catch { return err(503, 'auth_unavailable'); }

  // 2) денний ліміт (рахується в базі від імені користувача; без SQL-функції сервіс не працює — щоб не було безлімітних витрат)
  const limit = Math.max(1, Math.min(500, Number(env.AI_DAILY_LIMIT) || 40));
  let used = 0;
  try {
    const q = await f(`${sbUrl}/rest/v1/rpc/ai_take_quota`, { method: 'POST', headers: { apikey: sbKey, Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' }, body: JSON.stringify({ p_limit: limit }) });
    if (!q.ok) return err(503, 'quota_setup');
    const r = await q.json() as { allowed?: boolean; used?: number };
    used = r.used ?? 0;
    if (!r.allowed) return err(429, 'limit', { used, limit });
  } catch { return err(503, 'quota_setup'); }

  // 3) запит до Claude API
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 28000);
  let text = '';
  try {
    const r = await f(`${(env.AI_API_BASE || 'https://api.anthropic.com').replace(/\/+$/, '')}/v1/messages`, {
      method: 'POST', signal: ctrl.signal,
      headers: { 'x-api-key': env.ANTHROPIC_API_KEY, 'anthropic-version': '2023-06-01', 'content-type': 'application/json' },
      body: JSON.stringify({ model: env.AI_MODEL || 'claude-haiku-5-5', max_tokens: MAX_TOKENS[input.mode], system: system(input), messages: userContent(input) }),
    });
    if (!r.ok) return err(502, r.status === 429 || r.status === 529 ? 'busy' : 'upstream', { upstream: r.status });
    const j = await r.json() as { content?: { type: string; text?: string }[] };
    text = (j.content ?? []).filter(c => c.type === 'text').map(c => c.text ?? '').join('');
  } catch (e) {
    return err(504, (e as Error)?.name === 'AbortError' ? 'timeout' : 'upstream');
  } finally { clearTimeout(timer); }

  const data = validate(input.mode, text);
  if (!data) return err(502, 'bad_output');
  return { status: 200, json: { ok: true, mode: input.mode, data, usage: { used, limit } } };
}
