// ===== Ігрова прогресія: рівні, щоденні місії, трофеї =====
// Усе обчислюється зі справжніх даних користувача (UserData). Нічого не вигадується.
import type { UserData, Day } from './store';
import { today, isLearned } from './store';
import { LESSONS } from '../data/course';
import { GRAMMAR } from '../data/grammar';
import { streak, totalXp, lessonPassed } from './progress';
import { t } from '../i18n';
import { masteredCount } from './verbs';

// ---------------- Рівень гравця ----------------
/** XP, потрібний для переходу з рівня L на L+1: 100, 150, 200, … */
export const xpToNext = (level: number) => 100 + 50 * (level - 1);

export function levelInfo(xp: number) {
  let level = 1, rest = xp;
  while (rest >= xpToNext(level)) { rest -= xpToNext(level); level++; }
  const need = xpToNext(level);
  return { level, into: rest, need, pct: Math.round((rest / need) * 100) };
}

export const LEVEL_TITLES: [number, string][] = [[1, t('game.novachok')], [5, t('game.uchen')], [10, t('game.znavets')], [15, t('game.ekspert')], [20, t('game.maister')], [30, t('game.hrosmeister')], [40, t('game.lehenda')]];
export const levelTitle = (lvl: number) => [...LEVEL_TITLES].reverse().find(([l]) => lvl >= l)![1];

// ---------------- Щоденні місії ----------------
export interface Mission { id: string; title: string; desc: string; goal: number; xp: number; value: (d: Day, u: UserData) => number }

const POOL: Mission[] = [
  { id: 'answers', title: t('game.rozmynka'), desc: t('game.dai_20_vidpovidei_u'), goal: 20, xp: 20, value: d => d.ex },
  { id: 'correct', title: t('game.snaiper'), desc: t('game.dai_15_pravylnykh_vidpovidei'), goal: 15, xp: 25, value: d => d.ok ?? 0 },
  { id: 'lesson', title: t('game.misiia_kampanii'), desc: t('game.proidy_1_urok'), goal: 1, xp: 25, value: d => d.lessons ?? 0 },
  { id: 'reviews', title: t('game.kolektsioner'), desc: t('game.povtory_10_sliv_zi'), goal: 10, xp: 20, value: d => d.reviews ?? 0 },
  { id: 'goal', title: t('game.denna_norma'), desc: t('game.vykonai_shchodennu_tsil_xp'), goal: 1, xp: 15, value: (d, u) => (d.xp >= u.settings.dailyGoal ? 1 : 0) },
  { id: 'ranked', title: t('game.arena'), desc: t('game.zihrai_1_reitynhovyi_match'), goal: 1, xp: 30, value: d => d.matches ?? 0 },
  { id: 'sets', title: t('game.trenuvannia_navychok'), desc: t('game.zavershy_2_nabory_vprav'), goal: 2, xp: 20, value: d => d.sets ?? 0 },
  { id: 'verbs', title: t('game.mission_verbs'), desc: t('game.mission_verbs_desc'), goal: 10, xp: 20, value: d => d.verbs ?? 0 },
  { id: 'ai', title: t('game.mission_ai'), desc: t('game.mission_ai_desc'), goal: 1, xp: 25, value: d => d.ai ?? 0 },
  { id: 'xp100', title: t('game.marafon'), desc: t('game.nabery_100_xp_za'), goal: 100, xp: 30, value: d => d.xp },
];

/** 4 місії на день: «Розминка» завжди + 3 інші, однакові протягом дня. */
export function dailyMissions(date = today()): Mission[] {
  let seed = [...date].reduce((a, c) => a * 31 + c.charCodeAt(0), 7) >>> 0;
  const rest = POOL.slice(1);
  const out = [POOL[0]];
  while (out.length < 4) {
    seed = (seed * 1103515245 + 12345) >>> 0;
    const m = rest.splice(seed % rest.length, 1)[0];
    out.push(m);
  }
  return out;
}

