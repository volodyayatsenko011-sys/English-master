import type { ReadingText, Dialogue, WritingTask, Exercise, Level } from '../types';

// ============================ READING ============================
export const READING: ReadingText[] = [
  {
    id: 'r-a0-1', level: 'A0', title: 'Meet Olena',
    paras: [
      ['Hi! My name is Olena. I am twenty-two years old.', 'Привіт! Мене звати Олена. Мені двадцять два роки.'],
      ['I am from Ukraine. I live in Vinnytsia with my family.', 'Я з України. Я живу у Вінниці зі своєю родиною.'],
      ['My mother is a doctor. My father is an engineer. My brother Ivan is ten. He is a pupil.', 'Моя мама — лікарка. Мій тато — інженер. Моєму братові Івану десять. Він школяр.'],
      ['I am a student. I am at university. My favourite colour is green, and my favourite food is pizza.', 'Я студентка. Я навчаюся в університеті. Мій улюблений колір — зелений, а улюблена їжа — піца.'],
      ['I have a cat. Her name is Murka. She is black and white.', 'У мене є кішка. Її звати Мурка. Вона чорно-біла.'],
    ],
    glossary: [['pupil', 'школяр, учень'], ['university', 'університет'], ['favourite', 'улюблений'], ['family', 'родина']],
    questions: [
      { t: 'choice', q: 'How old is Olena?', o: ['12', '22', '20'], a: 1 },
      { t: 'choice', q: 'What is her father\'s job?', o: ['doctor', 'engineer', 'teacher'], a: 1 },
      { t: 'choice', q: 'Who is Ivan?', o: ['her father', 'her brother', 'her cat'], a: 1 },
      { t: 'choice', q: 'What colour is the cat?', o: ['green', 'black and white', 'grey'], a: 1 },
    ],
  },
  {
    id: 'r-a0-2', level: 'A0', title: 'In the café',
    paras: [
      ['This is a small café in the centre of Lviv. It is very nice.', 'Це маленька кав\'ярня в центрі Львова. Вона дуже гарна.'],
      ['There are six tables and a big window. The walls are yellow.', 'Тут шість столиків і велике вікно. Стіни жовті.'],
      ['Andrii is a waiter here. He is friendly and fast.', 'Андрій тут офіціант. Він привітний і швидкий.'],
      ['A woman says: "A cup of coffee and an apple pie, please." Andrii says: "Of course! Anything else?" — "No, thank you."', 'Жінка каже: «Чашку кави і яблучний пиріг, будь ласка». Андрій каже: «Звісно! Щось іще?» — «Ні, дякую».'],
      ['The coffee is hot and the pie is delicious.', 'Кава гаряча, а пиріг смачний.'],
    ],
    glossary: [['waiter', 'офіціант'], ['friendly', 'привітний'], ['apple pie', 'яблучний пиріг'], ['Anything else?', 'Щось іще?']],
    questions: [
      { t: 'choice', q: 'Where is the café?', o: ['in Kyiv', 'in Lviv', 'in Odesa'], a: 1 },
      { t: 'choice', q: 'How many tables are there?', o: ['six', 'two', 'ten'], a: 0 },
      { t: 'choice', q: 'What does the woman order?', o: ['tea and cake', 'coffee and apple pie', 'water'], a: 1 },
      { t: 'choice', q: 'Is Andrii friendly?', o: ['Yes, he is.', 'No, he isn\'t.'], a: 0 },
    ],
  },
  {
    id: 'r-a1-1', level: 'A1', title: 'A day in the life of a nurse',
    paras: [
      ['Maria is a nurse. She works in a big hospital in Dnipro. Her day starts very early.', 'Марія — медсестра. Вона працює у великій лікарні в Дніпрі. Її день починається дуже рано.'],
      ['She gets up at half past five, has a quick shower and drinks a cup of strong coffee. She doesn\'t usually have breakfast at home.', 'Вона встає о пів на шосту, швидко приймає душ і випиває чашку міцної кави. Зазвичай вона не снідає вдома.'],
      ['Maria goes to work by tram. The journey takes about twenty minutes. She often reads on the tram.', 'Марія їде на роботу трамваєм. Дорога займає близько двадцяти хвилин. Вона часто читає в трамваї.'],
      ['At work she checks patients, gives them medicine and talks to doctors. The job is difficult, but she loves it because she helps people.', 'На роботі вона оглядає пацієнтів, дає їм ліки і спілкується з лікарями. Робота складна, але вона її любить, бо допомагає людям.'],
      ['Maria finishes work at four. In the evening she cooks dinner, calls her mother and sometimes goes for a walk with her dog. She goes to bed at ten.', 'Марія закінчує роботу о четвертій. Увечері вона готує вечерю, телефонує мамі й іноді гуляє з собакою. Лягає спати о десятій.'],
    ],
    glossary: [['journey', 'поїздка, дорога'], ['takes', 'займає (про час)'], ['checks patients', 'оглядає пацієнтів'], ['go for a walk', 'піти на прогулянку'], ['strong coffee', 'міцна кава']],
    questions: [
      { t: 'choice', q: 'What time does Maria get up?', o: ['5:00', '5:30', '6:30'], a: 1 },
      { t: 'choice', q: 'Does Maria usually have breakfast at home?', o: ['Yes, she does.', 'No, she doesn\'t.'], a: 1 },
      { t: 'choice', q: 'How does she go to work?', o: ['by bus', 'by tram', 'on foot'], a: 1 },
      { t: 'choice', q: 'Why does she love her job?', o: ['It is easy.', 'She helps people.', 'The salary is high.'], a: 1 },
      { t: 'gap', q: 'Maria finishes work at ___ o\'clock.', a: ['four', '4'] },
    ],
  },
  {
    id: 'r-a1-2', level: 'A1', title: 'My weekend in Kyiv',
    paras: [
      ['Last weekend I visited my friend Dmytro in Kyiv. I went there by train on Friday evening.', 'Минулих вихідних я провідав свого друга Дмитра в Києві. Я поїхав туди потягом у п\'ятницю ввечері.'],
      ['On Saturday morning we walked along Khreshchatyk and had breakfast in a small café. The weather was cold, but sunny.', 'У суботу вранці ми гуляли Хрещатиком і снідали в маленькій кав\'ярні. Погода була холодна, але сонячна.'],
      ['In the afternoon we visited a museum. It was very interesting, and the tickets weren\'t expensive.', 'Удень ми відвідали музей. Було дуже цікаво, і квитки були недорогі.'],
      ['In the evening we met Dmytro\'s sister and went to a concert. I didn\'t know the band, but the music was great.', 'Увечері ми зустрілися з сестрою Дмитра і пішли на концерт. Я не знав цей гурт, але музика була чудова.'],
      ['On Sunday I was very tired. I took the train home at three. It was a wonderful weekend!', 'У неділю я був дуже втомлений. О третій я сів на потяг додому. Це були чудові вихідні!'],
    ],
    glossary: [['visited', 'відвідав, провідав'], ['walked along', 'гуляли вздовж'], ['band', 'гурт'], ['took the train', 'сів на потяг']],
    questions: [
      { t: 'choice', q: 'How did the writer travel to Kyiv?', o: ['by car', 'by train', 'by plane'], a: 1 },
      { t: 'choice', q: 'What was the weather like on Saturday?', o: ['warm and rainy', 'cold but sunny', 'hot'], a: 1 },
      { t: 'choice', q: 'Were the museum tickets expensive?', o: ['Yes, they were.', 'No, they weren\'t.'], a: 1 },
      { t: 'choice', q: 'Did the writer know the band?', o: ['Yes, he did.', 'No, he didn\'t.'], a: 1 },
      { t: 'gap', q: 'On Sunday the writer was very ___.', a: ['tired'] },
    ],
  },
];

