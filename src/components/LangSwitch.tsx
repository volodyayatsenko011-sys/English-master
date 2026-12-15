import { useEffect } from 'react';
import { LANGS, lang, applyLang, t, type Lang } from '../i18n';
import { setSettings, useData } from '../lib/store';
import { cx } from '../lib/util';

/** Перемикач мови: видимий значок із прапором, а вибір — через системний список (зручно на iPhone). */
export function LangSwitch({ full, className }: { full?: boolean; className?: string }) {
  const cur = LANGS.find(l => l.id === lang)!;
  const change = (v: string) => applyLang(v as Lang, l => setSettings({ lang: l, langAt: new Date().toISOString() }));
  return (
    <label className={cx('relative inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-xl border border-[#D4AF37]/40 bg-[#141414] px-2.5 text-sm font-bold text-[#F5D77A] transition hover:border-[#F5D77A] focus-within:ring-2 focus-within:ring-[#D4AF37]', className)}>
      <span aria-hidden className="text-base leading-none">{cur.flag}</span>
      <span aria-hidden>{full ? cur.name : cur.short}</span>
      <svg aria-hidden width="10" height="10" viewBox="0 0 10 10" className="opacity-70"><path d="M1 3l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.6" /></svg>
      <select value={lang} onChange={e => change(e.target.value)} aria-label={t('lang.label')}
        className="absolute inset-0 cursor-pointer appearance-none opacity-0">
        {LANGS.map(l => <option key={l.id} value={l.id}>{l.flag} {l.name}</option>)}
      </select>
    </label>
  );
}

/** Якщо мову змінено на іншому пристрої (прийшла із синхронізацією) — застосувати її. */
export function LangSync() {
  const want = useData().settings.lang;
  useEffect(() => {
    if (!want || want === lang) return;
    const guard = `em-lang-reload-${want}`;
    try { if (sessionStorage.getItem(guard)) return; sessionStorage.setItem(guard, '1'); } catch { /* */ }
    applyLang(want, () => undefined);
  }, [want]);
  return null;
}
