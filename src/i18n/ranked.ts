// Показ питань Ranked мовою інтерфейсу. Сервер завжди видає однаковий набір питань і перевіряє
// оригінальні відповіді, тож мова впливає лише на відображення — не на ELO чи підбір суперників.
import { lang, t, tc } from './index';

const VOCAB_TO_EN = /^«(.+)» англійською:$/;
const VOCAB_MEANING = /^Що означає «(.+)»\?$/;
const DICTATION = 'Прослухай і запиши речення англійською';

/** Текст завдання. Для англійської мови українське речення в завданнях на переклад залишається (це предмет вправи). */
export function rqPrompt(prompt: string, kind: string): string {
  if (lang === 'uk') return prompt;
  if (kind === 'translation' && lang === 'en') return prompt;
  let m = prompt.match(VOCAB_TO_EN);
  if (m) return t('practice.anhliiskoiu', { uk: tc(m[1]) });
  m = prompt.match(VOCAB_MEANING);
  if (m) return t('rq.what_means', { en: m[1] });
  if (prompt === DICTATION) return t('rq.dictation');
  return tc(prompt);
}

/** Варіант відповіді для показу (надсилається завжди оригінал). */
export const rqOption = (o: string) => (lang === 'uk' ? o : tc(o));
export const rqContext = (c: string | null) => (c && lang !== 'uk' ? tc(c) : c);

/** Пояснення після матчу. */
export function rqExplain(e: string): string {
  if (lang === 'uk' || !e) return e;
  if (tc(e) !== e) return tc(e);
  // «word [ipa] — переклад. Example» / «word — переклад. Example — переклад прикладу»:
  // переклад може сам містити крапку («(мн. children)»), тож шукаємо відомий рядок словника.
  const dash = e.indexOf(' — ');
  if (dash > 0) {
    const head = e.slice(0, dash), rest = e.slice(dash + 3);
    for (let at = rest.indexOf('. '); at > 0; at = rest.indexOf('. ', at + 1)) {
      const uk = rest.slice(0, at);
      if (tc(uk) === uk) continue;
      const tail = rest.slice(at + 2);
      const k = tail.lastIndexOf(' — ');
      if (k > 0 && tc(tail.slice(k + 3)) !== tail.slice(k + 3)) {
        const ex = tc(tail.slice(k + 3));
        return `${head} — ${tc(uk)}. ${tail.slice(0, k)}${ex ? ' — ' + ex : ''}`;
      }
      return `${head} — ${tc(uk)}. ${tail}`;
    }
  }
  let m: RegExpMatchArray | null;
  m = e.match(/^Речення: (.+)$/);
  if (m) return `${t('audioSkills.rechennia_2')} ${m[1]}`;
  return e;
}