// ============================ LISTENING ============================
export const DIALOGUES: Dialogue[] = [
  {
    id: 'l-a0-1', level: 'A0', title: 'Знайомство', situation: 'Двоє людей знайомляться на курсах.',
    lines: [
      { s: 'Anna', en: 'Hi! I\'m Anna. What\'s your name?', uk: 'Привіт! Я Анна. Як тебе звати?' },
      { s: 'Max', en: 'Hello, Anna. I\'m Max. Nice to meet you.', uk: 'Привіт, Анно. Я Макс. Приємно познайомитися.' },
      { s: 'Anna', en: 'Nice to meet you too. Where are you from, Max?', uk: 'Мені теж. Звідки ти, Максе?' },
      { s: 'Max', en: 'I\'m from Kharkiv. And you?', uk: 'Я з Харкова. А ти?' },
      { s: 'Anna', en: 'I\'m from Lutsk. Are you a student?', uk: 'Я з Луцька. Ти студент?' },
      { s: 'Max', en: 'No, I\'m not. I\'m a designer.', uk: 'Ні. Я дизайнер.' },
    ],
    questions: [
      { t: 'choice', q: 'Where is Max from?', o: ['Lutsk', 'Kharkiv', 'Kyiv'], a: 1 },
      { t: 'choice', q: 'Is Max a student?', o: ['Yes', 'No'], a: 1 },
      { t: 'choice', q: 'What is Max\'s job?', o: ['teacher', 'designer', 'doctor'], a: 1 },
    ],
  },
  {
    id: 'l-a0-2', level: 'A0', title: 'У кав\'ярні', situation: 'Клієнт замовляє каву.',
    lines: [
      { s: 'Waiter', en: 'Good morning! What would you like?', uk: 'Доброго ранку! Що бажаєте?' },
      { s: 'Customer', en: 'Good morning. Can I have a cappuccino, please?', uk: 'Доброго ранку. Можна капучино, будь ласка?' },
      { s: 'Waiter', en: 'Small or large?', uk: 'Маленьке чи велике?' },
      { s: 'Customer', en: 'Large, please. And a croissant.', uk: 'Велике, будь ласка. І круасан.' },
      { s: 'Waiter', en: 'That\'s ninety hryvnias.', uk: 'З вас дев\'яносто гривень.' },
      { s: 'Customer', en: 'Here you are. Thank you!', uk: 'Ось, тримайте. Дякую!' },
    ],
    questions: [
      { t: 'choice', q: 'What does the customer order?', o: ['tea and cake', 'a cappuccino and a croissant', 'a latte'], a: 1 },
      { t: 'choice', q: 'What size?', o: ['small', 'large'], a: 1 },
      { t: 'choice', q: 'How much is it?', o: ['19', '90', '99'], a: 1 },
    ],
  },
  {
    id: 'l-a1-1', level: 'A1', title: 'Як пройти?', situation: 'Турист питає дорогу.',
    lines: [
      { s: 'Tourist', en: 'Excuse me, is there a pharmacy near here?', uk: 'Перепрошую, тут поблизу є аптека?' },
      { s: 'Local', en: 'Yes, there is. Go straight on and take the second street on the left.', uk: 'Так, є. Ідіть прямо і поверніть на другу вулицю ліворуч.' },
      { s: 'Tourist', en: 'The second on the left. OK.', uk: 'Друга ліворуч. Добре.' },
      { s: 'Local', en: 'The pharmacy is next to a bank, opposite the park.', uk: 'Аптека поруч із банком, навпроти парку.' },
      { s: 'Tourist', en: 'Is it far?', uk: 'Це далеко?' },
      { s: 'Local', en: 'No, it\'s about five minutes on foot.', uk: 'Ні, хвилин п\'ять пішки.' },
      { s: 'Tourist', en: 'Thank you very much!', uk: 'Щиро дякую!' },
    ],
    questions: [
      { t: 'choice', q: 'What is the tourist looking for?', o: ['a bank', 'a pharmacy', 'a park'], a: 1 },
      { t: 'choice', q: 'Which street?', o: ['the first on the right', 'the second on the left', 'the second on the right'], a: 1 },
      { t: 'choice', q: 'The pharmacy is next to…', o: ['a bank', 'a park', 'a school'], a: 0 },
      { t: 'choice', q: 'How long does it take?', o: ['5 minutes', '15 minutes', '50 minutes'], a: 0 },
    ],
  },
  {
    id: 'l-a1-2', level: 'A1', title: 'Плани на вихідні', situation: 'Двоє колег говорять у п\'ятницю.',
    lines: [
      { s: 'Kate', en: 'What are you going to do at the weekend, Tom?', uk: 'Що ти збираєшся робити на вихідних, Томе?' },
      { s: 'Tom', en: 'I\'m going to visit my parents on Saturday. They live in a village.', uk: 'У суботу я збираюся провідати батьків. Вони живуть у селі.' },
      { s: 'Kate', en: 'That sounds nice. How do you get there?', uk: 'Звучить чудово. Як ти туди дістаєшся?' },
      { s: 'Tom', en: 'By bus. It takes two hours. What about you?', uk: 'Автобусом. Дорога займає дві години. А ти?' },
      { s: 'Kate', en: 'I\'m meeting some friends on Sunday. We\'re going to a new Italian restaurant.', uk: 'У неділю я зустрічаюся з друзями. Ми йдемо в новий італійський ресторан.' },
      { s: 'Tom', en: 'Have a great time!', uk: 'Гарно проведи час!' },
    ],
    questions: [
      { t: 'choice', q: 'Where do Tom\'s parents live?', o: ['in the city', 'in a village', 'in Italy'], a: 1 },
      { t: 'choice', q: 'How long is the bus journey?', o: ['one hour', 'two hours', 'twenty minutes'], a: 1 },
      { t: 'choice', q: 'What is Kate doing on Sunday?', o: ['visiting parents', 'meeting friends', 'working'], a: 1 },
    ],
  },
  {
    id: 'l-a1-3', level: 'A1', title: 'Як минули вихідні?', situation: 'Подруги в понеділок.',
    lines: [
      { s: 'Sara', en: 'Hi, Lisa! How was your weekend?', uk: 'Привіт, Лізо! Як минули вихідні?' },
      { s: 'Lisa', en: 'It was great, thanks. I went to the mountains with my husband.', uk: 'Чудово, дякую. Ми з чоловіком їздили в гори.' },
      { s: 'Sara', en: 'Wow! Was the weather good?', uk: 'Ого! Погода була гарна?' },
      { s: 'Lisa', en: 'On Saturday it was sunny, but on Sunday it rained all day.', uk: 'У суботу було сонячно, а в неділю весь день ішов дощ.' },
      { s: 'Sara', en: 'What did you do on Sunday?', uk: 'А що ви робили в неділю?' },
      { s: 'Lisa', en: 'We stayed in the hotel, played cards and read books. It was very relaxing.', uk: 'Ми залишилися в готелі, грали в карти й читали. Було дуже спокійно.' },
    ],
    questions: [
      { t: 'choice', q: 'Where did Lisa go?', o: ['to the sea', 'to the mountains', 'to Kyiv'], a: 1 },
      { t: 'choice', q: 'What was the weather like on Sunday?', o: ['sunny', 'rainy', 'snowy'], a: 1 },
      { t: 'choice', q: 'What did they do on Sunday?', o: ['went skiing', 'played cards and read', 'went shopping'], a: 1 },
    ],
  },
];

