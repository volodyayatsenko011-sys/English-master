import type { GrammarTopic, Example } from '../types';

export const E = (en: string, uk: string, note?: string): Example => ({ en, uk, note });

export const GRAMMAR_A0: GrammarTopic[] = [
  // ------------------------------------------------------------------ TO BE
  {
    id: 'to-be', title: 'Дієслово to be (am / is / are)', level: 'A0', group: 'Дієслова',
    summary: 'Головне дієслово англійської: «бути, є, знаходитися».',
    explain: `В українській мові ми часто пропускаємо слово «є»: кажемо «Я студент», «Вона вдома», «Кава гаряча». В англійській так не можна: у кожному реченні має бути дієслово. Коли іншого дієслова немає (немає дії), його місце займає to be.

To be у теперішньому часі має три форми: am, is, are. Яку саме обрати, залежить тільки від підмета — того, хто або що стоїть на початку речення.

To be вживаємо, щоб сказати: хто ти (I am a teacher), який ти (I am tired), де ти (I am at home), скільки тобі років (I am twenty), звідки ти (I am from Ukraine), як ти почуваєшся (I am fine).

Найважливіша особливість: щоб утворити заперечення і питання, to be не потребує допоміжних слів. Ми просто додаємо not або переставляємо дієслово на перше місце. Це відрізняє to be від усіх звичайних дієслів (з ними потрібні do/does).`,
    simple: 'Якщо в українському реченні можна вставити слово «є» і нема іншої дії — в англійській потрібне am, is або are. I → am, he/she/it → is, you/we/they → are.',
    formulas: [
      { label: 'Ствердження', f: 'Підмет + am / is / are + …' },
      { label: 'Заперечення', f: 'Підмет + am / is / are + not + …' },
      { label: 'Питання', f: 'Am / Is / Are + підмет + …?' },
      { label: 'Коротка відповідь', f: 'Yes, I am. / No, I am not (I\'m not).' },
    ],
    forms: {
      aff: [E('I am a student.', 'Я студент.'), E('She is at work.', 'Вона на роботі.'), E('We are friends.', 'Ми друзі.')],
      neg: [E('I am not tired.', 'Я не втомлений.'), E('He is not (isn\'t) here.', 'Його тут немає.'), E('They are not (aren\'t) late.', 'Вони не запізнюються.')],
      q: [E('Am I right?', 'Я правий?'), E('Is it cold?', 'Холодно?'), E('Are you ready?', 'Ти готовий?')],
    },
    examples: [
      E('My name is Olena.', 'Мене звати Олена.', 'Дослівно: «Моє ім\'я є Олена». Підмет — name (воно, одне) → is.'),
      E('I am 25 years old.', 'Мені 25 років.', 'Українською «мені є», англійською — «я є 25 років». Вік завжди через to be, не через have.'),
      E('The children are in the garden.', 'Діти в саду.', 'children — множина (діти) → are. Місце — in the garden.'),
      E('It is cold today.', 'Сьогодні холодно.', 'В українській підмета немає, а в англійській обов\'язково: it — «формальний» підмет для погоди, часу, відстані.'),
      E('Are you from Kyiv? — Yes, I am.', 'Ти з Києва? — Так.', 'У питанні are стоїть перед підметом. Коротка відповідь повторює дієслово: Yes, I am.'),
      E('This coffee isn\'t hot.', 'Ця кава не гаряча.', 'coffee — одна річ → is; заперечення is not скорочено до isn\'t.'),
    ],
    rules: [
      'I → am; he, she, it та будь-який один предмет або людина → is; you, we, they та множина → are.',
      'You завжди вживається з are — навіть коли звертаєшся до однієї людини (you = ти і ви).',
      'Скорочення в розмові: I\'m, you\'re, he\'s, she\'s, it\'s, we\'re, they\'re; isn\'t, aren\'t.',
      'Для am not немає скорочення «amn\'t» — кажемо I\'m not.',
      'У короткій ствердній відповіді не скорочуємо: Yes, I am (не «Yes, I\'m»).',
      'Вік, погода, ім\'я, походження, почуття, місцезнаходження — через to be.',
    ],
    exceptions: [
      'Питання «Am I not…?» звучить книжно; у розмові кажуть Aren\'t I…? — Aren\'t I right? (Хіба я не правий?).',
      'Слова people, police, children — множина, хоч і без -s: The police are here.',
      'Сім\'я, команда (family, team) — у британській англійській можуть бути з are (думаємо про людей), в американській — з is.',
    ],
    mistakes: [
      { wrong: 'I student.', right: 'I am a student.', why: 'Пропущено дієслово. В англійському реченні дієслово обов\'язкове.' },
      { wrong: 'She are happy.', right: 'She is happy.', why: 'She — одна особа → is.' },
      { wrong: 'I have 20 years.', right: 'I am 20 (years old).', why: 'Вік — через to be, а не have (калька з інших мов).' },
      { wrong: 'Do you are ready?', right: 'Are you ready?', why: 'To be не потребує do у питаннях.' },
      { wrong: 'Is cold.', right: 'It is cold.', why: 'Підмет обов\'язковий: для погоди використовуємо it.' },
    ],
    compare: {
      title: 'to be чи звичайне дієслово?',
      text: 'Якщо в реченні є дія (працюю, люблю, живу) — to be НЕ потрібне. Типова помилка українців: «I am work», «I am live in Kyiv». Правильно: I work. I live in Kyiv.',
      rows: [['Я лікар.', 'I am a doctor.', 'немає дії → to be'], ['Я працюю.', 'I work.', 'є дія → без to be'], ['Я в Києві.', 'I am in Kyiv.', 'місце → to be'], ['Я живу в Києві.', 'I live in Kyiv.', 'дія «живу»']],
    },
    ex: [
      { t: 'choice', q: 'My brother ___ a doctor.', o: ['am', 'is', 'are'], a: 1, why: 'brother = he → is.' },
      { t: 'choice', q: 'You ___ my best friend.', o: ['am', 'is', 'are'], a: 2, why: 'You завжди з are.' },
      { t: 'gap', q: 'I ___ from Ukraine.', a: ['am', "'m"], why: 'I → am.' },
      { t: 'gap', q: 'They ___ not at home.', a: ['are'], why: 'They → are.' },
      { t: 'choice', q: 'Як поставити питання? (Ти втомлений?)', o: ['You are tired?', 'Are you tired?', 'Do you tired?'], a: 1, why: 'У питанні to be стоїть перед підметом.' },
      { t: 'fix', wrong: 'He have 30 years.', a: ['He is 30.', 'He is 30 years old.', "He's 30.", "He's 30 years old."], why: 'Вік через to be: He is 30.' },
      { t: 'order', a: 'Is your sister a teacher?', tr: 'Твоя сестра вчителька?' },
      { t: 'translate', uk: 'Сьогодні холодно.', a: ['It is cold today.', 'Today it is cold.', "It's cold today."], why: 'Погода — через it is.' },
      { t: 'fix', wrong: 'I am live in Lviv.', a: ['I live in Lviv.'], why: 'live — дія, to be не потрібне.' },
      { t: 'translate', uk: 'Ми не студенти.', a: ['We are not students.', "We aren't students.", "We're not students."] },
    ],
  },

  // ------------------------------------------------------------------ PRONOUNS
  {
    id: 'pronouns', title: 'Особові, об\'єктні та присвійні займенники', level: 'A0', group: 'Займенники',
    summary: 'I – me – my – mine: хто діє, на кого дія, чиє.',
    explain: `Займенник замінює іменник, щоб не повторювати його. В англійській займенник змінює форму залежно від ролі в реченні — так само, як в українській «я – мене – мій».

1) Особові (підмет — хто робить): I, you, he, she, it, we, they. Стоять перед дієсловом.
2) Об\'єктні (додаток — кого, кому, з ким): me, you, him, her, it, us, them. Стоять після дієслова або прийменника.
3) Присвійні прикметники (чий + іменник): my, your, his, her, its, our, their. Завжди перед іменником: my phone.
4) Присвійні займенники (чий — без іменника): mine, yours, his, hers, ours, theirs. Стоять самостійно: This phone is mine.

He — про чоловіка, she — про жінку, it — про предмет, тварину, явище. Українське «він/вона» для предметів (стіл — він, книга — вона) в англійській завжди it.`,
    simple: 'Хто? — I. Кого/кому? — me. Чий (+ річ)? — my. Чий (без речі)? — mine. Предмети й тварини — завжди it.',
    formulas: [
      { label: 'Підмет', f: 'I / he / she … + дієслово' },
      { label: 'Додаток', f: 'дієслово / прийменник + me / him / her …' },
      { label: 'Присвійний + іменник', f: 'my / his / their + іменник' },
      { label: 'Присвійний без іменника', f: '… is mine / yours / hers' },
    ],
    examples: [
      E('She loves him.', 'Вона любить його.', 'she — хто любить (підмет); him — кого (додаток).'),
      E('Give me the book, please.', 'Дай мені книжку, будь ласка.', 'me — після дієслова give. Українське «мені» = me.'),
      E('This is my bag. That bag is yours.', 'Це моя сумка. Та сумка — твоя.', 'my + іменник; yours — без іменника.'),
      E('Where is the table? — It is in the kitchen.', 'Де стіл? — Він на кухні.', 'Стіл — предмет → it, хоча українською «він».'),
      E('The dog is wagging its tail.', 'Собака виляє хвостом.', 'its (без апострофа) — «його/свій» для тварини чи предмета.'),
      E('Come with us!', 'Ходи з нами!', 'Після прийменника with — об\'єктна форма us.'),
    ],
    rules: [
      'I завжди пишемо з великої літери, навіть посередині речення.',
      'В англійській немає окремого слова «свій»: «Я люблю свою маму» = I love my mother; «Він любить свою маму» = He loves his mother.',
      'its (присвійне) ≠ it\'s (it is). The cat ate its food. It\'s late.',
      'Після прийменників (with, for, to, about…) — тільки об\'єктні форми: for me, with them.',
      'You однаковий в однині і множині, і в ролі підмета, і додатка.',
    ],
    exceptions: [
      'Тварину-улюбленця часто називають he або she: Our cat is old. She is 15.',
      'Країни, кораблі, авто інколи називають she у художньому стилі.',
      'They вживають і про одну людину, коли стать невідома: Someone called. What did they want?',
      'У розмові після to be кажуть It\'s me (а не формальне It is I).',
    ],
    mistakes: [
      { wrong: 'Me and my friend are here.', right: 'My friend and I are here.', why: 'У ролі підмета — I; ввічливо ставити себе останнім.' },
      { wrong: 'This is my mother. She name is Anna.', right: 'Her name is Anna.', why: 'Перед іменником — присвійний прикметник her.' },
      { wrong: 'The book is on the table. She is red.', right: 'It is red.', why: 'Предмет — it.' },
      { wrong: 'It\'s colour is blue.', right: 'Its colour is blue.', why: 'Присвійне its пишеться без апострофа.' },
      { wrong: 'This pen is my.', right: 'This pen is mine.', why: 'Без іменника вживаємо mine.' },
    ],
    compare: {
      title: 'Таблиця всіх форм',
      text: 'Вивчи по рядках: кожен рядок — одна особа в чотирьох ролях.',
      rows: [['I – me', 'my – mine', 'я, мене, мій'], ['you – you', 'your – yours', 'ти/ви'], ['he – him', 'his – his', 'він'], ['she – her', 'her – hers', 'вона'], ['it – it', 'its – —', 'воно/предмет'], ['we – us', 'our – ours', 'ми'], ['they – them', 'their – theirs', 'вони']],
    },
    ex: [
      { t: 'choice', q: 'Can you help ___?', o: ['I', 'me', 'my'], a: 1, why: 'Після дієслова — об\'єктна форма me.' },
      { t: 'choice', q: 'This is Tom. ___ car is new.', o: ['He', 'Him', 'His'], a: 2, why: 'Чия машина? → his + іменник.' },
      { t: 'gap', q: 'Look at the cat! ___ is so cute.', a: ['it'], why: 'Тварина/предмет → it.' },
      { t: 'choice', q: 'Is this bag ___?', o: ['your', 'yours', 'you'], a: 1, why: 'Без іменника → yours.' },
      { t: 'fix', wrong: 'Him is my brother.', a: ['He is my brother.', "He's my brother."], why: 'Підмет — he.' },
      { t: 'gap', q: 'We love ___ parents. (наших)', a: ['our'] },
      { t: 'translate', uk: 'Він любить свою роботу.', a: ['He loves his job.', 'He loves his work.'], why: '«Свій» перекладаємо відповідною формою: his.' },
      { t: 'order', a: 'Please call them tomorrow.', tr: 'Будь ласка, подзвони їм завтра.' },
      { t: 'fix', wrong: "The company changed it's name.", a: ['The company changed its name.'], why: 'its — присвійна форма, без апострофа.' },
    ],
  },

  // ------------------------------------------------------------------ ARTICLES
  {
    id: 'articles', title: 'Артиклі a / an / the та нульовий артикль', level: 'A0', group: 'Артиклі та іменники',
    summary: 'Маленькі слова, які показують: предмет «якийсь» чи «той самий».',
    explain: `В українській мові артиклів немає, тому це одна з найважчих тем. Артикль — це «сигнал» перед іменником, який каже слухачеві: ти вже знаєш, про що я, чи ні.

A / an — неозначений артикль. Походить від слова one (один). Означає «один, якийсь, будь-який з багатьох». Вживається тільки з обчислюваними іменниками в однині: a cat, an apple. Ми згадуємо предмет уперше або називаємо, чим/ким щось є: She is a doctor.

The — означений артикль. Походить від that (той). Означає «той самий, конкретний, відомий нам обом». Вживається з будь-якими іменниками: the cat, the cats, the water. Ми вже згадували предмет, він єдиний у своєму роді (the sun) або зрозуміло з ситуації, про який ідеться (Close the door — у кімнаті одні двері).

Нульовий артикль (без артикля) — коли говоримо про речі взагалі у множині або про незлічувані речовини: I like cats. Water is important. А також перед іменами, більшістю країн і міст, назвами мов, прийомів їжі.

A чи an? Вирішує ЗВУК, а не літера: an — перед голосним звуком (an apple, an hour [ˈaʊə] — h не читається), a — перед приголосним звуком (a university [ˌjuː…] — звук «й»).`,
    simple: 'Вперше і «якийсь один» → a/an. Вже відомий, «той самий» → the. Взагалі, про всі такі речі → без артикля.',
    formulas: [
      { label: 'Неозначений', f: 'a + приголосний звук: a book, a university' },
      { label: 'Неозначений', f: 'an + голосний звук: an egg, an hour' },
      { label: 'Означений', f: 'the + будь-який іменник: the book, the books, the milk' },
      { label: 'Без артикля', f: 'множина / незлічуване взагалі: Dogs are friendly. Milk is white.' },
    ],
    examples: [
      E('I have a dog. The dog is very big.', 'У мене є собака. Цей собака дуже великий.', 'Перше згадування — a dog. Друге — вже відомий → the dog.'),
      E('She is an engineer.', 'Вона інженер.', 'Професія в однині — завжди з a/an. engineer починається з голосного звуку → an.'),
      E('The sun is hot.', 'Сонце гаряче.', 'Сонце одне на всіх → the.'),
      E('I like music.', 'Я люблю музику.', 'Музика взагалі, незлічуване → без артикля.'),
      E('Can you open the window?', 'Можеш відчинити вікно?', 'Зрозуміло, яке вікно, — те, що в цій кімнаті → the.'),
      E('It takes an hour.', 'Це займає годину.', 'hour читається [aʊə], h німа → перший звук голосний → an.'),
    ],
    rules: [
      'Обчислюваний іменник в однині не може стояти «голим»: не «I have car», а I have a car / the car / my car.',
      'Якщо є my, your, this, that, some — артикль не потрібен: my car (не «the my car»).',
      'Професія, роль: He is a teacher. They are teachers (у множині a зникає).',
      'Унікальні речі: the sun, the moon, the world, the Internet, the sky.',
      'Музичні інструменти: play the guitar. Але спорт без артикля: play football.',
      'Прийоми їжі, мови, більшість країн і міст — без артикля: have breakfast, speak English, live in Ukraine.',
    ],
    exceptions: [
      'Країни, у назві яких є «республіка, штати, королівство» чи множина — з the: the USA, the UK, the Netherlands.',
      'Річки, моря, океани, гірські хребти — з the: the Dnipro, the Black Sea, the Alps. Окремі гори та озера — без: Hoverla, Lake Victoria.',
      'at home, go to bed, go to school, at work — без артикля (усталені вирази).',
      'a/an з «-u-», яке звучить «ю»: a uniform, a European country.',
    ],
    mistakes: [
      { wrong: 'She is doctor.', right: 'She is a doctor.', why: 'Професія в однині вимагає a/an.' },
      { wrong: 'I have a apple.', right: 'I have an apple.', why: 'apple починається з голосного звуку → an.' },
      { wrong: 'The life is beautiful.', right: 'Life is beautiful.', why: 'Абстрактне поняття взагалі — без артикля.' },
      { wrong: 'I play the football.', right: 'I play football.', why: 'Види спорту — без артикля.' },
      { wrong: 'I live in the Ukraine.', right: 'I live in Ukraine.', why: 'Назва країни — без артикля (the Ukraine — застаріла й некоректна форма).' },
    ],
    compare: {
      title: 'a / the / — : одна ситуація',
      text: 'Порівняй, як змінюється зміст.',
      rows: [['I need a pen.', 'Мені потрібна (будь-яка) ручка.', 'a — будь-яка'], ['I need the pen.', 'Мені потрібна (та сама) ручка.', 'the — конкретна'], ['Pens are cheap.', 'Ручки (взагалі) дешеві.', 'без артикля — взагалі']],
    },
    ex: [
      { t: 'choice', q: 'He is ___ honest man.', o: ['a', 'an', 'the'], a: 1, why: 'honest: h не читається → голосний звук → an.' },
      { t: 'choice', q: 'I saw a film yesterday. ___ film was boring.', o: ['A', 'The', '—'], a: 1, why: 'Фільм уже згадано → the.' },
      { t: 'gap', q: 'My mother is ___ teacher.', a: ['a'], why: 'Професія в однині → a.' },
      { t: 'choice', q: '___ moon is beautiful tonight.', o: ['A', 'The', '—'], a: 1, why: 'Місяць єдиний → the.' },
      { t: 'choice', q: 'I love ___ chocolate.', o: ['a', 'the', '— (без артикля)'], a: 2, why: 'Шоколад узагалі → без артикля.' },
      { t: 'gap', q: 'She is ___ university student.', a: ['a'], why: 'university звучить [juː] → приголосний звук «й» → a.' },
      { t: 'fix', wrong: 'He plays the tennis every day.', a: ['He plays tennis every day.'], why: 'Спорт — без артикля.' },
      { t: 'fix', wrong: 'I have car.', a: ['I have a car.', 'I have got a car.', "I've got a car."], why: 'Обчислюваний іменник в однині потребує артикля.' },
      { t: 'translate', uk: 'Вона грає на піаніно.', a: ['She plays the piano.'], why: 'Інструменти — з the.' },
    ],
  },

  // ------------------------------------------------------------------ PLURALS
  {
    id: 'plurals', title: 'Множина іменників', level: 'A0', group: 'Артиклі та іменники',
    summary: 'Як з одного предмета зробити багато: -s, -es, -ies та винятки.',
    explain: `Більшість англійських іменників утворюють множину дуже просто — додаванням -s: book → books, car → cars. Але написання і вимова залежать від того, чим закінчується слово.

Закінчення -s вимовляється трьома способами:
• [s] після глухих звуків p, t, k, f: cats, books;
• [z] після дзвінких і голосних: dogs, days, pens;
• [ɪz] після шиплячих s, ss, sh, ch, x, z: buses, boxes, watches.

Є також група іменників, які змінюються повністю (неправильна множина), — їх треба запам\'ятати. І є іменники, які взагалі не мають множини (незлічувані: water, information) — про них в окремій темі.`,
    simple: 'Зазвичай + s. Після s, sh, ch, x, o → + es. Приголосна + y → ies. f/fe → ves. І десяток винятків: man → men, child → children.',
    formulas: [
      { label: 'Основне правило', f: 'іменник + s: pen → pens' },
      { label: 's, ss, sh, ch, x, z, o', f: '+ es: bus → buses, potato → potatoes' },
      { label: 'приголосна + y', f: 'y → ies: city → cities (але day → days)' },
      { label: 'f / fe', f: '→ ves: knife → knives, wife → wives' },
    ],
    examples: [
      E('one box — two boxes', 'одна коробка — дві коробки', 'x → додаємо es, читається [ɪz].'),
      E('one baby — three babies', 'одна дитина — троє немовлят', 'b-a-b-y: перед y приголосна b → ies.'),
      E('one boy — two boys', 'один хлопчик — два хлопчики', 'перед y голосна o → просто s.'),
      E('one leaf — many leaves', 'один листок — багато листя', 'f → ves.'),
      E('one child — two children', 'одна дитина — двоє дітей', 'неправильна множина — запам\'ятати.'),
      E('My feet are cold.', 'У мене холодні ноги (стопи).', 'foot → feet; множина → are.'),
    ],
    rules: [
      'Після чисел від 2 і слів many, a lot of, some — множина: two apples, many friends.',
      'Множина + are/were: The books are new.',
      'Неправильні: man – men, woman – women, child – children, person – people, foot – feet, tooth – teeth, mouse – mice, goose – geese.',
      'Однакові в однині і множині: sheep, fish, deer, series, species.',
      'Тільки множина: trousers, jeans, glasses (окуляри), scissors, clothes — з are: My jeans are blue.',
    ],
    exceptions: [
      'На -o, але з -s: photos, pianos, radios, videos, kilos.',
      'На -f, але з -s: roofs, chiefs, beliefs, cliffs.',
      'women читається [ˈwɪmɪn] — перший склад як «ві».',
      'people — вже множина: People are kind (не «peoples» у значенні «люди»).',
    ],
    mistakes: [
      { wrong: 'two childs', right: 'two children', why: 'Неправильна множина.' },
      { wrong: 'many informations', right: 'a lot of information', why: 'information — незлічуване, множини немає.' },
      { wrong: 'My jeans is new.', right: 'My jeans are new.', why: 'jeans — завжди множина.' },
      { wrong: 'three citys', right: 'three cities', why: 'приголосна + y → ies.' },
      { wrong: 'five fishes (на тарілці)', right: 'five fish', why: 'fish зазвичай однакове в однині і множині.' },
    ],
    ex: [
      { t: 'gap', q: 'one watch — two ___', a: ['watches'], why: 'ch → es.' },
      { t: 'gap', q: 'one city — two ___', a: ['cities'], why: 'приголосна + y → ies.' },
      { t: 'choice', q: 'one woman — two ___', o: ['womans', 'women', 'womens'], a: 1 },
      { t: 'choice', q: 'one knife — two ___', o: ['knifes', 'knives', 'knivs'], a: 1, why: 'fe → ves.' },
      { t: 'gap', q: 'one tooth — many ___', a: ['teeth'] },
      { t: 'choice', q: 'My glasses ___ on the table.', o: ['is', 'are'], a: 1, why: 'glasses (окуляри) — тільки множина.' },
      { t: 'fix', wrong: 'There are three mans in the room.', a: ['There are three men in the room.'], why: 'man → men.' },
      { t: 'gap', q: 'one day — two ___', a: ['days'], why: 'перед y голосна → просто s.' },
      { t: 'translate', uk: 'Діти в школі.', a: ['The children are at school.', 'Children are at school.'] },
    ],
  },

  // ------------------------------------------------------------------ DEMONSTRATIVES
  {
    id: 'demonstratives', title: 'This / that / these / those', level: 'A0', group: 'Займенники',
    summary: 'Вказівні слова: цей, той, ці, ті.',
    explain: `Вказівні займенники показують на предмет і одночасно повідомляють дві речі: близько він чи далеко, і один він чи їх багато.

This (цей, ця, це) — один предмет поруч з тобою. These (ці) — кілька предметів поруч.
That (той, та, те) — один предмет далеко. Those (ті) — кілька предметів далеко.

«Далеко» може означати і відстань (той будинок на горизонті), і час (that day — той день у минулому), і психологічну дистанцію.

Ці слова можуть стояти перед іменником (this book) або замість нього (This is my book). Дієслово узгоджується: this/that → is, these/those → are.`,
    simple: 'Близько: this (1) / these (багато). Далеко: that (1) / those (багато).',
    formulas: [
      { label: 'Близько', f: 'This is … / These are …' },
      { label: 'Далеко', f: 'That is … / Those are …' },
      { label: 'Питання', f: 'What is this? / Who are those people?' },
    ],
    examples: [
      E('This is my phone.', 'Це мій телефон.', 'Телефон у руці — близько, один.'),
      E('These shoes are new.', 'Ці черевики нові.', 'shoes — множина, поруч → these + are.'),
      E('Look at that bird!', 'Подивись на того птаха!', 'Птах далеко → that.'),
      E('Those houses are old.', 'Ті будинки старі.', 'Далеко + множина → those.'),
      E('Hello, this is Mark.', 'Алло, це Марк.', 'По телефону, представляючи себе, кажуть this is.'),
      E('That\'s great!', 'Це чудово!', 'that\'s вживають як реакцію на те, що сказав співрозмовник.'),
    ],
    rules: [
      'Українське «це» на початку речення = This is / That is / It is залежно від ситуації.',
      'This/that + іменник в однині; these/those + множина.',
      'Відповідаючи на питання What is this?, кажемо It is… (не повторюємо this): What is this? — It\'s a key.',
      'Who is this? — коли знайомимо або питаємо про людину поруч.',
    ],
    exceptions: [
      'Коли представляєш людей: This is my friend Anna (навіть якщо вона на відстані).',
      'that вживається і як «що» у складних реченнях (I think that…) — це інша функція.',
    ],
    mistakes: [
      { wrong: 'This books are interesting.', right: 'These books are interesting.', why: 'books — множина → these.' },
      { wrong: 'These is my sister.', right: 'This is my sister.', why: 'Одна людина → this is.' },
      { wrong: 'What is this? — This is a pen.', right: 'It is a pen.', why: 'У відповіді природніше It is.' },
    ],
    ex: [
      { t: 'choice', q: '___ apples here are sweet.', o: ['This', 'These', 'That'], a: 1, why: 'Поруч (here), множина → these.' },
      { t: 'choice', q: 'Who is ___ man over there?', o: ['this', 'that', 'those'], a: 1, why: 'over there — далеко, один → that.' },
      { t: 'gap', q: '___ are my friends. (близько)', a: ['these'] },
      { t: 'gap', q: '___ stars are very bright. (далеко)', a: ['those'] },
      { t: 'fix', wrong: 'That cars are expensive.', a: ['Those cars are expensive.'], why: 'cars — множина → those.' },
      { t: 'translate', uk: 'Це моя мама.', a: ['This is my mother.', 'This is my mom.', 'This is my mum.'] },
      { t: 'order', a: 'Are these your keys?', tr: 'Це твої ключі?' },
    ],
  },

  // ------------------------------------------------------------------ IMPERATIVE
  {
    id: 'imperative', title: 'Наказовий спосіб (Imperative)', level: 'A0', group: 'Типи речень',
    summary: 'Прохання, накази, інструкції: Open! Don\'t touch! Let\'s go!',
    explain: `Наказовий спосіб — найпростіша конструкція англійської. Ми беремо дієслово в початковій формі (без to) і ставимо його на початок. Підмета немає — і так ясно, що звертаємося до співрозмовника.

Однакова форма для «ти» і «ви»: Sit down = Сідай / Сідайте.

Заперечення: Don\'t + дієслово. Do not — офіційніше (на табличках: Do not enter).

Пропозиція зробити щось разом: Let\'s + дієслово (Let\'s = Let us — давай/давайте). Заперечення: Let\'s not…

Щоб прохання звучало ввічливо, додаємо please на початку або в кінці. Англійці дуже цінують ввічливість: «Give me water» без please звучить грубо.`,
    simple: 'Дієслово на початку = наказ. Don\'t + дієслово = не роби. Let\'s + дієслово = давай зробимо.',
    formulas: [
      { label: 'Наказ', f: 'Дієслово + …: Open the door.' },
      { label: 'Заборона', f: 'Don\'t + дієслово: Don\'t be late.' },
      { label: 'Разом', f: 'Let\'s + дієслово: Let\'s go home.' },
      { label: 'Ввічливо', f: 'Please + наказ / наказ + , please' },
    ],
    examples: [
      E('Please sit down.', 'Сідайте, будь ласка.', 'Дієслово sit на початку + please для ввічливості.'),
      E('Don\'t worry!', 'Не хвилюйся!', 'Don\'t + дієслово.'),
      E('Be careful!', 'Будь обережним!', 'Наказ із to be: просто Be.'),
      E('Don\'t be sad.', 'Не сумуй.', 'Заперечення з be теж через don\'t.'),
      E('Let\'s have lunch.', 'Давай пообідаємо.', 'Let\'s = пропозиція зробити разом.'),
      E('Turn left at the bank.', 'Поверніть ліворуч біля банку.', 'Інструкції та маршрути — завжди наказовий спосіб.'),
    ],
    rules: [
      'Дієслово — у початковій формі без to і без закінчень.',
      'Для підсилення: Do sit down! (Ну сідайте ж!) — емоційне do.',
      'Ввічливіша альтернатива: Could you open the window, please?',
      'Інструкції, рецепти, маршрути пишуться в наказовому способі.',
    ],
    exceptions: [
      'Можна вказати, до кого звертаємось: You sit here, and you sit there. / Somebody help me!',
      'Let me… — «дай мені»: Let me help you (Дай я тобі допоможу).',
    ],
    mistakes: [
      { wrong: 'Not touch it!', right: 'Don\'t touch it!', why: 'Заборона утворюється через don\'t.' },
      { wrong: 'Don\'t is late!', right: 'Don\'t be late!', why: 'Після don\'t — початкова форма be.' },
      { wrong: 'Let\'s to go.', right: 'Let\'s go.', why: 'Після let\'s — без to.' },
      { wrong: 'You open the window!', right: 'Open the window, please.', why: 'Наказ без підмета; з you звучить різко.' },
    ],
    ex: [
      { t: 'choice', q: '___ talk in the library!', o: ['Not', "Don't", 'No'], a: 1 },
      { t: 'gap', q: "Let's ___ a taxi. (взяти)", a: ['take', 'get'] },
      { t: 'fix', wrong: "Don't to open the door.", a: ["Don't open the door.", 'Do not open the door.'], why: 'Без to.' },
      { t: 'translate', uk: 'Не будь сумним.', a: ["Don't be sad.", 'Do not be sad.'] },
      { t: 'order', a: "Let's go to the park.", tr: 'Ходімо в парк.' },
      { t: 'choice', q: 'Ввічливе прохання:', o: ['Give me salt.', 'Pass me the salt, please.', 'You give salt.'], a: 1 },
    ],
  },
];
