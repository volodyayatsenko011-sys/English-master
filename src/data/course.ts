import type { Lesson, Module, Level } from '../types';
import { E } from './grammar-a0';

export const MODULES: Module[] = [
  { id: 'a0-m1', level: 'A0', title: 'Перші кроки', desc: 'Алфавіт, звуки, привітання, числа' },
  { id: 'a0-m2', level: 'A0', title: 'Про себе', desc: 'Хто я, хто поруч, що навколо' },
  { id: 'a0-m3', level: 'A0', title: 'Щоденне життя', desc: 'Час, дні тижня, їжа, прохання' },
  { id: 'a1-m1', level: 'A1', title: 'Мій день', desc: 'Звички, розклад, що відбувається зараз' },
  { id: 'a1-m2', level: 'A1', title: 'Мій світ', desc: 'Дім, місто, родина, покупки' },
  { id: 'a1-m3', level: 'A1', title: 'Навички і плани', desc: 'Вміння, питання, плани на майбутнє' },
  { id: 'a1-m4', level: 'A1', title: 'Минуле', desc: 'Розповідь про те, що було' },
];

/** Програма наступних рівнів — відкриється в наступних етапах. */
export const ROADMAP: Record<Exclude<Level, 'A0' | 'A1'>, string[]> = {
  A2: ['Досвід і події: Present Perfect vs Past Simple', 'Історії: Past Continuous', 'Майбутнє: will, going to, Present Continuous', 'Порівняння: прикметники і прислівники', 'Обов\'язки і поради: must, have to, should', 'Умови: 0 і 1 тип', 'Подорожі та місто'],
  B1: ['Тривалість: Present Perfect Continuous', 'Минуле в минулому: Past Perfect', 'Пасивний стан', 'Непряма мова', 'Gerund та Infinitive', 'Умови: 2 тип, I wish', 'Фразові дієслова: базові 100', 'Робота і кар\'єра'],
  B2: ['Усі часи: системне повторення', 'Умови: 3 тип і змішані', 'Модальні в минулому', 'Складні пасивні форми', 'Словотвір', 'Аргументація й есе', 'Ідіоми та колокації'],
  C1: ['Інверсія та емфаза', 'Складні синтаксичні конструкції', 'Академічне письмо', 'Регістр і стиль', 'Просунута лексика й нюанси значень'],
  C2: ['Стилістика та риторика', 'Фразеологія носіїв', 'Переклад складних текстів', 'Ораторська майстерність', 'Підготовка до CPE'],
};

