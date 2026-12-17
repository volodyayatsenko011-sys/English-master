// ===== Акаунт і синхронізація прогресу (Supabase, без додаткових бібліотек) =====
// Працює через REST API Supabase: Auth (/auth/v1) і таблицю progress (/rest/v1).
// Локальне сховище лишається основним: сайт працює і без інтернету,
// а при вході дані з пристрою і з хмари об'єднуються.

import { useSyncExternalStore } from 'react';
import { SUPABASE_URL, SUPABASE_ANON_KEY, cloudEnabled } from '../config';
import { store, fresh, type UserData } from './store';
import { t } from '../i18n';

interface Session { access_token: string; refresh_token: string; expires_at: number; user: { id: string; email: string } }
export interface CloudState {
  enabled: boolean;
  user: { id: string; email: string } | null;
  status: 'idle' | 'syncing' | 'ok' | 'error' | 'offline';
  lastSync: string | null;
  message: string;
  recovery: boolean; // користувач прийшов за посиланням відновлення пароля
}

const KEY = 'english-master-session';
let session: Session | null = null;
let state: CloudState = { enabled: cloudEnabled(), user: null, status: 'idle', lastSync: null, message: '', recovery: false };
const subs = new Set<() => void>();
const set = (p: Partial<CloudState>) => { state = { ...state, ...p }; subs.forEach(f => f()); };

export const cloud = {
  get: () => state,
  subscribe(f: () => void) { subs.add(f); return () => { subs.delete(f); }; },
};
export const useCloud = () => useSyncExternalStore(cloud.subscribe, cloud.get, cloud.get);

/** Функції, які викликаються після кожного успішного збереження в хмару (наприклад, рейтинг). */
const afterPush = new Set<() => void>();
export const onPushed = (f: () => void) => { afterPush.add(f); return () => { afterPush.delete(f); }; };
const notifyPushed = () => afterPush.forEach(f => { try { f(); } catch { /* */ } });

// ---------------- HTTP ----------------
class ApiError extends Error {}

export async function api(path: string, init: RequestInit & { auth?: boolean } = {}) {
  const headers: Record<string, string> = { apikey: SUPABASE_ANON_KEY, 'Content-Type': 'application/json', ...(init.headers as Record<string, string>) };
  if (init.auth) headers.Authorization = `Bearer ${(await token()) ?? ''}`;
  const res = await fetch(SUPABASE_URL + path, { ...init, headers });
  const text = await res.text();
  const body = text ? JSON.parse(text) : null;
  if (!res.ok) throw new ApiError(humanError(body, res.status));
  return body;
}

function humanError(body: { msg?: string; error_description?: string; message?: string; error_code?: string; code?: string } | null, status: number) {
  const raw = (body?.msg || body?.error_description || body?.message || '').toLowerCase();
  const code = body?.error_code || body?.code || '';
  if (code === 'invalid_credentials' || raw.includes('invalid login')) return t('cloud.nepravylnyi_email_abo_parol');
  if (code === 'email_not_confirmed' || raw.includes('not confirmed')) return t('cloud.pidtverdy_email_vidkryi_lyst');
  if (code === 'user_already_exists' || raw.includes('already registered')) return t('cloud.takyi_email_uzhe_zareiestrovano');
  if (code === 'weak_password' || raw.includes('password should')) return t('cloud.parol_zanadto_prostyi_shchonaimenshe');
  if (raw.includes('rate limit') || status === 429) return t('cloud.zabahato_sprob_zachekai_khvylynu');
  if (raw.includes('invalid') && raw.includes('email')) return t('cloud.perevir_pravylnist_email');
  return body?.msg || body?.error_description || body?.message || t('cloud.pomylka_servera', { status: status });
}

// ---------------- Сесія ----------------
function saveSession(s: Session | null) {
  session = s;
  try { if (s) localStorage.setItem(KEY, JSON.stringify(s)); else localStorage.removeItem(KEY); } catch { /* */ }
  set({ user: s ? s.user : null });
}

