# ENGLISH MASTER — Ultimate Expansion: audit, plan and checklist

Living document. Updated at the end of every phase. Statuses are honest:
**done** = implemented and tested · **partial** = works but incomplete (gap stated) · **exists** = present before this expansion, reused · **todo** = not started.
AI Teacher is out of scope for this expansion (left as is).

## 1. Architecture audit (17.12.2026)

| Area | What exists | Notes |
|---|---|---|
| Frontend | React 19 + TS + Vite 7 + Tailwind 4 SPA, History-API router (`src/lib/nav.ts`, `App.tsx` switch on `head-arg`) | Pages lazy only via data modules; build-time prerender per route for SEO |
| Backend | Vercel Functions in `api/` (only `api/teacher.ts`) + Supabase (Postgres RPCs) | No custom server beyond these |
| Auth | Supabase email/password + magic link, JWT in `cloud.ts` | Works for guests too (local-first) |
| Data model | One synced JSON document per user (`progress` table) = `UserData` in `src/lib/store.ts`; `cloud.ts merge()` merges two devices | Additive fields are backward compatible; new user data goes here unless it must be server-authoritative |
| Server-authoritative data | Ranked (`supabase/ranked.sql`: players, seasons, matches, queue, history, champions, 727 questions; server-side grading + ELO), weekly leagues (`league_members`, `players`), AI quota | Pattern to reuse for any competitive/reward-critical feature |
| Learning content | `src/data/*`: 19 lessons (A0–A1), 17 grammar topics (A0–A1), 200 words / 15 categories (A0–A1), 138 irregular verbs, 4 texts, 5 dialogues, 12 dictations, 12 sounds, 4 writing tasks, 30-question placement | Ukrainian source strings, RU/EN via `public/i18n/content.*.json` applied at boot |
| Game layer | `src/game/*`: journey map (worlds/units/lessons/review/boss), 12 exercise types, hearts, stars, weekly challenges + chest, idempotent rewards | A0–A1 only; A2–C2 worlds shown as planned |
| XP / levels / missions / trophies | `src/lib/game.ts` (levels, daily missions, 23 trophies), `src/game/state.ts` (weeklies) | Client-computed XP (synced); only Ranked is server-validated |
| Localization | `src/i18n` UI keys uk/ru/en + content dictionaries | `window.__i18nMissing()` audit hook |
| Search | `/search` over grammar, lessons, verbs, words, texts, dialogues, writing | No suggestions/filters/recent before this phase |
| Mobile | Bottom nav (4 items + More sheet), safe-area insets, no-overflow tests at 390 px | |

## 2. Implementation strategy

- Extend, never replace: new content plugs into the existing types, store and engine; new user fields are optional (`?`) so old progress loads unchanged.
- Content is data, separate from logic: `src/content/**` (new), each entry carries `status: draft | published | reviewed`. **reviewed** is reserved for human review — nothing authored by the assistant is marked reviewed.
- A validator (`scripts/validate-content.ts`) checks every entry (required fields, CEFR level, IPA delimiters, duplicate ids, example contains the headword, translations present in UA and RU). Run in CI-like fashion by the test tooling before each push.
- Large content is code-split (vocabulary packs load per page, not in the main bundle).
- Anything that grants competitive standing or cross-user rewards (tournaments, clubs, global leaderboards, survival leaderboard) must be server-side (Supabase RPC + RLS), following the Ranked pattern.

## 3. Phase checklist

### Phase 1 — Educational foundation
| # | Item | Status |
|---|---|---|
| 1 | Vocabulary Universe | done as a system; content partial — 500 entries (A0–C1, 1 × C2), not every category has A0–C2 depth |
| 2 | Grammar Encyclopedia | partial — 23 full topics A0–A2; B1–C2 topics still planned (32 listed, no empty pages) |
| 3 | Universal Search | done |
| 4 | Content architecture | done |

### Phase 2 — Language skills
| 5 Listening Lab | 6 Pronunciation Lab | 7 Reading Lab | 8 Writing Lab | 9 English World |
|---|---|---|---|---|
| exists (5 dialogues, 12 dictations, browser TTS) — todo: A2–C2, accents, comprehension sets | exists (12 sounds) — todo: full IPA, minimal pairs, stress, intonation | exists (4 texts) — todo | exists (4 tasks, rule checks) — todo | exists partly (14 BrE/AmE pairs) — todo |

