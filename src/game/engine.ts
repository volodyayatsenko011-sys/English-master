// ===== Рушій вправ: 12 типів завдань, згенерованих зі справжнього змісту =====
// Зміст (уроки, теми, слова, дієслова, діалоги, тексти) лежить у src/data; тут лише правила,
// за якими з нього складаються вправи. Кожна вправа має правильну відповідь і пояснення.
import type { Exercise, Lesson } from '../types';
import { LESSONS } from '../data/course';
import { topicById } from '../data/grammar';
import { WORDS } from '../data/vocab';
import { VERBS } from '../data/verbs';
import { DIALOGUES, READING } from '../data/skills';
import { choiceItem } from '../lib/verbs';
import { norm, same, shuffle, canSpeak } from '../lib/util';
import { lang, t } from '../i18n';
import type { JNode } from './journey';
import type { UserData } from '../lib/store';

export type Kind = 'choice' | 'en2native' | 'native2en' | 'build' | 'gap' | 'listen' | 'match' | 'spot' | 'order' | 'dialogue' | 'verb' | 'reading';
interface Base { kind: Kind; topic?: string; why?: string }
export type GEx =
  | Base & { kind: 'choice' | 'verb' | 'listen' | 'dialogue' | 'reading'; q: string; o: string[]; a: number; say?: string; lines?: { s: string; en: string }[]; text?: string; tr?: string }
  | Base & { kind: 'en2native' | 'build'; src: string; answer: string; tiles: string[] }
  | Base & { kind: 'order'; answer: string; tiles: string[]; tr?: string }
  | Base & { kind: 'native2en' | 'gap'; q: string; a: string[] }
  | Base & { kind: 'match'; pairs: [string, string][] }
  | Base & { kind: 'spot'; words: string[]; wrong: number; correct: string };

const words = (s: string) => s.replace(/[.?!,]/g, '').split(/\s+/).filter(Boolean);
const tidy = (s: string) => s.trim().replace(/\s+/g, ' ');

/** Перевірка відповіді. Для плиток і тексту — без урахування регістру та розділових знаків. */
export function check(e: GEx, given: string | number): boolean {
  switch (e.kind) {
    case 'choice': case 'verb': case 'listen': case 'dialogue': case 'reading': return given === e.a;
    case 'en2native': case 'build': case 'order': return norm(String(given)) === norm(e.answer);
    case 'native2en': case 'gap': return same(String(given), e.a);
    case 'match': return given === 1; // 1 — усі пари зіставлено без помилок
    case 'spot': return given === e.wrong;
  }
}
export function answerText(e: GEx): string {
  switch (e.kind) {
    case 'choice': case 'verb': case 'listen': case 'dialogue': case 'reading': return e.o[e.a];
    case 'en2native': case 'build': case 'order': return e.answer;
    case 'native2en': case 'gap': return e.a[0];
    case 'match': return e.pairs.map(p => `${p[0]} — ${p[1]}`).join('; ');
    case 'spot': return `${e.words[e.wrong]} → ${e.correct}`;
  }
}

// ---------- генератори ----------
const fromExercise = (x: Exercise, topic?: string): GEx | null => {
  if (x.t === 'choice') return { kind: 'choice', q: x.q, o: x.o, a: x.a, why: x.why, tr: x.tr, topic };
  if (x.t === 'gap') return { kind: 'gap', q: x.q, a: x.a, why: x.why, topic };
  if (x.t === 'translate') return lang === 'en' ? null : { kind: 'native2en', q: x.uk, a: x.a, why: x.why, topic };
  if (x.t === 'order') return { kind: 'order', answer: x.a, tiles: shuffle(words(x.a)), tr: x.tr || undefined, why: x.why, topic };
  if (x.t === 'fix') return spotFrom(x.wrong, x.a[0], x.why, topic) ?? null;
  return null;
};

