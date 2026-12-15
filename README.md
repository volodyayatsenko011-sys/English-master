# ENGLISH MASTER

Платформа для самостійного вивчення англійської від рівня A0 до C2 з поясненнями українською.

**Стек:** React 19 · TypeScript · Vite 7 · Tailwind CSS 4 · LocalStorage (з архітектурою під базу даних).
**Хостинг:** Vercel (статичний сайт, сервер не потрібен).

---

## Що вже є

| Розділ | Вміст |
|---|---|
| Головна | Поточний рівень, % проходження, щоденна ціль (XP), серія днів, рекомендації, календар, історія |
| Повний курс | A0 і A1: 7 модулів, 19 уроків, практика після кожного, контрольні модулів, фінальні іспити. A2–C2: затверджена програма модулів |
| Академія граматики | 17 повних тем (пояснення, «простими словами», формули, 3 форми, приклади з розбором, правила, винятки, типові помилки, порівняння, вправи) + каталог ще 38 тем |
| Словник | 196 слів у 15 темах: транскрипція, вимова, приклад, синоніми/антоніми, власний словник, інтервальне повторення |
| Практика | Переклад, складання речень, вибір відповіді, пропуски, виправлення помилок, змішане, слова, на швидкість, за темою |
| Listening | Діалоги з озвученням, текстом, перекладом і питаннями; диктант |
| Speaking | Розмовні ситуації, фонетика (12 звуків), British vs American |
| Reading | Тексти A0–A1 з перекладом абзаців, словничком і питаннями |
| Writing | Письмові завдання з автоматичною перевіркою, побудова речень |
| Тести | Тест визначення рівня (30 питань A1–C2), контрольні, іспити, пояснення кожної помилки |
| Ліга | Тижневі ліги (Бронзова → Діамантова), рейтинг за XP тижня, підвищення/пониження, загальний рейтинг |
| Мій прогрес | Акаунт і синхронізація між пристроями, статистика, точність за темами, слабкі теми, вивчені слова, налаштування |

Уся статистика рахується тільки з реальних відповідей користувача.

---

## Структура проєкту

```
english-master/
├── index.html              HTML-оболонка, SEO-мета, Open Graph, JSON-LD
├── package.json            залежності та скрипти
├── vite.config.ts          Vite + React + Tailwind + генерація sitemap/robots
├── seo.routes.ts           список сторінок для sitemap.xml
├── vercel.json             налаштування Vercel (SPA-перенаправлення, кеш, заголовки)
├── tsconfig.json           корінь TypeScript (посилання на два конфіги нижче)
├── tsconfig.app.json       TypeScript для коду застосунку (src/)
├── tsconfig.node.json      TypeScript для конфігів (vite.config.ts, seo.routes.ts)
├── .env.example            приклад змінної SITE_URL
├── .nvmrc                  версія Node.js (20)
├── .gitignore
├── supabase/schema.sql     таблиця прогресу і правила доступу для Supabase
├── public/                 статичні файли (копіюються як є)
│   ├── favicon.svg
│   ├── apple-touch-icon.png    іконка для iPhone
│   ├── icon-192.png, icon-512.png
│   ├── manifest.webmanifest    PWA: «Додати на початковий екран»
│   ├── og-image.png            картинка-прев'ю для соцмереж (1200×630)
│   ├── robots.txt              ⟵ оновлюється автоматично при збірці
│   └── sitemap.xml             ⟵ оновлюється автоматично при збірці
└── src/
    ├── main.tsx            точка входу
    ├── App.tsx             каркас: бічне меню, нижня навігація, маршрути, тема
    ├── index.css           Tailwind і глобальні стилі
    ├── types.ts            типи даних (вправи, уроки, теми, слова…)
    ├── vite-env.d.ts
    ├── lib/
    │   ├── store.ts        сховище прогресу (ProgressRepository)
    │   ├── progress.ts     рівень, статистика, слабкі теми, рекомендації
    │   ├── nav.ts          маршрутизація на шляхах (/course, /lesson-a0-1…)
    │   ├── seo.ts          title, description, canonical для кожної сторінки
    │   └── util.ts         перевірка відповідей, озвучення, утиліти
    ├── components/
    │   ├── ui.tsx          картки, кнопки, прогрес-бари, озвучення
    │   └── Exercises.tsx   рушій вправ (5 типів), режими тесту і швидкості
    ├── pages/              11 розділів сайту
    └── data/               навчальні матеріали
        ├── course.ts       модулі й уроки, програма A2–C2
        ├── grammar.ts      каталог граматики
        ├── grammar-a0.ts   теми рівня A0
        ├── grammar-a1.ts   теми рівня A1
        ├── vocab.ts        словник
        └── skills.ts       Reading, Listening, Speaking, Writing, тест рівня
```

---

## Запуск на комп'ютері