### Phase 3 — Game modes
| 10 Quick Battle | 11 Survival | 12 Word Puzzle | 13 Boss Challenges |
|---|---|---|---|
| todo | todo | todo | exists (unit bosses, 80% gate) — todo: Bronze/Silver/Gold/Master tiers |

### Phase 4 — Progression
| 14 Smart Review | 15 Topic Mastery | 16 Missions | 17 Rewards |
|---|---|---|---|
| partial: word SRS (Leitner, 3 spaced successes = learned), weak-topic review node | partial: stars + unit mastery | exists: daily + weekly; todo: history, difficulty | exists: 23 trophies, weekly chest |

### Phase 5 — Competition
| 18 Ranked 2.0 | 19 Friends | 20 Clubs | 21 Tournaments | 22 Global leaderboards |
|---|---|---|---|---|
| exists: ELO, seasons, tiers, bots labelled, PvP | todo (needs server tables + RLS + privacy settings) | todo | todo | partial: Ranked + weekly league boards |

### Phase 6 — Long-term
| 23 Seasons | 24 Battle pass architecture | 25 Player profile | 26 Statistics |
|---|---|---|---|
| partial (Ranked seasons) | todo (no real-money purchases) | exists (local profile) | exists (stats page) |

### Phase 7 — Integration
Navigation LEARN / PLAY / COMPETE, multilingual audit, mobile, performance, security review, end-to-end tests — todo after phases 2–6.

## 4. Phase 1 report (17.12.2026)

**Completed**
- Content architecture: `src/content/types.ts` (typed entries, `draft | published | reviewed`), compact authoring packs, parser, and a quality gate `src/content/validate.ts` that runs at the start of every build (errors fail the deployment). Checks: field count, part of speech, CEFR level, unique ids, IPA format, UA+RU translations present, **no Ukrainian letters in Russian text and vice versa**, example contains the headword, grammar: answer indices, one blank per gap, existing related topics, minimum section sizes. CLI report: `scripts/validate-content.ts`.
- Vocabulary Universe (`/dict`): 30 categories in 5 groups; 300 new entries (definition, UA+RU translation, IPA, part of speech, examples with UA+RU translations, extra meanings, synonyms, antonyms, word family, collocations, register labels, British/American variants, irregular plurals) + the 200 existing starter words mapped into the categories. Search (EN/UA/RU), level and category filters, paging, detail sheet, favourites, personal dictionary, recently learned, difficult words, flashcards (no XP), quizzes (shared Runner: real answer check, topic accuracy, 2 XP per correct answer like other practice), spaced repetition (existing Leitner boxes; learned = 3 spaced successes). Content is code-split and loads only on pages that need it.
- Grammar Encyclopedia: 6 new complete A2 topics written in Ukrainian, Russian and English (Past Continuous, Present Perfect, will vs going to, comparatives and superlatives, must/have to/should, zero and first conditionals), each with explanation, simple version, formulas, affirmative/negative/question forms, analysed examples, rules, exceptions, common mistakes, comparison table and 10–11 exercises. Topic relationships for all 23 topics; grammar search across rules, formulas and examples. Written topics disappear from the "planned" list automatically.
- Universal search (`/search`): Universe words, idioms, phrasal verbs and categories added; type filters; recent searches (this device); suggestions; related grammar topics; results open the exact card.

**Reused, not duplicated**: personal dictionary (`words` + Leitner), exercise Runner and XP rules, topic accuracy (`topics`), grammar topic page, search page, i18n, cloud merge.

**Bugs found and fixed while testing**: in-app links dropped the query string (`/dict?w=…` opened the wrong state); the level-up window covered the Next button during exercise sets; a must/should formula showed Ukrainian in all languages; a search filter with no results for a new query showed an empty page.

**Database migrations**: none. New per-user fields (`vfav`, `words[].miss`, `words[].learned`) live in the synced progress document; merge rules: best box, max misses, earliest learned date, latest favourite change wins.

**Tests** (local, iPhone viewport): `phase1-test` 73/73; existing suites — game 31/31, SEO 25/25 (72 sitemap URLs, 80 prerendered pages), i18n 3 languages 0 missing keys / no overflow, Ranked E2E (ELO 1017, PvP ±22, no RPC errors), AI teacher 34/34, verbs module clean.

**Known gaps / next**: vocabulary depth per category is 10 new entries (A0–A1 depth comes from the starter set); only one C2 entry; no audio files beyond browser speech; grammar B1–C2 (32 topics) still to write; 7 older A1 topics have fewer than 8 exercises (validator warning). Next phase: Phase 2 (Listening, Pronunciation, Reading, Writing labs, English World).
