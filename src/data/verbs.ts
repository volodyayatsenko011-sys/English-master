// ===== VERB UNIVERSE · Неправильні дієслова =====
// Перший модуль «ENGLISH UNIVERSE». Зміст написаний для ENGLISH MASTER (не скопійований із наборів даних):
// форми дієслів — загальновідомі граматичні факти, звірені зі стандартними словниками англійської;
// транскрипція — британська (RP). Переклади зберігаються одразу трьома мовами (uk/ru/en),
// тож модуль не залежить від словників public/i18n і легко розширюється новими записами.

export type VerbLevel = 'A1' | 'A2' | 'B1' | 'B2';
export type VerbPattern = 'AAA' | 'ABA' | 'ABB' | 'ABC';
export interface L3 { uk: string; ru: string; en: string }

export interface IrregularVerb {
  id: string;
  base: string; past: string; pp: string; // варіанти через «/»: learnt/learned
  ipa: [string, string, string];
  level: VerbLevel;
  pattern: VerbPattern;
  mean: L3; // значення (en — коротке пояснення англійською)
  ex: { en: string; uk: string; ru: string }; // приклад із V2 або V3
}

type Row = [string, string, string, string, string, string, VerbLevel, string, string, string, string, string, string];
// [base, past, pp, ipaBase, ipaPast, ipaPP, level, uk, ru, en, exEn, exUk, exRu]
const ROWS: Row[] = [
  // ---------- A1: найчастіші ----------
  ['be', 'was/were', 'been', 'biː', 'wɒz/wɜː', 'biːn', 'A1', 'бути', 'быть', 'exist; be in a place or state', 'We were at home all evening.', 'Ми були вдома весь вечір.', 'Мы были дома весь вечер.'],
  ['have', 'had', 'had', 'hæv', 'hæd', 'hæd', 'A1', 'мати', 'иметь', 'own or possess', 'I had a dog when I was a child.', 'У мене був собака, коли я був дитиною.', 'У меня была собака, когда я был ребёнком.'],
  ['do', 'did', 'done', 'duː', 'dɪd', 'dʌn', 'A1', 'робити', 'делать', 'perform an action', 'Have you done your homework?', 'Ти зробив домашнє завдання?', 'Ты сделал домашнее задание?'],
  ['go', 'went', 'gone', 'ɡəʊ', 'went', 'ɡɒn', 'A1', 'іти, їхати', 'идти, ехать', 'move to another place', 'She went to Lviv last week.', 'Минулого тижня вона їздила до Львова.', 'На прошлой неделе она ездила во Львов.'],
  ['come', 'came', 'come', 'kʌm', 'keɪm', 'kʌm', 'A1', 'приходити', 'приходить', 'move towards the speaker', 'My parents came to see us on Sunday.', 'У неділю батьки приїхали до нас у гості.', 'В воскресенье родители приехали к нам в гости.'],
  ['get', 'got', 'got/gotten', 'ɡet', 'ɡɒt', 'ɡɒt/ˈɡɒtn', 'A1', 'отримувати, ставати', 'получать, становиться', 'receive; become; arrive', 'I got your message this morning.', 'Я отримав твоє повідомлення сьогодні зранку.', 'Я получил твоё сообщение сегодня утром.'],
  ['make', 'made', 'made', 'meɪk', 'meɪd', 'meɪd', 'A1', 'робити, створювати', 'делать, создавать', 'create or produce', 'Mum made a cake for my birthday.', 'Мама спекла торт на мій день народження.', 'Мама испекла торт на мой день рождения.'],
  ['say', 'said', 'said', 'seɪ', 'sed', 'sed', 'A1', 'казати', 'говорить, сказать', 'speak words', 'He said nothing about the meeting.', 'Він нічого не сказав про зустріч.', 'Он ничего не сказал о встрече.'],
  ['see', 'saw', 'seen', 'siː', 'sɔː', 'siːn', 'A1', 'бачити', 'видеть', 'notice with your eyes', 'Have you ever seen the sea?', 'Ти колись бачив море?', 'Ты когда-нибудь видел море?'],
  ['know', 'knew', 'known', 'nəʊ', 'njuː', 'nəʊn', 'A1', 'знати', 'знать', 'have information in your mind', 'I have known Olena for ten years.', 'Я знаю Олену десять років.', 'Я знаю Елену десять лет.'],
  ['take', 'took', 'taken', 'teɪk', 'tʊk', 'ˈteɪkən', 'A1', 'брати', 'брать', 'get hold of; carry; use', 'Someone has taken my umbrella!', 'Хтось узяв мою парасольку!', 'Кто-то взял мой зонт!'],
  ['give', 'gave', 'given', 'ɡɪv', 'ɡeɪv', 'ˈɡɪvn', 'A1', 'давати', 'давать', 'hand something to someone', 'My friend gave me a book.', 'Друг подарував мені книгу.', 'Друг подарил мне книгу.'],
  ['eat', 'ate', 'eaten', 'iːt', 'et/eɪt', 'ˈiːtn', 'A1', 'їсти', 'есть', 'take food into your mouth', 'We ate pizza for dinner.', 'На вечерю ми їли піцу.', 'На ужин мы ели пиццу.'],
  ['drink', 'drank', 'drunk', 'drɪŋk', 'dræŋk', 'drʌŋk', 'A1', 'пити', 'пить', 'take liquid into your mouth', 'I drank two cups of coffee.', 'Я випив дві чашки кави.', 'Я выпил две чашки кофе.'],
  ['write', 'wrote', 'written', 'raɪt', 'rəʊt', 'ˈrɪtn', 'A1', 'писати', 'писать', 'put words on paper or a screen', 'Shevchenko wrote this poem in 1845.', 'Шевченко написав цей вірш у 1845 році.', 'Шевченко написал это стихотворение в 1845 году.'],
  ['read', 'read', 'read', 'riːd', 'red', 'red', 'A1', 'читати', 'читать', 'look at words and understand them', 'I read the whole book in two days.', 'Я прочитав усю книгу за два дні.', 'Я прочитал всю книгу за два дня.'],
  ['speak', 'spoke', 'spoken', 'spiːk', 'spəʊk', 'ˈspəʊkən', 'A1', 'розмовляти', 'разговаривать', 'use your voice to say words', 'English is spoken all over the world.', 'Англійською розмовляють у всьому світі.', 'На английском говорят во всём мире.'],
  ['buy', 'bought', 'bought', 'baɪ', 'bɔːt', 'bɔːt', 'A1', 'купувати', 'покупать', 'get something by paying for it', 'We bought a new sofa last month.', 'Минулого місяця ми купили новий диван.', 'В прошлом месяце мы купили новый диван.'],
  ['sleep', 'slept', 'slept', 'sliːp', 'slept', 'slept', 'A1', 'спати', 'спать', 'rest with your eyes closed', 'I slept badly last night.', 'Минулої ночі я погано спав.', 'Прошлой ночью я плохо спал.'],
  ['sit', 'sat', 'sat', 'sɪt', 'sæt', 'sæt', 'A1', 'сидіти', 'сидеть', 'rest on a chair or seat', 'We sat by the window.', 'Ми сиділи біля вікна.', 'Мы сидели у окна.'],
  ['stand', 'stood', 'stood', 'stænd', 'stʊd', 'stʊd', 'A1', 'стояти', 'стоять', 'be on your feet', 'He stood at the bus stop for an hour.', 'Він годину стояв на зупинці.', 'Он час стоял на остановке.'],
  ['run', 'ran', 'run', 'rʌn', 'ræn', 'rʌn', 'A1', 'бігти', 'бегать, бежать', 'move fast on your feet', 'She ran five kilometres this morning.', 'Сьогодні зранку вона пробігла п’ять кілометрів.', 'Сегодня утром она пробежала пять километров.'],
  ['swim', 'swam', 'swum', 'swɪm', 'swæm', 'swʌm', 'A1', 'плавати', 'плавать', 'move through water', 'We swam in the sea every day.', 'Ми щодня плавали в морі.', 'Мы каждый день плавали в море.'],
  ['meet', 'met', 'met', 'miːt', 'met', 'met', 'A1', 'зустрічати, знайомитися', 'встречать, знакомиться', 'see someone and talk to them; get to know', 'I met my husband at university.', 'Я познайомилася з чоловіком в університеті.', 'Я познакомилась с мужем в университете.'],
  ['find', 'found', 'found', 'faɪnd', 'faʊnd', 'faʊnd', 'A1', 'знаходити', 'находить', 'discover something you were looking for', 'I found my keys under the sofa.', 'Я знайшов ключі під диваном.', 'Я нашёл ключи под диваном.'],
  ['think', 'thought', 'thought', 'θɪŋk', 'θɔːt', 'θɔːt', 'A1', 'думати', 'думать', 'use your mind; have an opinion', 'I thought the film was boring.', 'Мені здалося, що фільм нудний.', 'Мне показалось, что фильм скучный.'],
  ['tell', 'told', 'told', 'tel', 'təʊld', 'təʊld', 'A1', 'розповідати, казати комусь', 'рассказывать, сообщать', 'give information to someone', 'She told me a funny story.', 'Вона розповіла мені смішну історію.', 'Она рассказала мне смешную историю.'],
  ['begin', 'began', 'begun', 'bɪˈɡɪn', 'bɪˈɡæn', 'bɪˈɡʌn', 'A1', 'починати', 'начинать', 'start', 'The lesson has already begun.', 'Урок уже почався.', 'Урок уже начался.'],
  ['put', 'put', 'put', 'pʊt', 'pʊt', 'pʊt', 'A1', 'класти, ставити', 'класть, ставить', 'move something to a place', 'I put the milk in the fridge.', 'Я поставив молоко в холодильник.', 'Я поставил молоко в холодильник.'],
  ['cost', 'cost', 'cost', 'kɒst', 'kɒst', 'kɒst', 'A1', 'коштувати', 'стоить', 'have a price', 'The tickets cost 300 hryvnias.', 'Квитки коштували 300 гривень.', 'Билеты стоили 300 гривен.'],
  ['pay', 'paid', 'paid', 'peɪ', 'peɪd', 'peɪd', 'A1', 'платити', 'платить', 'give money for something', 'Who paid for dinner?', 'Хто заплатив за вечерю?', 'Кто заплатил за ужин?'],
  ['send', 'sent', 'sent', 'send', 'sent', 'sent', 'A1', 'надсилати', 'отправлять', 'make something go to another place', 'I have sent you an email.', 'Я надіслав тобі листа.', 'Я отправил тебе письмо.'],
  ['leave', 'left', 'left', 'liːv', 'left', 'left', 'A1', 'їхати, залишати', 'уезжать, оставлять', 'go away from; let something stay', 'The train left at 7:15.', 'Поїзд відійшов о 7:15.', 'Поезд ушёл в 7:15.'],
  ['feel', 'felt', 'felt', 'fiːl', 'felt', 'felt', 'A1', 'відчувати', 'чувствовать', 'experience an emotion or sensation', 'I felt tired after work.', 'Після роботи я почувався втомленим.', 'После работы я чувствовал себя уставшим.'],
  ['understand', 'understood', 'understood', 'ˌʌndəˈstænd', 'ˌʌndəˈstʊd', 'ˌʌndəˈstʊd', 'A1', 'розуміти', 'понимать', 'know the meaning of', 'I understood every word he said.', 'Я зрозумів кожне його слово.', 'Я понял каждое его слово.'],
  // ---------- A2 ----------
  ['bring', 'brought', 'brought', 'brɪŋ', 'brɔːt', 'brɔːt', 'A2', 'приносити', 'приносить', 'carry something to a place', 'She brought flowers to the party.', 'Вона принесла квіти на вечірку.', 'Она принесла цветы на вечеринку.'],
  ['build', 'built', 'built', 'bɪld', 'bɪlt', 'bɪlt', 'A2', 'будувати', 'строить', 'make a house or structure', 'This bridge was built in 1952.', 'Цей міст побудували в 1952 році.', 'Этот мост построили в 1952 году.'],
  ['catch', 'caught', 'caught', 'kætʃ', 'kɔːt', 'kɔːt', 'A2', 'ловити, встигнути', 'ловить, успеть', 'take hold of; get on a bus or train in time', 'We caught the last bus home.', 'Ми встигли на останній автобус додому.', 'Мы успели на последний автобус домой.'],
  ['choose', 'chose', 'chosen', 'tʃuːz', 'tʃəʊz', 'ˈtʃəʊzn', 'A2', 'обирати', 'выбирать', 'pick from several options', 'Have you chosen a dress yet?', 'Ти вже обрала сукню?', 'Ты уже выбрала платье?'],
  ['cut', 'cut', 'cut', 'kʌt', 'kʌt', 'kʌt', 'A2', 'різати', 'резать', 'divide with a knife or scissors', 'I cut my finger while cooking.', 'Я порізав палець, коли готував.', 'Я порезал палец, когда готовил.'],
  ['draw', 'drew', 'drawn', 'drɔː', 'druː', 'drɔːn', 'A2', 'малювати', 'рисовать', 'make a picture with a pencil or pen', 'My son drew a picture of our cat.', 'Мій син намалював нашого кота.', 'Мой сын нарисовал нашего кота.'],
  ['drive', 'drove', 'driven', 'draɪv', 'drəʊv', 'ˈdrɪvn', 'A2', 'керувати авто, їхати', 'водить, ехать', 'control a car', 'We drove to the mountains.', 'Ми поїхали в гори машиною.', 'Мы поехали в горы на машине.'],
  ['fall', 'fell', 'fallen', 'fɔːl', 'fel', 'ˈfɔːlən', 'A2', 'падати', 'падать', 'drop down to the ground', 'He fell off his bike.', 'Він упав із велосипеда.', 'Он упал с велосипеда.'],
  ['fly', 'flew', 'flown', 'flaɪ', 'fluː', 'fləʊn', 'A2', 'літати', 'летать', 'travel through the air', 'We flew to Warsaw last summer.', 'Минулого літа ми летіли до Варшави.', 'Прошлым летом мы летели в Варшаву.'],
  ['forget', 'forgot', 'forgotten', 'fəˈɡet', 'fəˈɡɒt', 'fəˈɡɒtn', 'A2', 'забувати', 'забывать', 'not remember', 'I’ve forgotten his name.', 'Я забув, як його звати.', 'Я забыл, как его зовут.'],
  ['grow', 'grew', 'grown', 'ɡrəʊ', 'ɡruː', 'ɡrəʊn', 'A2', 'рости, вирощувати', 'расти, выращивать', 'become bigger; make plants develop', 'I grew up in a small village.', 'Я виріс у маленькому селі.', 'Я вырос в маленькой деревне.'],
  ['hear', 'heard', 'heard', 'hɪə', 'hɜːd', 'hɜːd', 'A2', 'чути', 'слышать', 'notice sounds with your ears', 'Have you heard the news?', 'Ти чув новини?', 'Ты слышал новости?'],
  ['hold', 'held', 'held', 'həʊld', 'held', 'held', 'A2', 'тримати; проводити (захід)', 'держать; проводить (мероприятие)', 'have in your hands; organise an event', 'The meeting was held online.', 'Зустріч провели онлайн.', 'Встречу провели онлайн.'],
  ['keep', 'kept', 'kept', 'kiːp', 'kept', 'kept', 'A2', 'зберігати, тримати', 'хранить, держать', 'continue to have; store', 'She kept all his letters.', 'Вона зберегла всі його листи.', 'Она сохранила все его письма.'],
  ['lose', 'lost', 'lost', 'luːz', 'lɒst', 'lɒst', 'A2', 'губити, програвати', 'терять, проигрывать', 'stop having; not win', 'Our team lost the match 1:2.', 'Наша команда програла матч 1:2.', 'Наша команда проиграла матч 1:2.'],
  ['mean', 'meant', 'meant', 'miːn', 'ment', 'ment', 'A2', 'означати, мати на увазі', 'значить, иметь в виду', 'have a meaning; intend', 'Sorry, I meant Tuesday, not Thursday.', 'Вибач, я мав на увазі вівторок, а не четвер.', 'Прости, я имел в виду вторник, а не четверг.'],
  ['ride', 'rode', 'ridden', 'raɪd', 'rəʊd', 'ˈrɪdn', 'A2', 'їздити верхи / на велосипеді', 'ездить верхом / на велосипеде', 'travel on a horse, bike or motorbike', 'Have you ever ridden a horse?', 'Ти колись їздив верхи?', 'Ты когда-нибудь ездил верхом?'],
  ['ring', 'rang', 'rung', 'rɪŋ', 'ræŋ', 'rʌŋ', 'A2', 'дзвонити', 'звонить', 'make a bell or phone sound; phone', 'The phone rang twice.', 'Телефон задзвонив двічі.', 'Телефон зазвонил дважды.'],
  ['sell', 'sold', 'sold', 'sel', 'səʊld', 'səʊld', 'A2', 'продавати', 'продавать', 'give something for money', 'They sold their old car.', 'Вони продали свою стару машину.', 'Они продали свою старую машину.'],
  ['sing', 'sang', 'sung', 'sɪŋ', 'sæŋ', 'sʌŋ', 'A2', 'співати', 'петь', 'make music with your voice', 'We sang songs around the fire.', 'Ми співали пісні біля вогнища.', 'Мы пели песни у костра.'],
  ['spend', 'spent', 'spent', 'spend', 'spent', 'spent', 'A2', 'витрачати; проводити (час)', 'тратить; проводить (время)', 'use money or time', 'I spent the weekend with my family.', 'Я провів вихідні з родиною.', 'Я провёл выходные с семьёй.'],
  ['steal', 'stole', 'stolen', 'stiːl', 'stəʊl', 'ˈstəʊlən', 'A2', 'красти', 'красть', 'take something that is not yours', 'My bike was stolen yesterday.', 'Учора в мене вкрали велосипед.', 'Вчера у меня украли велосипед.'],
  ['teach', 'taught', 'taught', 'tiːtʃ', 'tɔːt', 'tɔːt', 'A2', 'навчати, викладати', 'учить, преподавать', 'help someone learn', 'My grandmother taught me to cook.', 'Бабуся навчила мене готувати.', 'Бабушка научила меня готовить.'],
  ['throw', 'threw', 'thrown', 'θrəʊ', 'θruː', 'θrəʊn', 'A2', 'кидати', 'бросать', 'send something through the air with your hand', 'He threw the ball to his dog.', 'Він кинув м’яч своєму собаці.', 'Он бросил мяч своей собаке.'],
  ['wake', 'woke', 'woken', 'weɪk', 'wəʊk', 'ˈwəʊkən', 'A2', 'прокидатися, будити', 'просыпаться, будить', 'stop sleeping', 'The noise woke me up at 5.', 'Шум розбудив мене о п’ятій.', 'Шум разбудил меня в пять.'],
  ['wear', 'wore', 'worn', 'weə', 'wɔː', 'wɔːn', 'A2', 'носити (одяг)', 'носить (одежду)', 'have clothes on your body', 'She wore a red dress to the wedding.', 'На весілля вона вдягла червону сукню.', 'На свадьбу она надела красное платье.'],
  ['win', 'won', 'won', 'wɪn', 'wʌn', 'wʌn', 'A2', 'перемагати, вигравати', 'побеждать, выигрывать', 'be first in a game or competition', 'Ukraine won the Eurovision Song Contest in 2022.', 'Україна перемогла на Євробаченні у 2022 році.', 'Украина победила на Евровидении в 2022 году.'],
  ['break', 'broke', 'broken', 'breɪk', 'brəʊk', 'ˈbrəʊkən', 'A2', 'ламати, розбивати', 'ломать, разбивать', 'damage something so it is in pieces', 'I’ve broken my glasses.', 'Я розбив окуляри.', 'Я разбил очки.'],
  ['forgive', 'forgave', 'forgiven', 'fəˈɡɪv', 'fəˈɡeɪv', 'fəˈɡɪvn', 'A2', 'пробачати', 'прощать', 'stop being angry with someone', 'She forgave him for being late.', 'Вона пробачила йому запізнення.', 'Она простила ему опоздание.'],
  ['hide', 'hid', 'hidden', 'haɪd', 'hɪd', 'ˈhɪdn', 'A2', 'ховати(ся)', 'прятать(ся)', 'put or keep out of sight', 'The children hid behind the door.', 'Діти сховалися за дверима.', 'Дети спрятались за дверью.'],
  ['let', 'let', 'let', 'let', 'let', 'let', 'A2', 'дозволяти', 'позволять', 'allow', 'My parents let me stay up late.', 'Батьки дозволили мені не лягати допізна.', 'Родители разрешили мне не ложиться допоздна.'],
  ['lend', 'lent', 'lent', 'lend', 'lent', 'lent', 'A2', 'позичати (комусь)', 'одалживать (кому-то)', 'give something for a short time', 'Can you lend me 100 hryvnias? — I lent you money last week!', 'Позичиш мені 100 гривень? — Я позичав тобі гроші минулого тижня!', 'Одолжишь мне 100 гривен? — Я одалживал тебе деньги на прошлой неделе!'],
  ['shut', 'shut', 'shut', 'ʃʌt', 'ʃʌt', 'ʃʌt', 'A2', 'зачиняти', 'закрывать', 'close', 'He shut the door quietly.', 'Він тихо зачинив двері.', 'Он тихо закрыл дверь.'],
  ['hurt', 'hurt', 'hurt', 'hɜːt', 'hɜːt', 'hɜːt', 'A2', 'поранити, боліти', 'ранить, болеть', 'cause pain; feel pain', 'I hurt my back playing football.', 'Я пошкодив спину, граючи у футбол.', 'Я повредил спину, играя в футбол.'],
  ['become', 'became', 'become', 'bɪˈkʌm', 'bɪˈkeɪm', 'bɪˈkʌm', 'A2', 'ставати', 'становиться', 'begin to be', 'She became a doctor at 26.', 'Вона стала лікаркою у 26 років.', 'Она стала врачом в 26 лет.'],
  ['learn', 'learnt/learned', 'learnt/learned', 'lɜːn', 'lɜːnt/lɜːnd', 'lɜːnt/lɜːnd', 'A2', 'вчити, дізнаватися', 'учить, узнавать', 'gain knowledge or a skill', 'I learnt to swim when I was five.', 'Я навчився плавати у п’ять років.', 'Я научился плавать в пять лет.'],
  ['dream', 'dreamt/dreamed', 'dreamt/dreamed', 'driːm', 'dremt/driːmd', 'dremt/driːmd', 'A2', 'мріяти, бачити сон', 'мечтать, видеть сон', 'have images in your mind while asleep; wish for', 'Last night I dreamt about the sea.', 'Минулої ночі мені снилося море.', 'Прошлой ночью мне снилось море.'],
  ['show', 'showed', 'shown', 'ʃəʊ', 'ʃəʊd', 'ʃəʊn', 'A2', 'показувати', 'показывать', 'let someone see', 'Have I shown you my photos?', 'Я показував тобі свої фото?', 'Я показывал тебе свои фото?'],
  // ---------- B1 ----------
  ['bite', 'bit', 'bitten', 'baɪt', 'bɪt', 'ˈbɪtn', 'B1', 'кусати', 'кусать', 'cut with your teeth', 'I was bitten by a mosquito.', 'Мене вкусив комар.', 'Меня укусил комар.'],
  ['blow', 'blew', 'blown', 'bləʊ', 'bluː', 'bləʊn', 'B1', 'дути', 'дуть', 'move air', 'The wind blew all night.', 'Вітер дув цілу ніч.', 'Ветер дул всю ночь.'],
  ['burn', 'burnt/burned', 'burnt/burned', 'bɜːn', 'bɜːnt/bɜːnd', 'bɜːnt/bɜːnd', 'B1', 'палити, горіти', 'жечь, гореть', 'be damaged by fire or heat', 'I burnt the toast again.', 'Я знову спалив тости.', 'Я снова сжёг тосты.'],
  ['deal', 'dealt', 'dealt', 'diːl', 'delt', 'delt', 'B1', 'мати справу, вирішувати', 'иметь дело, решать', 'take action to solve something (with "with")', 'The manager dealt with the complaint quickly.', 'Менеджер швидко розібрався зі скаргою.', 'Менеджер быстро разобрался с жалобой.'],
  ['dig', 'dug', 'dug', 'dɪɡ', 'dʌɡ', 'dʌɡ', 'B1', 'копати', 'копать', 'make a hole in the ground', 'The dog dug a hole in the garden.', 'Собака викопав яму в саду.', 'Собака выкопала яму в саду.'],
  ['feed', 'fed', 'fed', 'fiːd', 'fed', 'fed', 'B1', 'годувати', 'кормить', 'give food to', 'Have you fed the cat?', 'Ти нагодував кота?', 'Ты покормил кота?'],
  ['fight', 'fought', 'fought', 'faɪt', 'fɔːt', 'fɔːt', 'B1', 'битися, боротися', 'драться, бороться', 'use force against someone; struggle', 'They fought for their freedom.', 'Вони боролися за свою свободу.', 'Они боролись за свою свободу.'],
  ['forbid', 'forbade', 'forbidden', 'fəˈbɪd', 'fəˈbæd', 'fəˈbɪdn', 'B1', 'забороняти', 'запрещать', 'say that something is not allowed', 'Smoking is forbidden here.', 'Тут палити заборонено.', 'Здесь курить запрещено.'],
  ['freeze', 'froze', 'frozen', 'friːz', 'frəʊz', 'ˈfrəʊzn', 'B1', 'замерзати, заморожувати', 'замерзать, замораживать', 'become ice; make very cold', 'The lake froze in January.', 'Озеро замерзло в січні.', 'Озеро замёрзло в январе.'],
  ['hang', 'hung', 'hung', 'hæŋ', 'hʌŋ', 'hʌŋ', 'B1', 'вішати, висіти', 'вешать, висеть', 'attach from above', 'We hung the picture above the sofa.', 'Ми повісили картину над диваном.', 'Мы повесили картину над диваном.'],
  ['lay', 'laid', 'laid', 'leɪ', 'leɪd', 'leɪd', 'B1', 'класти; накривати (на стіл)', 'класть; накрывать (на стол)', 'put something down carefully', 'She laid the table for six people.', 'Вона накрила стіл на шістьох.', 'Она накрыла стол на шестерых.'],
  ['lead', 'led', 'led', 'liːd', 'led', 'led', 'B1', 'вести, очолювати', 'вести, возглавлять', 'show the way; be in charge', 'She led the team for five years.', 'Вона очолювала команду п’ять років.', 'Она возглавляла команду пять лет.'],
  ['lie', 'lay', 'lain', 'laɪ', 'leɪ', 'leɪn', 'B1', 'лежати', 'лежать', 'be in a flat position', 'He lay on the beach all day.', 'Він цілий день пролежав на пляжі.', 'Он весь день пролежал на пляже.'],
  ['light', 'lit', 'lit', 'laɪt', 'lɪt', 'lɪt', 'B1', 'запалювати', 'зажигать', 'make something start to burn', 'We lit candles on the cake.', 'Ми запалили свічки на торті.', 'Мы зажгли свечи на торте.'],
  ['quit', 'quit', 'quit', 'kwɪt', 'kwɪt', 'kwɪt', 'B1', 'кидати, звільнятися', 'бросать, увольняться', 'stop doing; leave a job', 'He quit his job to travel.', 'Він звільнився, щоб подорожувати.', 'Он уволился, чтобы путешествовать.'],
  ['rise', 'rose', 'risen', 'raɪz', 'rəʊz', 'ˈrɪzn', 'B1', 'підніматися, сходити (про сонце)', 'подниматься, всходить (о солнце)', 'go up', 'Prices have risen by 10%.', 'Ціни зросли на 10%.', 'Цены выросли на 10%.'],
  ['seek', 'sought', 'sought', 'siːk', 'sɔːt', 'sɔːt', 'B1', 'шукати (формально)', 'искать (формально)', 'try to find or get (formal)', 'They sought advice from a lawyer.', 'Вони звернулися по пораду до юриста.', 'Они обратились за советом к юристу.'],
  ['set', 'set', 'set', 'set', 'set', 'set', 'B1', 'встановлювати; сідати (про сонце)', 'устанавливать; садиться (о солнце)', 'put in position; fix', 'I set my alarm for 6 a.m.', 'Я поставив будильник на шосту ранку.', 'Я поставил будильник на шесть утра.'],
  ['shake', 'shook', 'shaken', 'ʃeɪk', 'ʃʊk', 'ˈʃeɪkən', 'B1', 'трусити, тиснути (руку)', 'трясти, пожимать (руку)', 'move quickly up and down', 'They shook hands after the meeting.', 'Після зустрічі вони потиснули руки.', 'После встречи они пожали руки.'],
  ['shine', 'shone', 'shone', 'ʃaɪn', 'ʃɒn', 'ʃɒn', 'B1', 'світити, сяяти', 'светить, сиять', 'give out bright light', 'The sun shone all day.', 'Сонце світило весь день.', 'Солнце светило весь день.'],
  ['shoot', 'shot', 'shot', 'ʃuːt', 'ʃɒt', 'ʃɒt', 'B1', 'стріляти; знімати (фільм)', 'стрелять; снимать (фильм)', 'fire a weapon; film', 'The film was shot in Kyiv.', 'Фільм знімали в Києві.', 'Фильм снимали в Киеве.'],
  ['sink', 'sank', 'sunk', 'sɪŋk', 'sæŋk', 'sʌŋk', 'B1', 'тонути', 'тонуть', 'go down below water', 'The Titanic sank in 1912.', 'Титанік затонув у 1912 році.', 'Титаник затонул в 1912 году.'],
  ['spread', 'spread', 'spread', 'spred', 'spred', 'spred', 'B1', 'поширювати(ся), намазувати', 'распространять(ся), намазывать', 'cover a larger area; open out', 'The news spread quickly.', 'Новина швидко поширилася.', 'Новость быстро распространилась.'],
  ['stick', 'stuck', 'stuck', 'stɪk', 'stʌk', 'stʌk', 'B1', 'приклеювати; застрягати', 'приклеивать; застревать', 'fix with glue; be unable to move', 'We got stuck in traffic.', 'Ми застрягли в заторі.', 'Мы застряли в пробке.'],
  ['strike', 'struck', 'struck', 'straɪk', 'strʌk', 'strʌk', 'B1', 'вдаряти; спадати на думку', 'ударять; приходить в голову', 'hit; suddenly come into your mind', 'It struck me that he was lying.', 'Мені спало на думку, що він бреше.', 'Мне пришло в голову, что он лжёт.'],
  ['swear', 'swore', 'sworn', 'sweə', 'swɔː', 'swɔːn', 'B1', 'присягати; лаятися', 'клясться; ругаться', 'promise seriously; use rude words', 'He swore he would never do it again.', 'Він поклявся, що більше ніколи так не зробить.', 'Он поклялся, что больше никогда так не сделает.'],
  ['tear', 'tore', 'torn', 'teə', 'tɔː', 'tɔːn', 'B1', 'рвати', 'рвать', 'pull into pieces', 'I tore my jeans on a nail.', 'Я порвав джинси об цвях.', 'Я порвал джинсы о гвоздь.'],
  ['bend', 'bent', 'bent', 'bend', 'bent', 'bent', 'B1', 'згинати, нахилятися', 'сгибать, наклоняться', 'make or become curved', 'He bent down to tie his shoes.', 'Він нахилився, щоб зав’язати шнурки.', 'Он наклонился, чтобы завязать шнурки.'],
  ['bet', 'bet', 'bet', 'bet', 'bet', 'bet', 'B1', 'робити ставку, закладатися', 'делать ставку, спорить', 'risk money on a result', 'He bet all his savings on one horse.', 'Він поставив усі заощадження на одного коня.', 'Он поставил все сбережения на одну лошадь.'],
  ['bind', 'bound', 'bound', 'baɪnd', 'baʊnd', 'baʊnd', 'B1', 'зв’язувати, зобов’язувати', 'связывать, обязывать', 'tie tightly; force by law or promise', 'Both sides are bound by the contract.', 'Обидві сторони зобов’язані договором.', 'Обе стороны связаны договором.'],
  ['flee', 'fled', 'fled', 'fliː', 'fled', 'fled', 'B1', 'тікати (від небезпеки)', 'бежать (от опасности)', 'escape from danger', 'Many families fled the war.', 'Багато родин утекли від війни.', 'Многие семьи бежали от войны.'],
  ['forecast', 'forecast', 'forecast', 'ˈfɔːkɑːst', 'ˈfɔːkɑːst', 'ˈfɔːkɑːst', 'B1', 'прогнозувати', 'прогнозировать', 'say what will happen', 'Rain is forecast for tomorrow.', 'На завтра прогнозують дощ.', 'На завтра прогнозируют дождь.'],
  ['overcome', 'overcame', 'overcome', 'ˌəʊvəˈkʌm', 'ˌəʊvəˈkeɪm', 'ˌəʊvəˈkʌm', 'B1', 'долати', 'преодолевать', 'succeed in dealing with a problem', 'She overcame her fear of flying.', 'Вона подолала страх перед польотами.', 'Она преодолела страх перед полётами.'],
  ['upset', 'upset', 'upset', 'ʌpˈset', 'ʌpˈset', 'ʌpˈset', 'B1', 'засмучувати', 'расстраивать', 'make someone unhappy or worried', 'His words really upset me.', 'Його слова мене дуже засмутили.', 'Его слова меня очень расстроили.'],
  ['withdraw', 'withdrew', 'withdrawn', 'wɪðˈdrɔː', 'wɪðˈdruː', 'wɪðˈdrɔːn', 'B1', 'знімати (гроші), відкликати', 'снимать (деньги), отзывать', 'take money from a bank; take back', 'I withdrew some cash from the ATM.', 'Я зняв трохи готівки в банкоматі.', 'Я снял немного наличных в банкомате.'],
  ['hit', 'hit', 'hit', 'hɪt', 'hɪt', 'hɪt', 'B1', 'вдаряти, влучати', 'ударять, попадать', 'touch with force', 'The ball hit the window.', 'М’яч влучив у вікно.', 'Мяч попал в окно.'],
  ['smell', 'smelt/smelled', 'smelt/smelled', 'smel', 'smelt/smeld', 'smelt/smeld', 'B1', 'пахнути, нюхати', 'пахнуть, нюхать', 'notice or have a smell', 'The kitchen smelt of fresh bread.', 'На кухні пахло свіжим хлібом.', 'На кухне пахло свежим хлебом.'],
  ['spell', 'spelt/spelled', 'spelt/spelled', 'spel', 'spelt/speld', 'spelt/speld', 'B1', 'писати по буквах', 'произносить по буквам', 'say or write the letters of a word', 'You spelt my name wrong.', 'Ти неправильно написав моє ім’я.', 'Ты неправильно написал моё имя.'],
  ['spill', 'spilt/spilled', 'spilt/spilled', 'spɪl', 'spɪlt/spɪld', 'spɪlt/spɪld', 'B1', 'проливати', 'проливать', 'let liquid fall out by accident', 'I spilt coffee on my laptop.', 'Я пролив каву на ноутбук.', 'Я пролил кофе на ноутбук.'],
  // ---------- B2 ----------
  ['arise', 'arose', 'arisen', 'əˈraɪz', 'əˈrəʊz', 'əˈrɪzn', 'B2', 'виникати', 'возникать', 'begin to exist (problems, questions)', 'A new problem has arisen.', 'Виникла нова проблема.', 'Возникла новая проблема.'],
  ['bear', 'bore', 'born/borne', 'beə', 'bɔː', 'bɔːn', 'B2', 'терпіти; народжувати', 'терпеть; рождать', 'accept something unpleasant; give birth', 'I was born in 1998. · She couldn’t bear the noise.', 'Я народився в 1998 році. · Вона не могла терпіти шум.', 'Я родился в 1998 году. · Она не могла терпеть шум.'],
  ['beat', 'beat', 'beaten', 'biːt', 'biːt', 'ˈbiːtn', 'B2', 'бити, перемагати', 'бить, побеждать', 'hit repeatedly; defeat', 'Our team has never been beaten at home.', 'Нашу команду ніколи не перемагали вдома.', 'Нашу команду никогда не побеждали дома.'],
  ['breed', 'bred', 'bred', 'briːd', 'bred', 'bred', 'B2', 'розводити (тварин)', 'разводить (животных)', 'keep animals to produce young ones', 'These horses are bred in Ukraine.', 'Цих коней розводять в Україні.', 'Этих лошадей разводят в Украине.'],
  ['broadcast', 'broadcast', 'broadcast', 'ˈbrɔːdkɑːst', 'ˈbrɔːdkɑːst', 'ˈbrɔːdkɑːst', 'B2', 'транслювати', 'транслировать', 'send out on TV or radio', 'The match was broadcast live.', 'Матч транслювали наживо.', 'Матч транслировали в прямом эфире.'],
  ['cling', 'clung', 'clung', 'klɪŋ', 'klʌŋ', 'klʌŋ', 'B2', 'чіплятися', 'цепляться', 'hold on tightly', 'The child clung to her mother.', 'Дитина міцно вчепилася в маму.', 'Ребёнок крепко вцепился в маму.'],
  ['creep', 'crept', 'crept', 'kriːp', 'krept', 'krept', 'B2', 'підкрадатися, повзти', 'подкрадываться, ползти', 'move slowly and quietly', 'The cat crept towards the bird.', 'Кіт підкрадався до пташки.', 'Кот подкрадывался к птице.'],
  ['grind', 'ground', 'ground', 'ɡraɪnd', 'ɡraʊnd', 'ɡraʊnd', 'B2', 'молоти', 'молоть', 'break into small pieces or powder', 'Freshly ground coffee smells wonderful.', 'Свіжозмелена кава пахне чудово.', 'Свежемолотый кофе пахнет чудесно.'],
  ['leap', 'leapt/leaped', 'leapt/leaped', 'liːp', 'lept/liːpt', 'lept/liːpt', 'B2', 'стрибати', 'прыгать', 'jump high or far', 'The deer leapt over the fence.', 'Олень перестрибнув через паркан.', 'Олень перепрыгнул через забор.'],
  ['mislead', 'misled', 'misled', 'ˌmɪsˈliːd', 'ˌmɪsˈled', 'ˌmɪsˈled', 'B2', 'вводити в оману', 'вводить в заблуждение', 'make someone believe something false', 'The advert misled customers.', 'Реклама ввела покупців в оману.', 'Реклама ввела покупателей в заблуждение.'],
  ['oversee', 'oversaw', 'overseen', 'ˌəʊvəˈsiː', 'ˌəʊvəˈsɔː', 'ˌəʊvəˈsiːn', 'B2', 'наглядати, керувати', 'надзирать, руководить', 'watch and direct work', 'She oversaw the whole project.', 'Вона керувала всім проєктом.', 'Она руководила всем проектом.'],
  ['sew', 'sewed', 'sewn/sewed', 'səʊ', 'səʊd', 'səʊn/səʊd', 'B2', 'шити', 'шить', 'join cloth with a needle and thread', 'My grandmother sewed this shirt by hand.', 'Бабуся пошила цю сорочку вручну.', 'Бабушка сшила эту рубашку вручную.'],
  ['shrink', 'shrank', 'shrunk', 'ʃrɪŋk', 'ʃræŋk', 'ʃrʌŋk', 'B2', 'зменшуватися, сідати (про тканину)', 'уменьшаться, садиться (о ткани)', 'become smaller', 'My sweater shrank in the wash.', 'Мій светр сів після прання.', 'Мой свитер сел после стирки.'],
  ['slide', 'slid', 'slid', 'slaɪd', 'slɪd', 'slɪd', 'B2', 'ковзати', 'скользить', 'move smoothly over a surface', 'The book slid off the table.', 'Книжка зісковзнула зі столу.', 'Книга соскользнула со стола.'],
  ['sow', 'sowed', 'sown/sowed', 'səʊ', 'səʊd', 'səʊn/səʊd', 'B2', 'сіяти', 'сеять', 'put seeds in the ground', 'The wheat was sown in autumn.', 'Пшеницю посіяли восени.', 'Пшеницу посеяли осенью.'],
  ['spin', 'spun', 'spun', 'spɪn', 'spʌn', 'spʌn', 'B2', 'крутити(ся), прясти', 'крутить(ся), прясть', 'turn round quickly', 'The car spun on the ice.', 'Машину закрутило на льоду.', 'Машину закрутило на льду.'],
  ['split', 'split', 'split', 'splɪt', 'splɪt', 'splɪt', 'B2', 'розділяти, розколювати', 'разделять, раскалывать', 'divide into parts', 'We split the bill between four of us.', 'Ми розділили рахунок на чотирьох.', 'Мы разделили счёт на четверых.'],
  ['stride', 'strode', 'stridden', 'straɪd', 'strəʊd', 'ˈstrɪdn', 'B2', 'крокувати', 'шагать', 'walk with long steps', 'He strode into the room.', 'Він рішуче увійшов до кімнати.', 'Он решительно вошёл в комнату.'],
  ['sweep', 'swept', 'swept', 'swiːp', 'swept', 'swept', 'B2', 'підмітати; охоплювати', 'подметать; охватывать', 'clean with a brush; move quickly over an area', 'A wave of protests swept the country.', 'Хвиля протестів охопила країну.', 'Волна протестов охватила страну.'],
  ['tread', 'trod', 'trodden', 'tred', 'trɒd', 'ˈtrɒdn', 'B2', 'ступати', 'ступать', 'put your foot on something', 'Someone trod on my foot in the metro.', 'Хтось наступив мені на ногу в метро.', 'Кто-то наступил мне на ногу в метро.'],
  ['undertake', 'undertook', 'undertaken', 'ˌʌndəˈteɪk', 'ˌʌndəˈtʊk', 'ˌʌndəˈteɪkən', 'B2', 'братися за, здійснювати', 'браться за, предпринимать', 'agree to do; start a task', 'The university undertook a major study.', 'Університет провів масштабне дослідження.', 'Университет провёл масштабное исследование.'],
  ['weep', 'wept', 'wept', 'wiːp', 'wept', 'wept', 'B2', 'плакати (книжне)', 'плакать (книжное)', 'cry (literary)', 'She wept when she heard the news.', 'Вона заплакала, почувши новину.', 'Она заплакала, услышав новость.'],
  ['wind', 'wound', 'wound', 'waɪnd', 'waʊnd', 'waʊnd', 'B2', 'звиватися; заводити (годинник)', 'извиваться; заводить (часы)', 'turn or twist; make a clock work', 'The road wound through the mountains.', 'Дорога звивалася горами.', 'Дорога извивалась по горам.'],
  ['wring', 'wrung', 'wrung', 'rɪŋ', 'rʌŋ', 'rʌŋ', 'B2', 'викручувати, вижимати', 'выкручивать, выжимать', 'twist to remove water', 'She wrung out the wet towel.', 'Вона викрутила мокрий рушник.', 'Она выжала мокрое полотенце.'],
  ['foresee', 'foresaw', 'foreseen', 'fɔːˈsiː', 'fɔːˈsɔː', 'fɔːˈsiːn', 'B2', 'передбачати', 'предвидеть', 'know that something will happen', 'Nobody foresaw the crisis.', 'Ніхто не передбачив кризу.', 'Никто не предвидел кризис.'],
  ['withstand', 'withstood', 'withstood', 'wɪðˈstænd', 'wɪðˈstʊd', 'wɪðˈstʊd', 'B2', 'витримувати', 'выдерживать', 'not be damaged by; resist', 'The building withstood the earthquake.', 'Будівля витримала землетрус.', 'Здание выдержало землетрясение.'],
];

