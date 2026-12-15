import type { Word, Level } from '../types';

export interface Category { id: string; title: string; level: Level; icon: string }

export const CATEGORIES: Category[] = [
  { id: 'greet', title: 'Привітання і ввічливість', level: 'A0', icon: '👋' },
  { id: 'people', title: 'Люди і родина', level: 'A0', icon: '👨‍👩‍👧' },
  { id: 'numbers', title: 'Числа', level: 'A0', icon: '🔢' },
  { id: 'colors', title: 'Кольори', level: 'A0', icon: '🎨' },
  { id: 'time', title: 'Час, дні, місяці', level: 'A0', icon: '📅' },
  { id: 'food', title: 'Їжа і напої', level: 'A0', icon: '🍎' },
  { id: 'home', title: 'Дім і речі', level: 'A0', icon: '🏠' },
  { id: 'body', title: 'Тіло і здоров\'я', level: 'A1', icon: '🫀' },
  { id: 'clothes', title: 'Одяг', level: 'A1', icon: '👕' },
  { id: 'city', title: 'Місто і транспорт', level: 'A1', icon: '🏙️' },
  { id: 'jobs', title: 'Професії і робота', level: 'A1', icon: '💼' },
  { id: 'weather', title: 'Погода і природа', level: 'A1', icon: '🌦️' },
  { id: 'verbs', title: 'Основні дієслова', level: 'A1', icon: '⚡' },
  { id: 'adj', title: 'Основні прикметники', level: 'A1', icon: '✨' },
  { id: 'free', title: 'Хобі і вільний час', level: 'A1', icon: '🎸' },
];

