// Content quality gate. Runs at build start (vite.config.ts): errors fail the build, warnings are printed.
import { parseAll, VOCAB_CATEGORIES, type ParseError } from './vocab';
import type { VocabEntry } from './types';

export interface Issue { level: 'error' | 'warning'; where: string; msg: string }

const CYR = /[А-Яа-яЁёІіЇїЄєҐґ]/;
const UK_ONLY = /[ІіЇїЄєҐґ]/;      // letters that never appear in Russian
const RU_ONLY = /[ЫыЭэЪъЁё]/;      // letters that never appear in Ukrainian

/** Every content word of the headword (≥4 letters) — at least one stem must occur in the example. */
function mentions(e: VocabEntry, text: string) {
  const t = text.toLowerCase();
  const words = e.en.toLowerCase().split(/[\s-]+/).filter(w => w.length >= 4);
  return !words.length || words.some(w => t.includes(w.slice(0, Math.max(4, w.length - 2))));
}

export function validateVocab(): { issues: Issue[]; count: number; byLevel: Record<string, number>; byCat: Record<string, number> } {
  const perr: ParseError[] = [];
  const all = parseAll(perr);
  const issues: Issue[] = perr.map(p => ({ level: 'error', where: `${p.cat}:${p.line}`, msg: p.msg }));
  const cats = new Set(VOCAB_CATEGORIES.map(c => c.id));
  const seen = new Set<string>();
  const byLevel: Record<string, number> = {}, byCat: Record<string, number> = {};
  const err = (e: VocabEntry, msg: string) => issues.push({ level: 'error', where: e.id, msg });
  const warn = (e: VocabEntry, msg: string) => issues.push({ level: 'warning', where: e.id, msg });

  for (const e of all) {
    byLevel[e.level] = (byLevel[e.level] ?? 0) + 1;
    byCat[e.cat] = (byCat[e.cat] ?? 0) + 1;
    if (seen.has(e.id)) err(e, 'duplicate id'); seen.add(e.id);
    if (!cats.has(e.cat)) err(e, `unknown category ${e.cat}`);
    if (!e.en || !e.def || !e.ipa) err(e, 'missing headword, definition or IPA');
    if (/[/[\]]/.test(e.ipa)) err(e, 'IPA must be written without slashes or brackets');
    if (CYR.test(e.en) || CYR.test(e.def)) err(e, 'English field contains Cyrillic');
    for (const [label, uk, ru] of [['translation', e.uk, e.ru] as const, ...e.ex.map(x => ['example', x.uk, x.ru] as const), ...e.senses.flatMap(s => [['sense', s.uk, s.ru] as const, ...(s.ex ? [['sense example', s.ex.uk, s.ex.ru] as const] : [])])]) {
      if (!uk || !ru) { err(e, `${label}: Ukrainian and Russian are both required`); continue; }
      if (!CYR.test(uk) && !/^[#\d\s.,!?—-]+/.test(uk)) warn(e, `${label}: Ukrainian has no Cyrillic`);
      if (RU_ONLY.test(uk)) err(e, `${label}: Russian letters in Ukrainian text "${uk}"`);
      if (UK_ONLY.test(ru)) err(e, `${label}: Ukrainian letters in Russian text "${ru}"`);
    }
    if (!e.ex.length) err(e, 'at least one example is required');
    for (const x of e.ex) if (!mentions(e, x.en)) warn(e, `example does not contain the headword: "${x.en}"`);
    for (const s of e.senses) if (!s.def || CYR.test(s.def)) err(e, 'sense needs an English definition');
    if (e.syn.includes(e.en) || e.ant.includes(e.en)) err(e, 'word listed as its own synonym/antonym');
    if (e.status === 'reviewed') err(e, '"reviewed" can only be set by a human editor, not in source packs');
  }
  for (const c of VOCAB_CATEGORIES) if (!byCat[c.id]) issues.push({ level: 'warning', where: c.id, msg: 'category has no entries' });
  return { issues, count: all.length, byLevel, byCat };
}

// ---------------- Grammar Encyclopedia ----------------
import { GRAMMAR } from '../data/grammar';

export function validateGrammar(): Issue[] {
  const issues: Issue[] = [];
  const ids = new Set<string>();
  const err = (w: string, msg: string) => issues.push({ level: 'error', where: `grammar:${w}`, msg });
  for (const g of GRAMMAR) {
    if (ids.has(g.id)) err(g.id, 'duplicate topic id'); ids.add(g.id);
  }
  for (const g of GRAMMAR) {
    for (const [k, min] of [['examples', 4], ['rules', 3], ['mistakes', 3], ['formulas', 1], ['ex', 5]] as const)
      if ((g[k] as unknown[]).length < min) err(g.id, `${k}: at least ${min} required, has ${(g[k] as unknown[]).length}`);
    if (g.ex.length < 8) issues.push({ level: 'warning', where: `grammar:${g.id}`, msg: `only ${g.ex.length} exercises (target 8+)` });
    if (!g.explain || !g.simple || !g.summary) err(g.id, 'explanation, simple version and summary are required');
    for (const r of g.related ?? []) if (r === g.id || !ids.has(r)) err(g.id, `related topic "${r}" does not exist`);
    g.ex.forEach((e, i) => {
      if (e.t === 'choice' && (e.a < 0 || e.a >= e.o.length || new Set(e.o).size !== e.o.length)) err(g.id, `exercise ${i + 1}: answer index or duplicate options`);
      if (e.t === 'gap' && (e.q.split('___').length !== 2 || !e.a.length)) err(g.id, `exercise ${i + 1}: a gap exercise needs exactly one ___ and an answer`);
      if ((e.t === 'fix' || e.t === 'translate') && !e.a.length) err(g.id, `exercise ${i + 1}: no accepted answers`);
    });
  }
  return issues;
}
