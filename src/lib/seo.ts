// ===== SEO: заголовок, опис і canonical для кожної сторінки =====
import { lessonById } from '../data/course';
import { topicById } from '../data/grammar';
import { READING, WRITING } from '../data/skills';

const SITE = 'ENGLISH MASTER';
const DEFAULT_DESC = 'Безкоштовна платформа для вивчення англійської від нуля до C2: курс з уроками, граматика українською, словник з вимовою, аудіювання, читання, письмо і тести рівня.';

const SECTIONS: Record<string, [string, string]> = {
  home: ['Англійська від нуля до C2', DEFAULT_DESC],
  course: ['Повний курс англійської A0–C2', 'Послідовні уроки англійської від абсолютного нуля: модулі, практика після кожної теми, контрольні та фінальні іспити.'],
  grammar: ['Академія граматики англійської', 'Уся граматика англійської українською: часи, артиклі, займенники, модальні дієслова, умовні речення — з формулами, прикладами, винятками і вправами.'],
  dict: ['Англійський словник з вимовою', 'Тематичний словник англійської з транскрипцією, вимовою, прикладами, синонімами, антонімами та інтервальним повторенням.'],
  practice: ['Вправи з англійської онлайн', 'Переклад речень, складання речень, заповнення пропусків, виправлення помилок і тренування на швидкість.'],
  listening: ['Аудіювання англійською (Listening)', 'Діалоги англійською з текстом, перекладом і питаннями на розуміння, диктанти.'],
  speaking: ['Розмовна англійська і вимова (Speaking)', 'Фонетика, розмовні ситуації, британська та американська вимова, практика відповідей.'],
  reading: ['Тексти англійською для читання (Reading)', 'Тексти різної складності з перекладом абзаців, новими словами і питаннями.'],
  writing: ['Письмо англійською (Writing)', 'Письмові завдання з автоматичною перевіркою граматики: речення, повідомлення, листи.'],
  tests: ['Тест на рівень англійської та іспити', 'Безкоштовний тест визначення рівня англійської A1–C2, контрольні модулів і фінальні іспити з поясненням помилок.'],
  ranked: ['Ranked — рейтингові матчі з англійської', 'Рейтингові матчі з англійської: ELO, ранги від BRONZE до GLOBAL, матчі з AI та реальними суперниками, титул WORLD CHAMPION.'],
  world: ['WORLD RANKING — світовий рейтинг', 'Світовий рейтинг гравців ENGLISH MASTER за ELO: WORLD CHAMPION, GLOBAL LEGENDS, GLOBAL ELITE, TOP 100.'],
  league: ['Ліга і рейтинг учнів', 'Тижневі ліги ENGLISH MASTER: змагайся з іншими учнями за XP і піднімайся з Бронзової до Діамантової ліги.'],
  trophies: ['Зал трофеїв', 'Колекція трофеїв гравця ENGLISH MASTER: звичайні, рідкісні, епічні й легендарні нагороди за реальний прогрес.'],
  stats: ['Статистика гравця', 'Аналітика навчання ENGLISH MASTER: XP і відповіді по днях, точність граматики, навички, динаміка ELO.'],
  progress: ['Мій прогрес', 'Особистий кабінет: статистика, слабкі теми, вивчені слова, історія навчання.'],
};

function setMeta(sel: string, attr: string, value: string) {
  let el = document.head.querySelector<HTMLElement>(sel);
  if (!el) {
    const m = sel.match(/^(\w+)\[(\w+(?::\w+)?)="([^"]+)"\]$/);
    if (!m) return;
    el = document.createElement(m[1]);
    el.setAttribute(m[2], m[3]);
    document.head.appendChild(el);
  }
  el.setAttribute(attr, value);
}

export function pageMeta(head: string, arg: string) {
  let [title, desc] = SECTIONS[head] ?? SECTIONS.home;
  if (head === 'lesson') { const l = lessonById(arg); if (l) { title = `${l.title} — урок англійської ${l.level}`; desc = l.goal; } }
  if (head === 'topic') { const t = topicById(arg); if (t) { title = `${t.title} — граматика англійської`; desc = t.summary; } }
  if (head === 'text') { const t = READING.find(x => x.id === arg); if (t) { title = `${t.title} — текст англійською ${t.level}`; desc = 'Текст для читання з перекладом і питаннями.'; } }
  if (head === 'write') { const w = WRITING.find(x => x.id === arg); if (w) { title = `${w.title} — письмо англійською`; desc = w.task; } }
  if (head === 'test') { title = arg === 'placement' ? 'Тест на рівень англійської онлайн' : 'Тест з англійської'; desc = SECTIONS.tests[1]; }
  const full = `${title} | ${SITE}`;
  document.title = full;
  const url = location.origin + location.pathname;
  setMeta('meta[name="description"]', 'content', desc);
  setMeta('link[rel="canonical"]', 'href', url);
  setMeta('meta[property="og:title"]', 'content', full);
  setMeta('meta[property="og:description"]', 'content', desc);
  setMeta('meta[property="og:url"]', 'content', url);
  setMeta('meta[name="twitter:title"]', 'content', full);
  setMeta('meta[name="twitter:description"]', 'content', desc);
}
