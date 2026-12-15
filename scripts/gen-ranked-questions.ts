// Генерує банк питань для Ranked (supabase/ranked_questions.sql) з матеріалів сайту.
// Запуск: npx tsx scripts/gen-ranked-questions.ts > supabase/ranked_questions.sql
import { GRAMMAR } from '../src/data/grammar';
import { LESSONS } from '../src/data/course';
import { WORDS } from '../src/data/vocab';
import { READING, DIALOGUES, DICTATION, PLACEMENT } from '../src/data/skills';
import type { Exercise, Level } from '../src/types';

type Q = { kind: string; difficulty: number; format: 'choice' | 'text' | 'order'; prompt: string; context: string | null; audio: string | null; options: string[] | null; answers: string[]; explanation: string };
const out: Q[] = [];
const lvl: Record<Level, number> = { A0: 1, A1: 2, A2: 3, B1: 4, B2: 5, C1: 5, C2: 5 };

// Детермінований «випадковий» вибір, щоб файл не змінювався між запусками
let seed = 7;
const rnd = () => { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; };
const pick = <T,>(a: T[], n: number) => { const c = a.slice(); for (let i = c.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [c[i], c[j]] = [c[j], c[i]]; } return c.slice(0, n); };

function fromExercise(e: Exercise, level: Level, ctx?: string) {
  const base = lvl[level];
  const hard = e.t === 'translate' || e.t === 'fix' || e.t === 'order';
  const difficulty = Math.min(5, base + (hard ? 1 : 0));
  const why = e.why ?? '';
  switch (e.t) {
    case 'choice': out.push({ kind: 'grammar', difficulty, format: 'choice', prompt: e.q, context: ctx ?? null, audio: null, options: e.o, answers: [e.o[e.a]], explanation: why }); break;
    case 'gap': out.push({ kind: 'grammar', difficulty, format: 'text', prompt: e.q, context: null, audio: null, options: null, answers: e.a, explanation: why }); break;
    case 'order': out.push({ kind: 'construction', difficulty, format: 'order', prompt: e.tr, context: null, audio: null, options: null, answers: [e.a], explanation: why }); break;
    case 'translate': out.push({ kind: 'translation', difficulty, format: 'text', prompt: e.uk, context: null, audio: null, options: null, answers: e.a, explanation: why }); break;
    case 'fix': out.push({ kind: 'error', difficulty, format: 'text', prompt: e.wrong, context: null, audio: null, options: null, answers: e.a, explanation: e.why }); break;
  }
}

GRAMMAR.forEach(t => t.ex.forEach(e => fromExercise(e, t.level)));
LESSONS.forEach(l => l.ex.forEach(e => fromExercise(e, l.level)));
PLACEMENT.forEach(p => fromExercise(p, p.level));

// Словник: укр → англ та англ → укр
for (const w of WORDS) {
  const same = WORDS.filter(x => x.cat === w.cat && x.id !== w.id);
  const d = lvl[w.level];
  out.push({ kind: 'vocabulary', difficulty: d, format: 'choice', prompt: `«${w.uk}» англійською:`, context: null, audio: null,
    options: [w.en, ...pick(same, 3).map(x => x.en)], answers: [w.en], explanation: `${w.en} [${w.ipa}] — ${w.uk}. ${w.ex[0]}` });
  out.push({ kind: 'vocabulary', difficulty: d + 1, format: 'choice', prompt: `Що означає «${w.en}»?`, context: null, audio: null,
    options: [w.uk, ...pick(same, 3).map(x => x.uk)], answers: [w.uk], explanation: `${w.en} — ${w.uk}. ${w.ex[0]} — ${w.ex[1]}` });
}

// Reading: питання до текстів
for (const r of READING) {
  const text = r.paras.map(p => p[0]).join(' ');
  r.questions.forEach(q => { fromExercise(q, r.level, text); out[out.length - 1].kind = 'reading'; out[out.length - 1].context = text; });
}
// Listening: питання до діалогів (текст лише озвучується) і диктанти
for (const dlg of DIALOGUES) {
  const audio = dlg.lines.map(l => `${l.s}: ${l.en}`).join('\n');
  dlg.questions.forEach(q => { fromExercise(q, dlg.level); const x = out[out.length - 1]; x.kind = 'listening'; x.audio = audio; x.context = dlg.situation; });
}
for (const d of DICTATION) {
  out.push({ kind: 'listening', difficulty: lvl[d.level] + 1, format: 'text', prompt: 'Прослухай і запиши речення англійською', context: null, audio: d.en, options: null, answers: [d.en], explanation: `Речення: ${d.en}` });
}

const rows = out.map((q, i) => ({ id: i + 1, ...q }));
const json = JSON.stringify(rows);
if (json.includes('$q$')) throw new Error('delimiter clash');
console.log(`-- ENGLISH MASTER — банк питань для Ranked (${rows.length} шт.). Згенеровано scripts/gen-ranked-questions.ts
-- Виконай ПІСЛЯ ranked.sql. Можна запускати повторно: питання оновлюються за id.
insert into public.rk_questions (id, kind, difficulty, format, prompt, context, audio, options, answers, explanation)
select id, kind, difficulty, format, prompt, context, audio, options, answers, coalesce(explanation, '')
from jsonb_to_recordset($q$${json}$q$::jsonb)
  as x(id integer, kind text, difficulty smallint, format text, prompt text, context text, audio text, options jsonb, answers text[], explanation text)
on conflict (id) do update set kind = excluded.kind, difficulty = excluded.difficulty, format = excluded.format, prompt = excluded.prompt,
  context = excluded.context, audio = excluded.audio, options = excluded.options, answers = excluded.answers, explanation = excluded.explanation;
select setval(pg_get_serial_sequence('public.rk_questions', 'id'), (select max(id) from public.rk_questions));`);
const by: Record<string, number> = {};
rows.forEach(r => { const k = `${r.kind}/${r.difficulty}`; by[k] = (by[k] ?? 0) + 1; });
console.error(rows.length, JSON.stringify(by));