// Формат рядка: англ | транскрипція | укр | приклад | переклад прикладу | синоніми | антоніми
const RAW: Record<string, string> = {
  greet: `hello|həˈləʊ|привіт, добрий день|Hello! How are you?|Привіт! Як справи?|hi|goodbye
goodbye|ˌɡʊdˈbaɪ|до побачення|Goodbye, see you tomorrow.|До побачення, до завтра.|bye|hello
please|pliːz|будь ласка (прохання)|A coffee, please.|Каву, будь ласка.||
thank you|ˈθæŋk juː|дякую|Thank you for your help.|Дякую за допомогу.|thanks|
sorry|ˈsɒri|вибачте, перепрошую|Sorry, I'm late.|Вибач, я запізнився.|excuse me|
excuse me|ɪkˈskjuːz miː|перепрошую (щоб звернутися)|Excuse me, where is the station?|Перепрошую, де вокзал?||
welcome|ˈwelkəm|ласкаво просимо|Welcome to Kyiv!|Ласкаво просимо до Києва!||
name|neɪm|ім'я|What's your name?|Як тебе звати?||
fine|faɪn|добре, гаразд|I'm fine, thanks.|У мене все добре, дякую.|good, OK|bad
nice|naɪs|приємний, гарний|Nice to meet you.|Приємно познайомитися.|pleasant, lovely|nasty
yes|jes|так|Yes, I am.|Так.||no
no|nəʊ|ні|No, thank you.|Ні, дякую.||yes`,
  people: `mother|ˈmʌðə|мати, мама|My mother is a doctor.|Моя мама — лікарка.|mum, mom|father
father|ˈfɑːðə|батько, тато|My father likes football.|Мій тато любить футбол.|dad|mother
parents|ˈpeərənts|батьки|My parents live in Poltava.|Мої батьки живуть у Полтаві.||children
brother|ˈbrʌðə|брат|I have one brother.|У мене є один брат.||sister
sister|ˈsɪstə|сестра|Her sister is a student.|Її сестра — студентка.||brother
son|sʌn|син|Their son is five.|Їхньому синові п'ять.||daughter
daughter|ˈdɔːtə|донька|My daughter loves drawing.|Моя донька любить малювати.||son
child|tʃaɪld|дитина (мн. children)|The child is sleeping.|Дитина спить.|kid|adult
husband|ˈhʌzbənd|чоловік (у шлюбі)|Her husband is a pilot.|Її чоловік — пілот.||wife
wife|waɪf|дружина|His wife is from Spain.|Його дружина з Іспанії.||husband
friend|frend|друг, подруга|She is my best friend.|Вона моя найкраща подруга.|mate, buddy|enemy
man|mæn|чоловік, людина (мн. men)|Who is that man?|Хто той чоловік?|guy|woman
woman|ˈwʊmən|жінка (мн. women)|A woman is waiting for you.|Тебе чекає жінка.|lady|man
grandmother|ˈɡrænmʌðə|бабуся|My grandmother bakes great pies.|Моя бабуся пече чудові пиріжки.|grandma, granny|grandfather`,
  numbers: `one|wʌn|один|I have one cat.|У мене один кіт.||
two|tuː|два|Two coffees, please.|Дві кави, будь ласка.||
three|θriː|три|She has three children.|У неї троє дітей.||
eleven|ɪˈlevn|одинадцять|The shop opens at eleven.|Магазин відчиняється об одинадцятій.||
twelve|twelv|дванадцять|There are twelve months in a year.|У році дванадцять місяців.||
thirteen|ˌθɜːˈtiːn|тринадцять|My son is thirteen.|Моєму синові тринадцять.||
thirty|ˈθɜːti|тридцять|I am thirty years old.|Мені тридцять років.||
fifteen|ˌfɪfˈtiːn|п'ятнадцять|It takes fifteen minutes.|Це займає п'ятнадцять хвилин.||
fifty|ˈfɪfti|п'ятдесят|It costs fifty hryvnias.|Це коштує п'ятдесят гривень.||
hundred|ˈhʌndrəd|сто|There are a hundred people here.|Тут сто людей.||
thousand|ˈθaʊznd|тисяча|A thousand thanks!|Тисяча дякую!||
first|fɜːst|перший|This is my first lesson.|Це мій перший урок.||last`,
  colors: `red|red|червоний|I like red roses.|Я люблю червоні троянди.||
blue|bluː|синій, блакитний|The sky is blue.|Небо блакитне.||
green|ɡriːn|зелений|Green tea is healthy.|Зелений чай корисний.||
yellow|ˈjeləʊ|жовтий|Bananas are yellow.|Банани жовті.||
black|blæk|чорний|I drink black coffee.|Я п'ю чорну каву.|dark|white
white|waɪt|білий|Snow is white.|Сніг білий.||black
grey|ɡreɪ|сірий (амер. gray)|It's a grey day.|Сьогодні сірий день.||
brown|braʊn|коричневий|He has brown eyes.|У нього карі очі.||
pink|pɪŋk|рожевий|She's wearing a pink dress.|На ній рожева сукня.||
orange|ˈɒrɪndʒ|помаранчевий; апельсин|An orange is orange.|Апельсин помаранчевий.||
purple|ˈpɜːpl|фіолетовий|Purple is my favourite colour.|Фіолетовий — мій улюблений колір.|violet|`,
  time: `day|deɪ|день|Have a nice day!|Гарного дня!||night
week|wiːk|тиждень|I go swimming twice a week.|Я плаваю двічі на тиждень.||
month|mʌnθ|місяць|See you next month.|Побачимося наступного місяця.||
year|jɪə|рік|Happy New Year!|З Новим роком!||
today|təˈdeɪ|сьогодні|Today is Monday.|Сьогодні понеділок.||
tomorrow|təˈmɒrəʊ|завтра|Call me tomorrow.|Подзвони мені завтра.||yesterday
yesterday|ˈjestədeɪ|учора|I was busy yesterday.|Учора я був зайнятий.||tomorrow
Monday|ˈmʌndeɪ|понеділок|I start work on Monday.|Я починаю роботу в понеділок.||
weekend|ˌwiːkˈend|вихідні|What are you doing at the weekend?|Що ти робиш на вихідних?||
morning|ˈmɔːnɪŋ|ранок|I run in the morning.|Я бігаю вранці.||evening
evening|ˈiːvnɪŋ|вечір|We watch films in the evening.|Ми дивимося фільми ввечері.||morning
hour|ˈaʊə|година|The lesson lasts an hour.|Урок триває годину.||
minute|ˈmɪnɪt|хвилина|Wait a minute!|Зачекай хвилинку!|moment|
always|ˈɔːlweɪz|завжди|She is always on time.|Вона завжди вчасно.||never
never|ˈnevə|ніколи|I never eat fast food.|Я ніколи не їм фастфуд.||always`,
  food: `water|ˈwɔːtə|вода|Can I have some water?|Можна мені води?||
bread|bred|хліб|We need some bread.|Нам потрібен хліб.||
milk|mɪlk|молоко|Do you take milk in your coffee?|Ти додаєш молоко в каву?||
coffee|ˈkɒfi|кава|I drink coffee every morning.|Я п'ю каву щоранку.||
tea|tiː|чай|Would you like some tea?|Хочеш чаю?||
apple|ˈæpl|яблуко|An apple a day keeps the doctor away.|Яблуко на день — і лікар не потрібен.||
egg|eɡ|яйце|I have two eggs for breakfast.|На сніданок я їм два яйця.||
meat|miːt|м'ясо|She doesn't eat meat.|Вона не їсть м'яса.||
fish|fɪʃ|риба|We often eat fish.|Ми часто їмо рибу.||
cheese|tʃiːz|сир (твердий)|This cheese is from France.|Цей сир з Франції.||
breakfast|ˈbrekfəst|сніданок|Breakfast is ready!|Сніданок готовий!||
dinner|ˈdɪnə|вечеря; обід (головна трапеза)|What's for dinner?|Що на вечерю?|supper|
hungry|ˈhʌŋɡri|голодний|I'm very hungry.|Я дуже голодний.|starving|full
delicious|dɪˈlɪʃəs|смачний|This soup is delicious!|Цей суп смачний!|tasty|disgusting
sugar|ˈʃʊɡə|цукор|No sugar, please.|Без цукру, будь ласка.||salt`,
  home: `house|haʊs|будинок|They live in a big house.|Вони живуть у великому будинку.|home|
flat|flæt|квартира (амер. apartment)|My flat is on the fifth floor.|Моя квартира на п'ятому поверсі.|apartment|
room|ruːm|кімната|This is my room.|Це моя кімната.||
kitchen|ˈkɪtʃɪn|кухня|Mum is in the kitchen.|Мама на кухні.||
bedroom|ˈbedruːm|спальня|The bedroom is upstairs.|Спальня нагорі.||
bathroom|ˈbɑːθruːm|ванна кімната|Where is the bathroom?|Де ванна кімната?||
table|ˈteɪbl|стіл|The keys are on the table.|Ключі на столі.||
chair|tʃeə|стілець|Take a chair.|Сідай (бери стілець).|seat|
bed|bed|ліжко|It's time for bed.|Час спати.||
door|dɔː|двері|Close the door, please.|Зачини двері, будь ласка.||
window|ˈwɪndəʊ|вікно|Open the window.|Відчини вікно.||
key|kiː|ключ|I can't find my keys.|Не можу знайти ключі.||
phone|fəʊn|телефон|My phone is dead.|У мене сів телефон.|mobile|`,
  body: `head|hed|голова|I have a headache.|У мене болить голова.||
hand|hænd|рука (кисть)|Wash your hands.|Помий руки.||
arm|ɑːm|рука (від плеча)|He broke his arm.|Він зламав руку.||
leg|leɡ|нога|My legs are tired.|У мене втомилися ноги.||
eye|aɪ|око|She has green eyes.|У неї зелені очі.||
ear|ɪə|вухо|My ear hurts.|У мене болить вухо.||
mouth|maʊθ|рот|Open your mouth, please.|Відкрийте рот, будь ласка.||
tooth|tuːθ|зуб (мн. teeth)|Brush your teeth.|Почисть зуби.||
back|bæk|спина|My back hurts.|У мене болить спина.||
sick|sɪk|хворий|I feel sick.|Мене нудить / Я почуваюся погано.|ill|healthy
healthy|ˈhelθi|здоровий|Vegetables are healthy.|Овочі корисні.|well, fit|sick
doctor|ˈdɒktə|лікар|You should see a doctor.|Тобі варто піти до лікаря.|physician|
medicine|ˈmedsn|ліки|Take this medicine twice a day.|Приймай ці ліки двічі на день.|drug, pill|`,
  clothes: `shirt|ʃɜːt|сорочка|He's wearing a white shirt.|На ньому біла сорочка.||
T-shirt|ˈtiː ʃɜːt|футболка|I need a new T-shirt.|Мені потрібна нова футболка.|tee|
trousers|ˈtraʊzəz|штани (амер. pants)|These trousers are too long.|Ці штани задовгі.|pants|
jeans|dʒiːnz|джинси|My jeans are blue.|Мої джинси сині.||
dress|dres|сукня|What a beautiful dress!|Яка гарна сукня!||
shoes|ʃuːz|взуття, черевики|Take off your shoes.|Зніми взуття.||
jacket|ˈdʒækɪt|куртка, піджак|Put on your jacket, it's cold.|Вдягни куртку, холодно.|coat|
coat|kəʊt|пальто|This coat is warm.|Це пальто тепле.||
hat|hæt|капелюх, шапка|Don't forget your hat.|Не забудь шапку.|cap|
wear|weə|носити (одяг), бути вдягненим|She always wears black.|Вона завжди носить чорне.||
size|saɪz|розмір|What size are you?|Який у вас розмір?||
put on|pʊt ɒn|вдягати|Put on your coat.|Вдягни пальто.|wear|take off`,
  city: `street|striːt|вулиця|I live on Green Street.|Я живу на Зеленій вулиці.|road|
shop|ʃɒp|магазин (амер. store)|The shop is closed.|Магазин зачинений.|store|
bank|bæŋk|банк|Is there a bank near here?|Тут поблизу є банк?||
station|ˈsteɪʃn|вокзал, станція|How do I get to the station?|Як дістатися до вокзалу?||
bus|bʌs|автобус|I go to work by bus.|Я їжджу на роботу автобусом.||
train|treɪn|поїзд|The train is late.|Поїзд запізнюється.||
car|kɑː|автомобіль|Can you drive a car?|Ти вмієш водити машину?|auto|
airport|ˈeəpɔːt|аеропорт|Take me to the airport, please.|Відвезіть мене в аеропорт, будь ласка.||
ticket|ˈtɪkɪt|квиток|One ticket to Lviv, please.|Один квиток до Львова, будь ласка.||
left|left|ліворуч, лівий|Turn left.|Поверніть ліворуч.||right
right|raɪt|праворуч; правильний|It's on the right.|Це праворуч.|correct|left, wrong
near|nɪə|поруч, біля|I live near the park.|Я живу біля парку.|close to|far
far|fɑː|далеко|Is it far from here?|Це далеко звідси?|distant|near
map|mæp|мапа|Can you show me on the map?|Можете показати на мапі?||`,
  jobs: `job|dʒɒb|робота, посада|I love my job.|Я люблю свою роботу.|work, position|
work|wɜːk|працювати; робота|Where do you work?|Де ти працюєш?||rest
teacher|ˈtiːtʃə|вчитель|My mum is a teacher.|Моя мама вчителька.||student
student|ˈstjuːdnt|студент, учень|He's a medical student.|Він студент-медик.|pupil|teacher
engineer|ˌendʒɪˈnɪə|інженер|She's an engineer.|Вона інженерка.||
nurse|nɜːs|медсестра, медбрат|The nurse is very kind.|Медсестра дуже добра.||
driver|ˈdraɪvə|водій|My dad is a taxi driver.|Мій тато таксист.||
manager|ˈmænɪdʒə|менеджер, керівник|I want to speak to the manager.|Я хочу поговорити з керівником.|boss|
office|ˈɒfɪs|офіс|The office is on the third floor.|Офіс на третьому поверсі.||
salary|ˈsæləri|зарплата|The salary is good.|Зарплата хороша.|pay, wage|
busy|ˈbɪzi|зайнятий|I'm busy right now.|Я зараз зайнятий.||free
colleague|ˈkɒliːɡ|колега|My colleagues are friendly.|Мої колеги доброзичливі.|co-worker|`,
  weather: `weather|ˈweðə|погода|What's the weather like?|Яка погода?||
sun|sʌn|сонце|The sun is shining.|Світить сонце.||
rain|reɪn|дощ; йти (про дощ)|It's raining.|Іде дощ.||
snow|snəʊ|сніг|Look, it's snowing!|Дивись, іде сніг!||
wind|wɪnd|вітер|The wind is very strong.|Дуже сильний вітер.||
cold|kəʊld|холодний; застуда|It's cold today.|Сьогодні холодно.|chilly|hot
hot|hɒt|гарячий, спекотний|It's too hot!|Занадто спекотно!|warm|cold
warm|wɔːm|теплий|It's warm and sunny.|Тепло і сонячно.||cool
summer|ˈsʌmə|літо|We go to the sea in summer.|Улітку ми їздимо на море.||winter
winter|ˈwɪntə|зима|Winter in Ukraine is cold.|Зима в Україні холодна.||summer
tree|triː|дерево|There is an old tree in the garden.|У саду старе дерево.||
sea|siː|море|I love swimming in the sea.|Я люблю плавати в морі.|ocean|`,
  verbs: `go|ɡəʊ|іти, їхати (went, gone)|Let's go home.|Ходімо додому.||come
come|kʌm|приходити (came, come)|Come here, please.|Підійди сюди, будь ласка.||go
have|hæv|мати (had, had)|I have a question.|У мене є питання.||
do|duː|робити (did, done)|What do you do?|Ким ти працюєш?||
make|meɪk|робити, створювати (made)|I'll make some tea.|Я зроблю чаю.|create|
get|ɡet|отримувати, ставати (got)|I get up at seven.|Я встаю о сьомій.|receive|
see|siː|бачити (saw, seen)|I can see the sea!|Я бачу море!||
know|nəʊ|знати (knew, known)|I don't know.|Я не знаю.||
want|wɒnt|хотіти|I want to learn English.|Я хочу вивчити англійську.|wish|
like|laɪk|подобатися, любити|I like this song.|Мені подобається ця пісня.|enjoy|hate
eat|iːt|їсти (ate, eaten)|Let's eat!|Давай їсти!||
drink|drɪŋk|пити (drank, drunk)|Drink more water.|Пий більше води.||
speak|spiːk|розмовляти (spoke, spoken)|Do you speak English?|Ви розмовляєте англійською?|talk|
buy|baɪ|купувати (bought)|I need to buy milk.|Мені треба купити молоко.|purchase|sell
help|help|допомагати|Can you help me?|Можеш мені допомогти?|assist|
live|lɪv|жити|Where do you live?|Де ти живеш?||die
sleep|sliːp|спати (slept)|I sleep eight hours.|Я сплю вісім годин.||wake up
learn|lɜːn|вчити, дізнаватися|I learn new words every day.|Я щодня вчу нові слова.|study|teach`,
  adj: `big|bɪɡ|великий|They have a big dog.|У них великий собака.|large|small
small|smɔːl|малий|It's a small town.|Це маленьке місто.|little|big
good|ɡʊd|добрий, хороший|Good job!|Молодець!|great|bad
bad|bæd|поганий|That's a bad idea.|Це погана ідея.|awful|good
new|njuː|новий|I have a new phone.|У мене новий телефон.||old
old|əʊld|старий|This is an old church.|Це стара церква.|ancient|new, young
young|jʌŋ|молодий|She is young and talented.|Вона молода й талановита.||old
happy|ˈhæpi|щасливий|I'm so happy for you!|Я так за тебе радий!|glad|sad
sad|sæd|сумний|Why are you sad?|Чому ти сумний?|unhappy|happy
easy|ˈiːzi|легкий (не складний)|This test is easy.|Цей тест легкий.|simple|difficult
difficult|ˈdɪfɪkəlt|складний|English isn't difficult!|Англійська не складна!|hard|easy
cheap|tʃiːp|дешевий|These shoes are cheap.|Ці черевики дешеві.|inexpensive|expensive
expensive|ɪkˈspensɪv|дорогий|London is expensive.|Лондон дорогий.|costly|cheap
beautiful|ˈbjuːtɪfl|гарний, красивий|What a beautiful view!|Який гарний краєвид!|pretty|ugly
tired|ˈtaɪəd|втомлений|I'm tired after work.|Я втомлений після роботи.|exhausted|rested`,
  free: `music|ˈmjuːzɪk|музика|I listen to music every day.|Я щодня слухаю музику.||
film|fɪlm|фільм (амер. movie)|Let's watch a film.|Давай подивимося фільм.|movie|
book|bʊk|книга|This book is very interesting.|Ця книга дуже цікава.||
game|ɡeɪm|гра|Do you play computer games?|Ти граєш у комп'ютерні ігри?||
sport|spɔːt|спорт|What sport do you like?|Який спорт тобі подобається?||
swim|swɪm|плавати (swam, swum)|Can you swim?|Ти вмієш плавати?||
dance|dɑːns|танцювати; танець|Let's dance!|Потанцюймо!||
travel|ˈtrævl|подорожувати|I love to travel.|Я люблю подорожувати.|journey|
draw|drɔː|малювати (олівцем)|My son likes to draw.|Мій син любить малювати.|sketch|
cook|kʊk|готувати їжу|My dad cooks on Sundays.|Тато готує по неділях.||
hobby|ˈhɒbi|хобі|What's your hobby?|Яке в тебе хобі?|pastime|
free time|ˌfriː ˈtaɪm|вільний час|What do you do in your free time?|Що ти робиш у вільний час?|spare time|`,
};

export const WORDS: Word[] = CATEGORIES.flatMap(c =>
  RAW[c.id].trim().split('\n').map((line, i) => {
    const [en, ipa, uk, exEn, exUk, syn, ant] = line.split('|');
    return {
      id: `${c.id}-${i}`, en, ipa, uk, cat: c.id, level: c.level,
      ex: [exEn, exUk] as [string, string],
      syn: syn ? syn.split(',').map(s => s.trim()) : [],
      ant: ant ? ant.split(',').map(s => s.trim()) : [],
    };
  }),
);

export const wordById = (id: string) => WORDS.find(w => w.id === id);
export const catById = (id: string) => CATEGORIES.find(c => c.id === id);