export function missionState(u: UserData, m: Mission) {
  const k = today();
  const day: Day = u.days[k] ?? { xp: 0, ex: 0 };
  const v = Math.min(m.goal, m.value(day, u));
  return { value: v, done: v >= m.goal, claimed: (u.claims?.[k] ?? []).includes(m.id) };
}

// ---------------- Трофеї ----------------
export type Rarity = 'common' | 'rare' | 'epic' | 'legendary';
export const RARITY: Record<Rarity, { name: string; color: string }> = {
  common: { name: t('game.zvychainyi'), color: '#B9B9B9' },
  rare: { name: t('game.ridkisnyi'), color: '#6EC1FF' },
  epic: { name: t('game.epichnyi'), color: '#C084FC' },
  legendary: { name: t('game.lehendarnyi'), color: '#F5D77A' },
};
export interface Trophy { id: string; title: string; desc: string; rarity: Rarity; icon: string; progress: (u: UserData) => [number, number] }

const sum = (u: UserData, f: keyof Day) => Object.values(u.days).reduce((a, d) => a + ((d[f] as number | undefined) ?? 0), 0);
const learned = (u: UserData) => Object.values(u.words).filter(w => isLearned(w.box)).length;
const passed = (u: UserData, level?: string) => LESSONS.filter(l => (!level || l.level === level) && lessonPassed(u, l.id)).length;
const total = (level: string) => LESSONS.filter(l => l.level === level).length;
const claimsTotal = (u: UserData) => Object.values(u.claims ?? {}).reduce((a, l) => a + l.length, 0);
const level = (u: UserData) => levelInfo(totalXp(u)).level;

