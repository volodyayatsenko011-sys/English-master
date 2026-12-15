// ===== Ranked: виклики серверних функцій Supabase (supabase/ranked.sql) =====
// Усі рейтингові операції відбуваються на сервері: клієнт лише надсилає відповіді
// і показує результат. Правильні відповіді клієнт отримує тільки після здачі матчу.

import { api } from './cloud';
import { store, addXp } from './store';

export const RANK_KINDS: [string, string][] = [
  ['mixed', 'Змішаний'], ['grammar', 'Grammar Challenge'], ['vocabulary', 'Vocabulary Challenge'],
  ['listening', 'Listening Challenge'], ['reading', 'Reading Challenge'], ['construction', 'Sentence Construction'],
  ['error', 'Error Detection'], ['translation', 'Translation Challenge'],
];
export const kindLabel = (k: string) => RANK_KINDS.find(x => x[0] === k)?.[1] ?? k;

/** 9 рейтингових рангів (за ELO) + 3 глобальні титули (за місцем у світі). */
export const TIERS = [
  { name: 'BRONZE', min: 0, color: '#B87333', glow: '#7a4a22' },
  { name: 'SILVER', min: 1100, color: '#C9CED6', glow: '#6b7280' },
  { name: 'GOLD', min: 1250, color: '#D4AF37', glow: '#8a6d16' },
  { name: 'PLATINUM', min: 1400, color: '#8FE3D6', glow: '#2f7f73' },
  { name: 'DIAMOND', min: 1550, color: '#7CC4FF', glow: '#245d8f' },
  { name: 'MASTER', min: 1700, color: '#C084FC', glow: '#6b2fa0' },
  { name: 'GRANDMASTER', min: 1850, color: '#FF6B7A', glow: '#8f2532' },
  { name: 'ELITE', min: 2000, color: '#F5D77A', glow: '#a3821f' },
  { name: 'GLOBAL', min: 2150, color: '#FFFFFF', glow: '#D4AF37' },
];
export const TITLES = [
  { pos: 1, name: 'WORLD CHAMPION', sub: 'Абсолютний чемпіон світу', color: '#F5D77A' },
  { pos: 2, name: 'GLOBAL LEGENDS', sub: 'World Top 2', color: '#E5E7EB' },
  { pos: 3, name: 'GLOBAL ELITE', sub: 'World Top 3', color: '#D99A5B' },
];
export const tierOf = (elo: number) => { let t = 0; TIERS.forEach((x, i) => { if (elo >= x.min) t = i; }); return t; };
export const PVP_MIN = 1400;   // PvP відкривається з PLATINUM
export const BOT_MAX_TIER = 3; // рейтингові боти — до PLATINUM включно

export interface Player {
  user_id: string; name: string; elo: number; peak_elo: number; games: number; wins: number; losses: number; draws: number;
  pvp_games: number; stats: Record<string, { c: number; t: number }>; last_match_at: string | null;
}
export interface MatchHistoryItem { id: string; mode: 'bot' | 'pvp'; kind: string; at: string; delta: number; elo_after: number; result: 'win' | 'loss' | 'draw'; opponent: string; correct: number; n: number }
export interface Me {
  player: Player; tier: number; peak_tier: number; position: number | null;
  season: { id: number; name: string; starts_at: string; ends_at: string };
  bots_today: number; active_match: string | null;
  history: MatchHistoryItem[];
  seasons: { season_id: number; name: string; final_elo: number; position: number; title: string | null }[];
}
export interface Question { i: number; kind: string; format: 'choice' | 'text' | 'order'; prompt: string; context: string | null; audio: string | null; options: string[] | null }
export interface Opponent { name: string; is_bot: boolean; elo: number; tier: number; games?: number; wins?: number }
export interface ReviewItem { prompt: string; kind: string; given: string; ok: boolean; right: string; explanation: string }
export interface MatchState {
  match_id: string; mode: 'bot' | 'pvp'; status: 'pending' | 'active' | 'finished' | 'cancelled'; kind: string; n: number;
  time_limit_ms: number; started_at: string | null; deadline: string | null; server_now: string; submitted: boolean;
  opponent: Opponent; accepted: { me: boolean; opponent: boolean };
  questions: Question[] | null; result: 'win' | 'loss' | 'draw' | null;
  me: { correct: number; points: number; time_ms: number; delta: number; elo_before: number } | null;
  them: { correct: number; points: number; time_ms: number; delta: number | null } | null;
  review: ReviewItem[] | null; flags: string[];
}
export interface QueueState { state: 'idle' | 'searching' | 'found'; waited?: number; range?: number; match_id?: string; accept_until?: string; opponent?: Opponent }
export interface BoardRow { user_id: string; name: string; elo: number; games: number; wins: number; losses: number; draws: number; tier: number; peak_tier: number; position: number }
export interface Board {
  total: number; rows: BoardRow[];
  champions: { name: string; elo: number; since: string; until: string | null; season: string | null }[];
  seasons: { id: number; name: string; starts_at: string; ends_at: string; closed: boolean; podium: { position: number; name: string; elo: number; title: string | null }[] | null }[];
  me: { position: number | null; elo: number; games: number } | null;
}