/** Диктанти: прослухай і запиши. */
export const DICTATION: { level: Level; en: string }[] = [
  { level: 'A0', en: 'My name is Anna.' }, { level: 'A0', en: 'I am from Ukraine.' }, { level: 'A0', en: 'This is my brother.' },
  { level: 'A0', en: 'The cat is black.' }, { level: 'A0', en: 'Can I have a coffee, please?' }, { level: 'A0', en: 'It is seven o\'clock.' },
  { level: 'A1', en: 'She works in a hospital.' }, { level: 'A1', en: 'We are watching a film.' }, { level: 'A1', en: 'There is a bank near my house.' },
  { level: 'A1', en: 'I went to the shop yesterday.' }, { level: 'A1', en: 'Where do you live?' }, { level: 'A1', en: 'They are going to buy a car.' },
];

// ============================ SPEAKING ============================
export const SOUNDS: { ipa: string; title: string; tip: string; words: string[] }[] = [
  { ipa: 'θ', title: 'Глухий th', tip: 'Кінчик язика між зубами, видихай повітря. Це НЕ «с» і не «ф».', words: ['think', 'three', 'thank you', 'birthday', 'month'] },
  { ipa: 'ð', title: 'Дзвінкий th', tip: 'Як θ, але з голосом. Не «з» і не «д».', words: ['this', 'that', 'mother', 'weather', 'they'] },
  { ipa: 'w', title: 'W', tip: 'Губи витягни трубочкою і швидко розкрий. Не «в»!', words: ['water', 'window', 'what', 'week', 'wine'] },
  { ipa: 'v', title: 'V', tip: 'Верхні зуби торкаються нижньої губи — як українське «в».', words: ['very', 'video', 'live', 'love', 'seven'] },
  { ipa: 'æ', title: 'Відкритий æ', tip: 'Широко відкрий рот, як для «а», але скажи «е».', words: ['cat', 'bag', 'apple', 'man', 'black'] },
  { ipa: 'e', title: 'Короткий e', tip: 'Як українське «е», рот відкритий менше, ніж для æ.', words: ['bed', 'pen', 'red', 'ten', 'men'] },
  { ipa: 'ʌ', title: 'Короткий ʌ', tip: 'Коротке «а» без напруги, рот ледь відкритий.', words: ['cup', 'bus', 'love', 'mother', 'money'] },
  { ipa: 'ɜː', title: 'Довгий ɜː', tip: 'Середнє між «е» і «о», губи розслаблені, довго.', words: ['bird', 'work', 'girl', 'learn', 'first'] },
  { ipa: 'ɪ / iː', title: 'Короткий і довгий «і»', tip: 'ɪ — коротко й розслаблено (ship), iː — довго з усмішкою (sheep). Розрізняють значення!', words: ['ship', 'sheep', 'live', 'leave', 'sit', 'seat'] },
  { ipa: 'ŋ', title: 'Носовий ng', tip: 'Задня частина язика торкається піднебіння, звук іде в ніс. «Г» в кінці не вимовляємо!', words: ['sing', 'morning', 'thing', 'long', 'English'] },
  { ipa: 'h', title: 'Легке h', tip: 'Просто видих, як на скло. Не українське «х» і не «г».', words: ['hello', 'house', 'happy', 'hot', 'help'] },
  { ipa: 'r', title: 'Англійське r', tip: 'Язик не вібрує і нічого не торкається, кінчик трохи загнутий назад.', words: ['red', 'right', 'very', 'sorry', 'run'] },
];

