// Vocabulary Universe: one view model for the original A0–A1 starter words (src/data/vocab.ts)
// and the Universe packs (src/content/vocab, loaded lazily so they don't weigh on the first page load).
import { useEffect, useState } from 'react';
import { lang } from '../i18n';
import { WORDS } from '../data/vocab';
import type { Level } from '../types';
import type { VocabCategory, Pos, Status, L3 } from '../content/types';
import { isLearned, today, type UserData } from './store';

export interface VItem {
  id: string; en: string; ipa: string; level: Level; cat: string;
  pos?: Pos;
  tr: string;                       // meaning in the interface language (EN UI: English definition / gloss)
  alt?: { uk: string; ru: string }; // both translations (Universe entries)
  def?: string;
  ex: { en: string; tr: string }[];
  senses: { def: string; tr: string; ex?: { en: string; tr: string } }[];
  syn: string[]; ant: string[]; family: string[]; coll: string[]; tags: string[];
  us?: string; gb?: string; plural?: string;
  status: Status; source: string; starter?: string; // starter = original A0–A1 category id
}
export interface Universe { items: VItem[]; byId: Map<string, VItem>; cats: VocabCategory[]; groups: Record<VocabCategory['group'], L3> }

export const L = (x: L3) => x[lang] ?? x.uk;
const pick = (uk: string, ru: string, en: string) => (lang === 'ru' ? ru : lang === 'en' ? en : uk);

let cache: Universe | null = null;
let pending: Promise<Universe> | null = null;

export function loadUniverse(): Promise<Universe> {
  if (cache) return Promise.resolve(cache);
  return (pending ??= import('../content/vocab').then(m => {
    const items: VItem[] = WORDS.map(w => ({
      id: w.id, en: w.en, ipa: w.ipa, level: w.level, cat: m.STARTER_MAP[w.cat] ?? 'everyday', starter: w.cat,
      tr: w.uk, ex: [{ en: w.ex[0], tr: w.ex[1] }], senses: [], syn: w.syn, ant: w.ant, family: [], coll: [], tags: [],
      status: 'published' as Status, source: m.SOURCE,
    }));
    for (const e of m.ENTRIES) items.push({
      id: e.id, en: e.en, ipa: e.ipa, level: e.level, cat: e.cat, pos: e.pos,
      tr: pick(e.uk, e.ru, e.def), alt: { uk: e.uk, ru: e.ru }, def: e.def,
      ex: e.ex.map(x => ({ en: x.en, tr: pick(x.uk, x.ru, '') })),
      senses: e.senses.map(s => ({ def: s.def, tr: pick(s.uk, s.ru, s.def), ex: s.ex && { en: s.ex.en, tr: pick(s.ex.uk, s.ex.ru, '') } })),
      syn: e.syn, ant: e.ant, family: e.family, coll: e.coll, tags: e.tags, us: e.us, gb: e.gb, plural: e.plural,
      status: e.status, source: e.source,
    });
    cache = { items, byId: new Map(items.map(i => [i.id, i])), cats: m.VOCAB_CATEGORIES, groups: m.GROUP_TITLE };
    return cache;
  }));
}

export function useUniverse(): Universe | null {
  const [u, setU] = useState<Universe | null>(cache);
  useEffect(() => { if (!u) loadUniverse().then(setU); }, [u]);
  return u;
}

// ---------- personal lists (all derived from real stored progress) ----------
export const isFav = (d: UserData, id: string) => !!d.vfav?.[id]?.on;
export const favIds = (d: UserData) => Object.entries(d.vfav ?? {}).filter(([, v]) => v.on).sort((a, b) => b[1].at.localeCompare(a[1].at)).map(([id]) => id);
/** Recently learned: reached the "learned" box (3 spaced successful reviews) in the last 30 days. */
export function recentlyLearned(d: UserData) {
  const since = new Date(); since.setDate(since.getDate() - 30);
  const cut = today(since);
  return Object.entries(d.words).filter(([, w]) => w.learned && w.learned >= cut).sort((a, b) => b[1].learned!.localeCompare(a[1].learned!)).map(([id]) => id);
}
/** Difficult: forgotten at least twice and not yet learned — most-missed first. */
export const difficult = (d: UserData) =>
  Object.entries(d.words).filter(([, w]) => (w.miss ?? 0) >= 2 && !isLearned(w.box)).sort((a, b) => (b[1].miss ?? 0) - (a[1].miss ?? 0)).map(([id]) => id);
export const dueIds = (d: UserData) => Object.entries(d.words).filter(([, w]) => w.due <= today()).map(([id]) => id);

/** Progress of a set of items: saved in the personal dictionary / learned. */
export function progressOf(d: UserData, items: VItem[]) {
  let saved = 0, learned = 0;
  for (const i of items) { const w = d.words[i.id]; if (w) { saved++; if (isLearned(w.box)) learned++; } }
  return { total: items.length, saved, learned };
}

const fold = (s: string) => s.toLowerCase().replace(/[’'ʼ`]/g, '').replace(/ё/g, 'е').normalize('NFD').replace(/[\u0300-\u036f]/g, '');
/** Search: headword, translations (both languages), definition, synonyms, examples. Headword matches rank first. */
export function searchItems(items: VItem[], q: string) {
  const terms = fold(q).split(/\s+/).filter(Boolean);
  if (!terms.length) return items;
  const head = terms.join(' ');
  return items.map(i => {
    const hay = fold([i.en, i.tr, i.alt?.uk, i.alt?.ru, i.def, ...i.syn, ...i.coll, ...i.ex.map(x => x.en)].filter(Boolean).join(' '));
    if (!terms.every(x => hay.includes(x))) return null;
    const en = fold(i.en), tr = fold(i.tr);
    return { i, s: en === head ? 0 : en.startsWith(head) ? 1 : tr.startsWith(head) ? 2 : en.includes(head) ? 3 : 4 };
  }).filter((x): x is { i: VItem; s: number } => !!x).sort((a, b) => a.s - b.s).map(x => x.i);
}
