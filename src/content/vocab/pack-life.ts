// Vocabulary Universe — original educational content written for ENGLISH MASTER.
// Line format (15 fields, "|" separated):
//   en | pos | ipa | level | uk | ru | definition | example | example uk | example ru | synonyms | antonyms | word family | collocations | tags
// Lists use ", ". Tags: formal informal slang uncountable BrE AmE us=<American form> gb=<British form> pl=<plural> (use _ for spaces).
// A line starting with "+ " adds a further meaning: def | uk | ru | example | example uk | example ru
export const PACK_LIFE: Record<string, string> = {
  everyday: `
appointment|noun|əˈpɔɪntmənt|A2|зустріч (за домовленістю), запис (до лікаря)|встреча (по договорённости), запись (к врачу)|an arranged meeting at a particular time|I have a dentist appointment at four.|У мене запис до стоматолога о четвертій.|У меня запись к стоматологу на четыре.|meeting||appoint|make an appointment, cancel an appointment|
borrow|verb|ˈbɒrəʊ|A2|позичати (брати в когось)|одалживать, брать взаймы|to take something from someone and promise to give it back|Can I borrow your pen?|Можна позичити твою ручку?|Можно одолжить твою ручку?||lend|borrower|borrow money, borrow a book from|
lend|verb|lend|A2|позичати (давати комусь)|одалживать, давать взаймы|to give something to someone for a short time, expecting it back|Could you lend me ten pounds?|Можеш позичити мені десять фунтів?|Можешь одолжить мне десять фунтов?||borrow|lender, loan|lend money, lend a hand|
queue|noun|kjuː|A2|черга|очередь|a line of people waiting for something|There was a long queue at the post office.|На пошті була довга черга.|На почте была длинная очередь.|line||queue (verb)|join the queue, wait in a queue|BrE us=line
errand|noun|ˈerənd|B1|доручення, справа (сходити кудись)|поручение, дело (сходить куда-то)|a short trip to buy or do something|I need to run a few errands this afternoon.|Мені треба зробити кілька справ сьогодні вдень.|Мне нужно сделать несколько дел сегодня днём.|task, chore|||run an errand|
chore|noun|tʃɔː|B1|хатній обов'язок, рутинна справа|домашняя обязанность, рутинное дело|a regular, often boring job, especially at home|Washing the dishes is my least favourite chore.|Мити посуд — моя найнелюбиміша хатня справа.|Мыть посуду — моё самое нелюбимое домашнее дело.|task|||household chores, do the chores|
convenient|adj|kənˈviːniənt|B1|зручний|удобный|suitable for your needs or plans; easy to do|Is Friday convenient for you?|Тобі зручно в п'ятницю?|Тебе удобно в пятницу?|handy, suitable|inconvenient|convenience, conveniently|convenient time, convenient location|
afford|verb|əˈfɔːd|B1|дозволити собі (фінансово)|позволить себе (финансово)|to have enough money or time for something|We can't afford a new car this year.|Цього року ми не можемо дозволити собі нову машину.|В этом году мы не можем позволить себе новую машину.|||affordable|can afford to, can't afford|
routine|noun|ruːˈtiːn|A2|розпорядок, звичний порядок|распорядок, привычный порядок|the usual order in which you do things every day|My morning routine starts with a run.|Мій ранковий розпорядок починається з пробіжки.|Мой утренний распорядок начинается с пробежки.|habit, schedule||routinely|daily routine, morning routine|
bother|verb|ˈbɒðə|B1|турбувати, заважати|беспокоить, мешать|to annoy or disturb someone|Sorry to bother you, but can you help me?|Вибачте, що турбую, можете мені допомогти?|Извините, что беспокою, можете мне помочь?|disturb, annoy||bothersome|sorry to bother you, don't bother|
+ to make the effort to do something|завдавати собі клопоту|утруждать себя|He didn't even bother to call.|Він навіть не потрудився зателефонувати.|Он даже не потрудился позвонить.`,

  family: `
sibling|noun|ˈsɪblɪŋ|B1|рідний брат або сестра|родной брат или сестра|a brother or sister|I have three siblings.|У мене троє братів і сестер.|У меня трое братьев и сестёр.|||sibling rivalry||formal
relative|noun|ˈrelətɪv|A2|родич|родственник|a member of your family|We visited our relatives in Lviv.|Ми відвідали родичів у Львові.|Мы навестили родственников во Львове.|relation||related, relationship|close relative, distant relative|
get along|phrasal verb|ɡet əˈlɒŋ|B1|ладнати, мати добрі стосунки|ладить|to have a friendly relationship with someone|I get along well with my sister.|Я добре ладнаю із сестрою.|Я хорошо лажу с сестрой.|get on|||get along with somebody|informal gb=get_on
raise|verb|reɪz|B1|виховувати, ростити|воспитывать, растить|to look after children until they are adults|She raised three children on her own.|Вона сама виховала трьох дітей.|Она одна вырастила троих детей.|bring up|||raise a child, raise a family|
+ to lift something up|піднімати|поднимать|Raise your hand if you know the answer.|Підніміть руку, якщо знаєте відповідь.|Поднимите руку, если знаете ответ.
engaged|adj|ɪnˈɡeɪdʒd|B1|заручений|помолвленный|having formally agreed to marry someone|They got engaged last summer.|Вони заручилися минулого літа.|Они обручились прошлым летом.|||engagement|get engaged to|
divorce|noun|dɪˈvɔːs|B1|розлучення|развод|the legal ending of a marriage|Their divorce was finalised in May.|Їхнє розлучення оформили в травні.|Их развод оформили в мае.||marriage|divorced|get a divorce, file for divorce|
trust|noun|trʌst|B1|довіра|доверие|the belief that someone is honest and will not harm you|Trust is the basis of any relationship.|Довіра — основа будь-яких стосунків.|Доверие — основа любых отношений.|confidence|distrust|trustworthy|build trust, lose trust|
argue|verb|ˈɑːɡjuː|B1|сперечатися, сваритися|спорить, ссориться|to speak angrily to someone because you disagree|My parents rarely argue.|Мої батьки рідко сваряться.|Мои родители редко ссорятся.|quarrel|agree|argument, argumentative|argue with somebody about something|
supportive|adj|səˈpɔːtɪv|B2|який підтримує, чуйний|поддерживающий, отзывчивый|giving help and encouragement|My family has always been very supportive.|Моя родина завжди мене дуже підтримувала.|Моя семья всегда очень меня поддерживала.|encouraging|unsupportive|support, supporter|supportive of|
upbringing|noun|ˈʌpbrɪŋɪŋ|B2|виховання (в дитинстві)|воспитание (в детстве)|the way a child is cared for and taught by parents|She had a strict upbringing.|Вона мала суворе виховання.|У неё было строгое воспитание.|||bring up|strict upbringing|`,

  food: `
recipe|noun|ˈresəpi|A2|рецепт (страви)|рецепт (блюда)|instructions for cooking a dish|This recipe needs three eggs.|Для цього рецепта потрібні три яйця.|Для этого рецепта нужно три яйца.||||follow a recipe|
boil|verb|bɔɪl|A2|кип'ятити, варити|кипятить, варить|to heat liquid until it bubbles; to cook food in boiling water|Boil the pasta for ten minutes.|Варіть пасту десять хвилин.|Варите пасту десять минут.|||boiling, boiled|boil water, hard-boiled egg|
fry|verb|fraɪ|A2|смажити|жарить|to cook food in hot oil|Fry the onions until they are golden.|Смажте цибулю до золотистого кольору.|Обжарьте лук до золотистого цвета.|||fried, frying pan|deep-fry, fried eggs|
ingredient|noun|ɪnˈɡriːdiənt|B1|інгредієнт, складник|ингредиент|one of the foods used to make a dish|Mix all the ingredients in a large bowl.|Змішайте всі інгредієнти у великій мисці.|Смешайте все ингредиенты в большой миске.|component|||main ingredient, fresh ingredients|
tasty|adj|ˈteɪsti|A2|смачний|вкусный|having a pleasant flavour|The soup was really tasty.|Суп був дуже смачний.|Суп был очень вкусный.|delicious|tasteless|taste|tasty meal|informal
spicy|adj|ˈspaɪsi|A2|гострий (зі спеціями)|острый (с пряностями)|containing strong spices that make food hot|I can't eat very spicy food.|Я не можу їсти дуже гостру їжу.|Я не могу есть очень острую еду.|hot|mild|spice|spicy food|
leftovers|noun|ˈleftəʊvəz|B1|залишки їжі|остатки еды|food that remains after a meal|We had the leftovers for lunch.|Ми з'їли залишки на обід.|Мы доели остатки на обед.|||left over||
portion|noun|ˈpɔːʃn|B1|порція|порция|the amount of food for one person|The portions in this restaurant are huge.|Порції в цьому ресторані величезні.|Порции в этом ресторане огромные.|serving, helping|||large portion, portion size|
vegetarian|noun|ˌvedʒəˈteəriən|A2|вегетаріанець|вегетарианец|a person who does not eat meat or fish|My sister has been a vegetarian for years.|Моя сестра вже багато років вегетаріанка.|Моя сестра уже много лет вегетарианка.|||vegetarianism, vegan|vegetarian dish|
season|verb|ˈsiːzn|B2|приправляти|приправлять|to add salt, pepper or spices to food|Season the meat with salt and pepper.|Приправте м'ясо сіллю й перцем.|Приправьте мясо солью и перцем.|flavour||seasoning|season to taste|
+ one of the four periods of the year|пора року|время года|Autumn is my favourite season.|Осінь — моя улюблена пора року.|Осень — моё любимое время года.`,

  travel: `
luggage|noun|ˈlʌɡɪdʒ|A2|багаж|багаж|the bags and cases you take on a journey|How much luggage can I take on the plane?|Скільки багажу можна взяти в літак?|Сколько багажа можно взять в самолёт?|baggage|||hand luggage, lost luggage|uncountable BrE us=baggage
boarding pass|noun|ˈbɔːdɪŋ pɑːs|A2|посадковий талон|посадочный талон|a card you must show to get on a plane|Please have your boarding pass ready.|Будь ласка, підготуйте посадковий талон.|Пожалуйста, приготовьте посадочный талон.|||board, boarding|print a boarding pass|
delay|noun|dɪˈleɪ|B1|затримка|задержка|a situation in which something happens later than planned|There is a two-hour delay on all flights.|Усі рейси затримуються на дві години.|Все рейсы задерживаются на два часа.|||delayed|flight delay, without delay|
destination|noun|ˌdestɪˈneɪʃn|B1|пункт призначення|пункт назначения|the place where someone or something is going|Lisbon is a popular tourist destination.|Лісабон — популярне туристичне місце.|Лиссабон — популярное туристическое направление.||||final destination, holiday destination|
book|verb|bʊk|A2|бронювати|бронировать|to arrange to have a seat, room or ticket in advance|I've booked a table for two at eight.|Я забронював столик на двох на восьму.|Я забронировал столик на двоих на восемь.|reserve||booking|book a room, book tickets|
return ticket|noun|rɪˈtɜːn ˌtɪkɪt|A2|квиток туди й назад|билет туда и обратно|a ticket for a journey to a place and back again|A return ticket to Oxford, please.|Квиток до Оксфорда й назад, будь ласка.|Билет до Оксфорда и обратно, пожалуйста.||single ticket|||BrE us=round-trip_ticket
commute|verb|kəˈmjuːt|B1|їздити на роботу (регулярно)|ездить на работу (регулярно)|to travel regularly between home and work|I commute to the city by train.|Я їжджу на роботу в місто потягом.|Я езжу на работу в город на поезде.|||commuter|daily commute|
sightseeing|noun|ˈsaɪtsiːɪŋ|A2|огляд пам'яток|осмотр достопримечательностей|visiting interesting places as a tourist|We did some sightseeing in Rome.|Ми оглядали пам'ятки в Римі.|Мы осматривали достопримечательности в Риме.|||sights, sightseer|go sightseeing|uncountable
customs|noun|ˈkʌstəmz|B1|митниця|таможня|the place at a border where bags are checked|We went through customs quickly.|Ми швидко пройшли митницю.|Мы быстро прошли таможню.||||go through customs, customs officer|
itinerary|noun|aɪˈtɪnərəri|B2|маршрут подорожі, план поїздки|маршрут, план поездки|a detailed plan of a journey|Our itinerary includes three cities in five days.|Наш маршрут включає три міста за п'ять днів.|Наш маршрут включает три города за пять дней.|route, schedule|||travel itinerary|formal`,

  sports: `
score|verb|skɔː|A2|забивати (гол), набирати очки|забивать (гол), набирать очки|to win a point or goal in a game|He scored two goals.|Він забив два голи.|Он забил два гола.|||scorer|score a goal|
referee|noun|ˌrefəˈriː|B1|суддя (у грі)|судья (в игре)|the official who controls a match|The referee gave him a yellow card.|Суддя показав йому жовту картку.|Судья показал ему жёлтую карточку.|umpire||||
tournament|noun|ˈtʊənəmənt|B1|турнір|турнир|a competition with many players or teams|Our team won the tournament.|Наша команда виграла турнір.|Наша команда выиграла турнир.|championship||||
coach|noun|kəʊtʃ|A2|тренер|тренер|a person who trains athletes or a team|The coach changed the tactics.|Тренер змінив тактику.|Тренер изменил тактику.|trainer||coaching||
+ a comfortable bus for long journeys|міжміський автобус|междугородний автобус|We travelled to London by coach.|Ми їхали до Лондона автобусом.|Мы ехали в Лондон на автобусе.
draw|noun|drɔː|B1|нічия|ничья|a game that ends with equal scores|The match ended in a draw.|Матч закінчився внічию.|Матч закончился вничью.|tie||||BrE us=tie
stadium|noun|ˈsteɪdiəm|A2|стадіон|стадион|a large place where sports events are held|The stadium holds 60,000 people.|Стадіон вміщує 60 000 людей.|Стадион вмещает 60 000 человек.|arena||||
athlete|noun|ˈæθliːt|B1|спортсмен, атлет|спортсмен, атлет|a person who is good at sports|She is a professional athlete.|Вона професійна спортсменка.|Она профессиональная спортсменка.|sportsperson||athletic||
train|verb|treɪn|A2|тренуватися|тренироваться|to prepare for a sport by exercising|I train three times a week.|Я тренуюся тричі на тиждень.|Я тренируюсь три раза в неделю.|practise||training, trainer||
championship|noun|ˈtʃæmpiənʃɪp|B1|чемпіонат|чемпионат|a competition to find the best player or team|They won the world championship.|Вони виграли чемпіонат світу.|Они выиграли чемпионат мира.|tournament||champion||
opponent|noun|əˈpəʊnənt|B2|суперник|соперник|a person you compete against|He beat his opponent in three sets.|Він переміг суперника в трьох сетах.|Он победил соперника в трёх сетах.|rival|teammate|oppose||`,

  nature: `
pollution|noun|pəˈluːʃn|B1|забруднення|загрязнение|damage to air, water or land by harmful substances|Air pollution is a problem in big cities.|Забруднення повітря — проблема великих міст.|Загрязнение воздуха — проблема больших городов.|contamination||pollute, polluted|air pollution|uncountable
climate|noun|ˈklaɪmət|B1|клімат|климат|the usual weather conditions in a place|The climate here is mild.|Клімат тут м'який.|Климат здесь мягкий.|||climatic|climate change|
recycle|verb|ˌriːˈsaɪkl|B1|переробляти (відходи)|перерабатывать (отходы)|to treat used materials so they can be used again|We recycle glass and paper.|Ми переробляємо скло й папір.|Мы перерабатываем стекло и бумагу.|||recycling, recyclable||
endangered|adj|ɪnˈdeɪndʒəd|B2|зникаючий (вид)|исчезающий (вид)|at risk of no longer existing|The snow leopard is an endangered animal.|Сніговий барс — зникаючий вид.|Снежный барс — исчезающий вид.|threatened||endanger|endangered species|
renewable|adj|rɪˈnjuːəbl|B2|відновлюваний|возобновляемый|that can be replaced naturally and used again|Solar power is a renewable energy source.|Сонячна енергія — відновлюване джерело енергії.|Солнечная энергия — возобновляемый источник энергии.||non-renewable|renew|renewable energy|
drought|noun|draʊt|C1|посуха|засуха|a long period with little or no rain|The drought destroyed the harvest.|Посуха знищила врожай.|Засуха уничтожила урожай.|dry spell|flood|||
flood|noun|flʌd|B1|повінь|наводнение|a large amount of water covering dry land|The flood damaged hundreds of homes.|Повінь пошкодила сотні будинків.|Наводнение повредило сотни домов.||drought|flooding||
wildlife|noun|ˈwaɪldlaɪf|B1|дика природа|дикая природа|wild animals and plants|The park protects local wildlife.|Парк охороняє місцеву дику природу.|Парк охраняет местную дикую природу.||||protect wildlife|uncountable
sustainable|adj|səˈsteɪnəbl|C1|сталий, екологічно збалансований|устойчивый, экологичный|able to continue without harming the environment|We need more sustainable transport.|Нам потрібен більш екологічний транспорт.|Нам нужен более экологичный транспорт.|||sustainability|sustainable development|
coast|noun|kəʊst|A2|узбережжя|побережье|the land next to the sea|We spent a week on the coast.|Ми провели тиждень на узбережжі.|Мы провели неделю на побережье.|shore, seaside||coastal||`,
};