export const UK_US: { uk: string; gb: string; us: string; note?: string }[] = [
  { uk: 'квартира', gb: 'flat', us: 'apartment' }, { uk: 'ліфт', gb: 'lift', us: 'elevator' },
  { uk: 'метро', gb: 'underground / tube', us: 'subway' }, { uk: 'штани', gb: 'trousers', us: 'pants', note: 'У Британії pants — це труси!' },
  { uk: 'чипси', gb: 'crisps', us: 'chips', note: 'Британські chips — це картопля фрі.' }, { uk: 'картопля фрі', gb: 'chips', us: 'French fries' },
  { uk: 'печиво', gb: 'biscuit', us: 'cookie' }, { uk: 'відпустка', gb: 'holiday', us: 'vacation' },
  { uk: 'черга', gb: 'queue', us: 'line' }, { uk: 'футбол', gb: 'football', us: 'soccer', note: 'Американський football — інша гра.' },
  { uk: 'мобільний', gb: 'mobile', us: 'cell phone' }, { uk: 'смітник', gb: 'rubbish bin', us: 'trash can' },
  { uk: 'колір (написання)', gb: 'colour', us: 'color' }, { uk: 'центр (написання)', gb: 'centre', us: 'center' },
];

export const PRON_DIFF: { word: string; note: string }[] = [
  { word: 'car', note: 'Брит.: r наприкінці не звучить [kɑː]. Амер.: r чути [kɑːr].' },
  { word: 'water', note: 'Брит.: чітке t [ˈwɔːtə]. Амер.: t між голосними звучить як швидке «д» [ˈwɑːɾər].' },
  { word: 'can\'t', note: 'Брит.: [kɑːnt] — «кант». Амер.: [kænt] — «кент».' },
  { word: 'tomato', note: 'Брит.: [təˈmɑːtəʊ]. Амер.: [təˈmeɪtoʊ].' },
  { word: 'schedule', note: 'Брит.: [ˈʃedjuːl]. Амер.: [ˈskedʒuːl].' },
  { word: 'hot', note: 'Брит.: округле [hɒt]. Амер.: відкрите [hɑːt], ближче до «гат».' },
];

