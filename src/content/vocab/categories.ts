import type { VocabCategory } from '../types';

const C = (id: string, icon: string, uk: string, ru: string, en: string, group: VocabCategory['group']): VocabCategory => ({ id, icon, title: { uk, ru, en }, group });

/** The 30 Vocabulary Universe categories. Order = display order. */
export const VOCAB_CATEGORIES: VocabCategory[] = [
  C('everyday', '☕', 'Повсякденна англійська', 'Повседневный английский', 'Everyday English', 'life'),
  C('family', '👨‍👩‍👧', 'Родина і стосунки', 'Семья и отношения', 'Family & relationships', 'life'),
  C('food', '🍳', 'Їжа і кулінарія', 'Еда и кулинария', 'Food & cooking', 'life'),
  C('travel', '✈️', 'Подорожі й транспорт', 'Путешествия и транспорт', 'Travel & transport', 'life'),
  C('sports', '⚽', 'Спорт', 'Спорт', 'Sports', 'life'),
  C('nature', '🌿', 'Природа і довкілля', 'Природа и экология', 'Nature & environment', 'life'),
  C('education', '🎓', 'Освіта', 'Образование', 'Education', 'study'),
  C('science', '🔬', 'Наука', 'Наука', 'Science', 'study'),
  C('math', '➗', 'Математика', 'Математика', 'Mathematics', 'study'),
  C('history', '🏛️', 'Історія', 'История', 'History', 'study'),
  C('literature', '📚', 'Література', 'Литература', 'Literature', 'study'),
  C('academic', '🧾', 'Академічна англійська', 'Академический английский', 'Academic English', 'study'),
  C('work', '💼', 'Робота і кар\'єра', 'Работа и карьера', 'Work & careers', 'pro'),
  C('business', '📈', 'Бізнес', 'Бизнес', 'Business', 'pro'),
  C('finance', '🏦', 'Фінанси і банки', 'Финансы и банки', 'Finance & banking', 'pro'),
  C('professional', '🗂️', 'Професійна англійська', 'Профессиональный английский', 'Professional English', 'pro'),
  C('tech', '📱', 'Технології', 'Технологии', 'Technology', 'pro'),
  C('it', '💻', 'IT і програмування', 'IT и программирование', 'IT & programming', 'pro'),
  C('engineering', '⚙️', 'Інженерія', 'Инженерия', 'Engineering', 'pro'),
  C('medicine', '🩺', 'Медицина', 'Медицина', 'Medicine', 'pro'),
  C('law', '⚖️', 'Право', 'Право', 'Law', 'society'),
  C('politics', '🗳️', 'Політика і суспільство', 'Политика и общество', 'Politics & society', 'society'),
  C('psychology', '🧠', 'Психологія', 'Психология', 'Psychology', 'society'),
  C('culture', '🎭', 'Культура і мистецтво', 'Культура и искусство', 'Culture & arts', 'society'),
  C('communication', '💬', 'Спілкування', 'Общение', 'Communication', 'society'),
  C('internet', '🌐', 'Інтернет і соцмережі', 'Интернет и соцсети', 'Internet & social media', 'society'),
  C('slang', '😎', 'Сленг', 'Сленг', 'Slang', 'language'),
  C('idioms', '🎩', 'Ідіоми', 'Идиомы', 'Idioms', 'language'),
  C('phrasal', '🧩', 'Фразові дієслова', 'Фразовые глаголы', 'Phrasal verbs', 'language'),
  C('collocations', '🔗', 'Колокації', 'Коллокации', 'Collocations', 'language'),
];

export const GROUP_TITLE: Record<VocabCategory['group'], { uk: string; ru: string; en: string }> = {
  life: { uk: 'Життя', ru: 'Жизнь', en: 'Life' },
  study: { uk: 'Навчання і наука', ru: 'Учёба и наука', en: 'Study & science' },
  pro: { uk: 'Професії', ru: 'Профессии', en: 'Professional' },
  society: { uk: 'Суспільство', ru: 'Общество', en: 'Society' },
  language: { uk: 'Жива мова', ru: 'Живой язык', en: 'Living language' },
};

/** Where the original A0–A1 starter categories (src/data/vocab.ts) live in the Universe. */
export const STARTER_MAP: Record<string, string> = {
  greet: 'everyday', people: 'family', numbers: 'math', colors: 'everyday', time: 'everyday', food: 'food', home: 'everyday',
  body: 'medicine', clothes: 'everyday', city: 'travel', jobs: 'work', weather: 'nature', verbs: 'everyday', adj: 'everyday', free: 'sports',
};