function fromAuthResponse(r: { access_token: string; refresh_token: string; expires_in: number; expires_at?: number; user: { id: string; email: string } }): Session {
  return { access_token: r.access_token, refresh_token: r.refresh_token, expires_at: r.expires_at ?? Math.floor(Date.now() / 1000) + r.expires_in, user: { id: r.user.id, email: r.user.email } };
}

async function token(): Promise<string | null> {
  if (!session) return null;
  if (session.expires_at - 60 > Date.now() / 1000) return session.access_token;
  try {
    const r = await fetch(`${SUPABASE_URL}/auth/v1/token?grant_type=refresh_token`, {
      method: 'POST', headers: { apikey: SUPABASE_ANON_KEY, 'Content-Type': 'application/json' },
      body: JSON.stringify({ refresh_token: session.refresh_token }),
    });
    if (r.status === 400 || r.status === 401) { saveSession(null); return null; } // сесію відкликано
    if (!r.ok) return session.access_token;
    saveSession(fromAuthResponse(await r.json()));
    return session!.access_token;
  } catch { return session.access_token; } // немає інтернету — спробуємо пізніше
}

// ---------------- Дії користувача ----------------
export async function signIn(email: string, password: string) {
  const r = await api('/auth/v1/token?grant_type=password', { method: 'POST', body: JSON.stringify({ email: email.trim(), password }) });
  saveSession(fromAuthResponse(r));
  await sync();
}

/** Повертає true, якщо вхід виконано одразу, false — якщо треба підтвердити email. */
export async function signUp(email: string, password: string): Promise<boolean> {
  const r = await api(`/auth/v1/signup?redirect_to=${encodeURIComponent(location.origin + '/progress')}`, { method: 'POST', body: JSON.stringify({ email: email.trim(), password }) });
  if (r?.access_token) { saveSession(fromAuthResponse(r)); await sync(); return true; }
  return false;
}

export async function sendRecovery(email: string) {
  await api(`/auth/v1/recover?redirect_to=${encodeURIComponent(location.origin + '/progress')}`, { method: 'POST', body: JSON.stringify({ email: email.trim() }) });
}

export async function setNewPassword(password: string) {
  await api('/auth/v1/user', { method: 'PUT', auth: true, body: JSON.stringify({ password }) });
  set({ recovery: false, message: t('cloud.parol_zmineno') });
}

export async function signOut() {
  try { await api('/auth/v1/logout', { method: 'POST', auth: true }); } catch { /* вже недійсна */ }
  saveSession(null);
  set({ status: 'idle', lastSync: null, message: '' });
}

// ---------------- Об'єднання даних з двох пристроїв ----------------
const later = (a?: string, b?: string) => ((a ?? '') >= (b ?? '') ? a : b);

