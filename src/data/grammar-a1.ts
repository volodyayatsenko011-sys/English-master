import type { GrammarTopic } from '../types';
import { E } from './grammar-a0';

export const GRAMMAR_A1: GrammarTopic[] = [
  // ------------------------------------------------------------------ PRESENT SIMPLE
  {
    id: 'present-simple', title: 'Present Simple — теперішній простий час', level: 'A1', group: 'Часи',
    summary: 'Звички, факти, розклади: те, що відбувається регулярно або завжди.',
    explain: `Present Simple — найуживаніший час англійської. Він описує не те, що відбувається саме зараз, а те, що є правдою загалом: звички (I drink coffee every morning), постійні факти (Water boils at 100 degrees), розклади (The train leaves at 7), уподобання і стани (I like jazz, She knows French).

Утворення ствердження дуже просте — дієслово в початковій формі. Єдина зміна: у 3-й особі однини (he, she, it, Tom, my cat) додаємо закінчення -s або -es. Це закінчення — «маркер» того, що діє ОДНА третя особа.

Заперечення і питання вимагають допоміжного дієслова do (або does для he/she/it). Do саме не перекладається — це граматичний «службовець». Важливо: коли з\'являється does, закінчення -s переходить на нього, а основне дієслово повертається до початкової форми: She works → She doesn\'t work → Does she work?

Слова-маркери: always (завжди), usually (зазвичай), often (часто), sometimes (іноді), rarely (рідко), never (ніколи), every day/week, on Mondays, twice a week.`,
    simple: 'Регулярно або завжди → Present Simple. He/she/it → дієслово + s. Питання і заперечення → do/does, а дієслово без s.',
    formulas: [
      { label: 'Ствердження', f: 'I / you / we / they + V   ·   he / she / it + V-s' },
      { label: 'Заперечення', f: 'Підмет + do not (don\'t) / does not (doesn\'t) + V' },
      { label: 'Питання', f: 'Do / Does + підмет + V …?' },
      { label: 'Спец. питання', f: 'Питальне слово + do / does + підмет + V …?' },
    ],
    forms: {
      aff: [E('I work in an office.', 'Я працюю в офісі.'), E('She works from home.', 'Вона працює з дому.'), E('They live in Odesa.', 'Вони живуть в Одесі.')],
      neg: [E('I don\'t eat meat.', 'Я не їм м\'яса.'), E('He doesn\'t drive.', 'Він не водить машину.'), E('We don\'t watch TV.', 'Ми не дивимося телевізор.')],
      q: [E('Do you speak English?', 'Ти розмовляєш англійською?'), E('Does she like tea?', 'Вона любить чай?'), E('Where do they live?', 'Де вони живуть?')],
    },
    examples: [
      E('I usually get up at seven.', 'Я зазвичай встаю о сьомій.', 'Звичка + маркер usually. Прислівник частоти стоїть перед основним дієсловом.'),
      E('My brother plays the guitar.', 'Мій брат грає на гітарі.', 'brother = he → plays (+s).'),
      E('She doesn\'t like spicy food.', 'Вона не любить гостру їжу.', 'doesn\'t забирає -s: не «doesn\'t likes».'),
      E('Does your father work on Saturdays?', 'Твій тато працює по суботах?', 'Does на початку, work без -s.'),
      E('The shop opens at 9 a.m.', 'Магазин відчиняється о 9 ранку.', 'Розклад — теж Present Simple.'),
      E('What time do you finish work?', 'О котрій ти закінчуєш роботу?', 'Питальне слово + do + підмет + дієслово.'),
      E('He is always late.', 'Він завжди запізнюється.', 'З to be прислівник частоти стоїть ПІСЛЯ is.'),
    ],
    rules: [
      'Правопис -s: після s, ss, sh, ch, x, o → -es (watches, goes, does); приголосна + y → -ies (studies, but plays).',
      'have → has для he/she/it: She has a cat.',
      'Прислівники частоти: перед основним дієсловом (I often read), але після to be (I am often tired).',
      'Вирази every day, on Mondays, twice a week — зазвичай у кінці речення.',
      'Дієслова стану (like, love, know, want, need, understand, believe) зазвичай вживаються саме в Present Simple, навіть коли йдеться про «зараз»: I know the answer.',
    ],
    exceptions: [
      'У питаннях про підмет do не потрібне: Who lives here? (не «Who does live here?»). What happens next?',
      'Вимова -s: [s] works, [z] plays, [ɪz] watches. does читається [dʌz], says — [sez].',
      'Present Simple для майбутнього — тільки для розкладів: The film starts at 8.',
    ],
    mistakes: [
      { wrong: 'He work in a bank.', right: 'He works in a bank.', why: 'He → дієслово + s.' },
      { wrong: 'She doesn\'t likes coffee.', right: 'She doesn\'t like coffee.', why: 'Після doesn\'t — без -s.' },
      { wrong: 'Do she speak French?', right: 'Does she speak French?', why: 'She → does.' },
      { wrong: 'I am work every day.', right: 'I work every day.', why: 'Тут не потрібне to be.' },
      { wrong: 'I go often to the gym.', right: 'I often go to the gym.', why: 'Прислівник частоти — перед основним дієсловом.' },
      { wrong: 'Where you live?', right: 'Where do you live?', why: 'У питанні потрібне do.' },
    ],
    compare: {
      title: 'Present Simple vs Present Continuous',
      text: 'Simple — загалом, регулярно, завжди. Continuous — саме зараз, тимчасово.',
      rows: [['I drink tea.', 'Я п\'ю чай (звичка).', 'Simple'], ['I am drinking tea.', 'Я п\'ю чай (зараз).', 'Continuous'], ['She works in Kyiv.', 'Вона працює в Києві (постійно).', 'Simple'], ['She is working in Kyiv this month.', 'Цього місяця вона працює в Києві.', 'Continuous']],
    },
    ex: [
      { t: 'choice', q: 'My sister ___ in a hospital.', o: ['work', 'works', 'working'], a: 1, why: 'sister = she → works.' },
      { t: 'choice', q: '___ you like pizza?', o: ['Do', 'Does', 'Are'], a: 0 },
      { t: 'gap', q: 'He ___ (not / smoke).', a: ["doesn't smoke", 'does not smoke'], why: 'he → doesn\'t + дієслово без -s.' },
      { t: 'gap', q: 'She ___ (watch) TV every evening.', a: ['watches'], why: 'ch → es.' },
      { t: 'gap', q: 'My son ___ (study) English.', a: ['studies'], why: 'приголосна + y → ies.' },
      { t: 'fix', wrong: 'Does he plays tennis?', a: ['Does he play tennis?'], why: 'Після does — без -s.' },
      { t: 'order', a: 'I always drink coffee in the morning.', tr: 'Я завжди п\'ю каву вранці.', why: 'always — перед основним дієсловом.' },
      { t: 'translate', uk: 'Де ти працюєш?', a: ['Where do you work?'] },
      { t: 'translate', uk: 'Він не говорить українською.', a: ["He doesn't speak Ukrainian.", 'He does not speak Ukrainian.'] },
      { t: 'fix', wrong: 'Who does live in this house?', a: ['Who lives in this house?'], why: 'Питання до підмета — без does.' },
      { t: 'choice', q: 'The train ___ at 6:30 tomorrow.', o: ['leave', 'leaves', 'is leave'], a: 1, why: 'Розклад → Present Simple, train = it.' },
    ],
  },

  // ------------------------------------------------------------------ PRESENT CONTINUOUS
  {
    id: 'present-continuous', title: 'Present Continuous — теперішній тривалий час', level: 'A1', group: 'Часи',
    summary: 'Дія відбувається саме зараз або в цей період; заплановане майбутнє.',
    explain: `Present Continuous показує дію «в процесі»: вона почалася і ще не закінчилася. Уяви, що ти вмикаєш відеокамеру й описуєш те, що бачиш: She is cooking. The kids are playing.

Будується з двох частин: to be (am/is/are) + дієслово з закінченням -ing. To be показує час і особу, а -ing — що дія триває.

Три головні значення:
1) Зараз, у момент мовлення: Look! It\'s snowing.
2) Тимчасова ситуація в нинішній період (не обов\'язково в цю секунду): I\'m reading a great book these days.
3) Заплановане майбутнє, домовленості: I\'m meeting Anna tomorrow (вже домовились, є час і місце).

Заперечення й питання будуються так само, як з to be: not після am/is/are, або to be на перше місце.

Слова-маркери: now, right now, at the moment, today, this week, these days, Look!, Listen!`,
    simple: 'Відбувається прямо зараз → am/is/are + дієслово-ing. I am reading = я (саме зараз) читаю.',
    formulas: [
      { label: 'Ствердження', f: 'Підмет + am / is / are + V-ing' },
      { label: 'Заперечення', f: 'Підмет + am / is / are + not + V-ing' },
      { label: 'Питання', f: 'Am / Is / Are + підмет + V-ing …?' },
    ],
    forms: {
      aff: [E('I am cooking dinner.', 'Я готую вечерю.'), E('He is sleeping.', 'Він спить.'), E('We are waiting for you.', 'Ми тебе чекаємо.')],
      neg: [E('I\'m not listening.', 'Я не слухаю.'), E('It isn\'t raining.', 'Дощу немає.'), E('They aren\'t working today.', 'Вони сьогодні не працюють.')],
      q: [E('Are you joking?', 'Ти жартуєш?'), E('Is she coming?', 'Вона йде (прийде)?'), E('What are you doing?', 'Що ти робиш?')],
    },
    examples: [
      E('Be quiet! The baby is sleeping.', 'Тихо! Дитина спить.', 'Дія відбувається зараз.'),
      E('What are you doing? — I\'m writing an email.', 'Що ти робиш? — Пишу листа.', 'Найчастіше питання в цьому часі.'),
      E('I\'m learning English this year.', 'Цього року я вчу англійську.', 'Не в цю секунду, а в нинішній період.'),
      E('We\'re flying to Rome on Friday.', 'У п\'ятницю ми летимо в Рим.', 'Квитки куплено — заплановане майбутнє.'),
      E('Prices are going up.', 'Ціни зростають.', 'Процес змін, що триває.'),
      E('He is always losing his keys!', 'Він постійно губить ключі!', 'always з Continuous — роздратування повторюваною дією.'),
    ],
    rules: [
      'Правопис -ing: make → making (німе e зникає); run → running, swim → swimming (короткий наголошений склад: подвоюємо приголосну); lie → lying, die → dying.',
      'see, be — see → seeing, be → being (e не зникає, бо не німе).',
      'Дієслова стану НЕ вживаються в Continuous: know, like, love, hate, want, need, understand, believe, belong, seem. Не «I am knowing», а I know.',
      'have у значенні «мати» — стан (I have a car), а в значенні дії — можна: I\'m having lunch.',
    ],
    exceptions: [
      'think: I think (that)… — думка, стан; I\'m thinking about it — процес обмірковування.',
      'see: I see — я бачу/розумію; I\'m seeing a doctor tomorrow — зустрічаюся.',
      'look/feel про самопочуття можна в обох: How are you feeling? = How do you feel?',
    ],
    mistakes: [
      { wrong: 'I reading now.', right: 'I am reading now.', why: 'Без am/is/are Continuous не утворюється.' },
      { wrong: 'She is know the answer.', right: 'She knows the answer.', why: 'know — дієслово стану.' },
      { wrong: 'Look! It snows.', right: 'Look! It\'s snowing.', why: 'Дія зараз → Continuous.' },
      { wrong: 'He is swiming.', right: 'He is swimming.', why: 'Подвоєння: swim → swimming.' },
      { wrong: 'What do you do now?', right: 'What are you doing now?', why: '«Що ти зараз робиш» — Continuous. What do you do? = Ким ти працюєш?' },
    ],
    compare: {
      title: 'Пастка: What do you do? vs What are you doing?',
      text: 'Ці два питання означають зовсім різне.',
      rows: [['What do you do?', 'Ким ти працюєш?', 'Simple — постійне'], ['What are you doing?', 'Що ти робиш (зараз)?', 'Continuous — процес']],
    },
    ex: [
      { t: 'choice', q: 'Listen! Someone ___ at the door.', o: ['knocks', 'is knocking', 'knock'], a: 1, why: 'Listen! — дія зараз.' },
      { t: 'gap', q: 'They ___ (play) football right now.', a: ['are playing', "'re playing"] },
      { t: 'gap', q: 'I ___ (not / sleep), I\'m just resting.', a: ["am not sleeping", "'m not sleeping"] },
      { t: 'choice', q: 'I ___ what you mean.', o: ['understand', 'am understanding'], a: 0, why: 'understand — дієслово стану.' },
      { t: 'gap', q: 'Spelling: run → ___', a: ['running'] },
      { t: 'gap', q: 'Spelling: write → ___', a: ['writing'] },
      { t: 'fix', wrong: 'Is she cook dinner?', a: ['Is she cooking dinner?'], why: 'Потрібна форма -ing.' },
      { t: 'translate', uk: 'Що ти зараз робиш?', a: ['What are you doing now?', 'What are you doing right now?'] },
      { t: 'choice', q: 'She usually ___ tea, but today she ___ coffee.', o: ['drinks / is drinking', 'is drinking / drinks', 'drinks / drinks'], a: 0, why: 'usually → Simple; today (тимчасово) → Continuous.' },
      { t: 'order', a: 'We are meeting our friends tomorrow.', tr: 'Завтра ми зустрічаємося з друзями.' },
    ],
  },

  // ------------------------------------------------------------------ HAVE GOT
  {
    id: 'have-got', title: 'Have / have got — мати, володіти', level: 'A1', group: 'Дієслова',
    summary: 'Як сказати «у мене є»: I have a car / I\'ve got a car.',
    explain: `Українське «у мене є» англійською будується навпаки: «я маю» — I have. Підметом стає власник.

Існує два рівноцінні варіанти:
• have — звичайне дієслово, поводиться як усі дієслова в Present Simple (питання з do/does). Звучить нейтрально, переважає в американській англійській.
• have got — розмовний варіант, популярний у Британії. Тут have/has — допоміжне, тому питання і заперечення без do: Have you got…? I haven\'t got…

Значення однакове: володіння (a car), родина (two sisters), зовнішність (blue eyes), хвороби (a cold), розклад (a meeting at 3).

Важливо: have got вживається тільки в теперішньому часі. У минулому — had (I had a dog).`,
    simple: 'У мене є = I have або I\'ve got. Для he/she/it: has / has got.',
    formulas: [
      { label: 'have', f: 'I have … / He has … · Do you have …? · I don\'t have …' },
      { label: 'have got', f: 'I\'ve got … / He\'s got … · Have you got …? · I haven\'t got …' },
    ],
    examples: [
      E('I have two brothers.', 'У мене двоє братів.', 'Родина — через have.'),
      E('She\'s got long dark hair.', 'У неї довге темне волосся.', 'She\'s got = She has got. hair — незлічуване, без -s.'),
      E('Do you have a pen? — Yes, I do.', 'У тебе є ручка? — Так.', 'have як звичайне дієслово → do.'),
      E('Have you got any brothers? — No, I haven\'t.', 'У тебе є брати? — Ні.', 'have got → питання через have.'),
      E('He doesn\'t have time.', 'Він не має часу.', 'he → doesn\'t have (не «doesn\'t has»).'),
      E('I\'ve got a headache.', 'У мене болить голова.', 'Хвороби та симптоми — через have (got).'),
    ],
    rules: [
      'he/she/it → has (has got).',
      'Скорочення: I\'ve got, he\'s got (\'s = has, не is!).',
      'have як дія (не володіння): have breakfast, have a shower, have fun — тільки have, без got, і можливий Continuous.',
      'Минулий час: had; питання: Did you have…?',
    ],
    exceptions: [
      'have to (треба) — окрема конструкція: I have to go.',
      'В американській англійській у розмові поширене «I got…» замість «I\'ve got…» — у британській це помилка.',
    ],
    mistakes: [
      { wrong: 'She have a dog.', right: 'She has a dog.', why: 'she → has.' },
      { wrong: 'Do you have got a car?', right: 'Have you got a car? / Do you have a car?', why: 'Не змішуємо дві конструкції.' },
      { wrong: 'He doesn\'t has money.', right: 'He doesn\'t have money.', why: 'Після doesn\'t — have.' },
      { wrong: 'I have got breakfast at 8.', right: 'I have breakfast at 8.', why: 'Дія (снідати) — без got.' },
    ],
    ex: [
      { t: 'choice', q: 'My cat ___ green eyes.', o: ['have', 'has', 'is'], a: 1 },
      { t: 'choice', q: '___ you got a bike?', o: ['Do', 'Have', 'Has'], a: 1 },
      { t: 'gap', q: 'She ___ got a car. (не має)', a: ["hasn't", 'has not'] },
      { t: 'fix', wrong: 'Does he has a sister?', a: ['Does he have a sister?'], why: 'Після does — have.' },
      { t: 'translate', uk: 'У мене є собака.', a: ['I have a dog.', "I've got a dog.", 'I have got a dog.'] },
      { t: 'choice', q: 'We usually ___ lunch at one.', o: ['have got', 'have', 'has'], a: 1, why: 'Дія (обідати) — без got.' },
    ],
  },

  // ------------------------------------------------------------------ THERE IS
  {
    id: 'there-is', title: 'There is / there are — є, знаходиться', level: 'A1', group: 'Типи речень',
    summary: 'Як сказати, що щось десь є: There is a park near my house.',
    explain: `Коли ми повідомляємо, що щось існує або знаходиться десь (і це нова для слухача інформація), англійці починають речення з There is / There are.

Українською ми кажемо «На столі книга» або «Біля мого дому є парк». Англійською — There is a book on the table. There is a park near my house. Слово there тут не означає «там» — це формальний підмет, який «відкриває» речення.

Порядок перекладу: англійське речення з there is часто зручно перекладати з кінця: There is a cat in the box → У коробці (є) кіт.

Is чи are вирішує перший іменник після конструкції: There is a pen and two books. There are two books and a pen.`,
    simple: 'Щось є десь → There is (один / незлічуване) або There are (багато) + що + де.',
    formulas: [
      { label: 'Ствердження', f: 'There is + a/an + іменник однини / незлічуване + місце' },
      { label: 'Ствердження', f: 'There are + множина + місце' },
      { label: 'Заперечення', f: 'There isn\'t a … / There aren\'t any … / There is no …' },
      { label: 'Питання', f: 'Is there a …? / Are there any …? — Yes, there is. / No, there aren\'t.' },
    ],
    examples: [
      E('There is a supermarket near here.', 'Тут поруч є супермаркет.', 'Один предмет → there is.'),
      E('There are twelve months in a year.', 'У році дванадцять місяців.', 'Множина → there are.'),
      E('There is some milk in the fridge.', 'У холодильнику є молоко.', 'milk незлічуване → is.'),
      E('Is there a bank on this street? — Yes, there is.', 'На цій вулиці є банк? — Так, є.', 'Питання: is на перше місце.'),
      E('There aren\'t any chairs in the room.', 'У кімнаті немає стільців.', 'Заперечення множини часто з any.'),
      E('There\'s no time!', 'Немає часу!', 'There is no + іменник — категоричне «немає».'),
    ],
    rules: [
      'Скорочення: there\'s (= there is). There are у розмові не скорочується на письмі.',
      'У запереченнях і питаннях з множиною та незлічуваними — any; у ствердженні — some.',
      'Минулий час: there was / there were. Майбутній: there will be.',
      'Якщо предмет уже відомий, there is не вживаємо: The book is on the table (не «There is the book…»).',
    ],
    exceptions: [
      'How many … are there? — Скільки … є? How many students are there in your group?',
      'У розмові часто чути «There\'s two…» замість «There are two…» — це розмовна недбалість, на іспиті — помилка.',
    ],
    mistakes: [
      { wrong: 'In my room is a bed.', right: 'There is a bed in my room.', why: 'Нове «є десь» — через there is.' },
      { wrong: 'There is two cats.', right: 'There are two cats.', why: 'Множина → are.' },
      { wrong: 'Have a park near my house.', right: 'There is a park near my house.', why: 'Калька з «Є парк» — потрібне there is.' },
      { wrong: 'Is there any apples?', right: 'Are there any apples?', why: 'apples — множина.' },
    ],
    ex: [
      { t: 'choice', q: 'There ___ a lot of people here.', o: ['is', 'are'], a: 1 },
      { t: 'choice', q: 'There ___ some water in the bottle.', o: ['is', 'are'], a: 0, why: 'water — незлічуване.' },
      { t: 'gap', q: '___ there a cafe near here?', a: ['is'] },
      { t: 'gap', q: 'There ___ any eggs. (немає)', a: ["aren't", 'are not'] },
      { t: 'translate', uk: 'У моєму місті є річка.', a: ['There is a river in my city.', "There's a river in my city.", 'There is a river in my town.'] },
      { t: 'fix', wrong: 'On the table is a cup.', a: ['There is a cup on the table.', "There's a cup on the table."], why: 'Використай there is.' },
      { t: 'order', a: 'How many rooms are there in your flat?', tr: 'Скільки кімнат у твоїй квартирі?' },
    ],
  },

  // ------------------------------------------------------------------ CAN
  {
    id: 'can', title: 'Модальне дієслово can / can\'t', level: 'A1', group: 'Модальні дієслова',
    summary: 'Вміння, можливість, дозвіл і прохання.',
    explain: `Can — модальне дієслово. Модальні дієслова не описують дію самі по собі, а показують ставлення до дії: можу, вмію, мушу, варто. Після них іде інше дієслово в початковій формі без to.

Значення can:
1) Вміння: I can swim. — Я вмію плавати.
2) Можливість: You can buy tickets online. — Квитки можна купити онлайн.
3) Дозвіл: You can sit here. — Можеш сісти тут.
4) Прохання (неформально): Can you help me? — Можеш мені допомогти?

Особливості модальних дієслів: не змінюються за особами (he can, не «he cans»), не потребують do у питаннях і запереченнях, і після них — дієслово без to.

Минулий час — could: I could read when I was five. Ввічливе прохання — теж could: Could you open the window, please?`,
    simple: 'Can + дієслово = можу/вмію. Однаково для всіх осіб. Can\'t = не можу. Питання: Can you…?',
    formulas: [
      { label: 'Ствердження', f: 'Підмет + can + V' },
      { label: 'Заперечення', f: 'Підмет + cannot / can\'t + V' },
      { label: 'Питання', f: 'Can + підмет + V …? — Yes, I can. / No, I can\'t.' },
    ],
    examples: [
      E('My son can read.', 'Мій син уміє читати.', 'Вміння. son = he, але can без -s.'),
      E('I can\'t hear you.', 'Я тебе не чую.', 'З дієсловами сприйняття (hear, see) can майже обов\'язкове.'),
      E('Can I come in?', 'Можна увійти?', 'Дозвіл. Ввічливіше — May I come in?'),
      E('Can you speak slowly, please?', 'Можете говорити повільніше, будь ласка?', 'Прохання.'),
      E('You can\'t park here.', 'Тут не можна паркуватися.', 'Заборона.'),
      E('She could swim when she was four.', 'Вона вміла плавати в чотири роки.', 'Минуле вміння — could.'),
    ],
    rules: [
      'Після can — дієслово без to і без закінчень.',
      'cannot пишеться разом. Скорочення — can\'t.',
      'can [kən] у ствердженні звучить коротко, can\'t [kɑːnt] (брит.) / [kænt] (амер.) — наголошено. Це допомагає розрізнити на слух.',
      'Can немає форми майбутнього часу: will be able to — I will be able to drive next year.',
    ],
    exceptions: [
      'Can not (окремо) пишуть лише для особливого наголосу: You can not only… but also…',
      'Can\'t також означає логічну неможливість: That can\'t be true! — Не може бути!',
    ],
    mistakes: [
      { wrong: 'She cans dance.', right: 'She can dance.', why: 'Модальні дієслова не мають -s.' },
      { wrong: 'I can to swim.', right: 'I can swim.', why: 'Після can — без to.' },
      { wrong: 'Do you can help me?', right: 'Can you help me?', why: 'Без do.' },
      { wrong: 'He can speaks English.', right: 'He can speak English.', why: 'Після can — початкова форма.' },
    ],
    ex: [
      { t: 'choice', q: 'My grandma ___ use a smartphone.', o: ['can', 'cans', 'can to'], a: 0 },
      { t: 'gap', q: '___ you play the piano? — Yes, I can.', a: ['can'] },
      { t: 'fix', wrong: 'He can drives a car.', a: ['He can drive a car.'], why: 'Після can — без -s.' },
      { t: 'translate', uk: 'Я не вмію плавати.', a: ["I can't swim.", 'I cannot swim.'] },
      { t: 'translate', uk: 'Можна мені води?', a: ['Can I have some water?', 'Can I have water?', 'Could I have some water?', 'May I have some water?'] },
      { t: 'choice', q: 'When I was five, I ___ ride a bike.', o: ['can', 'could', 'can to'], a: 1, why: 'Минуле → could.' },
    ],
  },

  // ------------------------------------------------------------------ PREPOSITIONS
  {
    id: 'prepositions', title: 'Прийменники місця і часу: in, on, at', level: 'A1', group: 'Прийменники',
    summary: 'Три маленькі слова, які плутають усі: in, on, at.',
    explain: `Прийменники in, on, at описують і місце, і час. Їх логіку найлегше зрозуміти через «розмір» і «форму» простору.

МІСЦЕ:
• in — всередині об\'єму або великої території: in the box, in the room, in Kyiv, in Ukraine.
• on — на поверхні, на лінії: on the table, on the wall, on the floor, on the street (амер.), on the bus.
• at — у точці, у конкретному місці (часто — заклад чи адреса): at the door, at the bus stop, at school, at 15 Shevchenko Street.

ЧАС — та сама логіка від великого до точного:
• in — великі періоди: in July, in 2025, in summer, in the morning/evening.
• on — дні і дати: on Monday, on 5 May, on my birthday, on Friday night.
• at — точний час і «точки»: at 7 o\'clock, at noon, at night, at the weekend (брит.), at Christmas.

Під прийменниками часто є «запам\'ятати як фразу», бо логіка не завжди очевидна.`,
    simple: 'in — всередині / великий період. on — на поверхні / день. at — точка / точний час.',
    formulas: [
      { label: 'in', f: 'місто, країна, кімната · місяць, рік, сезон, частина дня' },
      { label: 'on', f: 'поверхня, транспорт (bus, train, plane) · день тижня, дата' },
      { label: 'at', f: 'точка, адреса, заклад · годинник, night, weekend' },
    ],
    examples: [
      E('I was born in 1998, in Lviv.', 'Я народився в 1998 році у Львові.', 'Рік і місто — in.'),
      E('See you on Monday at 10.', 'Побачимося в понеділок о 10.', 'День — on, година — at.'),
      E('The keys are on the table.', 'Ключі на столі.', 'Поверхня — on.'),
      E('She\'s at work now.', 'Вона зараз на роботі.', 'Заклад, «точка» — at.'),
      E('I read in the evening, but I sleep at night.', 'Я читаю ввечері, а сплю вночі.', 'in the evening, але at night — запам\'ятати.'),
      E('We met on the train.', 'Ми познайомилися в поїзді.', 'Громадський транспорт — on. Але in a car, in a taxi.'),
    ],
    rules: [
      'in the morning / afternoon / evening, але at night.',
      'on + конкретний ранок: on Monday morning.',
      'Перед this, next, last, every — прийменник не потрібен: next week, this morning, every day.',
      'Транспорт: on the bus / train / plane, але in a car / taxi.',
      'at home, at work, at school, at university — без артикля.',
    ],
    exceptions: [
      'in the picture / in the photo — на фото (не on).',
      'on the left / on the right — ліворуч / праворуч.',
      'at the weekend (брит.) = on the weekend (амер.).',
      'in time (вчасно, не запізнитися) ≠ on time (точно за розкладом).',
    ],
    mistakes: [
      { wrong: 'in Monday', right: 'on Monday', why: 'Дні — on.' },
      { wrong: 'at 2020', right: 'in 2020', why: 'Рік — in.' },
      { wrong: 'on the night', right: 'at night', why: 'Усталений вираз.' },
      { wrong: 'I\'ll see you in next week.', right: 'I\'ll see you next week.', why: 'Перед next — без прийменника.' },
      { wrong: 'I am in home.', right: 'I am at home.', why: 'Вдома — at home.' },
    ],
    ex: [
      { t: 'choice', q: 'My birthday is ___ June.', o: ['in', 'on', 'at'], a: 0 },
      { t: 'choice', q: 'The lesson starts ___ 9:30.', o: ['in', 'on', 'at'], a: 2 },
      { t: 'choice', q: 'I don\'t work ___ Sundays.', o: ['in', 'on', 'at'], a: 1 },
      { t: 'gap', q: 'There is a picture ___ the wall.', a: ['on'] },
      { t: 'gap', q: 'She lives ___ London.', a: ['in'] },
      { t: 'gap', q: 'Wait for me ___ the bus stop.', a: ['at'] },
      { t: 'fix', wrong: 'I usually read in night.', a: ['I usually read at night.'], why: 'at night.' },
      { t: 'translate', uk: 'Я вдома.', a: ['I am at home.', "I'm at home."] },
      { t: 'choice', q: 'We met ___ the plane.', o: ['in', 'on', 'at'], a: 1 },
    ],
  },

  // ------------------------------------------------------------------ COUNTABLE
  {
    id: 'countable', title: 'Злічувані й незлічувані іменники. Some / any / much / many', level: 'A1', group: 'Артиклі та іменники',
    summary: 'Що можна порахувати, а що ні, і як про це говорити.',
    explain: `Англійські іменники діляться на дві групи.

Злічувані (countable) — те, що можна порахувати поштучно: an apple, two apples, a chair, three chairs. Мають однину і множину.

Незлічувані (uncountable) — речовини, рідини, абстрактні поняття, маси: water, milk, sugar, money, time, information, advice, furniture, news. Вони не мають множини, з ними не вживається a/an і дієслово завжди в однині: The news is good.

Щоб порахувати незлічуване, використовуємо «одиницю»: a glass of water, a piece of advice, a loaf of bread, a kilo of sugar, two cups of coffee.

Some / any — «трохи, кілька, якийсь»:
• some — у ствердженнях: I have some friends. There is some milk.
• any — у запереченнях і питаннях: I don\'t have any money. Do you have any questions?
• some у питаннях — коли пропонуємо або просимо: Would you like some tea? Can I have some water?

Much / many / a lot of — «багато»:
• many — зі злічуваними: many books.
• much — з незлічуваними, переважно в запереченнях і питаннях: not much time, How much money?
• a lot of — з обома, особливо у ствердженнях: a lot of books, a lot of time.`,
    simple: 'Можна порахувати → many / a few / How many. Не можна → much / a little / How much. Some — «трохи» у ствердженні, any — у питанні й запереченні.',
    formulas: [
      { label: 'Злічувані', f: 'a/an + однина · many / a few / How many + множина' },
      { label: 'Незлічувані', f: 'без a/an · much / a little / How much + однина' },
      { label: 'some / any', f: 'some — ствердження, пропозиції · any — питання, заперечення' },
    ],
    examples: [
      E('Can I give you some advice?', 'Можна дати тобі пораду?', 'advice — незлічуване: не «an advice», а some advice / a piece of advice.'),
      E('How many eggs do we need?', 'Скільки яєць нам потрібно?', 'eggs — злічуване → many.'),
      E('How much sugar do you take?', 'Скільки цукру ти кладеш?', 'sugar — незлічуване → much.'),
      E('I don\'t have any free time.', 'У мене немає вільного часу.', 'Заперечення → any.'),
      E('There are a lot of people in the park.', 'У парку багато людей.', 'a lot of — універсальне «багато».'),
      E('Would you like some cake?', 'Хочеш торта?', 'Пропозиція → some навіть у питанні.'),
    ],
    rules: [
      'Незлічувані, які в українській злічувані: advice (порада), information, news, furniture (меблі), luggage/baggage (багаж), homework, money, hair (волосся на голові).',
      'a few (кілька) + злічувані; a little (трохи) + незлічувані.',
      'few / little без a — «мало» (з відтінком «недостатньо»).',
      'Деякі слова бувають обома: coffee (кава як напій — незлічуване; a coffee — чашка кави в кафе), time (час / a time — раз), hair (волосся / a hair — волосинка).',
    ],
    exceptions: [
      'money — незлічуване, хоча гроші рахують: How much money? (не «How many money»).',
      'people — злічуване, множина: How many people?',
      'У ствердженні much звучить книжно: замість I have much time кажуть I have a lot of time.',
    ],
    mistakes: [
      { wrong: 'an information', right: 'some information / a piece of information', why: 'information — незлічуване.' },
      { wrong: 'How many money?', right: 'How much money?', why: 'money — незлічуване.' },
      { wrong: 'The news are bad.', right: 'The news is bad.', why: 'news — однина, незлічуване.' },
      { wrong: 'I have some questions? / Do you have some questions?', right: 'Do you have any questions?', why: 'У звичайному питанні — any.' },
      { wrong: 'new furnitures', right: 'new furniture', why: 'furniture — без множини.' },
    ],
    ex: [
      { t: 'choice', q: 'How ___ apples are there?', o: ['much', 'many'], a: 1 },
      { t: 'choice', q: 'How ___ milk do you need?', o: ['much', 'many'], a: 0 },
      { t: 'choice', q: 'I haven\'t got ___ money.', o: ['some', 'any'], a: 1 },
      { t: 'choice', q: 'Would you like ___ tea?', o: ['some', 'any'], a: 0, why: 'Пропозиція → some.' },
      { t: 'gap', q: 'There are a ___ cars outside. (кілька)', a: ['few'] },
      { t: 'gap', q: 'Add a ___ salt. (трохи)', a: ['little'] },
      { t: 'fix', wrong: 'She gave me a good advice.', a: ['She gave me some good advice.', 'She gave me good advice.', 'She gave me a good piece of advice.'], why: 'advice — незлічуване.' },
      { t: 'fix', wrong: 'My hairs are long.', a: ['My hair is long.'], why: 'hair (волосся) — незлічуване.' },
      { t: 'translate', uk: 'У тебе є питання?', a: ['Do you have any questions?', 'Have you got any questions?'] },
    ],
  },

  // ------------------------------------------------------------------ PAST SIMPLE
  {
    id: 'past-simple', title: 'Past Simple — минулий простий час (+ was / were)', level: 'A1', group: 'Часи',
    summary: 'Завершені дії в минулому: вчора, минулого року, у 2010.',
    explain: `Past Simple описує дію, яка відбулася й завершилася в минулому, і ми знаємо (або розуміємо з контексту), коли саме: yesterday, last week, in 2019, two days ago, when I was a child.

1) TO BE у минулому має дві форми:
• was — для I, he, she, it: I was tired. It was cold.
• were — для you, we, they: We were at home.
Питання і заперечення — без допоміжних: Were you there? She wasn\'t happy.

2) ЗВИЧАЙНІ ДІЄСЛОВА:
• правильні — додаємо -ed: work → worked, play → played. Однаково для всіх осіб!
• неправильні — мають власну форму, яку треба вивчити (2-га форма в таблиці): go → went, see → saw, buy → bought.

3) ЗАПЕРЕЧЕННЯ І ПИТАННЯ звичайних дієслів — через did (минула форма do). Did уже «несе» минулий час, тому основне дієслово повертається до початкової форми: I went → I didn\'t go → Did you go?

Вимова -ed: [t] після глухих (worked, stopped), [d] після дзвінких (played, opened), [ɪd] після t і d (wanted, needed).`,
    simple: 'Минуле, завершене: правильні + ed, неправильні — 2-га форма. Питання і заперечення через did + початкова форма. To be: was / were.',
    formulas: [
      { label: 'to be', f: 'I / he / she / it + was · you / we / they + were' },
      { label: 'Ствердження', f: 'Підмет + V-ed / V2 (неправильне)' },
      { label: 'Заперечення', f: 'Підмет + did not (didn\'t) + V' },
      { label: 'Питання', f: '(Питальне слово) + Did + підмет + V …?' },
    ],
    forms: {
      aff: [E('I watched a film yesterday.', 'Учора я дивився фільм.'), E('She went to Lviv last week.', 'Минулого тижня вона їздила до Львова.'), E('We were at the party.', 'Ми були на вечірці.')],
      neg: [E('I didn\'t sleep well.', 'Я погано спав.'), E('He didn\'t call me.', 'Він мені не подзвонив.'), E('It wasn\'t easy.', 'Це було нелегко.')],
      q: [E('Did you see the news?', 'Ти бачив новини?'), E('Where did they go?', 'Куди вони пішли?'), E('Was it expensive?', 'Це було дорого?')],
    },
    examples: [
      E('I lived in Kharkiv for ten years.', 'Я жив у Харкові десять років.', 'Період закінчився (вже не живу там).'),
      E('We bought a new sofa last month.', 'Минулого місяця ми купили новий диван.', 'buy → bought (неправильне).'),
      E('Did you enjoy the concert? — Yes, I did.', 'Тобі сподобався концерт? — Так.', 'Did + enjoy (без -ed).'),
      E('She didn\'t come to work yesterday.', 'Учора вона не прийшла на роботу.', 'didn\'t + come (не «came»).'),
      E('When I was a child, I was afraid of dogs.', 'Коли я був дитиною, я боявся собак.', 'be afraid — стан, тому was.'),
      E('What did you do at the weekend?', 'Що ти робив на вихідних?', 'Перше do — допоміжне (did), друге — основне дієслово «робити».'),
    ],
    rules: [
      'Правопис -ed: like → liked (e + d); stop → stopped (подвоєння після короткого наголошеного складу); study → studied (приголосна + y → ied), але play → played.',
      'Минулий час однаковий для всіх осіб (крім was/were).',
      'Маркери: yesterday, last (week, year, Monday), ago (two days ago), in 2010, when…',
      'ago стоїть ПІСЛЯ періоду: three years ago (три роки тому).',
      '10 найчастіших неправильних: be – was/were, have – had, do – did, go – went, get – got, make – made, say – said, see – saw, come – came, take – took.',
    ],
    exceptions: [
      'Питання до підмета — без did: Who called you? What happened?',
      'read — read: пишеться однаково, але вимовляється [riːd] → [red].',
      'Деякі дієслова мають і правильну, і неправильну форму (брит.): learnt / learned, dreamt / dreamed.',
    ],
    mistakes: [
      { wrong: 'I didn\'t went there.', right: 'I didn\'t go there.', why: 'Після didn\'t — початкова форма.' },
      { wrong: 'Did you saw him?', right: 'Did you see him?', why: 'Після did — початкова форма.' },
      { wrong: 'They was late.', right: 'They were late.', why: 'they → were.' },
      { wrong: 'I goed to school.', right: 'I went to school.', why: 'go — неправильне дієслово.' },
      { wrong: 'Before two years I moved.', right: 'I moved two years ago.', why: '«Два роки тому» = two years ago (ago після періоду).' },
      { wrong: 'Who did call you?', right: 'Who called you?', why: 'Питання до підмета — без did.' },
    ],
    compare: {
      title: 'Present Simple vs Past Simple',
      text: 'Допоміжне дієслово змінюється, а основне — ні.',
      rows: [['Do you like it?', 'Тобі подобається?', 'теперішнє'], ['Did you like it?', 'Тобі сподобалось?', 'минуле'], ['She doesn\'t know.', 'Вона не знає.', 'теперішнє'], ['She didn\'t know.', 'Вона не знала.', 'минуле']],
    },
    ex: [
      { t: 'choice', q: 'I ___ very tired yesterday.', o: ['was', 'were', 'did'], a: 0 },
      { t: 'choice', q: '___ you at home last night?', o: ['Was', 'Were', 'Did'], a: 1 },
      { t: 'gap', q: 'We ___ (visit) our grandparents last Sunday.', a: ['visited'] },
      { t: 'gap', q: 'She ___ (go) to Paris in 2019.', a: ['went'] },
      { t: 'gap', q: 'I ___ (buy) new shoes yesterday.', a: ['bought'] },
      { t: 'gap', q: 'They ___ (not / see) the film.', a: ["didn't see", 'did not see'] },
      { t: 'fix', wrong: 'Did she called you?', a: ['Did she call you?'], why: 'Після did — без -ed.' },
      { t: 'fix', wrong: 'He stoped the car.', a: ['He stopped the car.'], why: 'Подвоєння p: stopped.' },
      { t: 'translate', uk: 'Що ти робив учора?', a: ['What did you do yesterday?'] },
      { t: 'translate', uk: 'Я переїхав сюди три роки тому.', a: ['I moved here three years ago.'] },
      { t: 'order', a: 'Where did you spend your holidays?', tr: 'Де ти провів канікули?' },
    ],
  },

  // ------------------------------------------------------------------ QUESTIONS
  {
    id: 'questions', title: 'Питальні слова та порядок слів у питаннях', level: 'A1', group: 'Типи речень',
    summary: 'What, where, when, who, why, how — і схема, за якою будується будь-яке питання.',
    explain: `В українській питання можна утворити просто інтонацією: «Ти працюєш?». В англійській так майже ніколи не роблять — змінюється порядок слів. Допоміжне дієслово виходить наперед.

Універсальна схема (запам\'ятай її — вона працює в усіх часах):
ПС + Д + П + О + …?
Питальне слово + Допоміжне дієслово + Підмет + Основне дієслово + решта?
Where + do + you + live?
What + are + you + doing?
When + did + she + arrive?

Яке допоміжне брати? Те, яке вимагає час: do/does/did у Simple, am/is/are у Continuous, have/has у Perfect, will у Future, а також модальні (can, should). Якщо в реченні є to be як основне дієслово — воно саме виходить наперед: Where is he?

Питальні слова: what (що, який), where (де, куди), when (коли), who (хто), whose (чий), why (чому), how (як), which (який із), how many / how much (скільки), how old (скільки років), how often (як часто), how long (як довго), what time (о котрій).`,
    simple: 'Питальне слово + допоміжне + підмет + дієслово. Where do you live? Without do — ні кроку.',
    formulas: [
      { label: 'Загальне (так/ні)', f: 'Д + П + О …? — Do you like it?' },
      { label: 'Спеціальне', f: 'ПС + Д + П + О …? — Why do you like it?' },
      { label: 'З to be', f: 'ПС + am/is/are + П …? — Where is the station?' },
      { label: 'До підмета', f: 'Who / What + дієслово …? — Who knows the answer?' },
    ],
    examples: [
      E('How often do you go to the gym?', 'Як часто ти ходиш у спортзал?', 'how often + do + you + go.'),
      E('Which bus goes to the centre?', 'Який автобус їде в центр?', 'which — вибір з обмеженої кількості; питання до підмета, тому без does.'),
      E('Whose phone is this?', 'Чий це телефон?', 'whose + іменник.'),
      E('What time does the film start?', 'О котрій починається фільм?', 'film = it → does, start без -s.'),
      E('Why are you laughing?', 'Чому ти смієшся?', 'Continuous: are виходить наперед.'),
      E('Who did you meet?', 'Кого ти зустрів?', 'Питання до додатка (кого?) → з did.'),
    ],
    rules: [
      'Who — і «хто», і «кого» в розмові (формально «кого» — whom).',
      'What + іменник (будь-який вибір) vs Which + іменник (з кількох відомих варіантів).',
      'Прийменник у питаннях зазвичай стоїть у кінці: Where are you from? Who are you talking to?',
      'Непряме ввічливе питання має прямий порядок слів: Can you tell me where the station is? (не «where is the station»).',
    ],
    exceptions: [
      'How are you? — привітання, на яке не розповідають про справи: Fine, thanks. And you?',
      'How do you do? — дуже формальне привітання при знайомстві; відповідь — та сама фраза.',
    ],
    mistakes: [
      { wrong: 'Where you work?', right: 'Where do you work?', why: 'Пропущене допоміжне дієслово.' },
      { wrong: 'What time it is?', right: 'What time is it?', why: 'is виходить перед підметом.' },
      { wrong: 'Who does know the answer?', right: 'Who knows the answer?', why: 'Питання до підмета — без does.' },
      { wrong: 'From where are you?', right: 'Where are you from?', why: 'Прийменник у кінці.' },
      { wrong: 'Can you tell me where is the bank?', right: 'Can you tell me where the bank is?', why: 'Непряме питання — прямий порядок.' },
    ],
    ex: [
      { t: 'choice', q: '___ is your birthday? — In May.', o: ['Where', 'When', 'Who'], a: 1 },
      { t: 'choice', q: '___ do you go to work? — By bus.', o: ['How', 'What', 'Why'], a: 0 },
      { t: 'choice', q: '___ is that girl? — My sister.', o: ['What', 'Who', 'Whose'], a: 1 },
      { t: 'order', a: 'Where does your brother work?', tr: 'Де працює твій брат?' },
      { t: 'order', a: 'What are you reading now?', tr: 'Що ти зараз читаєш?' },
      { t: 'fix', wrong: 'Why you are sad?', a: ['Why are you sad?'], why: 'are перед підметом.' },
      { t: 'fix', wrong: 'Who did break the window?', a: ['Who broke the window?'], why: 'Питання до підмета — без did.' },
      { t: 'translate', uk: 'Звідки ти?', a: ['Where are you from?'] },
      { t: 'translate', uk: 'Скільки тобі років?', a: ['How old are you?'] },
    ],
  },

  // ------------------------------------------------------------------ GOING TO
  {
    id: 'going-to', title: 'Be going to — плани і прогнози', level: 'A1', group: 'Часи',
    summary: 'Збираюся щось зробити: I\'m going to learn English.',
    explain: `Be going to + дієслово — найприродніший спосіб говорити про плани і наміри, які вже вирішені до моменту розмови. Українською: «Я збираюся…», «Я буду…».

Друге значення — прогноз на основі того, що ми бачимо зараз: Look at those clouds! It\'s going to rain. (Ми бачимо хмари — є доказ.)

Конструкція складається з to be (am/is/are), going to та початкової форми дієслова. Заперечення і питання будуються через to be, як завжди.

Чим відрізняється від will? Will — рішення, прийняте в момент розмови, обіцянки, прогнози-думки (I think it will rain). Going to — заздалегідь продуманий план або очевидний прогноз. Детально — в темі Future Simple.

У розмовній мові going to часто звучить як «gonna»: I\'m gonna call him. Писати так можна лише в неформальних повідомленнях.`,
    simple: 'Вже вирішив і збираюся → am/is/are going to + дієслово. Бачу, що зараз станеться → теж going to.',
    formulas: [
      { label: 'Ствердження', f: 'Підмет + am/is/are + going to + V' },
      { label: 'Заперечення', f: 'Підмет + am/is/are + not + going to + V' },
      { label: 'Питання', f: 'Am/Is/Are + підмет + going to + V …?' },
    ],
    examples: [
      E('I\'m going to start a new job in May.', 'У травні я починаю нову роботу.', 'Рішення вже прийнято.'),
      E('We\'re going to visit my parents this weekend.', 'На цих вихідних ми збираємося провідати моїх батьків.', 'План.'),
      E('She isn\'t going to buy that dress.', 'Вона не збирається купувати ту сукню.', 'Заперечення через isn\'t.'),
      E('Are you going to watch the match?', 'Ти будеш дивитися матч?', 'Питання про намір.'),
      E('Careful! You\'re going to fall!', 'Обережно! Ти зараз впадеш!', 'Прогноз за тим, що бачимо.'),
      E('What are you going to do after school?', 'Що ти збираєшся робити після школи?', 'Спеціальне питання.'),
    ],
    rules: [
      'Після going to — дієслово без закінчень.',
      'З go краще без повтору: I\'m going to the cinema (= I\'m going to go to the cinema).',
      'Для домовленостей з конкретним часом і місцем ще природніше Present Continuous: I\'m meeting Tom at 6.',
    ],
    exceptions: [
      'was/were going to — «збирався, але…»: I was going to call you, but I forgot.',
    ],
    mistakes: [
      { wrong: 'I going to travel.', right: 'I\'m going to travel.', why: 'Пропущено am.' },
      { wrong: 'She is going to buys a car.', right: 'She is going to buy a car.', why: 'Після to — початкова форма.' },
      { wrong: 'Do you going to come?', right: 'Are you going to come?', why: 'Питання через to be.' },
    ],
    ex: [
      { t: 'choice', q: 'Look at the sky! It ___ rain.', o: ['is going to', 'goes to', 'going to'], a: 0 },
      { t: 'gap', q: 'We ___ going to paint the kitchen.', a: ['are', "'re"] },
      { t: 'fix', wrong: 'He is going to studies medicine.', a: ['He is going to study medicine.', "He's going to study medicine."], why: 'Після to — без -s.' },
      { t: 'translate', uk: 'Я збираюся вчити англійську.', a: ["I'm going to learn English.", 'I am going to learn English.', 'I am going to study English.', "I'm going to study English."] },
      { t: 'order', a: 'What are you going to cook tonight?', tr: 'Що ти збираєшся готувати сьогодні ввечері?' },
    ],
  },

  // ------------------------------------------------------------------ POSSESSIVE 'S
  {
    id: 'possessive', title: 'Присвійний відмінок: \'s та of', level: 'A1', group: 'Артиклі та іменники',
    summary: 'Як сказати «машина Тараса»: Taras\'s car.',
    explain: `Щоб показати, кому щось належить, англійці додають \'s до власника і ставлять його ПЕРЕД предметом. Порядок навпаки порівняно з українською: «машина Тараса» → Taras\'s car, «кімната моєї сестри» → my sister\'s room.

Правила написання:
• однина → \'s: the boy\'s ball (м\'яч хлопчика);
• множина на -s → тільки апостроф: the boys\' ball (м\'яч хлопчиків);
• неправильна множина → \'s: the children\'s toys, women\'s clothes.

\'s вживаємо переважно з людьми й тваринами (живими власниками), а також з часом: today\'s news, a week\'s holiday.

Для предметів і неживих речей зазвичай використовуємо of: the door of the car, the end of the film, the capital of Ukraine.`,
    simple: 'Власник + \'s + річ: Anna\'s phone. Для неживого — the … of the …: the roof of the house.',
    formulas: [
      { label: 'Однина', f: 'власник + \'s + річ: my mum\'s car' },
      { label: 'Множина на -s', f: 'власники + \' + річ: my parents\' house' },
      { label: 'Неживе', f: 'the + річ + of + the + власник: the name of the street' },
    ],
    examples: [
      E('This is Olha\'s bag.', 'Це сумка Ольги.', 'Ольга — власник, перший.'),
      E('My parents\' flat is big.', 'Квартира моїх батьків велика.', 'parents — множина на -s → лише апостроф.'),
      E('Where is the children\'s room?', 'Де дитяча кімната?', 'children — неправильна множина → \'s.'),
      E('the end of the story', 'кінець історії', 'Неживе → of.'),
      E('I\'m going to my aunt\'s.', 'Я йду до тітки (додому).', 'Після \'s можна пропустити «house/place».'),
      E('Whose is it? — It\'s Max\'s.', 'Чиє це? — Макса.', 'Відповідь без іменника.'),
    ],
    rules: [
      'Імена на -s: James\'s або James\' — обидва варіанти правильні.',
      'Спільна власність — \'s лише в останнього: Tom and Kate\'s house (спільний будинок).',
      'Не плутай \'s-власність і \'s = is: Anna\'s here (= is) / Anna\'s bag (власність).',
    ],
    exceptions: [
      'Організації й країни можна з \'s: Ukraine\'s capital, the company\'s profits.',
      'Вирази часу: yesterday\'s meeting, two weeks\' holiday.',
    ],
    mistakes: [
      { wrong: 'the car of my father', right: 'my father\'s car', why: 'З людьми природніше \'s.' },
      { wrong: 'the parents\'s house', right: 'the parents\' house', why: 'Множина на -s → лише апостроф.' },
      { wrong: 'the house\'s roof (звучить дивно)', right: 'the roof of the house', why: 'Для предметів — of.' },
    ],
    ex: [
      { t: 'choice', q: 'This is ___ room. (кімната мого брата)', o: ["my brother's", "my brothers'", 'brother my'], a: 0 },
      { t: 'choice', q: 'The ___ toys are everywhere. (іграшки дітей)', o: ["childrens'", "children's", 'childs'], a: 1 },
      { t: 'gap', q: "My ___ house is in the village. (дім бабусі)", a: ["grandmother's", "grandma's", "granny's"] },
      { t: 'translate', uk: 'телефон Марії', a: ["Maria's phone", "Mariia's phone", "Mariya's phone"] },
      { t: 'fix', wrong: 'the car of my sister', a: ["my sister's car"], why: 'З людьми — \'s.' },
    ],
  },
];
