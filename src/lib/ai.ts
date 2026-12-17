// Клієнт AI-вчителя: запити лише до нашого сервера /api/teacher (ключ AI на сервері, не тут).
import { accessToken, cloud } from './cloud';
import { store, addXp, type UserData } from './store';
import { lang, t } from '../i18n';
import { currentLevel, weakTopics, lessonPassed } from './progress';
import { masteredCount } from './verbs';
import { LESSONS } from '../data/course';
import type { Exercise } from '../types';

export type AiMode = 'chat' | 'analyze' | 'exercises' | 'conversation' | 'feedback';
export interface Msg { role: 'user' | 'assistant'; content: string }
export interface Fix { wrong: string; right: string; explain: string; topic?: string; type?: string }
export interface Analysis { verdict: 'correct' | 'partly' | 'incorrect'; corrected: string; mistakes: Fix[]; examples: string[]; tip: string }
export interface Feedback { summary: string; score: number; strengths: string[]; mistakes: Fix[]; next: string[] }
export interface Usage { used: number; limit: number }

export class AiError extends Error {
  constructor(public code: string, public usage?: Usage, public http?: number) { super(code); }
  /** Людське повідомлення мовою інтерфейсу (+ технічний код, щоб помилку можна було діагностувати). */
  get text() {
    const k = `ai.err_${this.code}`;
    const s = t(k, this.usage ? { used: this.usage.used, limit: this.usage.limit } : undefined);
    const tag = ['signin', 'limit', 'network', 'bad_request'].includes(this.code) ? '' : ` [${this.code}${this.http ? ' · HTTP ' + this.http : ''}]`;
    return (s === k ? t('ai.err_upstream') : s) + tag;
  }
}

/** Рівень для адаптації пояснень: результат тесту рівня або прогрес кампанії. */
export function aiLevel(d: UserData): string {
  const lv = d.placement?.level ?? currentLevel(d);
  return /^(A0|A1|A2|B1|B2|C1|C2)$/.test(lv) ? lv : 'A1';
}

/** Що вчитель «пам'ятає» про учня — лише реальні дані профілю. */
export function profileSummary(d: UserData): string {
  const weak = weakTopics(d).slice(0, 4).map(w => `${w.topic!.title} (${Math.round(w.acc * 100)}%)`);
  const rec = Object.entries(d.mistakes ?? {}).sort((a, b) => b[1].n - a[1].n).slice(0, 5).map(([k, v]) => `${k} ×${v.n}`);
  const passed = LESSONS.filter(l => lessonPassed(d, l.id)).length;
  return [
    `campaign lessons passed: ${passed}/${LESSONS.length}`,
    weak.length ? `weak grammar topics: ${weak.join(', ')}` : '',
    rec.length ? `recurring mistakes: ${rec.join(', ')}` : '',
    `irregular verbs mastered: ${masteredCount(d)}`,
    d.placement ? `placement test: ${d.placement.level}` : '',
  ].filter(Boolean).join('; ');
}

export async function ask<T>(mode: AiMode, payload: Record<string, unknown>): Promise<{ data: T; usage: Usage }> {
  if (!cloud.get().user) throw new AiError('signin');
  const tok = await accessToken();
  if (!tok) throw new AiError('signin');
  const d = store.get();
  let res: Response;
  try {
    res = await fetch('/api/teacher', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${tok}` },
      body: JSON.stringify({ mode, lang, level: aiLevel(d), profile: profileSummary(d), ...payload }),
    });
  } catch { throw new AiError('network'); }
  let j: { ok?: boolean; error?: string; data?: T; usage?: Usage; used?: number; limit?: number } = {};
  // Не-JSON відповідь = збій самої серверної функції (а не AI): показуємо це чесно, з кодом HTTP
  try { j = await res.json(); } catch { throw new AiError(res.status === 404 ? 'not_deployed' : 'server', undefined, res.status); }
  if (!res.ok || !j.ok) throw new AiError(j.error ?? 'server', j.limit ? { used: j.used ?? 0, limit: j.limit } : undefined, res.status);
  return { data: j.data as T, usage: j.usage! };
}

// ---------- запис реальних навчальних дій ----------
/** Зберегти помилки з AI-аналізу як повторювані (за тегом теми). XP не нараховується. */
export function recordMistakes(fixes: Fix[]) {
  const list = fixes.filter(f => f.topic || f.type);
  if (!list.length) return;
  store.update(d => {
    d.mistakes = d.mistakes ?? {};
    for (const f of list) {
      const key = (f.topic || f.type || '').toLowerCase().slice(0, 60);
      const o = d.mistakes[key] ?? { n: 0, last: '', wrong: '', right: '' };
      d.mistakes[key] = { n: o.n + 1, last: new Date().toISOString(), wrong: f.wrong, right: f.right };
    }
  });
}

/** Завершена розмова: XP лише якщо учень справді говорив (≥4 репліки) і сервер повернув оцінку. */
export const MIN_TURNS = 4;
export function finishConversation(title: string, userTurns: number, fb: Feedback): number {
  if (userTurns < MIN_TURNS) return 0;
  const xp = 10 + Math.round(fb.score / 10); // 10–20 XP
  store.update(d => {
    addXp(d, xp, 0, { ai: 1 });
    d.ai = { sessions: (d.ai?.sessions ?? 0) + 1, best: Math.max(d.ai?.best ?? 0, fb.score) };
    d.history.unshift({ at: new Date().toISOString(), text: t('ai.history_talk', { title, score: fb.score }) });
  });
  recordMistakes(fb.mistakes);
  return xp;
}

/** AI-вправи у форматі застосунку (відповіді перевіряються локально Runner'ом → XP за правильні). */
export function toItems(ex: unknown[], topic: string): (Exercise & { topic?: string })[] {
  return (ex as Exercise[]).map(e => ({ ...e, topic: `ai:${topic.toLowerCase().slice(0, 40) || 'mixed'}` }));
}

// ---------- історія чату (лише на цьому пристрої) ----------
const CHAT_KEY = 'em-ai-chat';
export const loadChat = (): Msg[] => { try { return JSON.parse(localStorage.getItem(CHAT_KEY) || '[]').slice(-30); } catch { return []; } };
export const saveChat = (m: Msg[]) => { try { localStorage.setItem(CHAT_KEY, JSON.stringify(m.slice(-30))); } catch { /* */ } };