export const LESSONS: Lesson[] = [
  // ===================== A0 =====================
  {
    id: 'a0-1', level: 'A0', module: 'a0-m1', title: 'Алфавіт і звуки',
    goal: 'Знати 26 літер, вміти назвати своє ім\'я по літерах.',
    theory: `В англійському алфавіті 26 літер: 5 голосних (A, E, I, O, U) і 21 приголосна. Головна складність — назва літери часто не збігається з тим, як вона звучить у слові. Наприклад, A називається [eɪ], але в слові cat читається [æ].

Тому англійці постійно просять: «Can you spell it?» — «Можеш продиктувати по літерах?». Це звичайна частина розмови: так диктують імена, адреси, e-mail.

Літери, які найчастіше плутають українці: E [iː] та I [aɪ]; G [dʒiː] та J [dʒeɪ]; A [eɪ] та R [ɑː]; W [ˈdʌbljuː] — «подвійна U»; Y [waɪ]; H [eɪtʃ]; Z [zed] (брит.) / [ziː] (амер.).

Натисни на будь-яку літеру нижче, щоб почути її назву.`,
    grammar: [], vocab: ['greet'],
    phrases: [E('How do you spell your name?', 'Як пишеться твоє ім\'я (по літерах)?'), E('It\'s O-L-E-N-A.', 'О-Л-Е-Н-А.'), E('Can you repeat, please?', 'Можете повторити, будь ласка?'), E('Double L', 'дві L (подвоєна літера)')],
    ex: [
      { t: 'choice', q: 'Як називається літера I?', o: ['[iː] «і»', '[aɪ] «ай»', '[eɪ] «ей»'], a: 1, why: 'I — [aɪ], як у слові I (я).' },
      { t: 'choice', q: 'Як називається літера E?', o: ['[iː] «і»', '[e] «е»', '[aɪ] «ай»'], a: 0 },
      { t: 'choice', q: 'Скільки голосних літер в англійському алфавіті?', o: ['5', '6', '10'], a: 0, why: 'A, E, I, O, U (Y інколи виконує роль голосної).' },
      { t: 'choice', q: 'Як попросити продиктувати ім\'я по літерах?', o: ['How do you spell it?', 'How do you say it?', 'What is it?'], a: 0 },
      { t: 'choice', q: 'Літера G читається як…', o: ['[ɡiː] «гі»', '[dʒiː] «джі»', '[dʒeɪ] «джей»'], a: 1, why: '[dʒeɪ] — це J.' },
      { t: 'order', a: 'Can you spell your surname, please?', tr: 'Можете продиктувати прізвище, будь ласка?' },
    ],
  },
  {
    id: 'a0-2', level: 'A0', module: 'a0-m1', title: 'Привітання та знайомство',
    goal: 'Привітатися, назвати себе, попрощатися.',
    theory: `Привітання залежить від ситуації. З друзями — Hi! або Hey! Нейтрально — Hello. Формально — Good morning (до 12:00), Good afternoon (12:00–18:00), Good evening (після 18:00). Good night кажуть лише на прощання перед сном!

How are you? — не справжнє питання про здоров'я, а продовження привітання. Стандартна відповідь: Fine, thanks. And you? / I'm good, thanks! Розповідати про проблеми не прийнято.

Знайомство: My name is… або просто I'm… Відповідь: Nice to meet you! — Nice to meet you too.

Прощання: Goodbye (нейтрально), Bye! (неформально), See you! / See you later! / See you tomorrow! Have a nice day!`,
    grammar: ['to-be'], vocab: ['greet'],
    phrases: [E('Hi, I\'m Taras. What\'s your name?', 'Привіт, я Тарас. Як тебе звати?'), E('Nice to meet you!', 'Приємно познайомитися!'), E('How are you? — I\'m fine, thanks. And you?', 'Як справи? — Добре, дякую. А в тебе?'), E('See you later!', 'Побачимося!'), E('Have a nice day!', 'Гарного дня!')],
    ex: [
      { t: 'choice', q: 'О 15:00 ти заходиш в офіс. Як привітатися?', o: ['Good morning', 'Good afternoon', 'Good night'], a: 1 },
      { t: 'choice', q: 'Відповідь на «Nice to meet you!»:', o: ['Nice to meet you too.', 'Fine, thanks.', 'Goodbye.'], a: 0 },
      { t: 'choice', q: 'Good night кажуть…', o: ['при зустрічі ввечері', 'на прощання перед сном', 'вранці'], a: 1 },
      { t: 'gap', q: 'How ___ you? — I\'m fine, thanks.', a: ['are'] },
      { t: 'translate', uk: 'Мене звати Анна.', a: ['My name is Anna.', "My name's Anna.", "I'm Anna.", 'I am Anna.'] },
      { t: 'order', a: 'Nice to meet you too.', tr: 'Мені теж приємно познайомитися.' },
      { t: 'translate', uk: 'До завтра!', a: ['See you tomorrow!', 'See you tomorrow.'] },
    ],
  },
  {
    id: 'a0-3', level: 'A0', module: 'a0-m1', title: 'Числа і вік',
    goal: 'Рахувати до 100, називати вік і номер телефону.',
    theory: `1–12 треба вивчити: one, two, three, four, five, six, seven, eight, nine, ten, eleven, twelve.

13–19 мають закінчення -teen і наголос на ньому: thirTEEN, fourTEEN, fifTEEN (не fiveteen!), sixTEEN, seventeen, eighTEEN (одна t), nineteen.

Десятки мають закінчення -ty і наголос на першому складі: TWENty, THIRty, FORty (без u!), FIFty, SIXty, SEVenty, EIGHty, NINEty. 100 — a/one hundred.

Складені числа пишуться через дефіс: 21 twenty-one, 45 forty-five.

Ловушка: 13 і 30, 14 і 40 тощо на слух відрізняються наголосом: thirTEEN vs THIRty.

Номер телефону диктують по цифрах: 0 — «oh» [əʊ] або zero; дві однакові цифри — double: 077 = oh double seven.`,
    grammar: ['to-be'], vocab: ['numbers'],
    phrases: [E('How old are you? — I\'m twenty-five.', 'Скільки тобі років? — Двадцять п\'ять.'), E('What\'s your phone number?', 'Який у тебе номер телефону?'), E('How much is it? — It\'s fifty hryvnias.', 'Скільки це коштує? — П\'ятдесят гривень.')],
    ex: [
      { t: 'choice', q: '15 = ?', o: ['fiveteen', 'fifteen', 'fivety'], a: 1 },
      { t: 'choice', q: '40 = ?', o: ['fourty', 'forty', 'fourteen'], a: 1, why: 'Без u: forty.' },
      { t: 'gap', q: '21 = twenty-___', a: ['one'] },
      { t: 'gap', q: '12 = ___', a: ['twelve'] },
      { t: 'choice', q: 'Як сказати «Мені 30»?', o: ['I have thirty.', 'I am thirty.', 'I thirty years.'], a: 1, why: 'Вік — через to be.' },
      { t: 'translate', uk: 'Скільки тобі років?', a: ['How old are you?'] },
      { t: 'choice', q: 'Номер 0-55 диктують так:', o: ['oh fifty-five', 'oh double five', 'zero five-five-five'], a: 1 },
    ],
  },
  {
    id: 'a0-4', level: 'A0', module: 'a0-m2', title: 'Я і моя родина',
    goal: 'Розповісти про себе і родину кількома реченнями.',
    theory: `Тепер ти знаєш to be — і цього вже досить, щоб розповісти про себе: ім'я, вік, звідки ти, ким працюєш, яка в тебе родина.

Зверни увагу на артикль перед професією: I am a teacher. My father is an engineer.

Для родини корисні присвійні слова: my (мій), his (його), her (її). My sister is a student. Her name is Ira.

Шаблон розповіді про себе:
Hi! My name is … I'm … years old. I'm from … I'm a/an … My mother is … My father is …`,
    grammar: ['to-be', 'pronouns'], vocab: ['people'],
    phrases: [E('I\'m from Ukraine.', 'Я з України.'), E('This is my family.', 'Це моя родина.'), E('My mother is a nurse.', 'Моя мама медсестра.'), E('I have a brother and a sister.', 'У мене є брат і сестра.')],
    ex: [
      { t: 'gap', q: 'My parents ___ teachers.', a: ['are'] },
      { t: 'gap', q: 'My sister is a student. ___ name is Ira.', a: ['her'] },
      { t: 'choice', q: 'My brother is ___ engineer.', o: ['a', 'an', '—'], a: 1 },
      { t: 'translate', uk: 'Я з України.', a: ["I'm from Ukraine.", 'I am from Ukraine.'] },
      { t: 'translate', uk: 'Мій тато лікар.', a: ['My father is a doctor.', 'My dad is a doctor.', "My dad's a doctor.", "My father's a doctor."] },
      { t: 'fix', wrong: 'My mother she is a nurse.', a: ['My mother is a nurse.'], why: 'Підмет уже є (my mother) — she зайве.' },
      { t: 'order', a: 'His wife is from Odesa.', tr: 'Його дружина з Одеси.' },
    ],
  },
  {
    id: 'a0-5', level: 'A0', module: 'a0-m2', title: 'Хто це? Що це?',
    goal: 'Питати і відповідати про людей і предмети поруч і вдалині.',
    theory: `Вказуємо на предмети за допомогою this/that/these/those і ставимо питання What is this? (Що це?) або Who is that? (Хто то?).

Відповідаємо: It's a… (про предмет), He's/She's… (про людину), They're… (про кілька).

Зверни увагу: What's this? — It's a key. (Не «This is a key» у відповіді — так теж можна, але It's природніше.)

Знайомимо людей: This is my friend Max. — Hi, Max!`,
    grammar: ['demonstratives', 'pronouns'], vocab: ['home'],
    phrases: [E('What\'s this? — It\'s a phone.', 'Що це? — Це телефон.'), E('Who\'s that? — That\'s my teacher.', 'Хто то? — То мій учитель.'), E('Are these your keys?', 'Це твої ключі?'), E('This is my friend Max.', 'Знайомся, це мій друг Макс.')],
    ex: [
      { t: 'choice', q: '___ are my children. (поруч)', o: ['This', 'These', 'Those'], a: 1 },
      { t: 'choice', q: 'What\'s that? — ___ a cat.', o: ["It's", "He's", "This's"], a: 0 },
      { t: 'gap', q: 'Who ___ those people?', a: ['are'] },
      { t: 'translate', uk: 'Що це?', a: ['What is this?', "What's this?", 'What is it?', "What's that?", 'What is that?'] },
      { t: 'fix', wrong: 'This are my keys.', a: ['These are my keys.'], why: 'keys — множина → these are.' },
      { t: 'order', a: 'Is that your car?', tr: 'То твоя машина?' },
    ],
  },
  {
    id: 'a0-6', level: 'A0', module: 'a0-m2', title: 'Речі навколо: кольори, артиклі, множина',
    goal: 'Описати предмети: колір, кількість, a/an/the.',
    theory: `Прикметник (колір, розмір) в англійській стоїть ПЕРЕД іменником і ніколи не змінюється: a red car, two red cars (не «reds cars»).

Артикль стоїть перед прикметником: a big house, an old house (an — бо old починається з голосного звуку).

Як спитати про колір: What colour is it? (брит.) / What color is it? (амер.) — It's blue.

Множина: one book → two books, one box → two boxes.`,
    grammar: ['articles', 'plurals'], vocab: ['colors', 'home'],
    phrases: [E('What colour is your car? — It\'s black.', 'Якого кольору твоя машина? — Чорна.'), E('I have a red bag and two black bags.', 'У мене одна червона сумка і дві чорні.'), E('The walls are white.', 'Стіни білі.')],
    ex: [
      { t: 'choice', q: 'She has ___ old car.', o: ['a', 'an'], a: 1, why: 'old починається з голосного звуку.' },
      { t: 'fix', wrong: 'I have two reds apples.', a: ['I have two red apples.'], why: 'Прикметник не має множини.' },
      { t: 'order', a: 'My room has a big window.', tr: 'У моїй кімнаті велике вікно.' },
      { t: 'gap', q: 'one box — three ___', a: ['boxes'] },
      { t: 'translate', uk: 'Небо блакитне.', a: ['The sky is blue.'] },
      { t: 'choice', q: 'Правильний порядок:', o: ['a car red', 'a red car', 'red a car'], a: 1 },
    ],
  },
  {
    id: 'a0-7', level: 'A0', module: 'a0-m3', title: 'Час, дні тижня, місяці',
    goal: 'Назвати час, день, місяць; сказати, коли щось відбувається.',
    theory: `Дні тижня і місяці завжди пишуться з великої літери: Monday, Tuesday, Wednesday, Thursday, Friday, Saturday, Sunday; January … December.

Котра година? — What time is it? / What's the time?
• 7:00 — It's seven o'clock.
• 7:30 — It's half past seven. (або seven thirty)
• 7:15 — It's quarter past seven.
• 7:45 — It's quarter to eight.
• 7:10 — It's ten past seven. 7:50 — ten to eight.

past — «після» (хвилини до 30), to — «до» наступної години (після 30).

a.m. — до полудня, p.m. — після полудня: 9 a.m. = 9 ранку, 9 p.m. = 9 вечора.`,
    grammar: ['prepositions'], vocab: ['time'],
    phrases: [E('What time is it? — It\'s half past three.', 'Котра година? — Пів на четверту.'), E('See you on Friday!', 'Побачимося в п\'ятницю!'), E('My birthday is in April.', 'Мій день народження у квітні.')],
    ex: [
      { t: 'choice', q: '8:30 = ?', o: ['half past eight', 'half to eight', 'eight half'], a: 0 },
      { t: 'choice', q: '6:45 = ?', o: ['quarter past six', 'quarter to seven', 'six quarter'], a: 1 },
      { t: 'choice', q: 'Як пишуться дні тижня?', o: ['з малої літери', 'з великої літери'], a: 1 },
      { t: 'gap', q: 'The party is ___ Saturday.', a: ['on'] },
      { t: 'gap', q: 'We go to the sea ___ July.', a: ['in'] },
      { t: 'translate', uk: 'Котра година?', a: ['What time is it?', "What's the time?", 'What is the time?'] },
    ],
  },
  {
    id: 'a0-8', level: 'A0', module: 'a0-m3', title: 'Їжа і ввічливі прохання',
    goal: 'Замовити їжу, попросити щось, сказати, що подобається.',
    theory: `У кафе і магазині головне — ввічливість. Найпростіше замовлення: A coffee, please. Ввічливіше: Can I have a coffee, please? Ще ввічливіше: I'd like a coffee, please (I'd like = I would like — я б хотів).

Пропозиція: Would you like some tea? — Yes, please. / No, thank you.

Наказовий спосіб для прохань — тільки з please: Pass me the bread, please.

Що подобається: I like… / I don't like… / I love… (обожнюю). Після like — іменник без артикля, якщо говоримо взагалі: I like fish.`,
    grammar: ['imperative', 'articles'], vocab: ['food'],
    phrases: [E('Can I have the menu, please?', 'Можна меню, будь ласка?'), E('I\'d like a cup of tea.', 'Я б хотів чашку чаю.'), E('Would you like some water? — Yes, please.', 'Хочеш води? — Так, будь ласка.'), E('The bill, please.', 'Рахунок, будь ласка.')],
    ex: [
      { t: 'choice', q: 'Найввічливіше:', o: ['Give me coffee.', "I'd like a coffee, please.", 'Coffee!'], a: 1 },
      { t: 'choice', q: 'Would you like some cake? — ___', o: ['Yes, please.', 'Yes, I like.', 'Yes, I would like.'], a: 0 },
      { t: 'gap', q: '___ I have the bill, please?', a: ['can', 'could', 'may'] },
      { t: 'translate', uk: 'Я не люблю рибу.', a: ["I don't like fish.", 'I do not like fish.'] },
      { t: 'order', a: 'Pass me the salt, please.', tr: 'Передай мені сіль, будь ласка.' },
      { t: 'fix', wrong: 'I like the coffee. (взагалі)', a: ['I like coffee.'], why: 'Про речі взагалі — без артикля.' },
    ],
  },

  // ===================== A1 =====================
  {
    id: 'a1-1', level: 'A1', module: 'a1-m1', title: 'Мій звичайний день',
    goal: 'Описати свій розпорядок дня в Present Simple.',
    theory: `Розповідаючи про звичайний день, використовуємо Present Simple і слова-зв'язки послідовності: first (спершу), then (потім), after that (після цього), finally (нарешті).

Корисні вирази розпорядку: get up (вставати), have a shower (приймати душ), have breakfast/lunch/dinner (снідати/обідати/вечеряти), go to work/school (без артикля!), get home (повертатися додому), go to bed (лягати спати).

Пам'ятай про -s для he/she: She gets up at 7. He goes to bed late.`,
    grammar: ['present-simple'], vocab: ['verbs', 'time'],
    phrases: [E('I get up at seven o\'clock.', 'Я встаю о сьомій.'), E('Then I have breakfast.', 'Потім я снідаю.'), E('I go to work by bus.', 'Я їду на роботу автобусом.'), E('In the evening I watch TV.', 'Увечері я дивлюся телевізор.')],
    ex: [
      { t: 'gap', q: 'My sister ___ (get) up at six.', a: ['gets'] },
      { t: 'choice', q: 'I go to ___ at 11 p.m.', o: ['the bed', 'bed', 'a bed'], a: 1, why: 'go to bed — без артикля.' },
      { t: 'order', a: 'First I have a shower, then I have breakfast.', tr: 'Спершу я приймаю душ, потім снідаю.' },
      { t: 'translate', uk: 'Він ходить на роботу пішки.', a: ['He walks to work.', 'He goes to work on foot.'] },
      { t: 'gap', q: 'What time ___ your father finish work?', a: ['does'] },
      { t: 'fix', wrong: 'She have breakfast at eight.', a: ['She has breakfast at eight.'], why: 'she → has.' },
    ],
  },
  {
    id: 'a1-2', level: 'A1', module: 'a1-m1', title: 'Як часто? Хобі і вільний час',
    goal: 'Говорити про хобі та частоту дій.',
    theory: `Шкала частоти: always (100%) → usually → often → sometimes → rarely / hardly ever → never (0%).

Місце: перед основним дієсловом (I often read), але після to be (I'm never late).

Точна частота — у кінці речення: once a week (раз на тиждень), twice a month (двічі на місяць), three times a year, every day.

Питання: How often do you…? — Як часто ти…?

Про хобі: I like / love / enjoy + -ing: I love reading. I enjoy swimming.`,
    grammar: ['present-simple'], vocab: ['free'],
    phrases: [E('How often do you go to the cinema?', 'Як часто ти ходиш у кіно?'), E('I go swimming twice a week.', 'Я плаваю двічі на тиждень.'), E('I love cooking.', 'Я обожнюю готувати.'), E('I hardly ever watch TV.', 'Я майже ніколи не дивлюся телевізор.')],
    ex: [
      { t: 'order', a: 'She is always happy.', tr: 'Вона завжди щаслива.', why: 'Після to be.' },
      { t: 'order', a: 'We sometimes eat out.', tr: 'Ми іноді їмо в ресторані.' },
      { t: 'choice', q: 'Двічі на тиждень = ', o: ['two a week', 'twice a week', 'twice in week'], a: 1 },
      { t: 'translate', uk: 'Як часто ти читаєш?', a: ['How often do you read?'] },
      { t: 'fix', wrong: 'I go never to the gym.', a: ['I never go to the gym.'], why: 'never — перед дієсловом.' },
      { t: 'gap', q: 'I enjoy ___ (dance).', a: ['dancing'] },
    ],
  },
  {
    id: 'a1-3', level: 'A1', module: 'a1-m1', title: 'Що відбувається зараз?',
    goal: 'Описувати дії зараз, одяг і погоду.',
    theory: `Present Continuous ідеально підходить, щоб описати картинку, фото чи те, що бачиш у вікно: It's raining. People are walking. A man is wearing a hat.

Про одяг кажемо: wear (носити загалом) — She usually wears jeans; is wearing (вдягнений зараз) — Today she's wearing a dress.

Погода: It's sunny / cloudy / windy / rainy. Але процес: It's raining. It's snowing.`,
    grammar: ['present-continuous'], vocab: ['clothes', 'weather'],
    phrases: [E('What\'s the weather like today?', 'Яка сьогодні погода?'), E('It\'s raining, take an umbrella.', 'Іде дощ, візьми парасольку.'), E('She\'s wearing a red coat.', 'На ній червоне пальто.'), E('What are you doing?', 'Що ти робиш?')],
    ex: [
      { t: 'gap', q: 'Look! It ___ (snow).', a: ['is snowing', "'s snowing"] },
      { t: 'choice', q: 'Today he ___ a suit.', o: ['wears', 'is wearing'], a: 1, why: 'Today — зараз.' },
      { t: 'choice', q: 'He usually ___ jeans.', o: ['wears', 'is wearing'], a: 0 },
      { t: 'translate', uk: 'Іде дощ.', a: ["It's raining.", 'It is raining.'] },
      { t: 'order', a: 'Why are you wearing a coat?', tr: 'Чому ти в пальті?' },
      { t: 'fix', wrong: 'The children is playing outside.', a: ['The children are playing outside.'], why: 'children — множина.' },
    ],
  },
  {
    id: 'a1-4', level: 'A1', module: 'a1-m2', title: 'Мій дім і моє місто',
    goal: 'Описати квартиру, місто і пояснити дорогу.',
    theory: `Для опису використовуємо There is / There are і прийменники місця.

Прийменники місця, крім in/on/at: next to (поруч із), opposite (навпроти), between (між), behind (за), in front of (перед), under (під), near (біля).

Пояснюємо дорогу наказовим способом: Go straight on (йдіть прямо), Turn left/right (поверніть ліворуч/праворуч), Take the second street on the left (друга вулиця ліворуч), It's on your right (буде праворуч).`,
    grammar: ['there-is', 'prepositions'], vocab: ['city', 'home'],
    phrases: [E('Is there a pharmacy near here?', 'Тут поблизу є аптека?'), E('Go straight on and turn left.', 'Йдіть прямо і поверніть ліворуч.'), E('The bank is opposite the station.', 'Банк навпроти вокзалу.'), E('There are two bedrooms in my flat.', 'У моїй квартирі дві спальні.')],
    ex: [
      { t: 'choice', q: 'The café is ___ the bank and the shop.', o: ['between', 'opposite', 'next'], a: 0 },
      { t: 'gap', q: '___ there any good restaurants here?', a: ['are'] },
      { t: 'translate', uk: 'Поверніть праворуч.', a: ['Turn right.'] },
      { t: 'order', a: 'There is a big park near my house.', tr: 'Біля мого будинку великий парк.' },
      { t: 'choice', q: 'The cat is ___ the bed. (під)', o: ['on', 'under', 'behind'], a: 1 },
      { t: 'fix', wrong: 'The shop is next the bank.', a: ['The shop is next to the bank.'], why: 'next to — з to.' },
    ],
  },
  {
    id: 'a1-5', level: 'A1', module: 'a1-m2', title: 'Родина, речі, власність',
    goal: 'Говорити, що в кого є і кому що належить.',
    theory: `Поєднуємо have (got) і присвійний відмінок: My brother has got a new car. My brother's car is new.

Чий? — Whose…? Whose bag is this? — It's Anna's. / It's hers.

Розширена родина: grandparents (бабуся і дідусь), uncle (дядько), aunt (тітка), cousin (двоюрідний брат/сестра), nephew (племінник), niece (племінниця).`,
    grammar: ['have-got', 'possessive'], vocab: ['people'],
    phrases: [E('Have you got any brothers or sisters?', 'У тебе є брати чи сестри?'), E('My aunt\'s husband is my uncle.', 'Чоловік моєї тітки — мій дядько.'), E('Whose phone is this? — It\'s Max\'s.', 'Чий це телефон? — Макса.')],
    ex: [
      { t: 'choice', q: 'My cousin ___ two dogs.', o: ['have got', 'has got', 'is got'], a: 1 },
      { t: 'gap', q: '___ book is this? — It\'s mine.', a: ['whose'] },
      { t: 'translate', uk: 'У мене немає машини.', a: ["I don't have a car.", "I haven't got a car.", 'I do not have a car.', 'I have not got a car.'] },
      { t: 'choice', q: 'This is my ___ house. (дім моїх батьків)', o: ["parent's", "parents'", 'parents'], a: 1 },
      { t: 'order', a: 'Has your sister got any children?', tr: 'У твоєї сестри є діти?' },
    ],
  },
  {
    id: 'a1-6', level: 'A1', module: 'a1-m2', title: 'Покупки і продукти',
    goal: 'Купувати, питати ціну і кількість.',
    theory: `У магазині знадобиться: How much is this? / How much are these? (Скільки коштує/коштують?) — It's 40 hryvnias.

Кількість з упаковками: a bottle of water, a carton of milk, a loaf of bread, a kilo of apples, a packet of crisps, a bar of chocolate, a can of cola.

Some/any: We need some eggs. Have we got any milk? There isn't any bread.

Продавець: Can I help you? — Yes, I'm looking for… / No, thanks, I'm just looking.`,
    grammar: ['countable'], vocab: ['food'],
    phrases: [E('How much are these apples?', 'Скільки коштують ці яблука?'), E('A kilo of tomatoes, please.', 'Кілограм помідорів, будь ласка.'), E('I\'m just looking, thanks.', 'Я просто дивлюся, дякую.'), E('Do you take cards?', 'Ви приймаєте картки?')],
    ex: [
      { t: 'choice', q: 'a ___ of bread', o: ['bottle', 'loaf', 'can'], a: 1 },
      { t: 'choice', q: 'How much ___ these shoes?', o: ['is', 'are'], a: 1 },
      { t: 'gap', q: 'We haven\'t got ___ milk.', a: ['any'] },
      { t: 'translate', uk: 'Скільки це коштує?', a: ['How much is it?', 'How much is this?', 'How much does it cost?', 'How much does this cost?'] },
      { t: 'choice', q: 'How ___ bananas do you need?', o: ['much', 'many'], a: 1 },
      { t: 'order', a: 'Can I have a bottle of water, please?', tr: 'Можна пляшку води, будь ласка?' },
    ],
  },
  {
    id: 'a1-7', level: 'A1', module: 'a1-m3', title: 'Що я вмію. Робота',
    goal: 'Говорити про вміння, професії й обов\'язки.',
    theory: `Розповідаючи про роботу, поєднуємо Present Simple і can: I'm a nurse. I work in a hospital. I can speak three languages.

Корисні фрази: I work for (компанія) / I work in (сфера, місце): I work for Google. I work in IT / in a bank.

Співбесіда: What can you do? — I can use Excel. I can drive. I can't speak German, but I'm learning.

Ступінь вміння: very well (дуже добре), quite well (досить добре), a little (трохи), not at all (зовсім ні).`,
    grammar: ['can'], vocab: ['jobs'],
    phrases: [E('What do you do? — I\'m a software engineer.', 'Ким ти працюєш? — Я програміст.'), E('I work for a small company.', 'Я працюю в невеликій компанії.'), E('I can speak English quite well.', 'Я досить добре розмовляю англійською.')],
    ex: [
      { t: 'choice', q: 'She works ___ a hospital.', o: ['in', 'for', 'at the'], a: 0 },
      { t: 'choice', q: 'What do you do?', o: ['Що ти робиш зараз?', 'Ким ти працюєш?'], a: 1 },
      { t: 'translate', uk: 'Я трохи вмію грати на гітарі.', a: ['I can play the guitar a little.'] },
      { t: 'fix', wrong: 'He can to cook very well.', a: ['He can cook very well.'], why: 'Після can — без to.' },
      { t: 'order', a: 'Can you use a computer?', tr: 'Ти вмієш користуватися комп\'ютером?' },
    ],
  },
  {
    id: 'a1-8', level: 'A1', module: 'a1-m3', title: 'Ставимо питання',
    goal: 'Будувати будь-які питання за схемою.',
    theory: `Найкращий спосіб підтримати розмову — ставити питання. Тренуємо схему ПС + Д + П + О.

Питання для знайомства: Where are you from? What do you do? Where do you live? Do you have any hobbies? What music do you like? How long have you lived here? (останнє — Present Perfect, вивчимо на A2).

Перепитування: Sorry? / Pardon? / Could you repeat that, please?`,
    grammar: ['questions'], vocab: ['greet', 'verbs'],
    phrases: [E('Where do you live?', 'Де ти живеш?'), E('What kind of music do you like?', 'Яку музику ти любиш?'), E('Sorry, could you repeat that?', 'Перепрошую, можете повторити?')],
    ex: [
      { t: 'order', a: 'What kind of films do you like?', tr: 'Які фільми тобі подобаються?' },
      { t: 'order', a: 'Where is your sister now?', tr: 'Де зараз твоя сестра?' },
      { t: 'fix', wrong: 'What you are doing?', a: ['What are you doing?'], why: 'are перед підметом.' },
      { t: 'translate', uk: 'Що ти любиш робити?', a: ['What do you like to do?', 'What do you like doing?'] },
      { t: 'choice', q: '___ car is red? — Mine.', o: ['Who', 'Whose', 'Which'], a: 1 },
    ],
  },
  {
    id: 'a1-9', level: 'A1', module: 'a1-m3', title: 'Плани на майбутнє',
    goal: 'Розповісти про плани на вихідні, відпустку, рік.',
    theory: `Для планів — be going to. Для домовленостей з конкретним часом — Present Continuous. Обидва звучать природно.

Маркери майбутнього: tomorrow, tonight, next week/month/year, this weekend, in two days (через два дні), soon (скоро).

Питання про плани: What are you going to do at the weekend? Have you got any plans for the summer?`,
    grammar: ['going-to', 'present-continuous'], vocab: ['free', 'time'],
    phrases: [E('What are your plans for the weekend?', 'Які в тебе плани на вихідні?'), E('I\'m going to visit my grandparents.', 'Я збираюся провідати бабусю й дідуся.'), E('We\'re flying to Spain next month.', 'Наступного місяця ми летимо до Іспанії.')],
    ex: [
      { t: 'gap', q: 'I ___ going to buy a new phone.', a: ['am', "'m"] },
      { t: 'translate', uk: 'Що ти збираєшся робити завтра?', a: ['What are you going to do tomorrow?'] },
      { t: 'choice', q: '«Через два дні» = ', o: ['after two days', 'in two days', 'two days ago'], a: 1 },
      { t: 'order', a: 'We are going to travel next summer.', tr: 'Наступного літа ми збираємося подорожувати.' },
      { t: 'fix', wrong: 'She going to learn French.', a: ["She's going to learn French.", 'She is going to learn French.'], why: 'Пропущено is.' },
    ],
  },
  {
    id: 'a1-10', level: 'A1', module: 'a1-m4', title: 'Де ти був? Was / were',
    goal: 'Говорити про місця і стани в минулому.',
    theory: `Почнемо минуле з to be: was / were. Цього вистачає, щоб сказати, де ти був і як почувався.

Where were you yesterday? — I was at home. / I was at work.
How was your weekend? — It was great! / It wasn't bad.
Was it expensive? — Yes, it was. / No, it wasn't.

Минулі вирази: yesterday morning, last night (вчора ввечері), last Friday, two days ago, in 2015, when I was a child.`,
    grammar: ['past-simple'], vocab: ['adj', 'time'],
    phrases: [E('How was your day?', 'Як пройшов твій день?'), E('It was a long day.', 'Це був довгий день.'), E('Where were you last night?', 'Де ти був учора ввечері?'), E('We weren\'t at home.', 'Нас не було вдома.')],
    ex: [
      { t: 'choice', q: 'The film ___ really good.', o: ['was', 'were'], a: 0 },
      { t: 'choice', q: 'My parents ___ in Italy last year.', o: ['was', 'were'], a: 1 },
      { t: 'gap', q: '___ you at the party? — No, I wasn\'t.', a: ['were'] },
      { t: 'translate', uk: 'Як пройшли твої вихідні?', a: ['How was your weekend?'] },
      { t: 'translate', uk: 'Учора ввечері я був удома.', a: ['I was at home last night.', 'Last night I was at home.', 'I was at home yesterday evening.', 'Yesterday evening I was at home.'] },
    ],
  },
  {
    id: 'a1-11', level: 'A1', module: 'a1-m4', title: 'Моя історія: що я робив',
    goal: 'Розповісти про минулі події з правильними й неправильними дієсловами.',
    theory: `Розповідь про минуле будуємо з Past Simple і зв'язок: first, then, after that, later, in the end.

Вивчи перші 20 неправильних дієслів — вони покривають більшість розмов: be–was/were, have–had, do–did, go–went, get–got, make–made, say–said, see–saw, come–came, take–took, know–knew, think–thought, give–gave, find–found, tell–told, buy–bought, eat–ate, drink–drank, meet–met, write–wrote.

Історію часто починають так: Last summer I went to… / One day…`,
    grammar: ['past-simple'], vocab: ['verbs'],
    phrases: [E('What did you do yesterday?', 'Що ти робив учора?'), E('I met an old friend.', 'Я зустрів старого друга.'), E('We had a great time!', 'Ми чудово провели час!'), E('In the end, we went home.', 'Зрештою ми пішли додому.')],
    ex: [
      { t: 'gap', q: 'I ___ (meet) her in 2018.', a: ['met'] },
      { t: 'gap', q: 'We ___ (eat) pizza yesterday.', a: ['ate'] },
      { t: 'gap', q: 'She ___ (write) me a letter.', a: ['wrote'] },
      { t: 'choice', q: 'What ___ you buy?', o: ['do', 'did', 'were'], a: 1 },
      { t: 'fix', wrong: 'I didn\'t knew the answer.', a: ["I didn't know the answer.", 'I did not know the answer.'], why: 'Після didn\'t — know.' },
      { t: 'translate', uk: 'Ми чудово провели час.', a: ['We had a great time.', 'We had a good time.', 'We had a wonderful time.'] },
      { t: 'order', a: 'Last summer we went to the mountains.', tr: 'Минулого літа ми їздили в гори.' },
    ],
  },
];

export const lessonById = (id: string) => LESSONS.find(l => l.id === id);
export const lessonsOf = (level: Level) => LESSONS.filter(l => l.level === level);
