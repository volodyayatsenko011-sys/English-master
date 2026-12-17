// Логіка модуля «Всесвіт дієслів»: вправи з поясненням помилок, рівень опанування кожного дієслова.
import { VERBS, variants, type IrregularVerb, type VerbLevel, type VerbPattern } from '../data/verbs';
import type { Item } from '../components/Exercises';
import type { UserData } from './store';
import { lang, t } from '../i18n';
import { shuffle } from './util';

export const vTopic = (v: IrregularVerb) => `verb:${v.id}`;
export const meaning = (v: IrregularVerb) => v.mean[lang];
/** Переклад прикладу мовою інтерфейсу (в англійському інтерфейсі не потрібен). */
export const exampleTr = (v: IrregularVerb) => (lang === 'en' ? '' : v.ex[lang]);
export const forms = (v: IrregularVerb) => `${v.base} – ${v.past} – ${v.pp}`;

// ---------- опанування ----------
export type Mastery = 0 | 1 | 2 | 3; // 0 — не почато, 1 — вчиться, 2 — знає (≥3 правильних, ≥80%), 3 — майстер (≥6, ≥90%)
export function verbStat(d: UserData, v: IrregularVerb) {
  const s = d.topics[vTopic(v)] ?? { right: 0, wrong: 0 };
  const n = s.right + s.wrong;
  const acc = n ? s.right / n : 0;
  const m: Mastery = s.right >= 6 && acc >= 0.9 ? 3 : s.right >= 3 && acc >= 0.8 ? 2 : n ? 1 : 0;
  return { ...s, n, acc, m };
}
export const masteredCount = (d: UserData) => VERBS.filter(v => verbStat(d, v).m >= 2).length;

// ---------- пояснення помилок ----------
const AUX_V3 = new Set(['have', 'has', 'had', "'ve", 've', 'been', 'be', 'is', 'are', 'was', 'were', 'being', 'got', 'get']);
type Slot = 'V2' | 'V3';

function whyFor(v: IrregularVerb, slot: Slot): string {
  const base = t('verbs.why_forms', { base: v.base, past: v.past, pp: v.pp, group: v.pattern });
  return `${base} ${slot === 'V3' ? t('verbs.why_v3') : t('verbs.why_v2')}`;
}

