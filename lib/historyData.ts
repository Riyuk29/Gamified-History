export type EraId = 'ancient' | 'medieval' | 'renaissance' | 'imperial' | 'modern' | 'contemporary'
export type RegionId = 'europe' | 'asia' | 'americas' | 'africa' | 'middle-east'

export type StoryChoice = {
  id: string
  text: string
  consequence: string
  xpBonus: number
}

export type StoryNode = {
  id: string
  narrative: string
  choices?: StoryChoice[]
  isEnding?: boolean
}

export type QuizQuestion = {
  id: string
  question: string
  options: string[]
  correctIndex: number
  explanation: string
  xpReward: number
}

export type Lesson = {
  id: string
  title: string
  subtitle: string
  era: EraId
  region: RegionId
  duration: string
  xpReward: number
  icon: string
  storyNodes: StoryNode[]
  quiz: QuizQuestion[]
  prerequisiteIds?: string[]
  unlocked?: boolean
  characterImage?: any
  historicalFigure?: string // Optional: name of the narrator/character for the dialog box
}

export type DailyChallenge = {
  id: string
  date: string
  title: string
  description: string
  questions: QuizQuestion[]
  xpReward: number
  timeLimit: number
}

export type LeaderboardEntry = {
  rank: number
  name: string
  xp: number
  avatar: string
  isCurrentUser?: boolean
}

export type UserProfile = {
  name: string
  level: number
  xp: number
  xpToNext: number
  totalXp: number
  streak: number
  gems: number
  lessonsCompleted: number
  quizzesCompleted: number
  perfectQuizzes: number
  rank: string
  joinDate: string
}

export const ERAS: Record<EraId, { name: string; color: string; icon: string; description: string }> = {
  ancient: { name: 'Ancient World', color: '#c084fc', icon: '🏛️', description: '3000 BCE – 500 CE' },
  medieval: { name: 'Medieval Ages', color: '#f87171', icon: '⚔️', description: '500 – 1500 CE' },
  renaissance: { name: 'Renaissance', color: '#60a5fa', icon: '🎨', description: '1400 – 1600 CE' },
  imperial: { name: 'Imperial Age', color: '#fbbf24', icon: '👑', description: '1600 – 1800 CE' },
  modern: { name: 'Modern Era', color: '#34d399', icon: '🏭', description: '1800 – 1945 CE' },
  contemporary: { name: 'Contemporary', color: '#f472b6', icon: '🌍', description: '1945 – Present' },
}

export const REGIONS: Record<RegionId, { name: string; icon: string }> = {
  europe: { name: 'Europe', icon: '🏰' },
  asia: { name: 'Asia', icon: '⛩️' },
  americas: { name: 'Americas', icon: '🗽' },
  africa: { name: 'Africa', icon: '🌍' },
  'middle-east': { name: 'Middle East', icon: '🕌' },
}

export const RANKS = [
  { name: 'Novice Historian', minXp: 0, color: '#9ca3af' },
  { name: 'Apprentice Scholar', minXp: 100, color: '#60a5fa' },
  { name: 'History Seeker', minXp: 300, color: '#34d399' },
  { name: 'Chronicle Keeper', minXp: 600, color: '#fbbf24' },
  { name: 'Lore Master', minXp: 1000, color: '#c084fc' },
  { name: 'Grand Historian', minXp: 1500, color: '#f97316' },
  { name: 'Legendary Sage', minXp: 2500, color: '#ef4444' },
  { name: 'Immortal Chronicler', minXp: 4000, color: '#d4a017' },
]

export function getRank(xp: number): { name: string; color: string } {
  for (let i = RANKS.length - 1; i >= 0; i--) {
    if (xp >= RANKS[i].minXp) return RANKS[i]
  }
  return RANKS[0]
}

export function getXpForLevel(level: number): number {
  return Math.floor(80 * Math.pow(level, 1.35))
}

export function getLevelFromXp(totalXp: number): { level: number; currentXp: number; xpToNext: number } {
  let level = 1
  let remaining = totalXp
  while (remaining >= getXpForLevel(level)) {
    remaining -= getXpForLevel(level)
    level++
  }
  return { level, currentXp: remaining, xpToNext: getXpForLevel(level) }
}

