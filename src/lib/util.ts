import { locale } from '../i18n';
// ===== Перевірка відповідей, озвучення, дрібні утиліти =====
import { store } from './store';

const CONTRACTIONS: [RegExp, string][] = [
  [/\bi'm\b/g, 'i am'], [/\byou're\b/g, 'you are'], [/\bwe're\b/g, 'we are'], [/\bthey're\b/g, 'they are'],
  [/\bhe's\b/g, 'he is'], [/\bshe's\b/g, 'she is'], [/\bit's\b/g, 'it is'], [/\bthat's\b/g, 'that is'],
  [/\bthere's\b/g, 'there is'], [/\bwhat's\b/g, 'what is'], [/\bwhere's\b/g, 'where is'],
  [/\bisn't\b/g, 'is not'], [/\baren't\b/g, 'are not'], [/\bwasn't\b/g, 'was not'], [/\bweren't\b/g, 'were not'],
  [/\bdon't\b/g, 'do not'], [/\bdoesn't\b/g, 'does not'], [/\bdidn't\b/g, 'did not'],
  [/\bcan't\b/g, 'cannot'], [/\bcan not\b/g, 'cannot'], [/\bwon't\b/g, 'will not'],
  [/\bhaven't\b/g, 'have not'], [/\bhasn't\b/g, 'has not'], [/\bi've\b/g, 'i have'], [/\bwe've\b/g, 'we have'],
  [/\byou've\b/g, 'you have'], [/\bthey've\b/g, 'they have'], [/\bi'll\b/g, 'i will'], [/\bi'd\b/g, 'i would'],
];

/** Нормалізація: регістр, апострофи, пробіли, кінцеві розділові знаки, скорочення. */
export function norm(s: string): string {
  let x = s.toLowerCase().replace(/[’‘`´]/g, "'").replace(/[“”]/g, '"')
    .replace(/[.!?,;:"]+/g, ' ').replace(/\s+/g, ' ').trim();
  for (const [re, to] of CONTRACTIONS) x = x.replace(re, to);
  return x;
}

export const same = (a: string, variants: string[]) => variants.some(v => norm(v) === norm(a));

export function shuffle<T>(arr: T[], seed?: number): T[] {
  const a = arr.slice();
  let s = seed ?? Math.floor(Math.random() * 1e9);
  const rnd = () => { s = (s * 9301 + 49297) % 233280; return s / 233280; };
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor((seed == null ? Math.random() : rnd()) * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function sample<T>(arr: T[], n: number): T[] { return shuffle(arr).slice(0, n); }

// ---------- озвучення (Web Speech API, працює в Safari після дотику) ----------
let voicesCache: SpeechSynthesisVoice[] = [];
function voices() {
  try {
    if (!voicesCache.length) voicesCache = window.speechSynthesis.getVoices();
  } catch { /* */ }
  return voicesCache;
}
try { window.speechSynthesis.onvoiceschanged = () => { voicesCache = window.speechSynthesis.getVoices(); }; } catch { /* */ }

export const canSpeak = () => typeof window !== 'undefined' && 'speechSynthesis' in window;

export function speak(text: string, opts: { rate?: number; pitch?: number; accent?: string; onEnd?: () => void } = {}) {
  if (!canSpeak()) { opts.onEnd?.(); return; }
  try {
    const lang = opts.accent ?? store.get().settings.accent;
    const u = new SpeechSynthesisUtterance(text);
    u.lang = lang;
    const v = voices().find(v => v.lang.replace('_', '-') === lang) ?? voices().find(v => v.lang.startsWith('en'));
    if (v) u.voice = v;
    u.rate = opts.rate ?? 0.9;
    u.pitch = opts.pitch ?? 1;
    u.onend = () => opts.onEnd?.();
    u.onerror = () => opts.onEnd?.();
    window.speechSynthesis.speak(u);
  } catch { opts.onEnd?.(); }
}

export function stopSpeak() { try { window.speechSynthesis.cancel(); } catch { /* */ } }

/** Послідовне озвучення реплік діалогу різними голосами (висота тону). */
export function speakLines(lines: { s: string; en: string }[], onLine: (i: number) => void, rate = 0.9) {
  stopSpeak();
  const speakers = [...new Set(lines.map(l => l.s))];
  let i = 0;
  const next = () => {
    if (i >= lines.length) { onLine(-1); return; }
    onLine(i);
    const l = lines[i++];
    speak(l.en, { rate, pitch: speakers.indexOf(l.s) % 2 ? 0.8 : 1.15, onEnd: next });
  };
  next();
}

export const pct = (a: number, b: number) => (b ? Math.round((a / b) * 100) : 0);

export function fmtDate(iso: string) {
  const d = new Date(iso);
  return d.toLocaleDateString(locale, { day: 'numeric', month: 'short' }) + ', ' +
    d.toLocaleTimeString(locale, { hour: '2-digit', minute: '2-digit' });
}

/** Парсер компактного формату словника. */
export function cx(...c: (string | false | null | undefined)[]) { return c.filter(Boolean).join(' '); }