export const TROPHIES: Trophy[] = [
  { id: 'first-steps', title: t('game.pershi_kroky'), desc: t('game.proidy_pershyi_urok'), rarity: 'common', icon: '◆', progress: u => [passed(u), 1] },
  { id: 'a0-clear', title: t('game.etap_a0_proideno'), desc: t('game.proidy_vsi_uroky_rivnia'), rarity: 'rare', icon: 'A0', progress: u => [passed(u, 'A0'), total('A0')] },
  { id: 'a1-clear', title: t('game.etap_a1_proideno'), desc: t('game.proidy_vsi_uroky_rivnia_2'), rarity: 'epic', icon: 'A1', progress: u => [passed(u, 'A1'), total('A1')] },
  { id: 'streak-3', title: t('game.u_rytmi'), desc: t('game.seriia_3_dni_pospil'), rarity: 'common', icon: '3', progress: u => [streak(u), 3] },
  { id: 'streak-7', title: t('game.tyzhden_vohniu'), desc: t('game.seriia_7_dniv_pospil'), rarity: 'rare', icon: '7', progress: u => [streak(u), 7] },
  { id: 'streak-30', title: t('game.nezlamnyi'), desc: t('game.seriia_30_dniv_pospil'), rarity: 'legendary', icon: '30', progress: u => [streak(u), 30] },
  { id: 'words-10', title: t('game.kolektsioner_sliv'), desc: t('game.vyvchy_10_sliv'), rarity: 'common', icon: 'W', progress: u => [learned(u), 10] },
  { id: 'words-50', title: t('game.skarbnytsia_sliv'), desc: t('game.vyvchy_50_sliv'), rarity: 'rare', icon: 'W+', progress: u => [learned(u), 50] },
  { id: 'words-150', title: t('game.zhyvyi_slovnyk'), desc: t('game.vyvchy_150_sliv'), rarity: 'epic', icon: 'W★', progress: u => [learned(u), 150] },
  { id: 'xp-500', title: t('game.nabyraie_obertiv'), desc: t('game.nabery_500_xp'), rarity: 'common', icon: 'XP', progress: u => [totalXp(u), 500] },
  { id: 'xp-3000', title: t('game.vazhkovahovyk'), desc: t('game.nabery_3000_xp'), rarity: 'rare', icon: 'XP', progress: u => [totalXp(u), 3000] },
  { id: 'xp-10000', title: t('game.tytan_navchannia'), desc: t('game.nabery_10_000_xp'), rarity: 'legendary', icon: 'XP', progress: u => [totalXp(u), 10000] },
  { id: 'level-5', title: t('game.riven_5'), desc: t('game.dosiahny_5_rivnia_hravtsia'), rarity: 'common', icon: '5', progress: u => [level(u), 5] },
  { id: 'level-10', title: t('game.riven_10'), desc: t('game.dosiahny_10_rivnia_hravtsia'), rarity: 'rare', icon: '10', progress: u => [level(u), 10] },
  { id: 'level-20', title: t('game.riven_20'), desc: t('game.dosiahny_20_rivnia_hravtsia'), rarity: 'epic', icon: '20', progress: u => [level(u), 20] },
  { id: 'sharpshooter', title: t('game.vluchnyi'), desc: t('game.dai_500_pravylnykh_vidpovidei'), rarity: 'rare', icon: '◎', progress: u => [sum(u, 'ok'), 500] },
  { id: 'perfect', title: t('game.bezdohanno'), desc: t('game.sklady_test_bez_zhodnoi'), rarity: 'rare', icon: '✓', progress: u => [u.tests.some(tx => tx.total > 0 && tx.score === tx.total) ? 1 : 0, 1] },
  { id: 'placement', title: t('game.rozvidka'), desc: t('game.proidy_test_vyznachennia_rivnia'), rarity: 'common', icon: '?', progress: u => [u.placement ? 1 : 0, 1] },
  { id: 'skill-tree', title: t('game.derevo_navychok'), desc: t('game.proidy_vpravy_vsikh_tem'), rarity: 'epic', icon: '⌘', progress: u => [GRAMMAR.filter(tx => (u.done[`g-${tx.id}`] ?? 0) >= 70).length, GRAMMAR.length] },
  { id: 'verbs-25', title: t('game.trophy_verbs25'), desc: t('game.trophy_verbs25_desc'), rarity: 'rare', icon: 'V', progress: u => [masteredCount(u), 25] },
  { id: 'verbs-100', title: t('game.trophy_verbs100'), desc: t('game.trophy_verbs100_desc'), rarity: 'epic', icon: 'V★', progress: u => [masteredCount(u), 100] },
  { id: 'ai-1', title: t('game.trophy_ai1'), desc: t('game.trophy_ai1_desc'), rarity: 'common', icon: 'AI', progress: u => [u.ai?.sessions ?? 0, 1] },
  { id: 'ai-10', title: t('game.trophy_ai10'), desc: t('game.trophy_ai10_desc'), rarity: 'rare', icon: 'AI+', progress: u => [u.ai?.sessions ?? 0, 10] },
  { id: 'arena-1', title: t('game.persha_peremoha'), desc: t('game.vyhrai_reitynhovyi_match'), rarity: 'rare', icon: '⚔', progress: u => [sum(u, 'wins'), 1] },
  { id: 'arena-25', title: t('game.hladiator'), desc: t('game.vyhrai_25_reitynhovykh_matchiv'), rarity: 'epic', icon: '⚔', progress: u => [sum(u, 'wins'), 25] },
  { id: 'missions-10', title: t('game.myslyvets_za_misiiamy'), desc: t('game.vykonai_10_shchodennykh_misii'), rarity: 'rare', icon: '!', progress: u => [claimsTotal(u), 10] },
  { id: 'missions-100', title: t('game.veteran_misii'), desc: t('game.vykonai_100_shchodennykh_misii'), rarity: 'legendary', icon: '!!', progress: u => [claimsTotal(u), 100] },
];

export const trophyDone = (u: UserData, tx: Trophy) => { const [v, g] = tx.progress(u); return v >= g; };
