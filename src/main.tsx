import { loadContent, localizeContent } from './i18n';
import './index.css';

// Спершу мова: словник навчального змісту і переклад даних, лише потім — застосунок,
// щоб усі модулі (і обчислені під час імпорту тексти) бачили вже перекладені дані.
async function boot() {
  await loadContent();
  const [course, grammar, skills, vocab] = await Promise.all([
    import('./data/course'), import('./data/grammar'), import('./data/skills'), import('./data/vocab'),
  ]);
  localizeContent([course, grammar, skills, vocab].map(m => ({ ...m })));
  const [{ createRoot }, { App }, { initCloud }, { initLeague }] = await Promise.all([
    import('react-dom/client'), import('./App'), import('./lib/cloud'), import('./lib/league'),
  ]);
  initLeague();
  initCloud(); // до роутера: обробляє посилання з листів (#access_token=…)
  createRoot(document.getElementById('root')!).render(<App />);
}
boot();
