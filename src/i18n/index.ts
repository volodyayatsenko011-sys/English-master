// ===== Багатомовність ENGLISH MASTER (uk / ru / en) =====
// Інтерфейс: ключі перекладу в src/i18n/locales/{uk,ru,en}.json → t('namespace.key', { змінні }).
// Навчальний зміст: словники «український текст → переклад» у public/i18n/content.{ru,en}.json,
// застосовуються до даних уроків один раз під час запуску (див. localizeContent).
// Мова визначається до першого рендеру; при зміні мови сторінка перезавантажується,
// тож усі тексти (і ті, що обчислюються під час імпорту модулів) завжди однією мовою.
import uk from './locales/uk.json';
import ru from './locales/ru.json';
import en from './locales/en.json';

export type Lang = 'uk' | 'ru' | 'en';
export const LANGS: { id: Lang; name: string; short: string; flag: string; locale: string }[] = [
  { id: 'uk', name: 'Українська', short: 'UA', flag: '🇺🇦', locale: 'uk-UA' },
  { id: 'ru', name: 'Русский', short: 'RU', flag: '🇷🇺', locale: 'ru-RU' },
  { id: 'en', name: 'English', short: 'EN', flag: '🇬🇧', locale: 'en-GB' },
];
export const DEFAULT_LANG: Lang = 'uk';

type Plural = { one?: string; few?: string; many?: string; other: string };
type Dict = Record<string, string | Plural>;
const DICTS: Record<Lang, Dict> = { uk: uk as Dict, ru: ru as Dict, en: en as Dict };

const DATA_KEY = 'english-master-v1';
const LANG_KEY = 'em-lang';
const isLang = (x: unknown): x is Lang => x === 'uk' || x === 'ru' || x === 'en';

/** Мова: з профілю (синхронізується), інакше з локального вибору гостя, інакше українська. */
function detect(): Lang {
  try {
    const s = JSON.parse(localStorage.getItem(DATA_KEY) || 'null')?.settings?.lang;
    if (isLang(s)) return s;
    const g = localStorage.getItem(LANG_KEY);
    if (isLang(g)) return g;
  } catch { /* приватний режим або сервер збірки */ }
  return DEFAULT_LANG;
}

export const lang: Lang = typeof localStorage === 'undefined' ? DEFAULT_LANG : detect();
export const locale = LANGS.find(l => l.id === lang)!.locale;
if (typeof document !== 'undefined') document.documentElement.lang = lang;

const missing = new Set<string>();
/** Ключі, яких бракує в поточній мові (для тестів: window.__i18nMissing). */
export const missingKeys = () => [...missing];
if (typeof window !== 'undefined') (window as unknown as { __i18nMissing: () => string[] }).__i18nMissing = missingKeys;

const plural = new Intl.PluralRules(locale);
function pick(entry: string | Plural, n?: number): string {
  if (typeof entry === 'string') return entry;
  if (n == null) return entry.other;
  const cat = plural.select(n) as keyof Plural;
  return entry[cat] ?? entry.other;
}

/**
 * Переклад за ключем. Змінні: {name}. Множина: якщо значення в JSON — об'єкт
 * { one, few, many, other }, форма обирається за змінною `count`.
 * Бракує перекладу → українська → сам ключ (інтерфейс ніколи не ламається).
 */
export function t(key: string, vars?: Record<string, string | number | null | undefined>): string {
  let entry = DICTS[lang][key];
  if (entry == null) {
    missing.add(key);
    entry = DICTS.uk[key] ?? key;
  }
  const s = pick(entry, typeof vars?.count === 'number' ? vars.count : undefined);
  return vars ? s.replace(/\{(\w+)\}/g, (m, k) => (vars[k] != null ? String(vars[k]) : m)) : s;
}

/** Зберегти вибір мови і перезапустити інтерфейс. */
export function applyLang(next: Lang, persist: (l: Lang) => void) {
  try { localStorage.setItem(LANG_KEY, next); } catch { /* */ }
  persist(next);
  if (next !== lang) setTimeout(() => location.reload(), 60);
}

// ---------------- Навчальний зміст ----------------
let content: Record<string, string> = {};

/** Завантажує словник змісту для поточної мови (для uk нічого не потрібно). */
export async function loadContent(): Promise<void> {
  if (lang === 'uk') return;
  try {
    const r = await fetch(`/i18n/content.${lang}.json`, { cache: 'force-cache' });
    if (r.ok) content = await r.json();
  } catch { /* офлайн — залишається українська */ }
}

/** Переклад рядка навчального змісту (або сам рядок, якщо перекладу немає). */
export const tc = (s: string): string => (s && content[s] != null ? content[s] : s);
export const hasContent = (s: string) => content[s] != null;

const CYR = /[А-Яа-яІіЇїЄєҐґ]/;
/**
 * Замінює в даних (уроки, граматика, словник, тексти) усі українські рядки перекладом.
 * Англійські приклади й відповіді не чіпаються — вони без кирилиці.
 * Для англійської мови український текст завдання «переклади українською» залишається
 * (поле `uk` у вправах типу translate) — інакше зникне сам предмет вправи.
 */
export function localizeContent(root: unknown) {
  if (lang === 'uk') return;
  const seen = new WeakSet<object>();
  const walk = (o: unknown) => {
    if (!o || typeof o !== 'object' || seen.has(o as object)) return;
    seen.add(o as object);
    const rec = o as Record<string, unknown>;
    const keepUk = lang === 'en' && rec.t === 'translate';
    for (const k of Object.keys(rec)) {
      const v = rec[k];
      if (typeof v === 'string') {
        if (keepUk && k === 'uk') continue;
        if (CYR.test(v) && content[v] != null) rec[k] = content[v];
      } else walk(v);
    }
  };
  walk(root);
}

/** Назва сезону з сервера («Сезон 3») мовою інтерфейсу. */
export const seasonName = (s: string | null | undefined) => (s ?? '').replace(/^Сезон (\d+)$/, (_, n) => t('ranked.season_n', { n }));