const ERRORS: Record<string, string> = {
  not_authenticated: 'Увійди в акаунт, щоб грати рейтингові матчі.',
  pvp_locked: 'PvP відкривається з рангу PLATINUM (1400 ELO). Перемагай AI-ботів, щоб піднятися.',
  bots_not_ranked_at_this_tier: 'З рангу DIAMOND рейтингові матчі — лише проти реальних гравців. Боти доступні в Practice.',
  daily_bot_limit: 'Ліміт 30 рейтингових матчів з ботами на добу вичерпано. Спробуй Practice або PvP.',
  already_in_match: 'У тебе вже є активний матч.',
  match_not_active: 'Матч уже завершено.',
  already_submitted: 'Відповіді вже здано.',
  not_participant: 'Цей матч тобі недоступний.',
  not_enough_questions: 'Банк питань ще не завантажено на сервер (supabase/ranked_questions.sql).',
  banned: 'Доступ до рейтингових матчів обмежено.',
  bad_name: 'Ім\'я має містити від 1 до 30 символів.',
};

export function rankedError(e: unknown): string {
  const m = e instanceof Error ? e.message : String(e);
  for (const [k, v] of Object.entries(ERRORS)) if (m.includes(k)) return v;
  if (/could not find the function|PGRST202|404/i.test(m)) return 'Ranked ще не підключено на сервері: виконай supabase/ranked.sql у Supabase.';
  return m || 'Помилка сервера.';
}

const rpc = <T,>(fn: string, args: Record<string, unknown> = {}) =>
  api(`/rest/v1/rpc/${fn}`, { method: 'POST', auth: true, body: JSON.stringify(args) }) as Promise<T>;

export const ranked = {
  // повтор, якщо два перші запити одночасно створювали профіль гравця (duplicate key)
  me: () => rpc<Me>('rk_me').catch(e => /duplicate key/i.test(String(e?.message ?? e)) ? rpc<Me>('rk_me') : Promise.reject(e)),
  startBot: (kind: string) => rpc<{ match_id: string }>('rk_start_bot_match', { p_kind: kind }),
  state: (id: string) => rpc<MatchState>('rk_match_state', { p_match: id }),
  submit: (id: string, answers: string[]) => rpc<MatchState>('rk_submit', { p_match: id, p_answers: answers }),
  join: () => rpc<QueueState>('rk_queue_join'),
  poll: () => rpc<QueueState>('rk_queue_poll'),
  leave: () => rpc<void>('rk_queue_leave'),
  accept: (id: string, ok: boolean) => rpc<MatchState>('rk_accept', { p_match: id, p_accept: ok }),
  setName: (name: string) => rpc<void>('rk_set_name', { p_name: name }),
  board: (search = '', limit = 100, offset = 0) => rpc<Board>('rk_leaderboard', { p_search: search, p_limit: limit, p_offset: offset }),
};

/** XP і ELO незалежні: XP — за навчання (на пристрої), ELO — лише на сервері. */
export function awardMatchXp(correct: number, n: number, result: string | null, label: string) {
  const xp = correct * 2 + (result === 'win' ? 10 : 0);
  store.update(d => {
    addXp(d, xp, n, { ok: correct, ...(result ? { matches: 1, wins: result === 'win' ? 1 : 0 } : {}) });
    d.history.unshift({ at: new Date().toISOString(), text: `${label}: ${correct}/${n}${result === 'win' ? ' · перемога' : result === 'draw' ? ' · нічия' : result === 'loss' ? ' · поразка' : ''}` });
    if (d.history.length > 300) d.history.length = 300;
  });
  return xp;
}

export const decodeAudio = (b64: string | null) => {
  if (!b64) return '';
  try { return new TextDecoder().decode(Uint8Array.from(atob(b64), c => c.charCodeAt(0))); } catch { return ''; }
};
export const winRate = (p: { wins: number; games: number }) => (p.games ? Math.round((p.wins / p.games) * 100) : 0);
