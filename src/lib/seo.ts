// ===== SEO: заголовок, опис і canonical для кожної сторінки =====
import { lessonById } from '../data/course';
import { topicById } from '../data/grammar';
import { READING, WRITING } from '../data/skills';
import { t } from '../i18n';

const SITE = 'ENGLISH MASTER';
const DEFAULT_DESC = t('seo.bezkoshtovna_platforma_dlia_vyvchennia');

const SECTIONS: Record<string, [string, string]> = {
  home: [t('seo.anhliiska_vid_nulia_do'), DEFAULT_DESC],
  course: [t('seo.povnyi_kurs_anhliiskoi_a0'), t('seo.poslidovni_uroky_anhliiskoi_vid')],
  grammar: [t('seo.akademiia_hramatyky_anhliiskoi'), t('seo.usia_hramatyka_anhliiskoi_ukrainskoiu')],
  verbs: [t('seo.verbs_title'), t('seo.verbs_desc')],
  teacher: [t('seo.teacher_title'), t('seo.teacher_desc')],
  search: [t('seo.search_title'), t('seo.search_desc')],
  dict: [t('seo.anhliiskyi_slovnyk_z_vymovoiu'), t('seo.tematychnyi_slovnyk_anhliiskoi_z')],
  practice: [t('seo.vpravy_z_anhliiskoi_onlain'), t('seo.pereklad_rechen_skladannia_rechen')],
  listening: [t('seo.audiiuvannia_anhliiskoiu_listening'), t('seo.dialohy_anhliiskoiu_z_tekstom')],
  speaking: [t('seo.rozmovna_anhliiska_i_vymova'), t('seo.fonetyka_rozmovni_sytuatsii_brytanska')],
  reading: [t('seo.teksty_anhliiskoiu_dlia_chytannia'), t('seo.teksty_riznoi_skladnosti_z')],
  writing: [t('seo.pysmo_anhliiskoiu_writing'), t('seo.pysmovi_zavdannia_z_avtomatychnoiu')],
  tests: [t('seo.test_na_riven_anhliiskoi'), t('seo.bezkoshtovnyi_test_vyznachennia_rivnia')],
  ranked: [t('seo.ranked_reitynhovi_matchi_z'), t('seo.reitynhovi_matchi_z_anhliiskoi')],
  world: [t('seo.world_ranking_svitovyi_reitynh'), t('seo.svitovyi_reitynh_hravtsiv_english')],
  league: [t('seo.liha_i_reitynh_uchniv'), t('seo.tyzhnevi_lihy_english_master')],
  trophies: [t('seo.zal_trofeiv'), t('seo.kolektsiia_trofeiv_hravtsia_english')],
  stats: [t('seo.statystyka_hravtsia'), t('seo.analityka_navchannia_english_master')],
  progress: [t('seo.mii_prohres'), t('seo.osobystyi_kabinet_statystyka_slabki')],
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
  if (head === 'lesson') { const l = lessonById(arg); if (l) { title = t('seo.urok_anhliiskoi', { title: l.title, level: l.level }); desc = l.goal; } }
  if (head === 'topic') { const tx = topicById(arg); if (tx) { title = t('seo.hramatyka_anhliiskoi', { title: tx.title }); desc = tx.summary; } }
  if (head === 'text') { const tx = READING.find(x => x.id === arg); if (tx) { title = t('seo.tekst_anhliiskoiu', { title: tx.title, level: tx.level }); desc = t('seo.tekst_dlia_chytannia_z'); } }
  if (head === 'write') { const w = WRITING.find(x => x.id === arg); if (w) { title = t('seo.pysmo_anhliiskoiu', { title: w.title }); desc = w.task; } }
  if (head === 'test') { title = arg === 'placement' ? t('seo.test_na_riven_anhliiskoi_2') : t('seo.test_z_anhliiskoi'); desc = SECTIONS.tests[1]; }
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