export const SITUATIONS: { id: string; title: string; level: Level; lines: { en: string; uk: string }[]; prompts: { q: string; uk: string; model: string }[] }[] = [
  {
    id: 's-intro', title: 'Знайомство', level: 'A0',
    lines: [{ en: 'Hi, I\'m… Nice to meet you.', uk: 'Привіт, я… Приємно познайомитися.' }, { en: 'Where are you from?', uk: 'Звідки ти?' }, { en: 'What do you do?', uk: 'Ким ти працюєш?' }, { en: 'How long have you been here?', uk: 'Як давно ти тут?' }],
    prompts: [{ q: 'What\'s your name?', uk: 'Як тебе звати?', model: 'My name is Ira. / I\'m Ira.' }, { q: 'Where are you from?', uk: 'Звідки ти?', model: 'I\'m from Ukraine, from Poltava.' }, { q: 'How old are you?', uk: 'Скільки тобі років?', model: 'I\'m twenty-eight.' }],
  },
  {
    id: 's-cafe', title: 'Кафе і ресторан', level: 'A0',
    lines: [{ en: 'A table for two, please.', uk: 'Столик на двох, будь ласка.' }, { en: 'Can I see the menu, please?', uk: 'Можна меню?' }, { en: 'I\'d like the chicken salad.', uk: 'Я буду салат з куркою.' }, { en: 'Could we have the bill, please?', uk: 'Можна рахунок?' }],
    prompts: [{ q: 'What would you like to drink?', uk: 'Що будете пити?', model: 'A glass of orange juice, please.' }, { q: 'Anything else?', uk: 'Щось іще?', model: 'No, thank you. That\'s all.' }],
  },
  {
    id: 's-shop', title: 'Магазин', level: 'A1',
    lines: [{ en: 'I\'m just looking, thanks.', uk: 'Я просто дивлюся, дякую.' }, { en: 'Do you have this in a bigger size?', uk: 'У вас є це на розмір більше?' }, { en: 'Can I try it on?', uk: 'Можна приміряти?' }, { en: 'How much is it?', uk: 'Скільки коштує?' }],
    prompts: [{ q: 'Can I help you?', uk: 'Вам допомогти?', model: 'Yes, please. I\'m looking for a warm jacket.' }, { q: 'What size are you?', uk: 'Який у вас розмір?', model: 'I\'m a medium. / Size M.' }],
  },
  {
    id: 's-dir', title: 'Як пройти', level: 'A1',
    lines: [{ en: 'Excuse me, how do I get to the station?', uk: 'Перепрошую, як дістатися до вокзалу?' }, { en: 'Go straight on and turn right.', uk: 'Йдіть прямо і поверніть праворуч.' }, { en: 'It\'s on your left.', uk: 'Це буде ліворуч від вас.' }, { en: 'Is it far from here?', uk: 'Це далеко звідси?' }],
    prompts: [{ q: 'Excuse me, is there a bank near here?', uk: 'Тут поруч є банк?', model: 'Yes, there is. It\'s next to the supermarket.' }],
  },
  {
    id: 's-doctor', title: 'У лікаря', level: 'A1',
    lines: [{ en: 'I don\'t feel well.', uk: 'Я погано почуваюся.' }, { en: 'I have a headache and a sore throat.', uk: 'У мене болить голова і горло.' }, { en: 'How long have you had it?', uk: 'Як давно це у вас?' }, { en: 'Take this twice a day.', uk: 'Приймайте це двічі на день.' }],
    prompts: [{ q: 'What\'s the matter?', uk: 'Що сталося?', model: 'I have a cold and a high temperature.' }],
  },
  {
    id: 's-phone', title: 'Телефонна розмова', level: 'A1',
    lines: [{ en: 'Hello, this is Oksana speaking.', uk: 'Алло, це Оксана.' }, { en: 'Can I speak to Mr Brown, please?', uk: 'Можна поговорити з паном Брауном?' }, { en: 'Hold on, please.', uk: 'Зачекайте, будь ласка.' }, { en: 'Can I leave a message?', uk: 'Можна залишити повідомлення?' }],
    prompts: [{ q: 'Hello, who\'s calling, please?', uk: 'Хто телефонує?', model: 'Hello, this is Oksana from ABC company.' }],
  },
];

