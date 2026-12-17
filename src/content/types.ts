// ===== Content architecture (ENGLISH MASTER Universe) =====
// Educational content is data, kept apart from app logic. Every entry carries a publication status:
//   draft      — written but not shown to learners
//   published  — shown; passed the automatic validator (scripts/validate-content.ts), NOT human-reviewed
//   reviewed   — checked by a human editor (set only by a person, never by tooling)
import type { Level } from '../types';

export type Status = 'draft' | 'published' | 'reviewed';
export type Pos = 'noun' | 'verb' | 'adj' | 'adv' | 'phrasal verb' | 'idiom' | 'collocation' | 'phrase' | 'prep' | 'conj' | 'pron' | 'det' | 'num' | 'interj';
export const POS: Pos[] = ['noun', 'verb', 'adj', 'adv', 'phrasal verb', 'idiom', 'collocation', 'phrase', 'prep', 'conj', 'pron', 'det', 'num', 'interj'];

/** Text in the three interface languages. */
export interface L3 { uk: string; ru: string; en: string }
/** Example sentence: English + translations. */
export interface VEx { en: string; uk: string; ru: string }
export interface Sense { def: string; uk: string; ru: string; ex?: VEx }

export interface VocabEntry {
  id: string;            // `${cat}.${slug}` — stable, used as progress key
  en: string;
  pos: Pos;
  ipa: string;           // British IPA without slashes
  level: Level;
  cat: string;           // VocabCategory id
  uk: string; ru: string;
  def: string;           // English learner definition
  ex: VEx[];
  senses: Sense[];       // further meanings
  syn: string[]; ant: string[]; family: string[]; coll: string[];
  tags: string[];        // formal · informal · slang · uncountable · BrE · AmE
  us?: string;           // American equivalent (word or spelling) when it differs
  gb?: string;           // British equivalent when the headword is American
  plural?: string;       // irregular plural
  status: Status;
  source: string;        // attribution
}

export interface VocabCategory { id: string; icon: string; title: L3; group: 'life' | 'study' | 'pro' | 'society' | 'language' }