export const LESSONS: Lesson[] = [
  {
    id: 'fall-of-rome',
    title: 'The Fall of Rome',
    subtitle: 'How the greatest empire crumbled',
    era: 'ancient',
    region: 'europe',
    duration: '4 min',
    xpReward: 50,
    icon: '🏛️',
    characterImage: require('@/assets/images/characters/caesar.png'),
    storyNodes: [
      {
        id: 'rome-1',
        narrative: 'The year is 410 CE. You are a Roman senator watching from the hills as Alaric\'s Visigoth army breaches the Aurelian Walls. The city that once ruled the known world trembles before barbarian invaders. Smoke rises from the outskirts. What do you do?',
        choices: [
          { id: 'r1a', text: 'Rally the city guard and mount a defense', consequence: 'Your bravery inspires 200 citizens to fight, but the Visigoths are too many.', xpBonus: 15 },
          { id: 'r1b', text: 'Flee south with your family and gold', consequence: 'You escape safely, but your reputation among Romans is destroyed forever.', xpBonus: 5 },
          { id: 'r1c', text: 'Negotiate directly with Alaric', consequence: 'Alaric respects your courage. He agrees to limit the sacking to three days.', xpBonus: 20 },
        ],
      },
      {
        id: 'rome-2',
        narrative: 'Three days of chaos pass. The Visigoths take enormous treasure but leave many buildings standing. In the aftermath, you survey the damage. The Western Empire is a shadow of its former self. Emperor Honorius hides in Ravenna, refusing to return. The Senate must decide: rebuild Rome\'s legions or seek peace with the barbarian kingdoms?',
        choices: [
          { id: 'r2a', text: 'Rebuild the legions at any cost', consequence: 'The treasury is empty. Heavy taxation sparks revolts in Gaul and Hispania.', xpBonus: 10 },
          { id: 'r2b', text: 'Negotiate treaties with the Visigoths and Vandals', consequence: 'A fragile peace holds for two decades, preserving Roman culture in the west.', xpBonus: 15 },
        ],
      },
      {
        id: 'rome-3',
        narrative: 'By 476 CE, the last Western Roman Emperor, Romulus Augustulus, is deposed by the Germanic chieftain Odoacer. The Senate sends the imperial regalia to Constantinople. The Western Roman Empire — which lasted over 500 years — is no more. But Roman law, language, and culture will echo through the centuries, shaping Europe for millennia to come.',
        isEnding: true,
      },
    ],
    quiz: [
      {
        id: 'q-rome-1',
        question: 'Who sacked Rome in 410 CE?',
        options: ['The Huns', 'The Visigoths under Alaric', 'The Vandals', 'The Ostrogoths'],
        correctIndex: 1,
        explanation: 'Alaric I and his Visigoth army famously sacked Rome in 410 CE, the first time the city had been captured in 800 years.',
        xpReward: 15,
      },
      {
        id: 'q-rome-2',
        question: 'Who was the last Western Roman Emperor?',
        options: ['Constantine VI', 'Romulus Augustulus', 'Julius Nepos', 'Honorius'],
        correctIndex: 1,
        explanation: 'Romulus Augustulus was deposed in 476 CE by Odoacer, marking the traditional end of the Western Roman Empire.',
        xpReward: 15,
      },
      {
        id: 'q-rome-3',
        question: 'What was the name of Rome\'s defensive walls?',
        options: ['Hadrian\'s Wall', 'The Servian Wall', 'The Aurelian Walls', 'The Theodosian Walls'],
        correctIndex: 2,
        explanation: 'The Aurelian Walls were built by Emperor Aurelian between 271-275 CE to protect Rome from barbarian incursions.',
        xpReward: 15,
      },
    ],
  },
  {
    id: 'silk-road',
    title: 'The Silk Road',
    subtitle: 'Tracing the ancient trade routes',
    era: 'ancient',
    region: 'asia',
    duration: '5 min',
    xpReward: 60,
    icon: '🐫',
    storyNodes: [
      {
        id: 'silk-1',
        narrative: 'You are Zhang Qian, a diplomat of the Han Dynasty, circa 138 BCE. Emperor Wu has sent you west to forge an alliance with the Yuezhi people against the Xiongnu nomads. Your caravan of 100 men crosses the vast Taklamakan Desert. Sandstorms rage. After being captured by Xiongnu warriors for 10 years, you finally escape and continue west. What drives you forward?',
        choices: [
          { id: 's1a', text: 'Duty to the Emperor and your mission', consequence: 'Your unwavering loyalty earns you the title "Marquis of Exploration" upon return.', xpBonus: 15 },
          { id: 's1b', text: 'Curiosity about the unknown lands ahead', consequence: 'You discover Ferghana\'s heavenly horses and grape vines, treasures beyond gold.', xpBonus: 20 },
        ],
      },
      {
        id: 'silk-2',
        narrative: 'Your journey opens pathways that will become the Silk Road — a network of trade routes spanning 4,000 miles from Chang\'an to Constantinople. Merchants carry silk, spices, jade, and glass. But ideas travel faster than goods: Buddhism spreads east, papermaking goes west, and gunpowder will eventually transform warfare across continents.',
        isEnding: true,
      },
    ],
    quiz: [
      {
        id: 'q-silk-1',
        question: 'Which dynasty first established the Silk Road?',
        options: ['Qin Dynasty', 'Han Dynasty', 'Tang Dynasty', 'Song Dynasty'],
        correctIndex: 1,
        explanation: 'The Han Dynasty under Emperor Wu established the Silk Road through Zhang Qian\'s diplomatic missions starting in 138 BCE.',
        xpReward: 15,
      },
      {
        id: 'q-silk-2',
        question: 'What was the approximate length of the Silk Road?',
        options: ['1,000 miles', '2,500 miles', '4,000 miles', '6,000 miles'],
        correctIndex: 2,
        explanation: 'The Silk Road stretched approximately 4,000 miles from eastern China to the Mediterranean.',
        xpReward: 15,
      },
      {
        id: 'q-silk-3',
        question: 'Which invention traveled westward along the Silk Road?',
        options: ['The compass', 'Papermaking', 'The printing press', 'Gunpowder'],
        correctIndex: 1,
        explanation: 'Papermaking technology traveled from China westward, reaching the Islamic world by the 8th century and Europe by the 12th.',
        xpReward: 15,
      },
    ],
  },
  {
    id: 'black-death',
    title: 'The Black Death',
    subtitle: 'When plague consumed Europe',
    era: 'medieval',
    region: 'europe',
    duration: '5 min',
    xpReward: 65,
    icon: '☠️',
    characterImage: require('@/assets/images/medieval_character.png'),
    prerequisiteIds: ['fall-of-rome'],
    storyNodes: [
      {
        id: 'plague-1',
        narrative: 'It is 1347. You are a Genoese merchant captain sailing from Caffa on the Black Sea. Your crew is dying — black boils cover their bodies, blood pours from their mouths. The disease has already killed millions across Asia. As your ship limps into the harbor of Messina, Sicily, port officials approach. What do you tell them?',
        choices: [
          { id: 'p1a', text: 'Warn them about the plague and request quarantine', consequence: 'Your warning saves hundreds, but the disease still spreads through flea-infested rats already on the docks.', xpBonus: 20 },
          { id: 'p1b', text: 'Say nothing and dock normally', consequence: 'Within weeks, Messina is devastated. The plague spreads to all of Sicily.', xpBonus: 5 },
          { id: 'p1c', text: 'Request supplies and sail on to another port', consequence: 'You delay the inevitable — the plague reaches every corner of Europe within three years.', xpBonus: 10 },
        ],
      },
      {
        id: 'plague-2',
        narrative: 'The Black Death ravages Europe from 1347 to 1353, killing an estimated 25-50 million people — up to 60% of Europe\'s population. Entire villages are wiped out. Monks, doctors, and nobles die alongside peasants. The social order is shaken to its core. But from this catastrophe, profound changes emerge: labor shortages give peasants bargaining power, feudalism weakens, and the Renaissance begins to stir.',
        isEnding: true,
      },
    ],
    quiz: [
      {
        id: 'q-plague-1',
        question: 'Approximately what percentage of Europe\'s population died in the Black Death?',
        options: ['10-20%', '30-40%', '50-60%', '70-80%'],
        correctIndex: 2,
        explanation: 'The Black Death killed an estimated 50-60% of Europe\'s population between 1347 and 1353.',
        xpReward: 15,
      },
      {
        id: 'q-plague-2',
        question: 'What was the primary carrier of the plague?',
        options: ['Contaminated water', 'Fleas on rats', 'Airborne transmission', 'Direct human contact'],
        correctIndex: 1,
        explanation: 'The bacterium Yersinia pestis was primarily spread by fleas that lived on rats.',
        xpReward: 15,
      },
    ],
  },
  {
    id: 'magna-carta',
    title: 'Magna Carta',
    subtitle: 'The birth of constitutional law',
    era: 'medieval',
    region: 'europe',
    duration: '4 min',
    xpReward: 50,
    icon: '📜',
    characterImage: require('@/assets/images/medieval_character.png'),
    prerequisiteIds: ['fall-of-rome'],
    storyNodes: [
      {
        id: 'mc-1',
        narrative: 'June 1215, Runnymede, England. You are one of the rebellious barons confronting King John. His arbitrary taxes, abuse of power, and failed wars have pushed the nobility to the brink. Armed knights surround the meadow. The Archbishop of Canterbury has drafted a charter of liberties. The King must seal it. How do you approach this moment?',
        choices: [
          { id: 'mc1a', text: 'Present the charter as a demand backed by force', consequence: 'King John seals the Magna Carta under duress, but will repudiate it within months.', xpBonus: 15 },
          { id: 'mc1b', text: 'Frame it as a restoration of ancient English rights', consequence: 'The framing as tradition rather than revolution gives the document lasting moral authority.', xpBonus: 20 },
        ],
      },
      {
        id: 'mc-2',
        narrative: 'The Magna Carta is sealed on June 15, 1215. Its 63 clauses establish that the king is subject to law, not above it. No free man shall be imprisoned without lawful judgment. The document is annulled by Pope Innocent III within weeks, and civil war follows. But the idea endures — reissued in 1216, 1217, and 1225. Seven centuries later, it will inspire the U.S. Constitution and the Universal Declaration of Human Rights.',
        isEnding: true,
      },
    ],
    quiz: [
      {
        id: 'q-mc-1',
        question: 'In what year was the Magna Carta signed?',
        options: ['1066', '1215', '1348', '1492'],
        correctIndex: 1,
        explanation: 'The Magna Carta was sealed by King John at Runnymede on June 15, 1215.',
        xpReward: 15,
      },
      {
        id: 'q-mc-2',
        question: 'What core principle did the Magna Carta establish?',
        options: ['The divine right of kings', 'The king is subject to law', 'Universal suffrage', 'Freedom of religion'],
        correctIndex: 1,
        explanation: 'The Magna Carta established the revolutionary principle that the king himself is subject to the law of the land.',
        xpReward: 15,
      },
    ],
  },
  {
    id: 'genghis-khan',
    title: 'Genghis Khan\'s Empire',
    subtitle: 'The largest contiguous empire in history',
    era: 'medieval',
    region: 'asia',
    duration: '5 min',
    xpReward: 60,
    icon: '🏇',
    characterImage: require('@/assets/images/characters/genghis.png'),
    prerequisiteIds: ['silk-road'],
    storyNodes: [
      {
        id: 'gk-1',
        narrative: 'Born as Temüjin around 1162 on the Mongolian steppe, you endured betrayal, slavery, and starvation. Now, in 1206, you have united all the Mongol and Turkic tribes under one banner. At a great kurultai, you are proclaimed Genghis Khan — "Universal Ruler." Your empire stretches from the Pacific to the Caspian. What is your first grand strategy?',
        choices: [
          { id: 'gk1a', text: 'Invade the wealthy Jin Dynasty of northern China', consequence: 'The campaign takes 20 years but yields immense wealth and millions of new subjects.', xpBonus: 20 },
          { id: 'gk1b', text: 'Establish the Yam — a postal relay system across the empire', consequence: 'Your communication network becomes the backbone of the largest empire in history.', xpBonus: 15 },
          { id: 'gk1c', text: 'Create a universal legal code — the Yasa', consequence: 'The Yasa governs everything from trade to military organization, creating order from chaos.', xpBonus: 15 },
        ],
      },
      {
        id: 'gk-2',
        narrative: 'By the time of Genghis Khan\'s death in 1227, the Mongol Empire covers 9 million square miles. His descendants will extend it further — from Korea to Hungary. The Pax Mongolica facilitates unprecedented trade and cultural exchange along the Silk Road. But the conquests also cause the deaths of an estimated 40 million people. History remembers Genghis Khan as both destroyer and builder — the man who reshaped the world.',
        isEnding: true,
      },
    ],
    quiz: [
      {
        id: 'q-gk-1',
        question: 'What does "Genghis Khan" mean?',
        options: ['Great Warrior', 'Universal Ruler', 'Iron Lord', 'Sky King'],
        correctIndex: 1,
        explanation: 'Genghis Khan means "Universal Ruler" — a title given to Temüjin when he unified the Mongol tribes in 1206.',
        xpReward: 15,
      },
      {
        id: 'q-gk-2',
        question: 'What was the Mongol postal relay system called?',
        options: ['The Yasa', 'The Yam', 'The Kurultai', 'The Tumen'],
        correctIndex: 1,
        explanation: 'The Yam was Genghis Khan\'s postal relay system that allowed messages to travel across the vast empire rapidly.',
        xpReward: 15,
      },
    ],
  },
  {
    id: 'leonardo-da-vinci',
    title: 'Leonardo da Vinci',
    subtitle: 'The ultimate Renaissance man',
    era: 'renaissance',
    region: 'europe',
    duration: '4 min',
    xpReward: 55,
    icon: '🎨',
    characterImage: require('@/assets/images/renaissance_character.png'),
    prerequisiteIds: ['magna-carta', 'black-death'],
    storyNodes: [
      {
        id: 'dv-1',
        narrative: 'Florence, 1482. You are Leonardo da Vinci — painter, inventor, anatomist, engineer. You\'ve just written a letter to Ludovico Sforza, Duke of Milan, offering your services as a military engineer. In your notebooks, you\'ve sketched flying machines, tanks, and diving suits centuries ahead of their time. The Duke responds with a commission: design the greatest equestrian statue ever built. How do you approach it?',
        choices: [
          { id: 'dv1a', text: 'Study horse anatomy obsessively for two years', consequence: 'Your detailed dissections produce the most accurate horse drawings in history, but the bronze is used for cannons instead.', xpBonus: 20 },
          { id: 'dv1b', text: 'Focus on the military projects the Duke actually needs', consequence: 'Your designs for fortifications and weapons earn you favor and patronage for decades.', xpBonus: 15 },
        ],
      },
      {
        id: 'dv-2',
        narrative: 'Leonardo\'s genius spanned art, science, and engineering. The Mona Lisa and The Last Supper became the most recognized paintings in the world. His notebooks — 7,200 pages of observations, sketches, and inventions — reveal a mind that saw no boundary between art and science. He wrote in mirror script, possibly to protect his ideas, possibly because he was left-handed. He died in 1519 at the Château du Clos Lucé in France, having spent his final years advising King Francis I.',
        isEnding: true,
      },
    ],
    quiz: [
      {
        id: 'q-dv-1',
        question: 'In which city did Leonardo da Vinci begin his career?',
        options: ['Rome', 'Venice', 'Florence', 'Milan'],
        correctIndex: 2,
        explanation: 'Leonardo began his career in Florence, apprenticing in the workshop of Andrea del Verrocchio.',
        xpReward: 15,
      },
      {
        id: 'q-dv-2',
        question: 'How many pages of notebooks did Leonardo leave behind?',
        options: ['About 1,000', 'About 3,000', 'About 7,200', 'About 15,000'],
        correctIndex: 2,
        explanation: 'Leonardo left approximately 7,200 pages of notebooks covering art, science, anatomy, and engineering.',
        xpReward: 15,
      },
    ],
  },
  {
    id: 'french-revolution',
    title: 'The French Revolution',
    subtitle: 'Liberty, equality, fraternity',
    era: 'imperial',
    region: 'europe',
    duration: '5 min',
    xpReward: 65,
    icon: '🇫🇷',
    prerequisiteIds: ['leonardo-da-vinci'],
    storyNodes: [
      {
        id: 'fr-1',
        narrative: 'Paris, July 14, 1789. You are a citizen revolutionary. France is bankrupt from wars, the monarchy lives in opulence at Versailles, and bread prices have tripled. The Estates-General has failed. The Third Estate — representing 98% of the population — has been ignored. Now, a rumor spreads: the King is massing troops to crush the National Assembly. A crowd of thousands surges toward the Bastille, the symbol of royal tyranny. Do you join them?',
        choices: [
          { id: 'fr1a', text: 'Storm the Bastille with the crowd', consequence: 'You join 800 revolutionaries. After hours of fighting, the fortress falls. The Revolution has begun.', xpBonus: 20 },
          { id: 'fr1b', text: 'Spread the word to gather more citizens', consequence: 'Your rallying brings thousands more to the cause. The National Guard soon joins the revolutionaries.', xpBonus: 15 },
          { id: 'fr1c', text: 'Protect your neighborhood from royalist backlash', consequence: 'You organize local defense, preventing counter-revolutionary violence in your quarter.', xpBonus: 10 },
        ],
      },
      {
        id: 'fr-2',
        narrative: 'The fall of the Bastille ignites revolution across France. The Declaration of the Rights of Man proclaims liberty, equality, and fraternity. King Louis XVI is tried and executed in 1793. The Reign of Terror follows — 17,000 are executed by the guillotine. Napoleon will rise from the chaos to reshape Europe. The French Revolution\'s ideals of democracy and human rights will echo through every revolution that follows.',
        isEnding: true,
      },
    ],
    quiz: [
      {
        id: 'q-fr-1',
        question: 'What event marked the beginning of the French Revolution?',
        options: ['The execution of Louis XVI', 'The storming of the Bastille', 'The March on Versailles', 'The Tennis Court Oath'],
        correctIndex: 1,
        explanation: 'The storming of the Bastille on July 14, 1789, is traditionally considered the start of the French Revolution.',
        xpReward: 15,
      },
      {
        id: 'q-fr-2',
        question: 'What were the three ideals of the French Revolution?',
        options: ['Peace, justice, freedom', 'Liberty, equality, fraternity', 'Democracy, rights, unity', 'Power, glory, honor'],
        correctIndex: 1,
        explanation: 'The motto "Liberty, Equality, Fraternity" (Liberté, Égalité, Fraternité) became the rallying cry of the Revolution.',
        xpReward: 15,
      },
    ],
  },
  {
    id: 'industrial-revolution',
    title: 'The Industrial Revolution',
    subtitle: 'When machines changed the world',
    era: 'modern',
    region: 'europe',
    duration: '5 min',
    xpReward: 60,
    icon: '🏭',
    prerequisiteIds: ['french-revolution'],
    storyNodes: [
      {
        id: 'ir-1',
        narrative: 'Manchester, England, 1785. You are a textile mill owner. The new steam engine, perfected by James Watt, has just been installed in your factory. For the first time, production isn\'t limited by water power or human muscle. Your output doubles, then triples. Workers flood in from the countryside. The city swells from 25,000 to over 300,000 people in decades. How do you handle this transformation?',
        choices: [
          { id: 'ir1a', text: 'Invest in worker housing and education', consequence: 'Your factories become models of industrial philanthropy, attracting the best workers.', xpBonus: 20 },
          { id: 'ir1b', text: 'Maximize production with long hours and low wages', consequence: 'Profits soar, but child labor and grueling conditions spark reform movements.', xpBonus: 5 },
          { id: 'ir1c', text: 'Focus on innovation and new machinery', consequence: 'Your investment in R&D produces patents that make you an industrial giant.', xpBonus: 15 },
        ],
      },
      {
        id: 'ir-2',
        narrative: 'The Industrial Revolution transforms every aspect of human life. Cities grow at unprecedented rates. Railways connect nations. Telegraph messages cross continents in minutes. But the human cost is staggering — child labor, pollution, and urban poverty. The labor movement rises to demand rights. Karl Marx writes Das Kapital in the British Museum. The world will never be the same.',
        isEnding: true,
      },
    ],
    quiz: [
      {
        id: 'q-ir-1',
        question: 'In which country did the Industrial Revolution begin?',
        options: ['France', 'Germany', 'United States', 'England'],
        correctIndex: 3,
        explanation: 'The Industrial Revolution began in England in the mid-18th century, driven by textile manufacturing and steam power.',
        xpReward: 15,
      },
      {
        id: 'q-ir-2',
        question: 'Who perfected the steam engine that powered the Industrial Revolution?',
        options: ['Thomas Edison', 'James Watt', 'George Stephenson', 'Richard Arkwright'],
        correctIndex: 1,
        explanation: 'James Watt\'s improvements to the steam engine in the 1760s-70s made it practical for industrial use.',
        xpReward: 15,
      },
    ],
  },
  {
    id: 'world-war-2',
    title: 'World War II',
    subtitle: 'The deadliest conflict in human history',
    era: 'modern',
    region: 'europe',
    duration: '6 min',
    xpReward: 75,
    icon: '⚔️',
    prerequisiteIds: ['industrial-revolution'],
    storyNodes: [
      {
        id: 'ww2-1',
        narrative: 'September 1, 1939. German forces pour across the Polish border in a devastating Blitzkrieg. You are a Polish army officer near the frontier. Thousands of tanks and aircraft smash through your defenses. Within days, Warsaw is surrounded. Britain and France declare war on Germany, but no help comes. What is your decision in this desperate hour?',
        choices: [
          { id: 'w1a', text: 'Fight to the last man defending Warsaw', consequence: 'Warsaw holds for a month before surrendering, inspiring the world with its defiance.', xpBonus: 15 },
          { id: 'w1b', text: 'Lead your unit south to continue resistance', consequence: 'You escape to Romania and eventually join the Free Polish forces in the West.', xpBonus: 20 },
          { id: 'w1c', text: 'Organize civilian evacuation eastward', consequence: 'You save hundreds of families before the Soviet invasion from the east seals Poland\'s fate.', xpBonus: 15 },
        ],
      },
      {
        id: 'ww2-2',
        narrative: 'World War II engulfs the globe from 1939 to 1945. Over 70 million people perish — soldiers and civilians alike. The Holocaust claims 6 million Jewish lives. Atomic bombs fall on Hiroshima and Nagasaki. From the ashes, the United Nations is born, the Cold War begins, and the world enters the nuclear age. Humanity will never forget the cost of this war.',
        isEnding: true,
      },
    ],
    quiz: [
      {
        id: 'q-ww2-1',
        question: 'In what year did World War II begin?',
        options: ['1937', '1939', '1941', '1943'],
        correctIndex: 1,
        explanation: 'World War II began on September 1, 1939, with Germany\'s invasion of Poland.',
        xpReward: 15,
      },
      {
        id: 'q-ww2-2',
        question: 'Approximately how many people died in World War II?',
        options: ['20 million', '40 million', '70 million', '100 million'],
        correctIndex: 2,
        explanation: 'World War II resulted in an estimated 70-85 million deaths, making it the deadliest conflict in human history.',
        xpReward: 15,
      },
      {
        id: 'q-ww2-3',
        question: 'What organization was founded after WWII to prevent future conflicts?',
        options: ['The League of Nations', 'The United Nations', 'NATO', 'The European Union'],
        correctIndex: 1,
        explanation: 'The United Nations was founded in 1945 to promote international cooperation and prevent future wars.',
        xpReward: 15,
      },
    ],
  },
  {
    id: 'ancient-egypt',
    title: 'Ancient Egypt',
    subtitle: 'Land of pharaohs and pyramids',
    era: 'ancient',
    region: 'africa',
    duration: '5 min',
    xpReward: 55,
    icon: '🏺',
    storyNodes: [
      {
        id: 'egypt-1',
        narrative: 'You are Imhotep, architect to Pharaoh Djoser, circa 2650 BCE. The Pharaoh demands a tomb worthy of a god. Until now, Egyptian tombs have been simple mud-brick structures called mastabas. You have a revolutionary idea: stack six mastabas, each smaller than the last, to create the world\'s first stone monument — the Step Pyramid at Saqqara. How do you convince the Pharaoh?',
        choices: [
          { id: 'e1a', text: 'Present detailed drawings and a scale model', consequence: 'The Pharaoh is stunned by your vision and grants you unlimited resources.', xpBonus: 20 },
          { id: 'e1b', text: 'Promise it will make him immortal in the eyes of the gods', consequence: 'Your appeal to divine ambition works perfectly — the project begins immediately.', xpBonus: 15 },
        ],
      },
      {
        id: 'egypt-2',
        narrative: 'The Step Pyramid becomes the prototype for all future pyramids. Over the next millennium, Egyptian civilization reaches extraordinary heights. The Great Pyramid of Giza — built around 2560 BCE — will stand as the tallest structure on Earth for nearly 4,000 years. Egyptian writing, medicine, mathematics, and astronomy will influence every civilization that follows. The land of the Nile endures for three millennia before falling to Alexander the Great in 332 BCE.',
        isEnding: true,
      },
    ],
    quiz: [
      {
        id: 'q-egypt-1',
        question: 'Who designed the first pyramid in Egypt?',
        options: ['Khufu', 'Imhotep', 'Ramesses II', 'Tutankhamun'],
        correctIndex: 1,
        explanation: 'Imhotep, architect to Pharaoh Djoser, designed the Step Pyramid at Saqqara — the first pyramid ever built.',
        xpReward: 15,
      },
      {
        id: 'q-egypt-2',
        question: 'How long was the Great Pyramid the tallest structure on Earth?',
        options: ['500 years', '1,000 years', '2,000 years', 'Nearly 4,000 years'],
        correctIndex: 3,
        explanation: 'The Great Pyramid of Giza was the tallest structure on Earth for nearly 4,000 years until the Lincoln Cathedral was built in 1311 CE.',
        xpReward: 15,
      },
    ],
  },
  {
    id: 'mesopotamia',
    title: 'Cradle of Civilization',
    subtitle: 'Where writing and cities began',
    era: 'ancient',
    region: 'middle-east',
    duration: '4 min',
    xpReward: 50,
    icon: '🏛️',
    storyNodes: [
      {
        id: 'meso-1',
        narrative: 'Sumer, Mesopotamia, circa 3500 BCE. You are a temple administrator in the city of Uruk. The temple complex stores grain, livestock, and trade goods for thousands of citizens. Managing all this data by memory is becoming impossible. You begin pressing symbols into wet clay tablets — wedge-shaped marks that represent goods, quantities, and names. Cuneiform writing is born. What do you record first?',
        choices: [
          { id: 'm1a', text: 'Temple grain inventories and trade records', consequence: 'Your accounting system allows Uruk to manage resources for 80,000 people — the world\'s first true city.', xpBonus: 15 },
          { id: 'm1b', text: 'Religious hymns and myths of the gods', consequence: 'The Epic of Gilgamesh — the world\'s first great literary work — is preserved on clay tablets.', xpBonus: 20 },
        ],
      },
      {
        id: 'meso-2',
        narrative: 'Mesopotamia gives humanity writing, the wheel, mathematics (base-60 system — why we have 60 minutes in an hour), the first legal codes, irrigation agriculture, and urban civilization itself. The Code of Hammurabi, dating to 1754 BCE, is one of the earliest and most complete written legal codes. These innovations from the land between the Tigris and Euphrates rivers form the foundation of all human civilization.',
        isEnding: true,
      },
    ],
    quiz: [
      {
        id: 'q-meso-1',
        question: 'What was the name of the writing system developed in Mesopotamia?',
        options: ['Hieroglyphics', 'Cuneiform', 'Sanskrit', 'Phoenician'],
        correctIndex: 1,
        explanation: 'Cuneiform, meaning "wedge-shaped," was developed by the Sumerians around 3500 BCE in Mesopotamia.',
        xpReward: 15,
      },
      {
        id: 'q-meso-2',
        question: 'Why do we have 60 minutes in an hour?',
        options: ['Greek astronomers decided it', 'The Babylonians used a base-60 system', 'It was a Roman convention', 'It divides evenly by 10'],
        correctIndex: 1,
        explanation: 'The Babylonian base-60 (sexagesimal) number system, inherited from the Sumerians, is why we have 60 minutes in an hour.',
        xpReward: 15,
      },
    ],
  },
  {
    id: 'cold-war',
    title: 'The Cold War',
    subtitle: 'Superpowers on the brink',
    era: 'contemporary',
    region: 'europe',
    duration: '5 min',
    xpReward: 65,
    icon: '🌍',
    prerequisiteIds: ['world-war-2'],
    storyNodes: [
      {
        id: 'cw-1',
        narrative: 'October 1962. You are a U-2 spy plane pilot flying over Cuba. Your camera captures something terrifying: Soviet nuclear missile launch sites, nearly complete, aimed directly at the United States. President Kennedy is briefed. The world stands on the brink of nuclear annihilation. For thirteen days, the fate of humanity hangs by a thread. What does your intelligence report recommend?',
        choices: [
          { id: 'cw1a', text: 'Advocate for a naval blockade of Cuba', consequence: 'The blockade gives the Soviets time to back down. Khrushchev agrees to remove the missiles.', xpBonus: 20 },
          { id: 'cw1b', text: 'Recommend immediate airstrikes on the missile sites', consequence: 'The military option risks nuclear war, but shows American resolve. The Soviets hesitate.', xpBonus: 10 },
        ],
      },
      {
        id: 'cw-2',
        narrative: 'The Cuban Missile Crisis is the closest the world comes to nuclear war. From 1947 to 1991, the United States and Soviet Union engage in a global standoff — fighting proxy wars in Korea, Vietnam, Afghanistan, and dozens of other nations. The Space Race, the Arms Race, and espionage define the era. The Berlin Wall falls in 1989. The Soviet Union dissolves in 1991. The Cold War ends — but its legacy shapes the world to this day.',
        isEnding: true,
      },
    ],
    quiz: [
      {
        id: 'q-cw-1',
        question: 'What event brought the world closest to nuclear war?',
        options: ['The Berlin Blockade', 'The Korean War', 'The Cuban Missile Crisis', 'The Vietnam War'],
        correctIndex: 2,
        explanation: 'The Cuban Missile Crisis in October 1962 brought the US and Soviet Union closest to nuclear war.',
        xpReward: 15,
      },
      {
        id: 'q-cw-2',
        question: 'In what year did the Soviet Union dissolve?',
        options: ['1989', '1990', '1991', '1992'],
        correctIndex: 2,
        explanation: 'The Soviet Union officially dissolved on December 26, 1991, ending the Cold War.',
        xpReward: 15,
      },
    ],
  },
]