/** «Знайди помилку»: перше слово, яким неправильне речення відрізняється від правильного. */
function spotFrom(wrong: string, right: string, why?: string, topic?: string): GEx | null {
  const w = tidy(wrong).split(' '), r = tidy(right).split(' ');
  if (w.length !== r.length) return null; // складні виправлення (додане/пропущене слово) — тут не підходять
  const diff = w.map((x, i) => (norm(x) !== norm(r[i]) ? i : -1)).filter(i => i >= 0);
  if (diff.length !== 1) return null;
  return { kind: 'spot', words: w, wrong: diff[0], correct: r[diff[0]], why: why ? `${why} ✓ ${right}` : `✓ ${right}`, topic };
}

/** Плитки з дистракторами з інших речень (щоб не можна було просто зібрати всі). */
function tilesWith(answer: string, pool: string[], extra = 2) {
  const own = words(answer);
  const others = shuffle(pool.flatMap(words).filter(x => !own.map(norm).includes(norm(x)))).slice(0, extra);
  return shuffle([...own, ...others]);
}

const meaningPairs = (lesson: Lesson): [string, string][] => {
  const ws = shuffle(WORDS.filter(w => lesson.vocab.includes(w.cat) && w.uk)).slice(0, 4);
  return ws.length >= 3 ? ws.map(w => [w.en, w.uk]) : [];
};

function listenFrom(lesson: Lesson): GEx | null {
  if (!canSpeak()) return null;
  const pool = shuffle(WORDS.filter(w => lesson.vocab.includes(w.cat)));
  if (pool.length < 4) return null;
  const [target, ...rest] = pool;
  const o = shuffle([target.en, ...rest.slice(0, 3).map(w => w.en)]);
  return { kind: 'listen', q: t('gm.listen_q'), o, a: o.indexOf(target.en), say: target.en, why: `${target.en} [${target.ipa}] — ${target.uk}`, topic: undefined };
}

function dialogueFrom(level: string): GEx | null {
  const ds = DIALOGUES.filter(d => d.level === level);
  if (!ds.length) return null;
  const d = shuffle(ds)[0];
  const i = 1 + Math.floor(Math.random() * (d.lines.length - 1));
  const right = d.lines[i].en;
  const others = shuffle(DIALOGUES.flatMap(x => x.lines.map(l => l.en)).filter(x => x !== right)).slice(0, 2);
  const o = shuffle([right, ...others]);
  return { kind: 'dialogue', q: t('gm.dialogue_q'), lines: d.lines.slice(Math.max(0, i - 2), i).map(l => ({ s: l.s, en: l.en })), o, a: o.indexOf(right), why: t('gm.dialogue_why', { title: d.title }) };
}

function readingFrom(level: string): GEx | null {
  const rs = READING.filter(r => r.level === level);
  if (!rs.length) return null;
  const r = shuffle(rs)[0];
  const q = shuffle(r.questions.filter(x => x.t === 'choice'))[0];
  if (!q || q.t !== 'choice') return null;
  return { kind: 'reading', text: r.paras.slice(0, 3).map(p => p[0]).join(' '), q: q.q, o: q.o, a: q.a, why: q.why };
}

function verbFrom(level: string): GEx | null {
  const pool = shuffle(VERBS.filter(v => v.level === (level === 'A0' ? 'A1' : level === 'A1' ? 'A1' : 'A2')));
  for (const v of pool) {
    const it = choiceItem(v);
    if (it && it.t === 'choice') return { kind: 'verb', q: it.q, o: it.o, a: it.a, why: it.why, tr: it.tr, topic: it.topic };
  }
  return null;
}

/** Переклад: фраза уроку → речення рідною мовою з плиток (і навпаки). */
function phraseItems(lesson: Lesson, pool: string[]): GEx[] {
  if (lang === 'en') return [];
  const ps = (lesson.phrases ?? []).filter(p => p.uk && p.en.split(' ').length <= 9);
  const out: GEx[] = [];
  const [a, b] = shuffle(ps);
  if (a) out.push({ kind: 'en2native', src: a.en, answer: tidy(a.uk.replace(/[.?!]$/, '')), tiles: tilesWith(a.uk.replace(/[.?!]$/, ''), ps.map(p => p.uk)), why: `${a.en} — ${a.uk}` });
  if (b) out.push({ kind: 'build', src: b.uk, answer: tidy(b.en.replace(/[.?!]$/, '')), tiles: tilesWith(b.en.replace(/[.?!]$/, ''), pool), why: `${b.uk} — ${b.en}` });
  return out;
}

