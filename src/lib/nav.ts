// ===== Маршрутизація на звичайних шляхах (History API) =====
// /            → home
// /course      → course
// /lesson-a0-1 → lesson-a0-1  (усе, що після першого «-», — параметр сторінки)
// Старі посилання виду /#course автоматично перетворюються на /course.

export const href = (route: string) => (route === 'home' ? '/' : `/${route}`);

export function currentRoute(): string {
  const fromHash = decodeURIComponent(location.hash.slice(1));
  if (fromHash) {
    history.replaceState(null, '', href(fromHash));
    return fromHash;
  }
  return decodeURIComponent(location.pathname.replace(/^\/+|\/+$/g, '')) || 'home';
}

export const NAV_EVENT = 'em:navigate';

/** Перехід усередині застосунку. search (напр. "?w=travel.luggage") зберігається — посилання на конкретне слово чи фільтр працюють. */
export function go(route: string, search = '') {
  const url = href(route) + search;
  if (url !== location.pathname + location.search) history.pushState(null, '', url);
  dispatchEvent(new Event(NAV_EVENT));
}

/** Перехоплює кліки по внутрішніх посиланнях, щоб не перезавантажувати сторінку. */
export function interceptLinks() {
  const onClick = (e: MouseEvent) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const a = (e.target as Element | null)?.closest?.('a');
    if (!a || a.target || a.hasAttribute('download')) return;
    const url = new URL(a.href, location.href);
    if (url.origin !== location.origin) return;
    e.preventDefault();
    go(url.pathname.replace(/^\/+|\/+$/g, '') || 'home', url.search);
  };
  document.addEventListener('click', onClick);
  return () => document.removeEventListener('click', onClick);
}