// ============================ WRITING ============================
export const WRITING: WritingTask[] = [
  {
    id: 'w-a0-1', level: 'A0', title: 'Про себе', minWords: 20,
    task: 'Напиши 4–5 речень про себе: ім\'я, вік, звідки ти, ким працюєш або де навчаєшся, що любиш.',
    must: [{ re: '\\b(my name is|i am|i\'m)\\b', hint: 'Представся: My name is… / I\'m…' }, { re: '\\b(years old|i am \\d+|i\'m \\d+)', hint: 'Вкажи вік: I\'m 25 (years old).' }, { re: '\\bfrom\\b', hint: 'Скажи, звідки ти: I\'m from…' }, { re: '\\b(like|love)\\b', hint: 'Що ти любиш: I like…' }],
    model: 'Hi! My name is Taras. I am thirty years old. I am from Ukraine, from Chernihiv. I am a programmer. I like football and coffee.',
  },
  {
    id: 'w-a1-1', level: 'A1', title: 'Повідомлення другові', minWords: 30,
    task: 'Напиши другові повідомлення: запроси його в кіно в суботу. Скажи, який фільм, о котрій і де зустрінетеся.',
    must: [{ re: '\\b(hi|hello|hey|dear)\\b', hint: 'Привітайся.' }, { re: '\\b(would you like|do you want|let\'s|are you free)', hint: 'Запроси: Would you like to…? / Let\'s…' }, { re: '\\bsaturday\\b', hint: 'Згадай суботу (Saturday — з великої).' }, { re: '\\bat \\d', hint: 'Вкажи час: at 7…' }, { re: '\\b(see you|bye|best|love)\\b', hint: 'Попрощайся: See you! / Bye!' }],
    model: 'Hi Max! Would you like to go to the cinema on Saturday? There is a new comedy at the Planeta cinema. It starts at 7 p.m. Let\'s meet at the entrance at 6:45. See you!',
  },
  {
    id: 'w-a1-2', level: 'A1', title: 'Мій звичайний день', minWords: 50,
    task: 'Опиши свій звичайний будній день (Present Simple). Використай слова first, then, after that і прислівники частоти.',
    must: [{ re: '\\b(first|then|after that)\\b', hint: 'Додай слова послідовності: first, then, after that.' }, { re: '\\b(always|usually|often|sometimes|never)\\b', hint: 'Додай прислівник частоти.' }, { re: '\\b(get up|wake up)\\b', hint: 'Скажи, коли встаєш.' }, { re: '\\bgo to bed\\b', hint: 'Скажи, коли лягаєш спати: go to bed.' }],
    model: 'I usually get up at seven. First I have a shower, then I have breakfast. After that I go to work by bus. I work from nine to six. In the evening I often cook dinner and sometimes watch a film. I never go to bed late — I go to bed at eleven.',
  },
  {
    id: 'w-a1-3', level: 'A1', title: 'Мої минулі вихідні', minWords: 50,
    task: 'Розкажи, як ти провів(-ла) минулі вихідні (Past Simple): куди ходив, що робив, яка була погода, чи сподобалось.',
    must: [{ re: '\\blast (weekend|saturday|sunday)\\b', hint: 'Почни з last weekend…' }, { re: '\\b(was|were)\\b', hint: 'Використай was / were.' }, { re: '\\b(went|had|saw|met|ate|bought|did|made|took)\\b', hint: 'Додай неправильні дієслова: went, had, saw…' }, { re: '\\b\\w+ed\\b', hint: 'Додай правильні дієслова з -ed.' }],
    model: 'Last weekend was great. On Saturday I met my friends and we went to the park. The weather was warm and sunny. We played volleyball and had a picnic. On Sunday I stayed at home. I cleaned my flat, cooked pasta and watched a film. I enjoyed it a lot.',
  },
];