export function merge(a: UserData, b: UserData): UserData {
  const out: UserData = { ...fresh(), ...a };
  const newer = (a.updatedAt ?? '') >= (b.updatedAt ?? '') ? a : b;
  out.createdAt = a.createdAt < b.createdAt ? a.createdAt : b.createdAt;
  out.updatedAt = later(a.updatedAt, b.updatedAt);
  out.settings = { ...newer.settings };
  // мова: перемагає та, яку змінили пізніше (незалежно від того, де новіший прогрес)
  const la = a.settings?.langAt ?? '', lb = b.settings?.langAt ?? '';
  const langSrc = la || lb ? (la >= lb ? a : b) : newer;
  if (langSrc.settings?.lang) { out.settings.lang = langSrc.settings.lang; out.settings.langAt = langSrc.settings.langAt; }

  out.lessons = { ...b.lessons };
  for (const [k, v] of Object.entries(a.lessons)) {
    const o = out.lessons[k];
    if (!o || v.score / v.total > o.score / o.total || (v.score / v.total === o.score / o.total && v.at > o.at)) out.lessons[k] = v;
  }
  out.topics = { ...b.topics };
  for (const [k, v] of Object.entries(a.topics)) {
    const o = out.topics[k];
    out.topics[k] = o ? { right: Math.max(o.right, v.right), wrong: Math.max(o.wrong, v.wrong) } : v;
  }
  out.days = { ...b.days };
  for (const [k, v] of Object.entries(a.days)) {
    const o = out.days[k];
    if (!o) { out.days[k] = v; continue; }
    const m = { ...o } as Record<string, number>;
    for (const [f, n] of Object.entries(v)) m[f] = Math.max(m[f] ?? 0, n as number);
    out.days[k] = m as unknown as UserData['days'][string];
  }
  out.trophies = { ...(b.trophies ?? {}) };
  for (const [k, v] of Object.entries(a.trophies ?? {})) if (!out.trophies[k] || v < out.trophies[k]) out.trophies[k] = v;
  out.mistakes = { ...(b.mistakes ?? {}) };
  for (const [k, v] of Object.entries(a.mistakes ?? {})) { const o = out.mistakes[k]; out.mistakes[k] = !o || v.n > o.n ? v : o; }
  out.ai = { sessions: Math.max(a.ai?.sessions ?? 0, b.ai?.sessions ?? 0), best: Math.max(a.ai?.best ?? 0, b.ai?.best ?? 0) };
  if (a.game || b.game) {
    const ga = a.game ?? { nodes: {}, hearts: 5, heartsAt: '', runs: [] }, gb = b.game ?? { nodes: {}, hearts: 5, heartsAt: '', runs: [] };
    const nodes = { ...gb.nodes };
    for (const [k, v] of Object.entries(ga.nodes)) { const o = nodes[k]; nodes[k] = !o ? v : { stars: Math.max(o.stars, v.stars), best: Math.max(o.best, v.best), at: o.at > v.at ? o.at : v.at, runs: Math.max(o.runs, v.runs) }; }
    const later = (ga.heartsAt || '') >= (gb.heartsAt || '') ? ga : gb; // енергія — з пристрою, де вона змінювалась останньою
    out.game = { nodes, hearts: later.hearts, heartsAt: later.heartsAt, runs: [...new Set([...gb.runs, ...ga.runs])].slice(-200) };
  }
  out.claims = { ...(b.claims ?? {}) };
  for (const [k, v] of Object.entries(a.claims ?? {})) out.claims[k] = [...new Set([...(out.claims[k] ?? []), ...v])];
  out.words = { ...b.words };
  for (const [k, v] of Object.entries(a.words)) {
    const o = out.words[k];
    if (!o || v.box > o.box || (v.box === o.box && v.due > o.due)) out.words[k] = v;
    const w = out.words[k], miss = Math.max(v.miss ?? 0, o?.miss ?? 0), learned = [v.learned, o?.learned].filter(Boolean).sort()[0];
    if (miss || learned) out.words[k] = { ...w, ...(miss ? { miss } : {}), ...(learned ? { learned } : {}) };
  }
  if (a.vfav || b.vfav) {
    out.vfav = { ...(b.vfav ?? {}) };
    for (const [k, v] of Object.entries(a.vfav ?? {})) if (!out.vfav[k] || v.at > out.vfav[k].at) out.vfav[k] = v;
  }
  out.done = { ...b.done };
  for (const [k, v] of Object.entries(a.done)) out.done[k] = Math.max(v, out.done[k] ?? 0);

  const seenT = new Set<string>();
  out.tests = [...a.tests, ...b.tests].filter(tx => { const id = tx.id + tx.at; if (seenT.has(id)) return false; seenT.add(id); return true; })
    .sort((x, y) => (x.at < y.at ? 1 : -1)).slice(0, 100);
  const seenH = new Set<string>();
  out.history = [...a.history, ...b.history].filter(h => { const id = h.at + h.text; if (seenH.has(id)) return false; seenH.add(id); return true; })
    .sort((x, y) => (x.at < y.at ? 1 : -1)).slice(0, 300);
  out.placement = !a.placement ? b.placement : !b.placement ? a.placement : (a.placement.at > b.placement.at ? a.placement : b.placement);
  return out;
}