/** Знаходить у прикладі форму V2/V3 і визначає, яка саме потрібна. */
function locate(v: IrregularVerb): { word: string; slot: Slot } | null {
  const tokens = v.ex.en.split(/(\s+)/);
  const clean = (s: string) => s.toLowerCase().replace(/[^a-z']/g, '');
  const p2 = variants(v.past).map(s => s.toLowerCase());
  const p3 = variants(v.pp).map(s => s.toLowerCase());
  const words = tokens.filter(x => x.trim());
  for (let i = 0; i < words.length; i++) {
    const w = clean(words[i]);
    const prev = clean(words[i - 1] ?? '');
    const is2 = p2.includes(w), is3 = p3.includes(w);
    if (!is2 && !is3) continue;
    if (is3 && (!is2 || AUX_V3.has(prev) || words[i - 1]?.endsWith("'ve"))) return { word: w, slot: 'V3' };
    if (is2) return { word: w, slot: 'V2' };
  }
  return null;
}

const NO_ALT = new Set(['be', 'bear']);
const blank = (s: string, w: string, by: string) => s.replace(new RegExp(`\\b${w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i'), by);
const regularWrong = (b: string) => (b.endsWith('e') ? b + 'd' : /[^aeiou]y$/.test(b) ? b.slice(0, -1) + 'ied' : b + 'ed');

// ---------- генератори вправ ----------
/** Впиши V2 або V3. */
export function formItem(v: IrregularVerb, slot?: Slot): Item {
  const s: Slot = slot ?? (Math.random() < 0.5 ? 'V2' : 'V3');
  const q = s === 'V2' ? `${v.base} — ___ — ${v.pp}` : `${v.base} — ${v.past} — ___`;
  return { t: 'gap', q, a: variants(s === 'V2' ? v.past : v.pp), why: whyFor(v, s), tr: `${meaning(v)} · ${s === 'V2' ? 'Past Simple (V2)' : 'Past Participle (V3)'}`, topic: vTopic(v) };
}

/** Обери правильну форму в реченні. */
export function choiceItem(v: IrregularVerb): Item | null {
  const at = locate(v);
  if (!at) return null;
  const right = at.word;
  const other = at.slot === 'V2' ? variants(v.pp)[0] : variants(v.past)[0];
  const okSet = variants(at.slot === 'V2' ? v.past : v.pp).map(x => x.toLowerCase());
  const extra = v.id === 'be' ? [right === 'were' ? 'was' : 'were'] : [regularWrong(v.base)];
  const pool = [right, other.toLowerCase(), ...extra, v.base, v.base + 's'].filter(x => x === right || (v.id === 'be' ? true : !okSet.includes(x)));
  const opts = [...new Set(pool)].slice(0, 4);
  const o = shuffle(opts);
  return { t: 'choice', q: blank(v.ex.en, right, `___ (${v.base})`), o, a: o.indexOf(right), why: whyFor(v, at.slot), tr: exampleTr(v) || undefined, topic: vTopic(v) };
}

/** Знайди й виправ помилку у формі дієслова. */
export function fixItem(v: IrregularVerb): Item | null {
  const at = locate(v);
  if (!at) return null;
  const alt = at.slot === 'V2' ? variants(v.pp)[0] : variants(v.past)[0];
  const okSet = variants(at.slot === 'V2' ? v.past : v.pp).map(x => x.toLowerCase());
  const wrongForm = [alt, regularWrong(v.base), v.base].find(x => !okSet.includes(x.toLowerCase()));
  if (!wrongForm) return null;
  const wrong = blank(v.ex.en, at.word, wrongForm);
  if (wrong === v.ex.en) return null;
  // be (was/were) і bear (born/borne) — варіанти залежать від особи чи значення, тож приймаємо лише форму з прикладу
  const alts = NO_ALT.has(v.id) ? [] : variants(at.slot === 'V2' ? v.past : v.pp).map(f => blank(v.ex.en, at.word, f));
  return { t: 'fix', wrong, a: [...new Set([v.ex.en, ...alts])], why: whyFor(v, at.slot), topic: vTopic(v) };
}

export type VerbMode = 'forms' | 'sentences' | 'fix' | 'mixed' | 'weak';
export interface VerbFilter { level: VerbLevel | 'all'; pattern: VerbPattern | 'all' }

/** Добирає дієслова: спершу ті, що ще не опановані, потім — давно не треновані випадково. */
export function pickVerbs(d: UserData, f: VerbFilter, n: number, mode: VerbMode) {
  let pool = VERBS.filter(v => (f.level === 'all' || v.level === f.level) && (f.pattern === 'all' || v.pattern === f.pattern));
  if (mode === 'weak') pool = pool.filter(v => { const s = verbStat(d, v); return s.n > 0 && s.m < 2; });
  const ranked = shuffle(pool).sort((a, b) => verbStat(d, a).m - verbStat(d, b).m);
  return ranked.slice(0, n);
}

export function makeSet(d: UserData, mode: VerbMode, f: VerbFilter): Item[] {
  const n = mode === 'mixed' || mode === 'weak' ? 15 : mode === 'forms' ? 12 : 10;
  const verbs = pickVerbs(d, f, mode === 'forms' ? n : n + 6, mode);
  const out: Item[] = [];
  for (const v of verbs) {
    let it: Item | null = null;
    if (mode === 'forms') it = formItem(v);
    else if (mode === 'sentences') it = choiceItem(v);
    else if (mode === 'fix') it = fixItem(v);
    else { const r = out.length % 3; it = r === 0 ? formItem(v) : r === 1 ? (choiceItem(v) ?? formItem(v)) : (fixItem(v) ?? formItem(v)); }
    if (it) out.push(it);
    if (out.length >= n) break;
  }
  return out;
}
