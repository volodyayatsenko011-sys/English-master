// Parses the Vocabulary Universe packs into typed entries. Loaded lazily (dynamic import) by the pages that need it.
import type { Level } from '../../types';
import { LEVELS } from '../../types';
import { POS, type Pos, type Sense, type VocabEntry } from '../types';
import { PACK_LIFE } from './pack-life';
import { PACK_STUDY } from './pack-study';
import { PACK_PRO } from './pack-pro';
import { PACK_SOCIETY } from './pack-society';
import { PACK_LANGUAGE } from './pack-language';
export { VOCAB_CATEGORIES, GROUP_TITLE, STARTER_MAP } from './categories';

export const SOURCE = 'ENGLISH MASTER original content';
const list = (s: string) => s.split(',').map(x => x.trim()).filter(Boolean);
export const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

export interface ParseError { cat: string; line: number; msg: string }

/** Parse one category block. Problems are collected, never thrown, so the validator can report all of them. */
export function parsePack(cat: string, block: string, errors: ParseError[] = []): VocabEntry[] {
  const out: VocabEntry[] = [];
  block.split('\n').forEach((raw, i) => {
    const line = raw.trim();
    if (!line) return;
    if (line.startsWith('+ ')) {
      const f = line.slice(2).split('|').map(x => x.trim());
      const last = out[out.length - 1];
      if (!last || f.length !== 6) { errors.push({ cat, line: i, msg: `sense line needs 6 fields, got ${f.length}` }); return; }
      const s: Sense = { def: f[0], uk: f[1], ru: f[2], ex: f[3] ? { en: f[3], uk: f[4], ru: f[5] } : undefined };
      last.senses.push(s);
      return;
    }
    const f = line.split('|').map(x => x.trim());
    if (f.length !== 15) { errors.push({ cat, line: i, msg: `entry needs 15 fields, got ${f.length}: ${f[0]}` }); return; }
    const [en, pos, ipa, level, uk, ru, def, exEn, exUk, exRu, syn, ant, family, coll, tagStr] = f;
    const tags: string[] = []; let us: string | undefined, gb: string | undefined, plural: string | undefined;
    for (const tg of tagStr.split(/\s+/).filter(Boolean)) {
      const [k, v] = tg.split('=');
      if (v === undefined) tags.push(k);
      else if (k === 'us') us = v.replace(/_/g, ' ');
      else if (k === 'gb') gb = v.replace(/_/g, ' ');
      else if (k === 'pl') plural = v.replace(/_/g, ' ');
      else errors.push({ cat, line: i, msg: `unknown tag ${tg}` });
    }
    if (!POS.includes(pos as Pos)) errors.push({ cat, line: i, msg: `bad part of speech "${pos}"` });
    if (!LEVELS.includes(level as Level)) errors.push({ cat, line: i, msg: `bad level "${level}"` });
    out.push({
      id: `${cat}.${slug(en)}`, en, pos: pos as Pos, ipa, level: level as Level, cat, uk, ru, def,
      ex: exEn ? [{ en: exEn, uk: exUk, ru: exRu }] : [], senses: [],
      syn: list(syn), ant: list(ant), family: list(family), coll: list(coll), tags, us, gb, plural,
      status: 'published', source: SOURCE,
    });
  });
  return out;
}

export const PACKS: Record<string, string> = { ...PACK_LIFE, ...PACK_STUDY, ...PACK_PRO, ...PACK_SOCIETY, ...PACK_LANGUAGE };

export function parseAll(errors: ParseError[] = []): VocabEntry[] {
  return Object.entries(PACKS).flatMap(([cat, block]) => parsePack(cat, block, errors));
}

/** All published entries (drafts are never shown to learners). */
export const ENTRIES: VocabEntry[] = parseAll().filter(e => e.status !== 'draft');