// ---------------- Синхронізація ----------------
let pushTimer: ReturnType<typeof setTimeout> | undefined;
let busy = false;
let applying = false;

async function pull(): Promise<UserData | null> {
  const rows = await api(`/rest/v1/progress?user_id=eq.${session!.user.id}&select=data`, { auth: true });
  return rows?.[0]?.data ?? null;
}

async function push(data: UserData) {
  await api('/rest/v1/progress?on_conflict=user_id', {
    method: 'POST', auth: true,
    headers: { Prefer: 'resolution=merge-duplicates,return=minimal' },
    body: JSON.stringify({ user_id: session!.user.id, data, updated_at: new Date().toISOString() }),
  });
}

/** Завантажити дані з хмари, об'єднати з локальними і зберегти назад. */
export async function sync() {
  if (!cloudEnabled() || !session || busy) return;
  if (typeof navigator !== 'undefined' && navigator.onLine === false) { set({ status: 'offline' }); return; }
  busy = true;
  set({ status: 'syncing' });
  try {
    const remote = await pull();
    const merged = remote ? merge(store.get(), remote) : store.get();
    applying = true;
    store.replace(merged);
    applying = false;
    await push(merged);
    set({ status: 'ok', lastSync: new Date().toISOString(), message: '' });
    notifyPushed();
  } catch (e) {
    applying = false;
    set({ status: 'error', message: e instanceof Error ? e.message : t('cloud.ne_vdalosia_synkhronizuvaty') });
  } finally { busy = false; }
}

/** Перезаписати хмару поточними даними (після «Скинути прогрес»). */
export async function overwriteCloud() {
  if (!cloudEnabled() || !session) return;
  try { await push(store.get()); set({ status: 'ok', lastSync: new Date().toISOString() }); }
  catch (e) { set({ status: 'error', message: e instanceof Error ? e.message : '' }); }
}

function schedulePush() {
  if (applying || !session) return;
  clearTimeout(pushTimer);
  pushTimer = setTimeout(async () => {
    if (!session || busy) return;
    try { await push(store.get()); set({ status: 'ok', lastSync: new Date().toISOString(), message: '' }); notifyPushed(); }
    catch { set({ status: navigator.onLine === false ? 'offline' : 'error' }); }
  }, 2500);
}

/** Обробка посилань з листів (підтвердження email, відновлення пароля): #access_token=… */
function consumeAuthRedirect() {
  const h = location.hash.slice(1);
  if (!h.includes('access_token=') && !h.includes('error_description=')) return;
  const p = new URLSearchParams(h);
  history.replaceState(null, '', location.pathname + location.search);
  if (p.get('error_description')) { set({ message: t('cloud.posylannia_z_lysta_nediisne') }); return; }
  saveSession({
    access_token: p.get('access_token')!, refresh_token: p.get('refresh_token') ?? '',
    expires_at: Number(p.get('expires_at')) || Math.floor(Date.now() / 1000) + Number(p.get('expires_in') || 3600),
    user: { id: '', email: '' },
  });
  set({ recovery: p.get('type') === 'recovery', message: p.get('type') === 'signup' ? t('cloud.email_pidtverdzheno_laskavo_prosymo') : '' });
  // Дізнаємося id та email користувача
  api('/auth/v1/user', { auth: true }).then(u => { saveSession({ ...session!, user: { id: u.id, email: u.email } }); return sync(); })
    .catch(() => saveSession(null));
}

/** Викликається один раз при старті застосунку (до роутера). */
export function initCloud() {
  if (!cloudEnabled()) return;
  consumeAuthRedirect();
  if (!session) {
    try { const s = localStorage.getItem(KEY); if (s) saveSession(JSON.parse(s)); } catch { /* */ }
    if (session) sync();
  }
  store.subscribe(schedulePush);
  addEventListener('online', () => sync());
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') sync(); });
}

/** Токен поточної сесії (для власних серверних функцій, напр. /api/teacher). */
export const accessToken = () => token();