Потрібен [Node.js](https://nodejs.org) 20.19 або новіший.

```bash
npm install        # встановити залежності
npm run dev        # сайт на http://localhost:5173
npm run build      # продакшн-збірка в папку dist/
npm run preview    # переглянути зібраний сайт
npm run typecheck  # перевірка типів TypeScript
```

---

## Публікація: GitHub + Vercel

### Крок 1. Завантажити код на GitHub

**З комп'ютера (найпростіше):**
1. Розпакуй архів.
2. На [github.com/new](https://github.com/new) створи репозиторій `english-master` (без README).
3. В папці проєкту:
   ```bash
   git init
   git add .
   git commit -m "ENGLISH MASTER"
   git branch -M main
   git remote add origin https://github.com/ТВІЙ_ЛОГІН/english-master.git
   git push -u origin main
   ```
   Або в браузері: «uploading an existing file» → перетягни **вміст** папки (не саму папку) — GitHub на комп'ютері зберігає вкладені папки.

**З iPhone:** Safari не вміє завантажувати папки на GitHub, тому структура загубиться. Варіанти:
- скористатися комп'ютером лише для цього кроку;
- застосунок **Working Copy** (iOS): імпортуй ZIP → Commit → Push у свій репозиторій;
- попросити Claude завантажити проєкт у твій репозиторій напряму (якщо GitHub підключено до Claude).

### Крок 2. Підключити Vercel
1. Зайди на [vercel.com](https://vercel.com) → **Sign up with GitHub**.
2. **Add New → Project** → обери репозиторій `english-master` → **Import**.
3. Vercel сам визначить Vite. Перевір:
   - Framework Preset: **Vite**
   - Build Command: `npm run build`
   - Output Directory: `dist`
4. Натисни **Deploy**. Через 1–2 хвилини сайт буде на адресі `https://english-master-xxx.vercel.app`.

Після цього кожен `git push` автоматично оновлює сайт.

### Крок 3 (необов'язково). Власний домен
Vercel → Project → **Settings → Domains** → додай домен і налаштуй DNS за підказкою.
Потім у **Settings → Environment Variables** додай `SITE_URL=https://твій-домен.com` і зроби **Redeploy** — canonical, Open Graph, sitemap.xml і robots.txt оновляться під новий домен.

---

## SEO

- Кожна сторінка має власну адресу (`/grammar`, `/topic-present-simple`, `/lesson-a0-1`), заголовок, опис і canonical (див. `src/lib/seo.ts`).
- `index.html`: мета-теги, Open Graph, Twitter Card, JSON-LD (`WebSite`, `Course`), `noscript`-опис.
- `sitemap.xml` генерується з даних курсу під час кожної збірки (`seo.routes.ts`): нові уроки й теми потрапляють туди автоматично.
- `robots.txt` дозволяє індексацію і вказує на sitemap; закриває особистий кабінет `/progress`.
- Адреса сайту: `https://www.english-masters.com.ua` (змінюється у `vite.config.ts` або змінною `SITE_URL`).

Після публікації додай сайт у [Google Search Console](https://search.google.com/search-console) і надішли `https://твій-сайт/sitemap.xml`.

---

## Акаунти і синхронізація прогресу (Supabase)

Прогрес завжди зберігається локально (LocalStorage), тож сайт працює і без інтернету.
Якщо підключено Supabase, користувач може увійти (email + пароль), і прогрес
синхронізується між усіма пристроями. При вході дані з пристрою й з хмари **об'єднуються**
(найкращі результати уроків, усі тести, слова, історія), нічого не губиться.

Код: `src/lib/cloud.ts` (вхід, реєстрація, відновлення пароля, синхронізація, злиття даних),
`src/components/Account.tsx` (інтерфейс), `src/config.ts` (ключі). Без бібліотек — лише REST API Supabase.

### Підключення
1. Зареєструйся на [supabase.com](https://supabase.com) → **New project** (регіон: Central EU / Frankfurt).
2. **SQL Editor → New query** → встав вміст `supabase/schema.sql` → **Run**.
   Створяться таблиці `progress` (прогрес, бачить лише власник), `league_members` і `players` (рейтинг, бачать усі, хто увійшов; змінювати можна лише свій рядок).
3. **Authentication → URL Configuration**:
   - Site URL: `https://www.english-masters.com.ua`
   - Redirect URLs: `https://www.english-masters.com.ua/**`
4. **Project Settings → API**: скопіюй **Project URL** і **anon / publishable key**.
5. На Vercel: **Settings → Environment Variables** додай
   `VITE_SUPABASE_URL` і `VITE_SUPABASE_ANON_KEY` → **Redeploy**.

Ключ `anon` публічний за задумом Supabase; дані захищені правилами RLS.
Без цих змінних сайт працює як раніше, лише без акаунтів.

### Інша база даних
Локальне сховище реалізує інтерфейс `ProgressRepository` (`src/lib/store.ts`), а синхронізація
працює через функції `pull`/`push` у `src/lib/cloud.ts` — їх можна переписати під будь-який API.

## Як додавати матеріали

- **Урок:** новий об'єкт у масиві `LESSONS` (`src/data/course.ts`); модуль — у `MODULES`.
- **Граматична тема:** об'єкт `GrammarTopic` у `src/data/grammar-a1.ts` (або новий файл, підключений у `grammar.ts`) і прибрати її з `PLANNED`.
- **Слово:** рядок у `src/data/vocab.ts` у форматі
  `англ|транскрипція|укр|приклад|переклад прикладу|синоніми|антоніми`.
- **Текст, діалог, письмове завдання:** масиви `READING`, `DIALOGUES`, `WRITING` у `src/data/skills.ts`.

Типи всіх матеріалів — у `src/types.ts`.

---

## Сумісність

- Safari / iPhone: нижня навігація з урахуванням «чубчика» (safe-area), поля введення 16px (без автозуму), PWA-іконки.
- Темна і світла тема (налаштування в «Мій прогрес»).
- Озвучення працює через Web Speech API пристрою; набір голосів залежить від системи.
- Старі посилання виду `/#course` автоматично перенаправляються на `/course`.