export function getLessonById(id: string): Lesson | undefined {
  return LESSONS.find((l) => l.id === id)
}

export function getLessonsByEra(era: EraId): Lesson[] {
  return LESSONS.filter((l) => l.era === era)
}

export function getLessonsByRegion(region: RegionId): Lesson[] {
  return LESSONS.filter((l) => l.region === region)
}

export const DAILY_CHALLENGES: DailyChallenge[] = [
  {
    id: 'daily-1',
    date: '2026-05-01',
    title: 'Empire Builders',
    description: 'Test your knowledge of history\'s greatest empires',
    xpReward: 100,
    timeLimit: 60,
    questions: [
      { id: 'dc1', question: 'Which empire was the largest by land area?', options: ['Roman Empire', 'British Empire', 'Mongol Empire', 'Ottoman Empire'], correctIndex: 2, explanation: 'The Mongol Empire was the largest contiguous land empire, spanning 9 million square miles.', xpReward: 20 },
      { id: 'dc2', question: 'Who founded the Ottoman Empire?', options: ['Suleiman the Magnificent', 'Osman I', 'Mehmed II', 'Selim I'], correctIndex: 1, explanation: 'Osman I founded the Ottoman Empire around 1299 in Anatolia.', xpReward: 20 },
      { id: 'dc3', question: 'How long did the Roman Empire last?', options: ['200 years', '500 years', '1,000 years', '1,500 years'], correctIndex: 3, explanation: 'From 27 BCE to 1453 CE (Eastern Roman Empire), Rome lasted nearly 1,500 years.', xpReward: 20 },
      { id: 'dc4', question: 'Which empire built Machu Picchu?', options: ['Maya', 'Aztec', 'Inca', 'Olmec'], correctIndex: 2, explanation: 'Machu Picchu was built by the Inca Empire in the 15th century.', xpReward: 20 },
      { id: 'dc5', question: 'What was the first civilization to develop writing?', options: ['Egypt', 'China', 'Sumer', 'Indus Valley'], correctIndex: 2, explanation: 'Sumer in Mesopotamia developed cuneiform writing around 3500 BCE.', xpReward: 20 },
    ],
  },
  {
    id: 'daily-2',
    date: '2026-05-02',
    title: 'Revolutions That Changed the World',
    description: 'From France to America — how revolutions shaped modern society',
    xpReward: 100,
    timeLimit: 60,
    questions: [
      { id: 'dc6', question: 'What year did the American Revolution begin?', options: ['1765', '1773', '1776', '1783'], correctIndex: 2, explanation: 'The American Revolution began with armed conflict in 1775, and independence was declared in 1776.', xpReward: 20 },
      { id: 'dc7', question: 'Which revolution inspired Karl Marx?', options: ['American Revolution', 'French Revolution', 'Russian Revolution', 'Industrial Revolution'], correctIndex: 1, explanation: 'The French Revolution\'s class struggles deeply influenced Marx\'s theories about class conflict.', xpReward: 20 },
      { id: 'dc8', question: 'What was the "Reign of Terror" in France?', options: ['A plague epidemic', 'A period of mass executions', 'A military campaign', 'A famine'], correctIndex: 1, explanation: 'The Reign of Terror (1793-1794) saw 17,000 people executed by guillotine.', xpReward: 20 },
      { id: 'dc9', question: 'Who led the Bolshevik Revolution?', options: ['Joseph Stalin', 'Leon Trotsky', 'Vladimir Lenin', 'Karl Marx'], correctIndex: 2, explanation: 'Vladimir Lenin led the Bolshevik Revolution in October 1917.', xpReward: 20 },
      { id: 'dc10', question: 'What did the Haitian Revolution achieve?', options: ['Independence from Britain', 'Abolition of slavery', 'Democracy in the Caribbean', 'End of colonialism in the Americas'], correctIndex: 1, explanation: 'The Haitian Revolution (1791-1804) was the first successful large-scale slave revolt, establishing Haiti as a free republic.', xpReward: 20 },
    ],
  },
]

export const LEADERBOARD: LeaderboardEntry[] = [
  { rank: 1, name: 'HistoryNerd42', xp: 4850, avatar: '👑' },
  { rank: 2, name: 'TimeTraveler', xp: 4200, avatar: '⏰' },
  { rank: 3, name: 'ScholarOfAges', xp: 3980, avatar: '📚' },
  { rank: 4, name: 'AncientWisdom', xp: 3650, avatar: '🏛️' },
  { rank: 5, name: 'ChronoKnight', xp: 3400, avatar: '⚔️' },
  { rank: 6, name: 'MapMaker', xp: 3100, avatar: '🗺️' },
  { rank: 7, name: 'ScrollReader', xp: 2890, avatar: '📜' },
  { rank: 8, name: 'ArtifactHunter', xp: 2650, avatar: '🏺' },
  { rank: 9, name: 'BattleScholar', xp: 2400, avatar: '🛡️' },
  { rank: 10, name: 'LoreWeaver', xp: 2100, avatar: '✨' },
]