const patternOf = (b: string, p: string, pp: string): VerbPattern => {
  const [B, P, PP] = [b, p.split('/')[0], pp.split('/')[0]];
  if (B === P && P === PP) return 'AAA';
  if (P === PP) return 'ABB';
  if (B === PP) return 'ABA';
  return 'ABC';
};

export const VERBS: IrregularVerb[] = ROWS.map(r => ({
  id: r[0].replace(/\s+/g, '-'),
  base: r[0], past: r[1], pp: r[2],
  ipa: [r[3], r[4], r[5]],
  level: r[6],
  pattern: patternOf(r[0], r[1], r[2]),
  mean: { uk: r[7], ru: r[8], en: r[9] },
  ex: { en: r[10], uk: r[11], ru: r[12] },
}));

export const verbById = (id: string) => VERBS.find(v => v.id === id);
export const VERB_LEVELS: VerbLevel[] = ['A1', 'A2', 'B1', 'B2'];
export const PATTERNS: VerbPattern[] = ['AAA', 'ABB', 'ABA', 'ABC'];
/** Усі правильні варіанти форми: «learnt/learned» → ['learnt', 'learned']. */
export const variants = (f: string) => f.split('/').map(s => s.trim());

// ---------- Теорія модуля (3 мови) ----------
export interface TheoryBlock { title: L3; body: L3; examples?: { en: string; uk: string; ru: string }[] }
export const VERB_THEORY: TheoryBlock[] = [
  {
    title: { uk: 'Три форми дієслова', ru: 'Три формы глагола', en: 'The three verb forms' },
    body: {
      uk: 'Кожне англійське дієслово має три основні форми: V1 — початкова (go), V2 — Past Simple (went), V3 — дієприкметник минулого часу, Past Participle (gone). Правильні дієслова утворюють V2 і V3 однаково — закінченням -ed (work → worked → worked). Неправильні мають власні форми, які треба запам’ятати. Їх лише близько 200, але саме вони — найчастіші слова мови.',
      ru: 'У каждого английского глагола три основные формы: V1 — начальная (go), V2 — Past Simple (went), V3 — причастие прошедшего времени, Past Participle (gone). Правильные глаголы образуют V2 и V3 одинаково — окончанием -ed (work → worked → worked). У неправильных свои формы, их нужно запомнить. Их всего около 200, но именно они — самые частые слова языка.',
      en: 'Every English verb has three main forms: V1 — the base form (go), V2 — Past Simple (went), V3 — the past participle (gone). Regular verbs make V2 and V3 the same way, with -ed (work → worked → worked). Irregular verbs have their own forms, which you have to learn. There are only about 200 of them, but they are the most frequent words in the language.',
    },
  },
  {
    title: { uk: 'Де потрібна V2, а де V3', ru: 'Где нужна V2, а где V3', en: 'When to use V2 and when to use V3' },
    body: {
      uk: 'V2 вживається сама, без допоміжного дієслова, лише в стверджувальних реченнях Past Simple: I went home. У запитаннях і запереченнях Past Simple працює did, а дієслово повертається до V1: Did you go? I didn’t go.\n\nV3 ніколи не стоїть сама — завжди після допоміжного: have/has/had (Perfect: I have gone, She had left) або be (пасив: The house was built in 1900). Також V3 — це прикметник: a broken cup, a written test.',
      ru: 'V2 употребляется сама, без вспомогательного глагола, только в утвердительных предложениях Past Simple: I went home. В вопросах и отрицаниях Past Simple работает did, а глагол возвращается к V1: Did you go? I didn’t go.\n\nV3 никогда не стоит одна — всегда после вспомогательного: have/has/had (Perfect: I have gone, She had left) или be (пассив: The house was built in 1900). Ещё V3 — это прилагательное: a broken cup, a written test.',
      en: 'V2 is used on its own, with no auxiliary, only in positive Past Simple sentences: I went home. Questions and negatives in Past Simple use did, and the verb goes back to V1: Did you go? I didn’t go.\n\nV3 never stands alone — it always follows an auxiliary: have/has/had (Perfect: I have gone, She had left) or be (passive: The house was built in 1900). V3 also works as an adjective: a broken cup, a written test.',
    },
    examples: [
      { en: 'I saw him yesterday.', uk: 'Я бачив його вчора. (V2, Past Simple)', ru: 'Я видел его вчера. (V2, Past Simple)' },
      { en: 'I have seen this film twice.', uk: 'Я бачив цей фільм двічі. (have + V3)', ru: 'Я видел этот фильм дважды. (have + V3)' },
      { en: 'The window was broken by the wind.', uk: 'Вікно розбив вітер. (was + V3, пасив)', ru: 'Окно разбил ветер. (was + V3, пассив)' },
    ],
  },
  {
    title: { uk: 'Чотири групи: як учити легше', ru: 'Четыре группы: как учить легче', en: 'Four groups: an easier way to learn' },
    body: {
      uk: 'Неправильні дієслова зручно вчити групами за тим, як змінюються форми:\n• AAA — усі три однакові: cut – cut – cut, put, let, cost, hit, shut.\n• ABB — V2 і V3 однакові: buy – bought – bought, think, teach, find, keep, sleep. Найбільша група.\n• ABA — V3 збігається з V1: come – came – come, run – ran – run, become.\n• ABC — усі три різні: go – went – gone, write – wrote – written, sing – sang – sung.\n\nУсередині груп є «рими»: sing–sang–sung, ring–rang–rung, drink–drank–drunk; think–thought, buy–bought, bring–brought, fight–fought; teach–taught, catch–caught.',
      ru: 'Неправильные глаголы удобно учить группами по тому, как меняются формы:\n• AAA — все три одинаковы: cut – cut – cut, put, let, cost, hit, shut.\n• ABB — V2 и V3 одинаковы: buy – bought – bought, think, teach, find, keep, sleep. Самая большая группа.\n• ABA — V3 совпадает с V1: come – came – come, run – ran – run, become.\n• ABC — все три разные: go – went – gone, write – wrote – written, sing – sang – sung.\n\nВнутри групп есть «рифмы»: sing–sang–sung, ring–rang–rung, drink–drank–drunk; think–thought, buy–bought, bring–brought, fight–fought; teach–taught, catch–caught.',
      en: 'Irregular verbs are easier to learn in groups, by how their forms change:\n• AAA — all three are the same: cut – cut – cut, put, let, cost, hit, shut.\n• ABB — V2 and V3 are the same: buy – bought – bought, think, teach, find, keep, sleep. The biggest group.\n• ABA — V3 is the same as V1: come – came – come, run – ran – run, become.\n• ABC — all three differ: go – went – gone, write – wrote – written, sing – sang – sung.\n\nInside the groups there are “rhymes”: sing–sang–sung, ring–rang–rung, drink–drank–drunk; think–thought, buy–bought, bring–brought, fight–fought; teach–taught, catch–caught.',
    },
  },
  {
    title: { uk: 'Винятки й пастки', ru: 'Исключения и ловушки', en: 'Exceptions and traps' },
    body: {
      uk: '• be має дві форми V2: was (I, he, she, it) і were (you, we, they).\n• read – read – read пишеться однаково, але вимовляється [riːd] – [red] – [red].\n• Британський і американський варіанти: learnt/learned, dreamt/dreamed, burnt/burned — у США частіше -ed; get – got – got (брит.) / gotten (амер.).\n• lie – lay – lain (лежати) ≠ lay – laid – laid (класти) ≠ lie – lied – lied (брехати, правильне).\n• hang – hung – hung (вішати), але hang – hanged – hanged (стратити через повішення).\n• born — «народжений» (I was born), borne — «перенесений, витриманий».\n• Префікси не змінюють форм: understand – understood, overcome – overcame – overcome, forgive – forgave – forgiven.',
      ru: '• У be две формы V2: was (I, he, she, it) и were (you, we, they).\n• read – read – read пишется одинаково, но произносится [riːd] – [red] – [red].\n• Британский и американский варианты: learnt/learned, dreamt/dreamed, burnt/burned — в США чаще -ed; get – got – got (брит.) / gotten (амер.).\n• lie – lay – lain (лежать) ≠ lay – laid – laid (класть) ≠ lie – lied – lied (лгать, правильный).\n• hang – hung – hung (вешать), но hang – hanged – hanged (казнить через повешение).\n• born — «рождённый» (I was born), borne — «перенесённый, выдержанный».\n• Приставки не меняют форм: understand – understood, overcome – overcame – overcome, forgive – forgave – forgiven.',
      en: '• be has two V2 forms: was (I, he, she, it) and were (you, we, they).\n• read – read – read is spelled the same but pronounced [riːd] – [red] – [red].\n• British and American variants: learnt/learned, dreamt/dreamed, burnt/burned — the US mostly uses -ed; get – got – got (UK) / gotten (US).\n• lie – lay – lain (be lying down) ≠ lay – laid – laid (put down) ≠ lie – lied – lied (tell a lie, regular).\n• hang – hung – hung (attach from above), but hang – hanged – hanged (execute by hanging).\n• born is for birth (I was born); borne means carried or endured.\n• Prefixes don’t change the forms: understand – understood, overcome – overcame – overcome, forgive – forgave – forgiven.',
    },
  },
  {
    title: { uk: 'Типові помилки', ru: 'Типичные ошибки', en: 'Common mistakes' },
    body: {
      uk: '✗ I have went → ✓ I have gone (після have — V3).\n✗ Did you saw? → ✓ Did you see? (після did — V1).\n✗ I goed / I buyed → ✓ I went / I bought (неправильне дієслово не приймає -ed).\n✗ She has wrote → ✓ She has written.\n✗ The car was stole → ✓ The car was stolen (пасив — be + V3).',
      ru: '✗ I have went → ✓ I have gone (после have — V3).\n✗ Did you saw? → ✓ Did you see? (после did — V1).\n✗ I goed / I buyed → ✓ I went / I bought (неправильный глагол не принимает -ed).\n✗ She has wrote → ✓ She has written.\n✗ The car was stole → ✓ The car was stolen (пассив — be + V3).',
      en: '✗ I have went → ✓ I have gone (after have — V3).\n✗ Did you saw? → ✓ Did you see? (after did — V1).\n✗ I goed / I buyed → ✓ I went / I bought (irregular verbs don’t take -ed).\n✗ She has wrote → ✓ She has written.\n✗ The car was stole → ✓ The car was stolen (passive — be + V3).',
    },
  },
];
