// ===== Тижневі ліги та рейтинг =====
// Таблиці Supabase: league_members (XP за тиждень у лізі) і players (загальний рейтинг).
// Тиждень починається в понеділок. Після тижня: топ-3 ліги піднімаються вище,
// останні 3 (якщо в лізі ≥ 10 учасників) опускаються нижче.

import { api, cloud, onPushed } from './cloud';
import { store, today, type UserData } from './store';
import { streak, totalXp } from './progress';
import { t } from '../i18n';

export const LEAGUES = [
  { name: t('league.bronzova'), color: '#c2783f', bg: 'from-[#8a4f24] to-[#c2783f]' },
  { name: t('league.sribna'), color: '#9aa7b8', bg: 'from-[#5f6b7c] to-[#b6c2d1]' },
  { name: t('league.zolota'), color: '#e0a72e', bg: 'from-[#a8741a] to-[#f2c14e]' },
  { name: t('league.sapfirova'), color: '#3b82f6', bg: 'from-[#1e3a8a] to-[#3b82f6]' },
  { name: t('league.diamantova'), color: '#22d3ee', bg: 'from-[#5b21b6] to-[#22d3ee]' },
];
export const PROMOTE = 3;   // скільки підвищується
export const DEMOTE = 3;    // скільки знижується
export const MIN_FOR_DEMOTE = 10;
export const MAX_WEEK_XP = 20000; // захист від неправдоподібних значень (також є в базі)

/** Понеділок поточного тижня (локальна дата YYYY-MM-DD). */
export function weekStart(d = new Date()): string {
  const x = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  x.setDate(x.getDate() - ((x.getDay() + 6) % 7));
  return today(x);
}
export function prevWeekStart(): string {
  const x = new Date(weekStart() + 'T00:00:00');
  x.setDate(x.getDate() - 7);
  return today(x);
}
/** Кінець тижня — наступний понеділок 00:00 за локальним часом. */
export function weekEnd(): Date {
  const x = new Date(weekStart() + 'T00:00:00');
  x.setDate(x.getDate() + 7);
  return x;
}

export function weekXp(d: UserData): number {
  const from = weekStart(), to = today();
  return Math.min(MAX_WEEK_XP, Object.entries(d.days).filter(([k]) => k >= from && k <= to).reduce((a, [, v]) => a + v.xp, 0));
}

export function displayName(d: UserData, email?: string) {
  const n = d.settings.name.trim();
  if (n) return n.slice(0, 30);
  return email ? email.split('@')[0].slice(0, 20) : t('league.uchen');
}

export interface Row { user_id: string; name: string; xp: number }
export interface PlayerRow { user_id: string; name: string; total_xp: number; streak: number }

let myLeague: number | null = null;
/** Ліга користувача цього тижня (якщо вже завантажена). */
export const currentLeague = () => (myWeek === weekStart() ? myLeague : null);
let myWeek = '';
let publishing = false;
let lastSent = '';

/** Визначає лігу користувача на цей тиждень (з урахуванням результату минулого тижня). */
async function ensureLeague(uid: string): Promise<number> {
  const w = weekStart();
  if (myLeague != null && myWeek === w) return myLeague;
  const mine = await api(`/rest/v1/league_members?user_id=eq.${uid}&week_start=eq.${w}&select=league`, { auth: true });
  if (mine?.[0]) { myLeague = mine[0].league; myWeek = w; return myLeague!; }

  let league = 0;
  const pw = prevWeekStart();
  const last = await api(`/rest/v1/league_members?user_id=eq.${uid}&week_start=eq.${pw}&select=league,xp`, { auth: true });
  if (last?.[0]) {
    const L: number = last[0].league;
    const board: { user_id: string; xp: number }[] = await api(`/rest/v1/league_members?week_start=eq.${pw}&league=eq.${L}&select=user_id,xp&order=xp.desc`, { auth: true });
    const rank = board.findIndex(r => r.user_id === uid) + 1;
    league = L;
    if (rank > 0 && rank <= PROMOTE && last[0].xp > 0 && L < LEAGUES.length - 1) league = L + 1;
    else if (board.length >= MIN_FOR_DEMOTE && rank > board.length - DEMOTE && L > 0) league = L - 1;
  }
  myLeague = league; myWeek = w;
  return league;
}

/** Відправляє XP тижня і загальну статистику (викликається після синхронізації). */
export async function publishStats() {
  const c = cloud.get();
  if (!c.user?.id || publishing) return;
  const d = store.get();
  const name = displayName(d, c.user.email);
  const xp = weekXp(d);
  const key = `${weekStart()}|${xp}|${name}|${totalXp(d)}`;
  if (key === lastSent) return;
  publishing = true;
  try {
    const league = await ensureLeague(c.user.id);
    const now = new Date().toISOString();
    await api('/rest/v1/league_members?on_conflict=user_id,week_start', {
      method: 'POST', auth: true, headers: { Prefer: 'resolution=merge-duplicates,return=minimal' },
      body: JSON.stringify({ user_id: c.user.id, week_start: weekStart(), league, xp, name, updated_at: now }),
    });
    await api('/rest/v1/players?on_conflict=user_id', {
      method: 'POST', auth: true, headers: { Prefer: 'resolution=merge-duplicates,return=minimal' },
      body: JSON.stringify({ user_id: c.user.id, name, total_xp: totalXp(d), streak: streak(d), league, updated_at: now }),
    });
    lastSent = key;
  } finally { publishing = false; }
}

export async function loadLeague(): Promise<{ league: number; rows: Row[] }> {
  const c = cloud.get();
  await publishStats().catch(() => undefined);
  const league = await ensureLeague(c.user!.id);
  const rows: Row[] = await api(`/rest/v1/league_members?week_start=eq.${weekStart()}&league=eq.${league}&select=user_id,name,xp&order=xp.desc,updated_at.asc&limit=100`, { auth: true });
  return { league, rows };
}

export async function loadAllTime(): Promise<PlayerRow[]> {
  return api('/rest/v1/players?select=user_id,name,total_xp,streak&order=total_xp.desc&limit=100', { auth: true });
}

export function initLeague() {
  onPushed(() => { publishStats().catch(() => undefined); });
}
