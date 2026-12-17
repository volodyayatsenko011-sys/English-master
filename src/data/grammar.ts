import type { GrammarTopic, PlannedTopic, Level } from '../types';
import { GRAMMAR_A0 } from './grammar-a0';
import { GRAMMAR_A1 } from './grammar-a1';
import { GRAMMAR_A2 } from '../content/grammar/a2';

export const GRAMMAR: GrammarTopic[] = [...GRAMMAR_A0, ...GRAMMAR_A1, ...GRAMMAR_A2];

/** Зв'язки між темами (для тем, де вони не записані в самій темі). Перевіряються валідатором змісту. */
const RELATED: Record<string, string[]> = {
  'to-be': ['pronouns', 'questions', 'there-is'], pronouns: ['to-be', 'possessive', 'demonstratives'], articles: ['countable', 'plurals', 'adjectives'],
  plurals: ['countable', 'articles'], demonstratives: ['pronouns', 'plurals'], imperative: ['modals-obligation'],
  'present-simple': ['present-continuous', 'questions', 'past-simple'], 'present-continuous': ['present-simple', 'past-continuous', 'future-simple'],
  'have-got': ['present-simple', 'possessive'], 'there-is': ['to-be', 'countable', 'prepositions'], can: ['modals-obligation', 'questions'],
  prepositions: ['there-is'], countable: ['articles', 'plurals', 'there-is'], 'past-simple': ['past-continuous', 'present-perfect', 'questions'],
  questions: ['present-simple', 'past-simple', 'to-be'], 'going-to': ['future-simple', 'present-continuous'], possessive: ['pronouns', 'have-got'],
};
for (const g of GRAMMAR) if (!g.related && RELATED[g.id]) g.related = RELATED[g.id];
export const topicById = (id: string) => GRAMMAR.find(t => t.id === id);

const P = (id: string, title: string, level: Level, group: string): PlannedTopic => ({ id, title, level, group });

/** Повний каталог Академії граматики. Теми зі списку нижче з'являться в наступних етапах. */
export const PLANNED_ALL: PlannedTopic[] = [
  P('past-continuous', 'Past Continuous', 'A2', 'Часи'),
  P('present-perfect', 'Present Perfect', 'A2', 'Часи'),
  P('future-simple', 'Future Simple (will)', 'A2', 'Часи'),
  P('present-perfect-cont', 'Present Perfect Continuous', 'B1', 'Часи'),
  P('past-perfect', 'Past Perfect', 'B1', 'Часи'),
  P('future-continuous', 'Future Continuous', 'B1', 'Часи'),
  P('past-perfect-cont', 'Past Perfect Continuous', 'B2', 'Часи'),
  P('future-perfect', 'Future Perfect', 'B2', 'Часи'),
  P('future-perfect-cont', 'Future Perfect Continuous', 'C1', 'Часи'),
  P('used-to', 'Used to / would для минулих звичок', 'A2', 'Часи'),
  P('adjectives', 'Прикметники: ступені порівняння', 'A2', 'Прикметники та прислівники'),
  P('adj-order', 'Порядок прикметників', 'B1', 'Прикметники та прислівники'),
  P('adverbs', 'Прислівники: утворення і місце в реченні', 'A2', 'Прикметники та прислівники'),
  P('quantifiers', 'Квантори: each, every, both, either, neither', 'B1', 'Артиклі та іменники'),
  P('articles-adv', 'Артиклі: складні випадки', 'B2', 'Артиклі та іменники'),
  P('reflexive', 'Зворотні займенники (myself…)', 'A2', 'Займенники'),
  P('indefinite-pron', 'Неозначені займенники (somebody, anything…)', 'A2', 'Займенники'),
  P('prep-movement', 'Прийменники руху', 'A2', 'Прийменники'),
  P('dependent-prep', 'Дієслова й прикметники з прийменниками', 'B1', 'Прийменники'),
  P('modals-obligation', 'Must / have to / should', 'A2', 'Модальні дієслова'),
  P('modals-possibility', 'May / might / could — ймовірність', 'B1', 'Модальні дієслова'),
  P('modals-past', 'Модальні дієслова в минулому (must have done)', 'B2', 'Модальні дієслова'),
  P('conditional-0-1', 'Умовні речення 0 і 1 типу', 'A2', 'Умовні речення'),
  P('conditional-2', 'Умовні речення 2 типу', 'B1', 'Умовні речення'),
  P('conditional-3', 'Умовні речення 3 типу', 'B2', 'Умовні речення'),
  P('mixed-conditionals', 'Змішані умовні речення', 'C1', 'Умовні речення'),
  P('wish', 'I wish / If only', 'B2', 'Умовні речення'),
  P('passive', 'Passive Voice — пасивний стан', 'B1', 'Passive та Reported Speech'),
  P('passive-adv', 'Пасив: складні форми, have something done', 'B2', 'Passive та Reported Speech'),
  P('reported', 'Reported Speech — непряма мова', 'B1', 'Passive та Reported Speech'),
  P('gerund-inf', 'Gerund та Infinitive', 'B1', 'Дієслова'),
  P('phrasal', 'Phrasal Verbs — фразові дієслова', 'B1', 'Дієслова'),
  P('relative', 'Відносні речення (who, which, that)', 'B1', 'Типи речень'),
  P('question-tags', 'Розділові питання (isn\'t it?)', 'B1', 'Типи речень'),
  P('inversion', 'Інверсія', 'C1', 'Типи речень'),
  P('cleft', 'Емфатичні конструкції (It is… that)', 'C1', 'Типи речень'),
  P('word-formation', 'Word Formation — словотвір', 'B2', 'Словотвір'),
  P('linking', 'Сполучники та зв\'язки в тексті', 'B2', 'Типи речень'),
];

export const GROUPS = ['Дієслова', 'Часи', 'Займенники', 'Артиклі та іменники', 'Прикметники та прислівники', 'Прийменники', 'Модальні дієслова', 'Умовні речення', 'Passive та Reported Speech', 'Типи речень', 'Словотвір'];

/** Лише ще не написані теми (написані автоматично зникають з плану — порожніх сторінок немає). */
export const PLANNED: PlannedTopic[] = PLANNED_ALL.filter(p => !GRAMMAR.some(g => g.id === p.id));
