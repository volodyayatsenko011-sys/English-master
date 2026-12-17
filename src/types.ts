// ===== Загальні типи платформи ENGLISH MASTER =====

export type Level = 'A0' | 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2';
export const LEVELS: Level[] = ['A0', 'A1', 'A2', 'B1', 'B2', 'C1', 'C2'];

/** Вправи. `why` — пояснення, яке показується після помилки. */
export type Exercise =
  | { t: 'choice'; q: string; o: string[]; a: number; why?: string; tr?: string }
  | { t: 'gap'; q: string; a: string[]; why?: string; tr?: string } // q містить ___
  | { t: 'order'; a: string; tr: string; why?: string } // правильне речення; слова перемішуються
  | { t: 'translate'; uk: string; a: string[]; why?: string }
  | { t: 'fix'; wrong: string; a: string[]; why: string };

export type ExType = Exercise['t'];

export interface Example { en: string; uk: string; note?: string }
export interface Mistake { wrong: string; right: string; why: string }

export interface GrammarTopic {
  id: string;
  title: string;
  level: Level;
  group: string;
  summary: string;          // одне речення: про що тема
  explain: string;          // детальне пояснення (абзаци через \n\n)
  simple: string;           // простими словами
  formulas: { label: string; f: string }[];
  forms?: { aff: Example[]; neg: Example[]; q: Example[] };
  examples: Example[];      // з розбором у note
  rules: string[];
  exceptions: string[];
  mistakes: Mistake[];
  compare?: { title: string; text: string; rows?: [string, string, string][] };
  ex: Exercise[];
  related?: string[];       // id пов'язаних тем (Grammar Encyclopedia)
}

/** Тема каталогу, яку ще не написано (показується як план). */
export interface PlannedTopic { id: string; title: string; level: Level; group: string }

export interface Word {
  id: string;
  en: string;
  ipa: string;
  uk: string;
  cat: string;
  level: Level;
  ex: [string, string];
  syn: string[];
  ant: string[];
}

export interface Lesson {
  id: string;
  level: Level;
  module: string;
  title: string;
  goal: string;
  theory: string;           // короткий вступ уроку
  grammar: string[];        // id граматичних тем
  vocab: string[];          // id категорій словника
  phrases?: Example[];
  ex: Exercise[];
}

export interface Module { id: string; level: Level; title: string; desc: string }

export interface ReadingText {
  id: string; level: Level; title: string;
  paras: [string, string][];             // [англ, укр]
  glossary: [string, string][];
  questions: Exercise[];
}

export interface Dialogue {
  id: string; level: Level; title: string; situation: string;
  lines: { s: string; en: string; uk: string }[];
  questions: Exercise[];
}

export interface WritingTask {
  id: string; level: Level; title: string; task: string;
  minWords: number;
  must: { re: string; hint: string }[];  // обов'язкові конструкції
  model: string;                         // зразок відповіді
}