const pick = <T,>(xs: (T | null | undefined)[]) => xs.filter((x): x is T => !!x);

/** Набір вправ для вузла карти. Склад щоразу інший: та сама мета — різні завдання. */
export function buildRun(node: JNode, d: UserData): GEx[] {
  const unitLessons = LESSONS.filter(l => l.module === node.unit);
  const level = unitLessons[0]?.level ?? 'A0';
  const enPool = unitLessons.flatMap(l => (l.phrases ?? []).map(p => p.en));
  if (node.kind === 'lesson' && node.lesson) {
    const L = node.lesson;
    const topic = L.grammar[0];
    const own = pick<GEx>(L.ex.map(x => fromExercise(x, topic)));
    const grammar = pick<GEx>(L.grammar.flatMap(g => shuffle(topicById(g)?.ex ?? []).slice(0, 2).map(x => fromExercise(x, g))));
    const pairs = meaningPairs(L);
    const extras = pick<GEx>([
      pairs.length ? { kind: 'match', pairs, why: pairs.map(p => `${p[0]} — ${p[1]}`).join(' · ') } : null,
      listenFrom(L),
      ...phraseItems(L, enPool),
      level === 'A1' && L.grammar.some(g => g.includes('past')) ? verbFrom(level) : null,
    ]);
    // 8 завдань: власні вправи уроку + 2 типи «гри» + граматика теми
    return interleave(shuffle(own).slice(0, 4), shuffle(extras).slice(0, 3), shuffle(grammar).slice(0, 2)).slice(0, 8);
  }
  // Повторення: слабкі теми розділу першими, плюс діалог/текст і слова
  const topics = [...new Set(unitLessons.flatMap(l => l.grammar))].sort((a, b) => acc(d, a) - acc(d, b));
  const fromTopics = pick<GEx>(topics.flatMap(g => shuffle(topicById(g)?.ex ?? []).slice(0, node.kind === 'boss' ? 2 : 1).map(x => fromExercise(x, g))));
  const fromLessons = pick<GEx>(shuffle(unitLessons.flatMap(l => l.ex.map(x => fromExercise(x, l.grammar[0])))));
  const L0 = shuffle(unitLessons)[0];
  const mix = pick<GEx>([dialogueFrom(level), readingFrom(level), L0 && meaningPairs(L0).length ? { kind: 'match', pairs: meaningPairs(L0) } : null, verbFrom(level), L0 ? listenFrom(L0) : null, ...(L0 ? phraseItems(L0, enPool) : [])]);
  if (node.kind === 'review') return interleave(fromTopics.slice(0, 4), shuffle(mix).slice(0, 2), fromLessons.slice(0, 3)).slice(0, 8);
  // Бос: більше завдань, більше письмових (gap / native2en / spot / order), усі теми розділу
  const hard = fromLessons.filter(x => ['gap', 'native2en', 'spot', 'order', 'build'].includes(x.kind));
  return interleave(fromTopics.slice(0, 5), hard.slice(0, 4), shuffle(mix).slice(0, 3)).slice(0, 12);
}

function acc(d: UserData, topic: string) { const s = d.topics[topic]; return s && s.right + s.wrong ? s.right / (s.right + s.wrong) : 0.5; }

function interleave(...groups: GEx[][]): GEx[] {
  const out: GEx[] = []; const seen = new Set<string>();
  for (let i = 0; groups.some(g => i < g.length); i++) for (const g of groups) {
    const x = g[i]; if (!x) continue;
    const key = JSON.stringify(x).slice(0, 120);
    if (!seen.has(key)) { seen.add(key); out.push(x); }
  }
  return out;
}
