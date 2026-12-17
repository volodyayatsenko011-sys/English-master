// Grammar Encyclopedia — A2 topics. Original content written for ENGLISH MASTER.
// Every learner-facing text exists in Ukrainian, Russian and English (T(uk, ru, en)); English examples stay English.
import type { GrammarTopic, Example, Exercise } from '../../types';
import { lang } from '../../i18n';

const T = (uk: string, ru: string, en: string) => (lang === 'ru' ? ru : lang === 'en' ? en : uk);
/** Example: English + translation (empty in the English interface) + optional analysis note. */
const X = (en: string, uk: string, ru: string, note?: [string, string, string]): Example => ({ en, uk: lang === 'en' ? '' : T(uk, ru, ''), note: note && T(...note) });
const W = (why: [string, string, string]) => T(...why);
/** Translation exercise: the prompt stays in Ukrainian for the English interface (it is the source text). */
const TR = (uk: string, ru: string, a: string[]): Exercise => ({ t: 'translate', uk: lang === 'ru' ? ru : uk, a });

const TENSES = 'Часи', MODALS = 'Модальні дієслова', ADJ = 'Прикметники та прислівники', COND = 'Умовні речення';

export const GRAMMAR_A2: GrammarTopic[] = [
  // ------------------------------------------------------------------ PAST CONTINUOUS
  {
    id: 'past-continuous', level: 'A2', group: TENSES, related: ['past-simple', 'present-continuous', 'present-perfect'],
    title: T('Past Continuous — минулий тривалий час', 'Past Continuous — прошедшее длительное время', 'Past Continuous'),
    summary: T('Дія, яка тривала в певний момент у минулому або була фоном для іншої події.', 'Действие, которое длилось в определённый момент в прошлом или было фоном для другого события.', 'An action in progress at a moment in the past, or the background to another event.'),
    explain: T(
      `Past Continuous показує процес у минулому: що саме відбувалося в конкретний момент. «О восьмій вечора я вечеряв» — I was having dinner at 8 p.m. Нас цікавить не результат, а те, що дія тривала.\n\nНайчастіше цей час працює в парі з Past Simple. Довга дія — Past Continuous (фон), коротка подія, яка її перервала, — Past Simple: I was walking home when it started to rain. Перша частина — «картинка», друга — те, що в ній сталося.\n\nУтворення: was/were + дієслово з -ing. Was — для I, he, she, it; were — для you, we, they. Заперечення: wasn't/weren't + -ing. Питання: Was/Were на початку речення.\n\nДві дії одночасно — обидві в Past Continuous, зазвичай зі сполучником while: While I was cooking, my brother was watching TV.`,
      `Past Continuous показывает процесс в прошлом: что именно происходило в конкретный момент. «В восемь вечера я ужинал» — I was having dinner at 8 p.m. Нас интересует не результат, а то, что действие длилось.\n\nЧаще всего это время работает в паре с Past Simple. Длительное действие — Past Continuous (фон), короткое событие, которое его прервало, — Past Simple: I was walking home when it started to rain. Первая часть — «картинка», вторая — то, что в ней случилось.\n\nОбразование: was/were + глагол с -ing. Was — для I, he, she, it; were — для you, we, they. Отрицание: wasn't/weren't + -ing. Вопрос: Was/Were в начале предложения.\n\nДва действия одновременно — оба в Past Continuous, обычно с союзом while: While I was cooking, my brother was watching TV.`,
      `Past Continuous describes a process in the past: what was happening at a particular moment. "At 8 p.m. I was having dinner." We care about the action being in progress, not about its result.\n\nIt often works together with Past Simple. The longer action is Past Continuous (the background); the short event that interrupts it is Past Simple: I was walking home when it started to rain.\n\nForm: was/were + verb-ing. Was for I, he, she, it; were for you, we, they. Negative: wasn't/weren't + -ing. Questions start with Was/Were.\n\nTwo actions in progress at the same time are both in Past Continuous, usually joined with while: While I was cooking, my brother was watching TV.`),
    simple: T('Що відбувалося в той момент? → was/were + -ing. Довга дія — Continuous, коротка подія, що її перервала, — Past Simple.', 'Что происходило в тот момент? → was/were + -ing. Длительное действие — Continuous, короткое событие, которое его прервало, — Past Simple.', 'What was happening at that moment? → was/were + -ing. Long background action = Continuous; the short event that interrupts it = Past Simple.'),
    formulas: [
      { label: T('Ствердження', 'Утверждение', 'Affirmative'), f: 'I / he / she / it + was + V-ing   ·   you / we / they + were + V-ing' },
      { label: T('Заперечення', 'Отрицание', 'Negative'), f: "Subject + wasn't / weren't + V-ing" },
      { label: T('Питання', 'Вопрос', 'Question'), f: 'Was / Were + subject + V-ing …?' },
      { label: T('Перервана дія', 'Прерванное действие', 'Interrupted action'), f: 'Past Continuous + when + Past Simple' },
    ],
    forms: {
      aff: [X('I was reading a book.', 'Я читав книжку.', 'Я читал книгу.'), X('They were playing football.', 'Вони грали у футбол.', 'Они играли в футбол.'), X('She was talking on the phone.', 'Вона розмовляла по телефону.', 'Она разговаривала по телефону.')],
      neg: [X("I wasn't sleeping.", 'Я не спав.', 'Я не спал.'), X("We weren't listening.", 'Ми не слухали.', 'Мы не слушали.'), X("He wasn't working yesterday.", 'Він учора не працював.', 'Он вчера не работал.')],
      q: [X('Were you watching TV?', 'Ти дивився телевізор?', 'Ты смотрел телевизор?'), X('Was it raining?', 'Ішов дощ?', 'Шёл дождь?'), X('What were you doing at nine?', 'Що ти робив о дев\'ятій?', 'Что ты делал в девять?')],
    },
    examples: [
      X('At 7 o\'clock I was having breakfast.', 'О сьомій я снідав.', 'В семь часов я завтракал.', ['Конкретний момент у минулому + процес.', 'Конкретный момент в прошлом + процесс.', 'A specific past moment + an action in progress.']),
      X('I was walking home when it started to rain.', 'Я йшов додому, коли почався дощ.', 'Я шёл домой, когда начался дождь.', ['Фон (was walking) перервала подія (started).', 'Фон (was walking) прервало событие (started).', 'Background (was walking) interrupted by an event (started).']),
      X('While she was cooking, he was setting the table.', 'Поки вона готувала, він накривав на стіл.', 'Пока она готовила, он накрывал на стол.', ['Дві тривалі дії одночасно → обидві Continuous.', 'Два длительных действия одновременно → оба Continuous.', 'Two simultaneous actions in progress → both Continuous.']),
      X('The phone rang while I was having a shower.', 'Телефон задзвонив, поки я був у душі.', 'Телефон зазвонил, пока я был в душе.', ['while + тривала дія.', 'while + длительное действие.', 'while + the longer action.']),
      X('What were you doing when I called?', 'Що ти робив, коли я зателефонував?', 'Что ты делал, когда я позвонил?', ['Питання: were + підмет + -ing.', 'Вопрос: were + подлежащее + -ing.', 'Question: were + subject + -ing.']),
      X("They weren't listening to the teacher.", 'Вони не слухали вчителя.', 'Они не слушали учителя.', ["weren't + -ing.", "weren't + -ing.", "weren't + -ing."]),
    ],
    rules: [
      T('was — для I/he/she/it, were — для you/we/they.', 'was — для I/he/she/it, were — для you/we/they.', 'was with I/he/she/it; were with you/we/they.'),
      T('when зазвичай вводить коротку подію (Past Simple), while — тривалу дію (Past Continuous).', 'when обычно вводит короткое событие (Past Simple), while — длительное действие (Past Continuous).', 'when usually introduces the short event (Past Simple); while introduces the longer action (Past Continuous).'),
      T('Послідовні дії (спочатку одне, потім інше) — лише Past Simple: I got up, had a shower and left.', 'Последовательные действия (сначала одно, потом другое) — только Past Simple: I got up, had a shower and left.', 'A sequence of completed actions uses Past Simple only: I got up, had a shower and left.'),
      T('Past Continuous часто описує атмосферу на початку розповіді: The sun was shining and birds were singing.', 'Past Continuous часто описывает атмосферу в начале рассказа: The sun was shining and birds were singing.', 'Past Continuous often sets the scene at the start of a story: The sun was shining and birds were singing.'),
      T('Правопис -ing такий самий, як у Present Continuous: make → making, run → running, lie → lying.', 'Правописание -ing такое же, как в Present Continuous: make → making, run → running, lie → lying.', 'Spelling of -ing is the same as in Present Continuous: make → making, run → running, lie → lying.'),
    ],
    exceptions: [
      T('Дієслова стану (know, want, like, believe, own) не вживаються в Continuous: I knew the answer (не «was knowing»).', 'Глаголы состояния (know, want, like, believe, own) не употребляются в Continuous: I knew the answer (не «was knowing»).', 'State verbs (know, want, like, believe, own) are not used in Continuous: I knew the answer (not "was knowing").'),
      T('Іноді обидва варіанти можливі, але зі зміною змісту: When he arrived, we had dinner (почали вечеряти після) / we were having dinner (уже вечеряли).', 'Иногда возможны оба варианта, но смысл меняется: When he arrived, we had dinner (начали ужинать после) / we were having dinner (уже ужинали).', 'Sometimes both are possible with a change of meaning: When he arrived, we had dinner (started after he came) / we were having dinner (were already eating).'),
      T('У розмові was часто вживають з you лише помилково — правильно завжди you were.', 'В разговоре was с you — частая ошибка; правильно всегда you were.', 'Using was with you is a common error — it is always you were.'),
    ],
    mistakes: [
      { wrong: 'I was watch TV.', right: 'I was watching TV.', why: W(['Після was/were потрібне дієслово з -ing.', 'После was/were нужен глагол с -ing.', 'After was/were use the -ing form.']) },
      { wrong: 'They was playing.', right: 'They were playing.', why: W(['they → were.', 'they → were.', 'they → were.']) },
      { wrong: 'When I was arriving, she cooked.', right: 'When I arrived, she was cooking.', why: W(['Коротка подія — Past Simple, тривала — Continuous.', 'Короткое событие — Past Simple, длительное — Continuous.', 'Short event = Past Simple; longer action = Continuous.']) },
      { wrong: 'I was knowing her name.', right: 'I knew her name.', why: W(['know — дієслово стану, без -ing.', 'know — глагол состояния, без -ing.', 'know is a state verb — no -ing.']) },
      { wrong: 'What you were doing?', right: 'What were you doing?', why: W(['У питанні were стоїть перед підметом.', 'В вопросе were стоит перед подлежащим.', 'In questions were goes before the subject.']) },
    ],
    compare: {
      title: 'Past Continuous vs Past Simple',
      text: T('Continuous — процес, фон. Simple — завершена подія або послідовність подій.', 'Continuous — процесс, фон. Simple — завершённое событие или последовательность событий.', 'Continuous = process, background. Simple = a completed event or a sequence of events.'),
      rows: [
        ['I was reading at 9.', T('О 9 я читав (процес).', 'В 9 я читал (процесс).', 'in progress at 9'), 'Continuous'],
        ['I read a book yesterday.', T('Учора я прочитав книжку.', 'Вчера я прочитал книгу.', 'completed'), 'Simple'],
        ['I was sleeping when you called.', T('Я спав, коли ти подзвонив.', 'Я спал, когда ты позвонил.', 'background + event'), 'Continuous + Simple'],
      ],
    },
    ex: [
      { t: 'choice', q: 'At 10 p.m. yesterday I ___ a film.', o: ['watched', 'was watching', 'am watching'], a: 1, why: W(['Конкретний момент у минулому → процес.', 'Конкретный момент в прошлом → процесс.', 'A specific past moment → action in progress.']) },
      { t: 'choice', q: 'They ___ football when it started to snow.', o: ['were playing', 'was playing', 'played'], a: 0, why: W(['they → were; фон для події.', 'they → were; фон для события.', 'they → were; background to an event.']) },
      { t: 'choice', q: 'I ___ my keys while I was running.', o: ['was losing', 'lost', 'lose'], a: 1, why: W(['Коротка подія → Past Simple.', 'Короткое событие → Past Simple.', 'Short event → Past Simple.']) },
      { t: 'gap', q: 'She ___ (sleep) when the alarm went off.', a: ['was sleeping'], why: W(['she → was + -ing.', 'she → was + -ing.', 'she → was + -ing.']) },
      { t: 'gap', q: 'We ___ (not / listen) to the radio.', a: ["weren't listening", 'were not listening'] },
      { t: 'gap', q: 'What ___ you doing at 6 p.m. yesterday?', a: ['were'], why: W(['Питання: were + підмет + -ing.', 'Вопрос: were + подлежащее + -ing.', 'Question: were + subject + -ing.']) },
      { t: 'fix', wrong: 'I was knowing the answer.', a: ['I knew the answer.'], why: W(['know не вживається в Continuous.', 'know не употребляется в Continuous.', 'know is not used in Continuous.']) },
      { t: 'fix', wrong: 'He were cooking dinner.', a: ['He was cooking dinner.'], why: W(['he → was.', 'he → was.', 'he → was.']) },
      { t: 'order', a: 'While I was cooking, she was reading.', tr: T('Поки я готував, вона читала.', 'Пока я готовил, она читала.', 'Two actions in progress at the same time.') },
      TR('Що ти робив, коли я подзвонив?', 'Что ты делал, когда я позвонил?', ['What were you doing when I called?', 'What were you doing when I rang?']),
    ],
  },

  // ------------------------------------------------------------------ PRESENT PERFECT
  {
    id: 'present-perfect', level: 'A2', group: TENSES, related: ['past-simple', 'past-continuous', 'present-simple'],
    title: T('Present Perfect — теперішній доконаний час', 'Present Perfect — настоящее совершенное время', 'Present Perfect'),
    summary: T('Минула дія, важлива зараз: досвід, результат, зміна, період до сьогодні.', 'Прошлое действие, важное сейчас: опыт, результат, изменение, период до сегодня.', 'A past action that matters now: experience, result, change, or a period up to now.'),
    explain: T(
      `Present Perfect з'єднує минуле з теперішнім. Дія вже відбулася, але нас цікавить її зв'язок із «зараз», а не точний час. I have lost my keys — ключі загубилися, і зараз їх немає. Коли саме це сталося — неважливо.\n\nУтворення: have/has + третя форма дієслова (Past Participle). Has — для he, she, it. Для правильних дієслів третя форма закінчується на -ed (worked), неправильні треба вивчити (go → gone, see → seen, write → written).\n\nЧотири головні випадки: досвід у житті (I have been to London), результат зараз (She has broken her arm), зміни (Your English has improved) і період, що триває досі, з for і since (We have lived here for five years / since 2019).\n\nГоловне правило: якщо названо завершений момент у минулому (yesterday, last week, in 2020, two days ago) — це вже Past Simple, не Present Perfect.`,
      `Present Perfect соединяет прошлое с настоящим. Действие уже произошло, но нас интересует его связь с «сейчас», а не точное время. I have lost my keys — ключи потерялись, и сейчас их нет. Когда именно это случилось — неважно.\n\nОбразование: have/has + третья форма глагола (Past Participle). Has — для he, she, it. У правильных глаголов третья форма оканчивается на -ed (worked), неправильные нужно выучить (go → gone, see → seen, write → written).\n\nЧетыре главных случая: жизненный опыт (I have been to London), результат сейчас (She has broken her arm), изменения (Your English has improved) и период, который длится до сих пор, с for и since (We have lived here for five years / since 2019).\n\nГлавное правило: если назван завершённый момент в прошлом (yesterday, last week, in 2020, two days ago) — это уже Past Simple, а не Present Perfect.`,
      `Present Perfect links the past with the present. The action has happened, but what matters is its connection to now, not the exact time. I have lost my keys — they are missing now. When it happened is not important.\n\nForm: have/has + past participle (third form). Has is for he, she, it. Regular verbs add -ed (worked); irregular participles must be learned (go → gone, see → seen, write → written).\n\nFour main uses: life experience (I have been to London), a present result (She has broken her arm), change (Your English has improved), and a period continuing up to now with for and since (We have lived here for five years / since 2019).\n\nKey rule: if a finished past time is mentioned (yesterday, last week, in 2020, two days ago), use Past Simple, not Present Perfect.`),
    simple: T('Важливий результат або досвід, час не названо → have/has + 3-тя форма. Названо, коли саме (yesterday, ago, in 2020) → Past Simple.', 'Важен результат или опыт, время не названо → have/has + 3-я форма. Названо, когда именно (yesterday, ago, in 2020) → Past Simple.', 'Result or experience matters, no finished time given → have/has + past participle. A finished time is named (yesterday, ago, in 2020) → Past Simple.'),
    formulas: [
      { label: T('Ствердження', 'Утверждение', 'Affirmative'), f: 'I / you / we / they + have + V3   ·   he / she / it + has + V3' },
      { label: T('Заперечення', 'Отрицание', 'Negative'), f: "Subject + haven't / hasn't + V3" },
      { label: T('Питання', 'Вопрос', 'Question'), f: 'Have / Has + subject + V3 …?' },
      { label: T('Період до зараз', 'Период до настоящего', 'Up to now'), f: 'have/has + V3 + for (a period) / since (a starting point)' },
    ],
    forms: {
      aff: [X("I've finished my homework.", 'Я закінчив домашнє завдання.', 'Я закончил домашнее задание.'), X('She has visited Paris twice.', 'Вона двічі була в Парижі.', 'Она дважды была в Париже.'), X("We've known each other for years.", 'Ми знаємо одне одного роками.', 'Мы знаем друг друга много лет.')],
      neg: [X("I haven't seen this film.", 'Я не бачив цього фільму.', 'Я не видел этот фильм.'), X("He hasn't called yet.", 'Він ще не телефонував.', 'Он ещё не звонил.'), X("They haven't decided.", 'Вони не вирішили.', 'Они не решили.')],
      q: [X('Have you ever been to Italy?', 'Ти колись бував в Італії?', 'Ты когда-нибудь был в Италии?'), X('Has she arrived yet?', 'Вона вже приїхала?', 'Она уже приехала?'), X('How long have you lived here?', 'Як довго ти тут живеш?', 'Как долго ты здесь живёшь?')],
    },
    examples: [
      X("I've lost my phone.", 'Я загубив телефон.', 'Я потерял телефон.', ['Результат зараз: телефона немає.', 'Результат сейчас: телефона нет.', 'Present result: the phone is missing now.']),
      X('Have you ever eaten sushi?', 'Ти колись їв суші?', 'Ты когда-нибудь ел суши?', ['ever — досвід за все життя.', 'ever — опыт за всю жизнь.', 'ever — experience at any time in life.']),
      X("She's just left.", 'Вона щойно пішла.', 'Она только что ушла.', ['just — щойно; стоїть між has і V3.', 'just — только что; стоит между has и V3.', 'just = a moment ago; goes between has and the participle.']),
      X("We've lived in Kyiv since 2018.", 'Ми живемо в Києві з 2018 року.', 'Мы живём в Киеве с 2018 года.', ['since + початкова точка; дія триває досі. Українською — теперішній час!', 'since + начальная точка; действие длится до сих пор. По-русски — настоящее время!', 'since + starting point; the situation continues now.']),
      X("I haven't finished yet.", 'Я ще не закінчив.', 'Я ещё не закончил.', ['yet у запереченнях і питаннях — у кінці речення.', 'yet в отрицаниях и вопросах — в конце предложения.', 'yet in negatives and questions — at the end.']),
      X('I saw him yesterday.', 'Я бачив його вчора.', 'Я видел его вчера.', ['Є yesterday → Past Simple, а не Present Perfect.', 'Есть yesterday → Past Simple, а не Present Perfect.', 'yesterday → Past Simple, not Present Perfect.']),
    ],
    rules: [
      T('Слова-маркери: ever, never, just, already, yet, so far, recently, for, since, this week/year (поки не закінчився).', 'Слова-маркеры: ever, never, just, already, yet, so far, recently, for, since, this week/year (пока не закончился).', 'Signal words: ever, never, just, already, yet, so far, recently, for, since, this week/year (still in progress).'),
      T('for + тривалість (for two hours, for ten years); since + момент початку (since Monday, since 2010).', 'for + продолжительность (for two hours, for ten years); since + момент начала (since Monday, since 2010).', 'for + a length of time (for two hours); since + a starting point (since Monday, since 2010).'),
      T('been і gone: She has been to Rome (була й повернулася) / She has gone to Rome (поїхала й зараз там).', 'been и gone: She has been to Rome (была и вернулась) / She has gone to Rome (уехала и сейчас там).', 'been vs gone: She has been to Rome (went and came back) / She has gone to Rome (is there now).'),
      T('already — у ствердженнях між have і V3; yet — у питаннях і запереченнях у кінці.', 'already — в утверждениях между have и V3; yet — в вопросах и отрицаниях в конце.', 'already goes between have and the participle in statements; yet goes at the end of questions and negatives.'),
      T('Питання When…? завжди в Past Simple: When did you arrive? (не «When have you arrived?»).', 'Вопрос When…? всегда в Past Simple: When did you arrive? (не «When have you arrived?»).', 'Questions with When…? always use Past Simple: When did you arrive?'),
    ],
    exceptions: [
      T('В американській англійській у розмові часто вживають Past Simple з just/already/yet: Did you eat yet? У британській — Have you eaten yet?', 'В американском английском в разговоре часто употребляют Past Simple с just/already/yet: Did you eat yet? В британском — Have you eaten yet?', 'In American English, Past Simple is common with just/already/yet in speech: Did you eat yet? British English prefers Have you eaten yet?'),
      T('Українською й російською Present Perfect з for/since часто перекладається теперішнім часом: I have worked here for 3 years — Я працюю тут 3 роки.', 'По-русски Present Perfect с for/since часто переводится настоящим временем: I have worked here for 3 years — Я работаю здесь 3 года.', 'Ukrainian and Russian often use the present tense where English uses Present Perfect with for/since.'),
      T('Скорочення: I\'ve, you\'ve, he\'s, she\'s. Увага: he\'s може бути he is або he has — дивись на наступне слово.', 'Сокращения: I\'ve, you\'ve, he\'s, she\'s. Внимание: he\'s может быть he is или he has — смотри на следующее слово.', "Contractions: I've, you've, he's. Note: he's can mean he is or he has — check the next word."),
    ],
    mistakes: [
      { wrong: 'I have seen him yesterday.', right: 'I saw him yesterday.', why: W(['yesterday — завершений час → Past Simple.', 'yesterday — завершённое время → Past Simple.', 'yesterday is finished time → Past Simple.']) },
      { wrong: 'She have finished.', right: 'She has finished.', why: W(['she → has.', 'she → has.', 'she → has.']) },
      { wrong: 'I live here since 2015.', right: "I've lived here since 2015.", why: W(['Період до зараз із since → Present Perfect.', 'Период до сейчас с since → Present Perfect.', 'A period up to now with since → Present Perfect.']) },
      { wrong: 'I have went there.', right: 'I have gone there. / I have been there.', why: W(['Після have — третя форма (gone/been), не друга (went).', 'После have — третья форма (gone/been), не вторая (went).', 'After have use the past participle (gone/been), not the past form (went).']) },
      { wrong: 'When have you arrived?', right: 'When did you arrive?', why: W(['When питає про точний час → Past Simple.', 'When спрашивает о точном времени → Past Simple.', 'When asks for a specific time → Past Simple.']) },
    ],
    compare: {
      title: 'Present Perfect vs Past Simple',
      text: T('Perfect — зв\'язок із зараз, час не названо. Past Simple — завершений момент у минулому.', 'Perfect — связь с настоящим, время не названо. Past Simple — завершённый момент в прошлом.', 'Perfect = connection to now, no finished time. Past Simple = a finished moment in the past.'),
      rows: [
        ["I've been to Spain.", T('Я бував в Іспанії (досвід).', 'Я был в Испании (опыт).', 'experience'), 'Perfect'],
        ['I went to Spain in 2021.', T('Я їздив до Іспанії 2021 року.', 'Я ездил в Испанию в 2021 году.', 'finished time'), 'Past Simple'],
        ["She's lost her bag.", T('Вона загубила сумку (і досі без неї).', 'Она потеряла сумку (и до сих пор без неё).', 'result now'), 'Perfect'],
        ['She lost her bag last week.', T('Вона загубила сумку минулого тижня.', 'Она потеряла сумку на прошлой неделе.', 'finished time'), 'Past Simple'],
      ],
    },
    ex: [
      { t: 'choice', q: 'I ___ this book three times.', o: ['read', 'have read', 'am reading'], a: 1, why: W(['Досвід, час не названо → Present Perfect.', 'Опыт, время не названо → Present Perfect.', 'Experience, no time given → Present Perfect.']) },
      { t: 'choice', q: 'She ___ to London last year.', o: ['has gone', 'went', 'has been'], a: 1, why: W(['last year → Past Simple.', 'last year → Past Simple.', 'last year → Past Simple.']) },
      { t: 'choice', q: "We've lived here ___ ten years.", o: ['since', 'for', 'ago'], a: 1, why: W(['for + тривалість.', 'for + продолжительность.', 'for + a length of time.']) },
      { t: 'choice', q: "He's worked here ___ 2020.", o: ['for', 'since', 'from'], a: 1, why: W(['since + точка початку.', 'since + точка начала.', 'since + a starting point.']) },
      { t: 'gap', q: 'I ___ (not / see) him yet.', a: ["haven't seen", 'have not seen'] },
      { t: 'gap', q: 'Have you ever ___ (try) Thai food?', a: ['tried'], why: W(['Have + підмет + V3.', 'Have + подлежащее + V3.', 'Have + subject + past participle.']) },
      { t: 'gap', q: 'My sister ___ (break) her phone.', a: ['has broken'], why: W(['break → broken; she → has.', 'break → broken; she → has.', 'break → broken; she → has.']) },
      { t: 'fix', wrong: 'I have seen her two days ago.', a: ['I saw her two days ago.'], why: W(['ago → Past Simple.', 'ago → Past Simple.', 'ago → Past Simple.']) },
      { t: 'fix', wrong: 'He has went home.', a: ['He has gone home.'], why: W(['go → went → gone.', 'go → went → gone.', 'go → went → gone.']) },
      { t: 'order', a: 'Have you finished your homework yet?', tr: T('Ти вже закінчив домашнє завдання?', 'Ты уже закончил домашнее задание?', 'yet goes at the end of the question.') },
      TR('Я ніколи не був у Лондоні.', 'Я никогда не был в Лондоне.', ["I have never been to London.", "I've never been to London."]),
    ],
  },

  // ------------------------------------------------------------------ WILL / BE GOING TO
  {
    id: 'future-simple', level: 'A2', group: TENSES, related: ['going-to', 'present-continuous', 'conditional-0-1'],
    title: T('Майбутнє: will і be going to', 'Будущее: will и be going to', 'The future: will and be going to'),
    summary: T('will — рішення в момент мовлення, обіцянки, прогнози-думки; going to — плани й очевидні прогнози.', 'will — решение в момент речи, обещания, прогнозы-мнения; going to — планы и очевидные прогнозы.', 'will — instant decisions, promises, opinions about the future; going to — plans and predictions based on evidence.'),
    explain: T(
      `В англійській немає одного «майбутнього часу» — є кілька способів говорити про майбутнє, і вибір залежить від того, як ви про нього думаєте.\n\nwill + дієслово використовують, коли рішення приймається саме зараз (The phone is ringing — I'll answer it), для обіцянок і пропозицій (I'll help you), а також для прогнозів, які є просто думкою: I think it will rain tomorrow. Will однаковий для всіх осіб; заперечення — won't.\n\nbe going to + дієслово — це намір, план, вирішений заздалегідь: I'm going to study medicine. Також going to — прогноз на основі того, що ми бачимо зараз: Look at those clouds — it's going to rain.\n\nДомовленості з конкретним часом і місцем (зустрічі, квитки) часто передають Present Continuous: I'm meeting Anna at six.`,
      `В английском нет одного «будущего времени» — есть несколько способов говорить о будущем, и выбор зависит от того, как вы о нём думаете.\n\nwill + глагол используют, когда решение принимается прямо сейчас (The phone is ringing — I'll answer it), для обещаний и предложений (I'll help you), а также для прогнозов, которые являются просто мнением: I think it will rain tomorrow. Will одинаковый для всех лиц; отрицание — won't.\n\nbe going to + глагол — это намерение, план, решённый заранее: I'm going to study medicine. Также going to — прогноз на основе того, что мы видим сейчас: Look at those clouds — it's going to rain.\n\nДоговорённости с конкретным временем и местом (встречи, билеты) часто передают Present Continuous: I'm meeting Anna at six.`,
      `English has no single "future tense" — there are several ways to talk about the future, and the choice depends on how you see it.\n\nUse will + verb for decisions made at the moment of speaking (The phone is ringing — I'll answer it), for promises and offers (I'll help you), and for predictions that are just opinions: I think it will rain tomorrow. Will is the same for all persons; the negative is won't.\n\nUse be going to + verb for intentions and plans decided earlier: I'm going to study medicine. Going to is also used for predictions based on present evidence: Look at those clouds — it's going to rain.\n\nArrangements with a fixed time and place often use Present Continuous: I'm meeting Anna at six.`),
    simple: T('Вирішив щойно, обіцяю, думаю → will. Уже запланував або бачу ознаки → be going to.', 'Решил только что, обещаю, думаю → will. Уже запланировал или вижу признаки → be going to.', 'Decided just now, promising, guessing → will. Already planned or can see the signs → be going to.'),
    formulas: [
      { label: 'will', f: "Subject + will ('ll) + V   ·   won't + V   ·   Will + subject + V?" },
      { label: 'be going to', f: "Subject + am / is / are + going to + V   ·   isn't / aren't going to + V" },
      { label: T('Питання', 'Вопрос', 'Question'), f: 'Are you going to + V …?   ·   What are you going to + V?' },
    ],
    forms: {
      aff: [X("I'll call you later.", 'Я подзвоню тобі пізніше.', 'Я позвоню тебе позже.'), X("We're going to buy a car.", 'Ми збираємося купити машину.', 'Мы собираемся купить машину.'), X('It will be cold tomorrow.', 'Завтра буде холодно.', 'Завтра будет холодно.')],
      neg: [X("I won't tell anyone.", 'Я нікому не скажу.', 'Я никому не скажу.'), X("She isn't going to come.", 'Вона не збирається приходити.', 'Она не собирается приходить.'), X("They won't win.", 'Вони не виграють.', 'Они не выиграют.')],
      q: [X('Will you help me?', 'Ти мені допоможеш?', 'Ты мне поможешь?'), X('Are you going to watch the match?', 'Ти збираєшся дивитися матч?', 'Ты собираешься смотреть матч?'), X('What will happen next?', 'Що буде далі?', 'Что будет дальше?')],
    },
    examples: [
      X("It's cold in here. — I'll close the window.", 'Тут холодно. — Я зачиню вікно.', 'Здесь холодно. — Я закрою окно.', ['Рішення в момент мовлення → will.', 'Решение в момент речи → will.', 'Decision at the moment of speaking → will.']),
      X("I'm going to learn to drive this summer.", 'Цього літа я збираюся навчитися водити.', 'Этим летом я собираюсь научиться водить.', ['Заздалегідь вирішений план → going to.', 'Заранее решённый план → going to.', 'A plan decided earlier → going to.']),
      X("Look at the sky! It's going to rain.", 'Поглянь на небо! Зараз буде дощ.', 'Посмотри на небо! Сейчас пойдёт дождь.', ['Прогноз на основі доказів зараз → going to.', 'Прогноз на основе признаков сейчас → going to.', 'Prediction from present evidence → going to.']),
      X('I think Ukraine will win.', 'Думаю, Україна переможе.', 'Думаю, Украина победит.', ['Прогноз-думка (I think, probably) → will.', 'Прогноз-мнение (I think, probably) → will.', 'Opinion about the future (I think, probably) → will.']),
      X("I promise I won't be late.", 'Обіцяю, що не запізнюся.', 'Обещаю, что не опоздаю.', ['Обіцянка → will / won\'t.', 'Обещание → will / won\'t.', 'Promise → will / won\'t.']),
      X('Shall I open the door?', 'Мені відчинити двері?', 'Мне открыть дверь?', ['Пропозиція з I/we — Shall…? (британський варіант).', 'Предложение с I/we — Shall…? (британский вариант).', 'Offers with I/we — Shall…? (mainly British).']),
    ],
    rules: [
      T('will однаковий для всіх осіб: I/he/they will. Скорочення \'ll, заперечення won\'t = will not.', 'will одинаковый для всех лиц: I/he/they will. Сокращение \'ll, отрицание won\'t = will not.', "will is the same for all persons. Short form 'll; negative won't = will not."),
      T('Після will і going to — дієслово без to і без -s: She will go (не «will goes»).', 'После will и going to — глагол без to и без -s: She will go (не «will goes»).', 'After will and going to, use the base verb: She will go (not "will goes").'),
      T('З маркерами думки (I think, I\'m sure, probably, maybe) зазвичай will.', 'С маркерами мнения (I think, I\'m sure, probably, maybe) обычно will.', 'With opinion markers (I think, I\'m sure, probably, maybe) will is usual.'),
      T('У підрядних часу та умови (when, if, as soon as) — Present Simple, а не will: When I get home, I\'ll call you.', 'В придаточных времени и условия (when, if, as soon as) — Present Simple, а не will: When I get home, I\'ll call you.', "In time and if-clauses (when, if, as soon as) use Present Simple, not will: When I get home, I'll call you."),
      T('going to go часто скорочують до going to: I\'m going to the cinema.', 'going to go часто сокращают до going to: I\'m going to the cinema.', "going to go is often shortened: I'm going to the cinema."),
    ],
    exceptions: [
      T('У розмовній мові going to вимовляють як gonna — у письмі так не пишуть.', 'В разговорной речи going to произносят как gonna — на письме так не пишут.', 'In speech going to often sounds like "gonna" — don\'t write it that way in formal texts.'),
      T('Розклади (поїзди, уроки, фільми) — Present Simple: The train leaves at 6.', 'Расписания (поезда, уроки, фильмы) — Present Simple: The train leaves at 6.', 'Timetables use Present Simple: The train leaves at 6.'),
      T('Shall з I/we для пропозицій — переважно британське; американці кажуть Should I…? або Do you want me to…?', 'Shall с I/we для предложений — в основном британское; американцы говорят Should I…? или Do you want me to…?', 'Shall I/we for offers is mainly British; Americans say Should I…? or Do you want me to…?'),
    ],
    mistakes: [
      { wrong: 'I will to call you.', right: 'I will call you.', why: W(['Після will — без to.', 'После will — без to.', 'No to after will.']) },
      { wrong: 'She will goes.', right: 'She will go.', why: W(['Після will дієслово без -s.', 'После will глагол без -s.', 'Base verb after will — no -s.']) },
      { wrong: 'When I will arrive, I will call you.', right: "When I arrive, I'll call you.", why: W(['Після when — Present Simple.', 'После when — Present Simple.', 'Present Simple after when.']) },
      { wrong: 'I going to study.', right: "I'm going to study.", why: W(['Потрібне am/is/are перед going to.', 'Нужно am/is/are перед going to.', 'You need am/is/are before going to.']) },
      { wrong: 'Look! That glass will fall.', right: "Look! That glass is going to fall.", why: W(['Бачимо ознаки зараз → going to.', 'Видим признаки сейчас → going to.', 'Visible evidence now → going to.']) },
    ],
    compare: {
      title: 'will vs be going to',
      text: T('Обидві форми про майбутнє — різниця в тому, коли й чому ухвалено рішення.', 'Обе формы о будущем — разница в том, когда и почему принято решение.', 'Both refer to the future; the difference is when and why the decision was made.'),
      rows: [
        ["I'll have the soup.", T('Візьму суп (вирішив зараз).', 'Возьму суп (решил сейчас).', 'instant decision'), 'will'],
        ["I'm going to cook soup tonight.", T('Увечері зварю суп (план).', 'Вечером сварю суп (план).', 'plan'), 'going to'],
        ['I think it will be sunny.', T('Думаю, буде сонячно.', 'Думаю, будет солнечно.', 'opinion'), 'will'],
        ["The sky is clear — it's going to be sunny.", T('Небо чисте — буде сонячно.', 'Небо чистое — будет солнечно.', 'evidence'), 'going to'],
      ],
    },
    ex: [
      { t: 'choice', q: "A: I'm thirsty. B: I ___ get you some water.", o: ["'ll", "'m going to", 'am'], a: 0, why: W(['Рішення в момент мовлення → will.', 'Решение в момент речи → will.', 'Instant decision → will.']) },
      { t: 'choice', q: "We've bought the tickets. We ___ visit Rome in May.", o: ['will', 'are going to', 'going to'], a: 1, why: W(['План, вирішений заздалегідь → going to.', 'План, решённый заранее → going to.', 'A plan made earlier → going to.']) },
      { t: 'choice', q: 'Be careful! You ___ fall!', o: ["'ll", "'re going to", 'are'], a: 1, why: W(['Видимі ознаки → going to.', 'Видимые признаки → going to.', 'Visible evidence → going to.']) },
      { t: 'choice', q: "When she ___, we'll start dinner.", o: ['will come', 'comes', 'is going to come'], a: 1, why: W(['Після when — Present Simple.', 'После when — Present Simple.', 'Present Simple after when.']) },
      { t: 'gap', q: "I promise I ___ (not / tell) anyone.", a: ["won't tell", 'will not tell'] },
      { t: 'gap', q: 'He ___ (be) a doctor — he starts university next year.', a: ['is going to be', "'s going to be"], why: W(['Намір/план → going to.', 'Намерение/план → going to.', 'Intention/plan → going to.']) },
      { t: 'gap', q: 'I think it ___ (rain) later.', a: ['will rain', "'ll rain"], why: W(['I think → will.', 'I think → will.', 'I think → will.']) },
      { t: 'fix', wrong: 'She will calls you tomorrow.', a: ['She will call you tomorrow.'], why: W(['will + дієслово без -s.', 'will + глагол без -s.', 'will + base verb.']) },
      { t: 'fix', wrong: 'If it will rain, we will stay home.', a: ['If it rains, we will stay home.', "If it rains, we'll stay home."], why: W(['Після if — Present Simple.', 'После if — Present Simple.', 'Present Simple after if.']) },
      { t: 'order', a: 'What are you going to do this weekend?', tr: T('Що ти збираєшся робити на вихідних?', 'Что ты собираешься делать на выходных?', 'Asking about plans → going to.') },
      TR('Я допоможу тобі з цим.', 'Я помогу тебе с этим.', ["I'll help you with this.", 'I will help you with this.', "I'll help you with it.", 'I will help you with it.']),
    ],
  },

  // ------------------------------------------------------------------ COMPARATIVES / SUPERLATIVES
  {
    id: 'adjectives', level: 'A2', group: ADJ, related: ['articles', 'to-be'],
    title: T('Ступені порівняння прикметників', 'Степени сравнения прилагательных', 'Comparatives and superlatives'),
    summary: T('Як порівнювати: bigger than, more interesting than, the best, as … as.', 'Как сравнивать: bigger than, more interesting than, the best, as … as.', 'How to compare: bigger than, more interesting than, the best, as … as.'),
    explain: T(
      `Прикметники мають три ступені: звичайний (big), вищий — порівняння двох (bigger than) і найвищий — найбільший з групи (the biggest).\n\nКороткі прикметники (один склад) отримують -er / -est: cheap → cheaper → the cheapest. Якщо слово закінчується на голосну + приголосну, приголосна подвоюється: big → bigger, hot → hottest. Двоскладові на -y міняють y на i: happy → happier → the happiest.\n\nДовгі прикметники (два склади й більше, крім -y) — з more / the most: interesting → more interesting → the most interesting. Протилежне значення — less / the least.\n\nДля рівності вживаємо as … as: She is as tall as her brother. Заперечення not as … as означає «менше, ніж»: This film isn't as good as the book.`,
      `У прилагательных три степени: обычная (big), сравнительная — сравнение двух (bigger than) и превосходная — самый из группы (the biggest).\n\nКороткие прилагательные (один слог) получают -er / -est: cheap → cheaper → the cheapest. Если слово оканчивается на гласную + согласную, согласная удваивается: big → bigger, hot → hottest. Двусложные на -y меняют y на i: happy → happier → the happiest.\n\nДлинные прилагательные (два слога и больше, кроме -y) — с more / the most: interesting → more interesting → the most interesting. Противоположное значение — less / the least.\n\nДля равенства используем as … as: She is as tall as her brother. Отрицание not as … as означает «меньше, чем»: This film isn't as good as the book.`,
      `Adjectives have three degrees: positive (big), comparative — comparing two things (bigger than), and superlative — the top of a group (the biggest).\n\nShort adjectives (one syllable) take -er / -est: cheap → cheaper → the cheapest. A final consonant after a single vowel doubles: big → bigger, hot → hottest. Two-syllable adjectives ending in -y change y to i: happy → happier → the happiest.\n\nLonger adjectives (two or more syllables, except -y) use more / the most: interesting → more interesting → the most interesting. The opposite is less / the least.\n\nFor equality use as … as: She is as tall as her brother. not as … as means "less than": This film isn't as good as the book.`),
    simple: T('Короткі → -er / the -est. Довгі → more / the most. Порівнюємо двох → than. Найкращий у групі → the. Однакові → as … as.', 'Короткие → -er / the -est. Длинные → more / the most. Сравниваем двух → than. Лучший в группе → the. Одинаковые → as … as.', 'Short → -er / the -est. Long → more / the most. Two things → than. Top of a group → the. Equal → as … as.'),
    formulas: [
      { label: T('Короткі', 'Короткие', 'Short'), f: 'adj + -er + than   ·   the + adj + -est' },
      { label: T('Довгі', 'Длинные', 'Long'), f: 'more + adj + than   ·   the most + adj' },
      { label: T('Рівність', 'Равенство', 'Equality'), f: 'as + adj + as   ·   not as + adj + as' },
      { label: T('Неправильні', 'Неправильные', 'Irregular'), f: 'good → better → the best · bad → worse → the worst · far → further → the furthest' },
    ],
    examples: [
      X('My bag is heavier than yours.', 'Моя сумка важча за твою.', 'Моя сумка тяжелее твоей.', ['heavy → heavier: y → i + er.', 'heavy → heavier: y → i + er.', 'heavy → heavier: y → i + er.']),
      X('This is the most expensive hotel in the city.', 'Це найдорожчий готель у місті.', 'Это самый дорогой отель в городе.', ['Довгий прикметник → the most; «у місті» → in.', 'Длинное прилагательное → the most; «в городе» → in.', 'Long adjective → the most; "in the city".']),
      X('Today is hotter than yesterday.', 'Сьогодні спекотніше, ніж учора.', 'Сегодня жарче, чем вчера.', ['hot → hotter: подвоєння t.', 'hot → hotter: удвоение t.', 'hot → hotter: double t.']),
      X("It's the best day of my life!", 'Це найкращий день у моєму житті!', 'Это лучший день в моей жизни!', ['good → better → the best.', 'good → better → the best.', 'good → better → the best.']),
      X('My brother is as tall as my dad.', 'Мій брат такий самий високий, як тато.', 'Мой брат такой же высокий, как папа.', ['Рівність → as … as.', 'Равенство → as … as.', 'Equality → as … as.']),
      X("The bus isn't as fast as the train.", 'Автобус не такий швидкий, як потяг.', 'Автобус не такой быстрый, как поезд.', ['not as … as = менше.', 'not as … as = меньше.', 'not as … as = less.']),
    ],
    rules: [
      T('Після вищого ступеня — than (не «that» і не «as»): bigger than.', 'После сравнительной степени — than (не «that» и не «as»): bigger than.', 'After a comparative use than (not "that" or "as").'),
      T('Перед найвищим ступенем майже завжди the: the tallest.', 'Перед превосходной степенью почти всегда the: the tallest.', 'The superlative almost always takes the: the tallest.'),
      T('Після найвищого ступеня місце — in (in the world, in my class), група — of (of all, of the three).', 'После превосходной степени место — in (in the world, in my class), группа — of (of all, of the three).', 'After a superlative: in + place (in the world), of + group (of all).'),
      T('Підсилення: much / a lot / far bigger; a bit / slightly bigger. Не «very bigger».', 'Усиление: much / a lot / far bigger; a bit / slightly bigger. Не «very bigger».', 'Intensify with much / a lot / far bigger; soften with a bit / slightly bigger. Not "very bigger".'),
      T('Деякі двоскладові мають обидві форми: clever → cleverer / more clever, quiet → quieter / more quiet.', 'Некоторые двусложные имеют обе формы: clever → cleverer / more clever, quiet → quieter / more quiet.', 'Some two-syllable adjectives allow both: cleverer / more clever, quieter / more quiet.'),
    ],
    exceptions: [
      T('Неправильні форми: good – better – best, bad – worse – worst, far – farther/further – farthest/furthest, little – less – least, much/many – more – most.', 'Неправильные формы: good – better – best, bad – worse – worst, far – farther/further – farthest/furthest, little – less – least, much/many – more – most.', 'Irregular: good – better – best, bad – worse – worst, far – farther/further – farthest/furthest, little – less – least, much/many – more – most.'),
      T('Прикметники на -ed та -ing — завжди з more/most: more bored, the most boring.', 'Прилагательные на -ed и -ing — всегда с more/most: more bored, the most boring.', 'Adjectives ending in -ed and -ing always use more/most: more bored, the most boring.'),
      T('Подвійне порівняння неприпустиме: not «more bigger», а bigger.', 'Двойное сравнение недопустимо: не «more bigger», а bigger.', 'Never double the comparison: not "more bigger" — just bigger.'),
    ],
    mistakes: [
      { wrong: 'She is more tall than me.', right: 'She is taller than me.', why: W(['Короткий прикметник → -er.', 'Короткое прилагательное → -er.', 'Short adjective → -er.']) },
      { wrong: 'This is more better.', right: 'This is better.', why: W(['better — уже вищий ступінь.', 'better — уже сравнительная степень.', 'better is already comparative.']) },
      { wrong: 'He is the tallest of the class.', right: 'He is the tallest in the class.', why: W(['Місце/колектив → in.', 'Место/коллектив → in.', 'Place/group as a unit → in.']) },
      { wrong: 'It is bigger that my room.', right: 'It is bigger than my room.', why: W(['Порівняння → than.', 'Сравнение → than.', 'Comparison → than.']) },
      { wrong: 'He is as tall than me.', right: 'He is as tall as me.', why: W(['as … as.', 'as … as.', 'as … as.']) },
    ],
    ex: [
      { t: 'choice', q: 'An elephant is ___ than a horse.', o: ['big', 'bigger', 'biggest'], a: 1, why: W(['Двоє + than → вищий ступінь; подвоєння g.', 'Двое + than → сравнительная степень; удвоение g.', 'Two things + than → comparative; double g.']) },
      { t: 'choice', q: 'This is ___ film I have ever seen.', o: ['the most boring', 'more boring', 'the boringest'], a: 0, why: W(['-ing прикметник → the most.', 'прилагательное на -ing → the most.', '-ing adjective → the most.']) },
      { t: 'choice', q: 'Your English is ___ than mine.', o: ['gooder', 'better', 'more good'], a: 1, why: W(['good → better.', 'good → better.', 'good → better.']) },
      { t: 'choice', q: "The weather today isn't as ___ as yesterday.", o: ['warm', 'warmer', 'warmest'], a: 0, why: W(['as + звичайна форма + as.', 'as + обычная форма + as.', 'as + positive form + as.']) },
      { t: 'gap', q: 'Lviv is ___ (beautiful) city I know.', a: ['the most beautiful'] },
      { t: 'gap', q: 'Today is ___ (hot) than yesterday.', a: ['hotter'], why: W(['hot → hotter.', 'hot → hotter.', 'hot → hotter.']) },
      { t: 'gap', q: 'She is ___ (happy) now than before.', a: ['happier'], why: W(['y → i + er.', 'y → i + er.', 'y → i + er.']) },
      { t: 'gap', q: 'That was ___ (bad) meal of my life.', a: ['the worst'] },
      { t: 'fix', wrong: 'My car is more fast than yours.', a: ['My car is faster than yours.'], why: W(['fast → faster.', 'fast → faster.', 'fast → faster.']) },
      { t: 'order', a: 'This is the tallest building in the city.', tr: T('Це найвища будівля в місті.', 'Это самое высокое здание в городе.', 'Superlative + in + place.') },
      TR('Моя сестра старша за мене.', 'Моя сестра старше меня.', ['My sister is older than me.', 'My sister is older than I am.', 'My sister is older than I.']),
    ],
  },

  // ------------------------------------------------------------------ MUST / HAVE TO / SHOULD
  {
    id: 'modals-obligation', level: 'A2', group: MODALS, related: ['can'],
    title: T('Must / have to / should — обов\'язок і порада', 'Must / have to / should — обязанность и совет', 'Must / have to / should — obligation and advice'),
    summary: T('must і have to — треба; mustn\'t — не можна; don\'t have to — не обов\'язково; should — варто.', 'must и have to — надо; mustn\'t — нельзя; don\'t have to — не обязательно; should — стоит.', "must and have to — necessary; mustn't — prohibited; don't have to — not necessary; should — advice."),
    explain: T(
      `Ці модальні дієслова показують, наскільки дія необхідна. must і have to обидва означають обов'язок, але з різним відтінком. must — внутрішнє переконання мовця або офіційне правило: I must call my mum (я сам так вважаю). have to — обов'язок ззовні, обставини: I have to wear a uniform at work (так вимагає робота).\n\nНайважливіша відмінність — у запереченні. mustn't означає заборону: You mustn't smoke here — тут не можна палити. А don't have to означає, що немає необхідності: You don't have to come — можеш не приходити, якщо не хочеш.\n\nshould — порада або думка про те, що правильно: You should see a doctor. Заперечення shouldn't — «не варто».\n\nПісля must і should — дієслово без to. have to змінюється як звичайне дієслово: he has to, did you have to, she had to. Минулий час для обох значень обов'язку — had to.`,
      `Эти модальные глаголы показывают, насколько действие необходимо. must и have to оба означают обязанность, но с разным оттенком. must — внутреннее убеждение говорящего или официальное правило: I must call my mum (я сам так считаю). have to — обязанность извне, обстоятельства: I have to wear a uniform at work (так требует работа).\n\nСамое важное различие — в отрицании. mustn't означает запрет: You mustn't smoke here — здесь нельзя курить. А don't have to означает, что нет необходимости: You don't have to come — можешь не приходить, если не хочешь.\n\nshould — совет или мнение о том, что правильно: You should see a doctor. Отрицание shouldn't — «не стоит».\n\nПосле must и should — глагол без to. have to изменяется как обычный глагол: he has to, did you have to, she had to. Прошедшее время для обоих значений обязанности — had to.`,
      `These modal verbs show how necessary an action is. must and have to both express obligation, with a different flavour. must often shows the speaker's own feeling or a formal rule: I must call my mum. have to shows an external obligation or circumstances: I have to wear a uniform at work.\n\nThe key difference is in the negative. mustn't means something is prohibited: You mustn't smoke here. don't have to means it is not necessary: You don't have to come — it's your choice.\n\nshould gives advice or an opinion about what is right: You should see a doctor. The negative shouldn't means "it's not a good idea".\n\nmust and should are followed by the base verb without to. have to behaves like a normal verb: he has to, did you have to, she had to. The past of both obligation meanings is had to.`),
    simple: T('Треба → must / have to. Не можна → mustn\'t. Не обов\'язково → don\'t have to. Раджу → should.', 'Надо → must / have to. Нельзя → mustn\'t. Не обязательно → don\'t have to. Советую → should.', "Necessary → must / have to. Prohibited → mustn't. Not necessary → don't have to. Advice → should."),
    formulas: [
      { label: 'must / should', f: T("Subject + must / mustn't / should / shouldn't + V (без to)", "Subject + must / mustn't / should / shouldn't + V (без to)", "Subject + must / mustn't / should / shouldn't + V (no to)") },
      { label: 'have to', f: "I/you/we/they have to + V · he/she/it has to + V · don't/doesn't have to + V" },
      { label: T('Минулий час', 'Прошедшее время', 'Past'), f: "had to + V · didn't have to + V" },
      { label: T('Питання', 'Вопрос', 'Question'), f: 'Do/Does + subject + have to + V? · Should + subject + V?' },
    ],
    forms: {
      aff: [X('You must wear a seat belt.', 'Ти мусиш пристебнутися.', 'Ты должен пристегнуться.'), X('She has to work on Saturdays.', 'Їй доводиться працювати по суботах.', 'Ей приходится работать по субботам.'), X('You should drink more water.', 'Тобі варто пити більше води.', 'Тебе стоит пить больше воды.')],
      neg: [X("You mustn't touch that.", 'Цього не можна чіпати.', 'Это нельзя трогать.'), X("You don't have to pay.", 'Платити не обов\'язково.', 'Платить не обязательно.'), X("You shouldn't eat so late.", 'Не варто їсти так пізно.', 'Не стоит есть так поздно.')],
      q: [X('Do I have to fill in this form?', 'Мені треба заповнити цю форму?', 'Мне нужно заполнить эту форму?'), X('Should I call her?', 'Мені їй подзвонити?', 'Мне ей позвонить?'), X('Does he have to get up early?', 'Йому треба рано вставати?', 'Ему надо рано вставать?')],
    },
    examples: [
      X('Passengers must show their tickets.', 'Пасажири повинні показувати квитки.', 'Пассажиры должны показывать билеты.', ['Офіційне правило → must.', 'Официальное правило → must.', 'Formal rule → must.']),
      X('I have to take the bus because my car is broken.', 'Мені доводиться їздити автобусом, бо машина зламана.', 'Мне приходится ездить на автобусе, потому что машина сломана.', ['Обставини змушують → have to.', 'Обстоятельства вынуждают → have to.', 'Circumstances force it → have to.']),
      X("You mustn't use your phone during the exam.", 'Під час іспиту не можна користуватися телефоном.', 'Во время экзамена нельзя пользоваться телефоном.', ['Заборона → mustn\'t.', 'Запрет → mustn\'t.', "Prohibition → mustn't."]),
      X("It's Sunday — you don't have to get up early.", 'Сьогодні неділя — не треба рано вставати.', 'Сегодня воскресенье — не нужно рано вставать.', ['Немає потреби → don\'t have to.', 'Нет необходимости → don\'t have to.', "No necessity → don't have to."]),
      X('You should try this cake — it\'s delicious.', 'Тобі варто скуштувати цей торт — він смачний.', 'Тебе стоит попробовать этот торт — он вкусный.', ['Порада → should.', 'Совет → should.', 'Advice → should.']),
      X('Yesterday I had to stay late at work.', 'Учора мені довелося затриматися на роботі.', 'Вчера мне пришлось задержаться на работе.', ['Минулий обов\'язок → had to (не «musted»).', 'Прошлая обязанность → had to (не «musted»).', 'Past obligation → had to (there is no "musted").']),
    ],
    rules: [
      T('must, mustn\'t, should, shouldn\'t не змінюються за особами: she must (не «musts»).', 'must, mustn\'t, should, shouldn\'t не изменяются по лицам: she must (не «musts»).', "must, mustn't, should, shouldn't never change: she must (not \"musts\")."),
      T('have to змінюється: he has to; питання й заперечення — з do/does/did.', 'have to изменяется: he has to; вопросы и отрицания — с do/does/did.', 'have to changes: he has to; questions and negatives use do/does/did.'),
      T('mustn\'t ≠ don\'t have to. mustn\'t — заборона; don\'t have to — свобода вибору.', 'mustn\'t ≠ don\'t have to. mustn\'t — запрет; don\'t have to — свобода выбора.', "mustn't ≠ don't have to. mustn't = prohibited; don't have to = optional."),
      T('should м\'якше за must: порада, а не наказ.', 'should мягче, чем must: совет, а не приказ.', 'should is softer than must: advice, not an order.'),
      T('Для майбутнього обов\'язку — will have to: You\'ll have to wait.', 'Для будущей обязанности — will have to: You\'ll have to wait.', "For future obligation use will have to: You'll have to wait."),
    ],
    exceptions: [
      T('must також виражає впевнений висновок: He must be tired — він, мабуть, утомився (див. модальні ймовірності, B1).', 'must также выражает уверенный вывод: He must be tired — он, наверное, устал (см. модальные глаголы вероятности, B1).', 'must also expresses a confident conclusion: He must be tired (see modals of possibility, B1).'),
      T('У британській розмовній мові поширене have got to: I\'ve got to go.', 'В британской разговорной речи распространено have got to: I\'ve got to go.', "In informal British English have got to is common: I've got to go."),
      T('ought to ≈ should, але звучить офіційніше й рідше вживається.', 'ought to ≈ should, но звучит официальнее и употребляется реже.', 'ought to ≈ should but is more formal and less common.'),
    ],
    mistakes: [
      { wrong: 'You must to go.', right: 'You must go.', why: W(['Після must — без to.', 'После must — без to.', 'No to after must.']) },
      { wrong: 'She have to work.', right: 'She has to work.', why: W(['she → has to.', 'she → has to.', 'she → has to.']) },
      { wrong: "You mustn't come if you're busy.", right: "You don't have to come if you're busy.", why: W(['Не обов\'язково → don\'t have to; mustn\'t — заборона.', 'Не обязательно → don\'t have to; mustn\'t — запрет.', "Not necessary → don't have to; mustn't means prohibited."]) },
      { wrong: 'I musted leave early.', right: 'I had to leave early.', why: W(['Минулий час — had to.', 'Прошедшее время — had to.', 'Past = had to.']) },
      { wrong: 'Do I should call?', right: 'Should I call?', why: W(['should сам утворює питання.', 'should сам образует вопрос.', 'should forms the question itself.']) },
    ],
    compare: {
      title: "mustn't vs don't have to",
      text: T('Найчастіша помилка — сплутати заборону з відсутністю потреби.', 'Самая частая ошибка — спутать запрет с отсутствием необходимости.', 'The most common mistake is confusing prohibition with lack of necessity.'),
      rows: [
        ["You mustn't park here.", T('Тут паркуватися заборонено.', 'Здесь парковаться запрещено.', 'prohibited'), "mustn't"],
        ["You don't have to park here.", T('Можеш тут не паркуватися (є інші місця).', 'Можешь здесь не парковаться (есть другие места).', 'not necessary'), "don't have to"],
      ],
    },
    ex: [
      { t: 'choice', q: 'You ___ smoke in the hospital. It\'s forbidden.', o: ["mustn't", "don't have to", "shouldn't to"], a: 0, why: W(['Заборона → mustn\'t.', 'Запрет → mustn\'t.', "Prohibition → mustn't."]) },
      { t: 'choice', q: "Tomorrow is a holiday, so we ___ go to school.", o: ["mustn't", "don't have to", "haven't to"], a: 1, why: W(['Немає потреби → don\'t have to.', 'Нет необходимости → don\'t have to.', "No necessity → don't have to."]) },
      { t: 'choice', q: 'You look tired. You ___ go to bed.', o: ['should', 'must to', 'have'], a: 0, why: W(['Порада → should.', 'Совет → should.', 'Advice → should.']) },
      { t: 'choice', q: 'He ___ wear a suit at work.', o: ['have to', 'has to', 'musts'], a: 1, why: W(['he → has to.', 'he → has to.', 'he → has to.']) },
      { t: 'gap', q: 'Last year I ___ (have to) work every weekend.', a: ['had to'] },
      { t: 'gap', q: '___ she have to take the exam again?', a: ['Does'], why: W(['Питання з have to → does.', 'Вопрос с have to → does.', 'Question with have to → does.']) },
      { t: 'fix', wrong: 'You must to be careful.', a: ['You must be careful.'], why: W(['must + дієслово без to.', 'must + глагол без to.', 'must + base verb.']) },
      { t: 'fix', wrong: 'She don\'t have to cook.', a: ["She doesn't have to cook."], why: W(['she → doesn\'t.', 'she → doesn\'t.', "she → doesn't."]) },
      { t: 'order', a: 'You should see a doctor.', tr: T('Тобі варто звернутися до лікаря.', 'Тебе стоит обратиться к врачу.', 'Advice with should.') },
      TR('Тобі не обов\'язково це робити.', 'Тебе не обязательно это делать.', ["You don't have to do it.", "You don't have to do this.", 'You do not have to do it.', 'You do not have to do this.']),
    ],
  },

  // ------------------------------------------------------------------ CONDITIONALS 0 & 1
  {
    id: 'conditional-0-1', level: 'A2', group: COND, related: ['future-simple', 'present-simple'],
    title: T('Умовні речення 0 і 1 типу', 'Условные предложения 0 и 1 типа', 'Zero and first conditionals'),
    summary: T('If + Present Simple: загальні факти (0) і реальні майбутні ситуації (1).', 'If + Present Simple: общие факты (0) и реальные будущие ситуации (1).', 'If + Present Simple: general truths (zero) and real future situations (first).'),
    explain: T(
      `Умовне речення має дві частини: умову з if і результат. Тип залежить від того, наскільки ситуація реальна.\n\nНульовий тип — завжди правда, закони природи, звички: If you heat ice, it melts. Обидві частини — Present Simple, if можна замінити на when без зміни змісту.\n\nПерший тип — реальна, цілком можлива ситуація в майбутньому і її наслідок: If it rains tomorrow, we'll stay at home. В умові — Present Simple (навіть про майбутнє!), у результаті — will + дієслово. Замість will можна вжити can, may, might, should або наказовий спосіб: If you see Tom, tell him to call me.\n\nЧастини можна міняти місцями. Якщо if стоїть на початку, між частинами ставимо кому; якщо в середині — коми немає: We'll stay at home if it rains.\n\nunless = if … not: Unless you hurry, you'll miss the bus.`,
      `Условное предложение состоит из двух частей: условия с if и результата. Тип зависит от того, насколько ситуация реальна.\n\nНулевой тип — всегда правда, законы природы, привычки: If you heat ice, it melts. Обе части — Present Simple, if можно заменить на when без изменения смысла.\n\nПервый тип — реальная, вполне возможная ситуация в будущем и её последствие: If it rains tomorrow, we'll stay at home. В условии — Present Simple (даже о будущем!), в результате — will + глагол. Вместо will можно использовать can, may, might, should или повелительное наклонение: If you see Tom, tell him to call me.\n\nЧасти можно менять местами. Если if стоит в начале, между частями ставим запятую; если в середине — запятой нет: We'll stay at home if it rains.\n\nunless = if … not: Unless you hurry, you'll miss the bus.`,
      `A conditional sentence has two parts: the if-clause (condition) and the result. The type depends on how real the situation is.\n\nZero conditional — things that are always true, laws of nature, habits: If you heat ice, it melts. Both parts use Present Simple, and if can be replaced by when without changing the meaning.\n\nFirst conditional — a real, possible future situation and its result: If it rains tomorrow, we'll stay at home. The if-clause uses Present Simple (even though it is about the future!), the result uses will + verb. Instead of will you can use can, may, might, should or an imperative: If you see Tom, tell him to call me.\n\nThe clauses can swap places. When if comes first, use a comma; when it comes second, no comma: We'll stay at home if it rains.\n\nunless = if … not: Unless you hurry, you'll miss the bus.`),
    simple: T('Завжди так → If + Present, Present. Реально може статися → If + Present, will + дієслово. Після if — ніколи will.', 'Всегда так → If + Present, Present. Реально может случиться → If + Present, will + глагол. После if — никогда will.', 'Always true → If + Present, Present. Real future possibility → If + Present, will + verb. Never will after if.'),
    formulas: [
      { label: T('0 тип', '0 тип', 'Zero'), f: 'If + Present Simple, Present Simple' },
      { label: T('1 тип', '1 тип', 'First'), f: "If + Present Simple, will / won't + V" },
      { label: T('Варіанти результату', 'Варианты результата', 'Other results'), f: 'If + Present, can / may / might / should + V   ·   If + Present, imperative' },
      { label: 'unless', f: 'Unless + Present Simple (= if … not), will + V' },
    ],
    examples: [
      X('If you mix red and blue, you get purple.', 'Якщо змішати червоний і синій, вийде фіолетовий.', 'Если смешать красный и синий, получится фиолетовый.', ['Завжди правда → 0 тип.', 'Всегда правда → 0 тип.', 'Always true → zero conditional.']),
      X('If I drink coffee late, I can\'t sleep.', 'Якщо я п\'ю каву пізно, то не можу заснути.', 'Если я пью кофе поздно, то не могу заснуть.', ['Звичка, загальна закономірність → 0 тип.', 'Привычка, общая закономерность → 0 тип.', 'A general habit → zero conditional.']),
      X("If you study, you'll pass the exam.", 'Якщо будеш учитися, складеш іспит.', 'Если будешь учиться, сдашь экзамен.', ['Реальне майбутнє → 1 тип. Після if — study, не will study.', 'Реальное будущее → 1 тип. После if — study, а не will study.', 'Real future → first conditional. After if: study, not will study.']),
      X("We'll go to the beach if the weather is nice.", 'Ми підемо на пляж, якщо буде гарна погода.', 'Мы пойдём на пляж, если будет хорошая погода.', ['if у середині — без коми.', 'if в середине — без запятой.', 'if in the middle — no comma.']),
      X("Unless you leave now, you'll be late.", 'Якщо не вийдеш зараз, запізнишся.', 'Если не выйдешь сейчас, опоздаешь.', ['unless = if … not.', 'unless = if … not.', 'unless = if … not.']),
      X('If you need help, call me.', 'Якщо потрібна допомога — дзвони.', 'Если нужна помощь — звони.', ['Результат у наказовому способі.', 'Результат в повелительном наклонении.', 'Imperative in the result clause.']),
    ],
    rules: [
      T('Після if, when, unless, as soon as, before, after — Present Simple навіть про майбутнє.', 'После if, when, unless, as soon as, before, after — Present Simple даже о будущем.', 'After if, when, unless, as soon as, before, after use Present Simple even for the future.'),
      T('Кома ставиться, лише коли if-частина стоїть першою.', 'Запятая ставится, только когда if-часть стоит первой.', 'Use a comma only when the if-clause comes first.'),
      T('У 0 типі if = when (щоразу, коли). У 1 типі if ≠ when: if — можливо станеться, when — точно станеться.', 'В 0 типе if = when (каждый раз, когда). В 1 типе if ≠ when: if — возможно случится, when — точно случится.', 'In the zero conditional if = when (every time). In the first, if = maybe, when = it will definitely happen.'),
      T('unless уже містить заперечення: Unless you call (не «unless you don\'t call»).', 'unless уже содержит отрицание: Unless you call (не «unless you don\'t call»).', 'unless already contains the negative: Unless you call (not "unless you don\'t call").'),
      T('might у результаті — менша впевненість: If it rains, we might stay home.', 'might в результате — меньшая уверенность: If it rains, we might stay home.', 'might in the result shows less certainty: If it rains, we might stay home.'),
    ],
    exceptions: [
      T('Ввічливе прохання може мати will в умові: If you will wait here, I\'ll get the manager (офіційно, «якщо ви погодитеся»).', 'Вежливая просьба может иметь will в условии: If you will wait here, I\'ll get the manager (официально, «если вы согласитесь»).', "A polite request can have will in the if-clause: If you will wait here, I'll get the manager (formal)."),
      T('should на початку замість if — офіційний стиль: Should you have any questions, contact us.', 'should в начале вместо if — официальный стиль: Should you have any questions, contact us.', 'Should at the start instead of if is formal: Should you have any questions, contact us.'),
      T('Нереальні ситуації (If I were you…, If I had a million…) — це вже 2 тип (B1).', 'Нереальные ситуации (If I were you…, If I had a million…) — это уже 2 тип (B1).', 'Unreal situations (If I were you…, If I had a million…) are the second conditional (B1).'),
    ],
    mistakes: [
      { wrong: 'If it will rain, we will stay home.', right: 'If it rains, we will stay home.', why: W(['Після if — Present Simple.', 'После if — Present Simple.', 'Present Simple after if.']) },
      { wrong: 'If you will study, you pass.', right: 'If you study, you will pass.', why: W(['will — у результаті, а не в умові.', 'will — в результате, а не в условии.', 'will goes in the result, not the condition.']) },
      { wrong: "Unless you don't hurry, you'll be late.", right: "Unless you hurry, you'll be late.", why: W(['unless уже означає «якщо не».', 'unless уже означает «если не».', 'unless already means "if not".']) },
      { wrong: 'If you heat water it will boils.', right: 'If you heat water, it boils.', why: W(['Закон природи → 0 тип; після will — без -s.', 'Закон природы → 0 тип; после will — без -s.', 'Law of nature → zero conditional; no -s after will.']) },
      { wrong: "I'll call you, if I'm late.", right: "I'll call you if I'm late.", why: W(['if у другій частині — без коми.', 'if во второй части — без запятой.', 'No comma when the if-clause comes second.']) },
    ],
    compare: {
      title: T('0 тип vs 1 тип', '0 тип vs 1 тип', 'Zero vs first'),
      text: T('0 — завжди так; 1 — конкретна можлива ситуація в майбутньому.', '0 — всегда так; 1 — конкретная возможная ситуация в будущем.', 'Zero = always true; first = a specific possible future situation.'),
      rows: [
        ['If I eat cheese at night, I have bad dreams.', T('Щоразу так буває.', 'Каждый раз так бывает.', 'always'), '0'],
        ["If I eat this cheese, I'll have bad dreams.", T('Цього разу, можливо.', 'В этот раз, возможно.', 'this time'), '1'],
      ],
    },
    ex: [
      { t: 'choice', q: 'If you ___ water to 100°C, it boils.', o: ['heat', 'will heat', 'heated'], a: 0, why: W(['Закон природи → 0 тип.', 'Закон природы → 0 тип.', 'Law of nature → zero conditional.']) },
      { t: 'choice', q: "If it ___ tomorrow, we'll cancel the picnic.", o: ['will rain', 'rains', 'rained'], a: 1, why: W(['Після if — Present Simple.', 'После if — Present Simple.', 'Present Simple after if.']) },
      { t: 'choice', q: "If you don't hurry, you ___ the train.", o: ['miss', "'ll miss", 'missed'], a: 1, why: W(['Реальне майбутнє → will у результаті.', 'Реальное будущее → will в результате.', 'Real future → will in the result.']) },
      { t: 'choice', q: '___ you study, you won\'t pass.', o: ['If', 'Unless', 'When'], a: 1, why: W(['unless = if not.', 'unless = if not.', 'unless = if not.']) },
      { t: 'gap', q: 'If I ___ (see) her, I\'ll give her your message.', a: ['see'] },
      { t: 'gap', q: "If you ___ (not / water) plants, they die.", a: ["don't water", 'do not water'], why: W(['0 тип: Present Simple в обох частинах.', '0 тип: Present Simple в обеих частях.', 'Zero conditional: Present Simple in both parts.']) },
      { t: 'gap', q: 'If she calls, I ___ (tell) her.', a: ["'ll tell", 'will tell'] },
      { t: 'fix', wrong: 'If it will be sunny, we will go out.', a: ['If it is sunny, we will go out.', "If it's sunny, we'll go out.", "If it is sunny, we'll go out."], why: W(['Після if без will.', 'После if без will.', 'No will after if.']) },
      { t: 'fix', wrong: "Unless you don't come, I'll be sad.", a: ["Unless you come, I'll be sad.", "If you don't come, I'll be sad."], why: W(['unless вже містить «не».', 'unless уже содержит «не».', 'unless already contains "not".']) },
      { t: 'order', a: "If you need anything, just call me.", tr: T('Якщо щось знадобиться, просто подзвони мені.', 'Если что-нибудь понадобится, просто позвони мне.', 'Imperative in the result clause.') },
      TR('Якщо ти прийдеш, ми підемо в кіно.', 'Если ты придёшь, мы пойдём в кино.', ["If you come, we'll go to the cinema.", 'If you come, we will go to the cinema.', "If you come, we'll go to the movies.", 'If you come, we will go to the movies.']),
    ],
  },
];