/** Автоматичні перевірки типових помилок (базова граматична перевірка). */
export const WRITING_RULES: { re: RegExp; msg: string }[] = [
  { re: /(^|\s)i(?=[\s',.!?]|$)/g, msg: '«I» (я) завжди пишеться з великої літери.' },
  { re: /\bi (is|are)\b/gi, msg: 'Після I вживаємо am: I am.' },
  { re: /\b(he|she|it) (are|am)\b/gi, msg: 'he / she / it + is.' },
  { re: /\b(you|we|they) (is|am)\b/gi, msg: 'you / we / they + are.' },
  { re: /\b(he|she|it) (have|do|go|work|like|live|want|play|watch)\b/gi, msg: 'Present Simple: he / she / it + дієслово з -s (has, does, goes, works…).' },
  { re: /\b(doesn't|does not|didn't|did not) \w+s\b/gi, msg: 'Після doesn\'t / didn\'t — дієслово без -s.' },
  { re: /\b(didn't|did not) (went|saw|had|ate|made|came|took|bought|met)\b/gi, msg: 'Після didn\'t — початкова форма: didn\'t go, didn\'t see…' },
  { re: /\bi have \d+ years\b/gi, msg: 'Вік: I am 25, а не I have 25 years.' },
  { re: /\ba [aeio]\w*/gi, msg: 'Перед голосним звуком — an (an apple, an old car).' },
  { re: /\bcan to\b/gi, msg: 'Після can — без to.' },
  { re: /\bin (monday|tuesday|wednesday|thursday|friday|saturday|sunday)\b/gi, msg: 'Дні тижня — з on: on Monday.' },
  { re: /\b(monday|tuesday|wednesday|thursday|friday|saturday|sunday|january|february|march|april|june|july|august|september|october|november|december)\b/g, msg: 'Дні тижня і місяці пишуться з великої літери.' },
  { re: /\bpeoples\b/gi, msg: 'people — уже множина (люди).' },
  { re: /\bin home\b/gi, msg: 'Вдома — at home.' },
];

// ============================ PLACEMENT TEST ============================
export const PLACEMENT: (Exercise & { level: Level })[] = [
  { level: 'A1', t: 'choice', q: 'She ___ a teacher.', o: ['am', 'is', 'are', 'be'], a: 1, why: 'she → is (to be в 3-й особі однини).' },
  { level: 'A1', t: 'choice', q: '___ you like coffee?', o: ['Are', 'Does', 'Do', 'Is'], a: 2, why: 'Present Simple: питання з you утворюємо через do.' },
  { level: 'A1', t: 'choice', q: 'There ___ two cats in the garden.', o: ['is', 'are', 'be', 'has'], a: 1, why: 'two cats — множина → there are.' },
  { level: 'A1', t: 'choice', q: 'I ___ to the cinema yesterday.', o: ['go', 'goes', 'went', 'gone'], a: 2, why: 'yesterday — минулий час: go → went.' },
  { level: 'A1', t: 'choice', q: 'Look! The baby ___.', o: ['sleeps', 'is sleeping', 'sleep', 'slept'], a: 1, why: 'Look! — дія відбувається зараз → Present Continuous.' },
  { level: 'A2', t: 'choice', q: 'I ___ never ___ to Japan.', o: ['have / been', 'did / go', 'was / be', 'am / going'], a: 0, why: 'Досвід без точного часу → Present Perfect: have been.' },
  { level: 'A2', t: 'choice', q: 'This book is ___ than that one.', o: ['more interesting', 'interestinger', 'most interesting', 'the more interesting'], a: 0, why: 'Довгий прикметник: more + прикметник + than.' },
  { level: 'A2', t: 'choice', q: 'When I arrived, they ___ dinner.', o: ['had', 'were having', 'have', 'are having'], a: 1, why: 'Дія тривала в момент іншої минулої дії → Past Continuous.' },
  { level: 'A2', t: 'choice', q: 'You ___ smoke here. It\'s forbidden.', o: ['don\'t have to', 'mustn\'t', 'needn\'t', 'shouldn\'t to'], a: 1, why: 'mustn\'t — заборона; don\'t have to — «не обов\'язково».' },
  { level: 'A2', t: 'choice', q: 'If it rains, we ___ at home.', o: ['stay', 'will stay', 'would stay', 'stayed'], a: 1, why: 'Реальна умова: If + Present Simple, will + дієслово.' },
  { level: 'B1', t: 'choice', q: 'The bridge ___ in 1990.', o: ['built', 'was built', 'is built', 'has built'], a: 1, why: 'Пасив у минулому: was/were + 3-тя форма (built).' },
  { level: 'B1', t: 'choice', q: 'If I ___ rich, I would travel the world.', o: ['am', 'were', 'will be', 'would be'], a: 1, why: '2-й тип умовних: If + were (для всіх осіб), would + дієслово.' },
  { level: 'B1', t: 'choice', q: 'She said she ___ tired.', o: ['is', 'was', 'were', 'be'], a: 1, why: 'Непряма мова: is зсувається в минуле → was.' },
  { level: 'B1', t: 'choice', q: 'I\'ve been waiting ___ two hours.', o: ['since', 'for', 'during', 'from'], a: 1, why: 'for + період (two hours); since + момент початку.' },
  { level: 'B1', t: 'choice', q: 'I\'m looking forward to ___ you.', o: ['see', 'seeing', 'to see', 'saw'], a: 1, why: 'look forward to: тут to — прийменник, після нього -ing.' },
  { level: 'B2', t: 'choice', q: 'If I had known, I ___ you.', o: ['would tell', 'would have told', 'told', 'had told'], a: 1, why: '3-й тип умовних: would have + 3-тя форма.' },
  { level: 'B2', t: 'choice', q: 'He ___ have taken the keys — they\'re not here.', o: ['must', 'can', 'should', 'would'], a: 0, why: 'must have + 3-тя форма — впевнений висновок про минуле.' },
  { level: 'B2', t: 'choice', q: 'I wish I ___ so much last night.', o: ['didn\'t eat', 'hadn\'t eaten', 'wouldn\'t eat', 'don\'t eat'], a: 1, why: 'Жаль про минуле: I wish + Past Perfect.' },
  { level: 'B2', t: 'choice', q: 'By next year, she ___ her degree.', o: ['will finish', 'will have finished', 'finishes', 'is finishing'], a: 1, why: 'By + момент у майбутньому → Future Perfect: will have finished.' },
  { level: 'B2', t: 'choice', q: 'I had my car ___ yesterday.', o: ['repair', 'repairing', 'repaired', 'to repair'], a: 2, why: 'have something done: have + об\'єкт + 3-тя форма.' },
  { level: 'C1', t: 'choice', q: 'Not only ___ late, but he also forgot the tickets.', o: ['he was', 'was he', 'he is', 'did he'], a: 1, why: 'Not only на початку → інверсія: was he.' },
  { level: 'C1', t: 'choice', q: 'Had I known about the problem, I ___ earlier.', o: ['would act', 'would have acted', 'acted', 'had acted'], a: 1, why: 'Інверсія замість If I had known → would have + 3-тя форма.' },
  { level: 'C1', t: 'choice', q: 'The proposal was met with ___ approval.', o: ['wide', 'widespread', 'broadly', 'large'], a: 1, why: 'Колокація: widespread approval (широке схвалення).' },
  { level: 'C1', t: 'choice', q: 'It\'s high time we ___ a decision.', o: ['make', 'made', 'will make', 'have made'], a: 1, why: 'It\'s high time + Past Simple (made).' },
  { level: 'C1', t: 'choice', q: 'She is ___ to win the award.', o: ['bound', 'due', 'about', 'certain of'], a: 0, why: 'be bound to — «напевно, неодмінно».' },
  { level: 'C2', t: 'choice', q: 'His argument doesn\'t hold ___.', o: ['water', 'air', 'ground', 'weight'], a: 0, why: 'Ідіома: hold water — бути переконливим.' },
  { level: 'C2', t: 'choice', q: '___ as it may seem, the plan worked.', o: ['Strange', 'Strangely', 'Stranger', 'Strangeness'], a: 0, why: 'Strange as it may seem — хоч як дивно (прикметник + as).' },
  { level: 'C2', t: 'choice', q: 'The minister was accused of ___ the truth.', o: ['economising with', 'being economical with', 'saving on', 'economic to'], a: 1, why: 'Ідіома: be economical with the truth — недоговорювати.' },
  { level: 'C2', t: 'choice', q: 'Little ___ that his life was about to change.', o: ['he knew', 'did he know', 'he did know', 'knew he'], a: 1, why: 'Little на початку → інверсія: did he know.' },
  { level: 'C2', t: 'choice', q: 'The report glosses ___ the main issues.', o: ['on', 'over', 'through', 'about'], a: 1, why: 'gloss over — оминати, применшувати.' },
];
