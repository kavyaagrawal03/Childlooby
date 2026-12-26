import type {
  AlphabetEntry,
  AssessmentPack,
  HindiLetterEntry,
  StoryBook,
  VideoLesson,
  VisualDiagram,
  WorksheetItem,
} from '@/src/types';

export const AVATAR_OPTIONS = [
  { id: 'Sprout', emoji: '🌱', label: 'Sprout', bg: '#dcf8ec' },
  { id: 'Bunny', emoji: '🐰', label: 'Bunny', bg: '#ffe4de' },
  { id: 'Owl', emoji: '🦉', label: 'Owl', bg: '#ede9fe' },
  { id: 'Star', emoji: '⭐', label: 'Star', bg: '#fff6cc' },
  { id: 'Fox', emoji: '🦊', label: 'Fox', bg: '#ffedd5' },
  { id: 'Butterfly', emoji: '🦋', label: 'Butterfly', bg: '#dff0ff' },
];

export const BADGE_DEFS = [
  { id: 'first_bloom', title: 'First Bloom', titleHi: 'पहली कली', desc: 'Started your LittleBloom journey', emoji: '🌱' },
  { id: 'alpha_friend', title: 'Alphabet Friend', titleHi: 'अक्षर मित्र', desc: 'Explored 5 letters in English Academy', emoji: '🔤' },
  { id: 'math_star', title: 'Number Star', titleHi: 'संख्या सितारा', desc: 'Solved maths puzzles with objects', emoji: '🍎' },
  { id: 'science_scout', title: 'Science Scout', titleHi: 'विज्ञान खोजकर्ता', desc: 'Explored a nature or space diagram', emoji: '🔭' },
  { id: 'story_lover', title: 'Story Reader', titleHi: 'कहानी प्रेमी', desc: 'Finished a storybook read-aloud', emoji: '📚' },
  { id: 'artist_badge', title: 'Little Artist', titleHi: 'नन्हा कलाकार', desc: 'Saved a drawing in Creativity Studio', emoji: '🎨' },
  { id: 'game_champ', title: 'Game Champion', titleHi: 'खेल विजेता', desc: 'Earned stars in Educational Games', emoji: '🏆' },
  { id: 'quiz_hero', title: 'Quiz Hero', titleHi: 'क्विज़ हीरो', desc: 'Completed an assessment quiz', emoji: '✨' },
];

export const ALPHABET_DATA: AlphabetEntry[] = [
  { letter: 'A', word: 'Apple', wordHi: 'सेब', emoji: '🍎', phonics: '/æ/ — Ah', isVowel: true, sentence: 'A is for a sweet red Apple.', sentenceHi: 'A से मीठा लाल सेब होता है।', color: '#ffe4de', quizOptions: ['Apple', 'Ball', 'Cat'] },
  { letter: 'B', word: 'Ball', wordHi: 'गेंद', emoji: '⚽', phonics: '/b/ — Buh', isVowel: false, sentence: 'B is for a bouncy Ball.', sentenceHi: 'B से उछलती गेंद होती है।', color: '#dff0ff', quizOptions: ['Duck', 'Ball', 'Apple'] },
  { letter: 'C', word: 'Cat', wordHi: 'बिल्ली', emoji: '🐱', phonics: '/k/ — Kuh', isVowel: false, sentence: 'C is for a soft little Cat.', sentenceHi: 'C से प्यारी छोटी बिल्ली होती है।', color: '#fff6cc', quizOptions: ['Cat', 'Fish', 'Egg'] },
  { letter: 'D', word: 'Duck', wordHi: 'बत्तख', emoji: '🦆', phonics: '/d/ — Duh', isVowel: false, sentence: 'D is for a yellow Duck.', sentenceHi: 'D से पीली बत्तख होती है।', color: '#dcf8ec', quizOptions: ['Frog', 'Duck', 'Hat'] },
  { letter: 'E', word: 'Elephant', wordHi: 'हाथी', emoji: '🐘', phonics: '/ɛ/ — Eh', isVowel: true, sentence: 'E is for a gentle Elephant.', sentenceHi: 'E से बड़ा प्यारा हाथी होता है।', color: '#ede9fe', quizOptions: ['Elephant', 'Grape', 'Igloo'] },
  { letter: 'F', word: 'Fish', wordHi: 'मछली', emoji: '🐠', phonics: '/f/ — Fuh', isVowel: false, sentence: 'F is for a shiny Fish.', sentenceHi: 'F से चमकदार मछली होती है।', color: '#dff0ff', quizOptions: ['Fish', 'Kite', 'Lion'] },
  { letter: 'G', word: 'Grapes', wordHi: 'अंगूर', emoji: '🍇', phonics: '/g/ — Guh', isVowel: false, sentence: 'G is for juicy Grapes.', sentenceHi: 'G से रसीले अंगूर होते हैं।', color: '#ede9fe', quizOptions: ['Grapes', 'Apple', 'Moon'] },
  { letter: 'H', word: 'House', wordHi: 'घर', emoji: '🏡', phonics: '/h/ — Huh', isVowel: false, sentence: 'H is for our cozy House.', sentenceHi: 'H से हमारा प्यारा घर होता है।', color: '#dcf8ec', quizOptions: ['Nest', 'House', 'Owl'] },
  { letter: 'I', word: 'Ice Cream', wordHi: 'आइसक्रीम', emoji: '🍦', phonics: '/ɪ/ — Ih', isVowel: true, sentence: 'I is for cool Ice Cream.', sentenceHi: 'I से ठंडी आइसक्रीम होती है।', color: '#ffe4de', quizOptions: ['Ice Cream', 'Jam', 'Kite'] },
  { letter: 'J', word: 'Juice', wordHi: 'जूस', emoji: '🧃', phonics: '/dʒ/ — Juh', isVowel: false, sentence: 'J is for fresh mango Juice.', sentenceHi: 'J से ताज़ा आम का जूस होता है।', color: '#fff6cc', quizOptions: ['Juice', 'Pear', 'Rose'] },
  { letter: 'K', word: 'Kite', wordHi: 'पतंग', emoji: '🪁', phonics: '/k/ — Kuh', isVowel: false, sentence: 'K is for a flying Kite.', sentenceHi: 'K से उड़ती पतंग होती है।', color: '#dff0ff', quizOptions: ['Kite', 'Sun', 'Tree'] },
  { letter: 'L', word: 'Lion', wordHi: 'शेर', emoji: '🦁', phonics: '/l/ — Luh', isVowel: false, sentence: 'L is for a brave Lion.', sentenceHi: 'L से बहादुर शेर होता है।', color: '#fff6cc', quizOptions: ['Lion', 'Van', 'Watch'] },
  { letter: 'M', word: 'Mango', wordHi: 'आम', emoji: '🥭', phonics: '/m/ — Muh', isVowel: false, sentence: 'M is for a sweet Mango.', sentenceHi: 'M से मीठा आम होता है।', color: '#ffe4de', quizOptions: ['Mango', 'Nest', 'Zebra'] },
  { letter: 'N', word: 'Nest', wordHi: 'घोंसला', emoji: '🪺', phonics: '/n/ — Nuh', isVowel: false, sentence: 'N is for a tiny bird Nest.', sentenceHi: 'N से चिड़िया का घोंसला होता है।', color: '#dcf8ec', quizOptions: ['Nest', 'Queen', 'Ball'] },
  { letter: 'O', word: 'Orange', wordHi: 'संतरा', emoji: '🍊', phonics: '/ɒ/ — Aw', isVowel: true, sentence: 'O is for a round Orange.', sentenceHi: 'O से गोल संतरा होता है।', color: '#ffedd5', quizOptions: ['Orange', 'Duck', 'Fish'] },
  { letter: 'P', word: 'Parrot', wordHi: 'तोता', emoji: '🦜', phonics: '/p/ — Puh', isVowel: false, sentence: 'P is for a green Parrot.', sentenceHi: 'P से हरा तोता होता है।', color: '#dcf8ec', quizOptions: ['Parrot', 'Tiger', 'Umbrella'] },
  { letter: 'Q', word: 'Queen', wordHi: 'रानी', emoji: '👑', phonics: '/kw/ — Kwuh', isVowel: false, sentence: 'Q is for a kind Queen.', sentenceHi: 'Q से दयालु रानी होती है।', color: '#ede9fe', quizOptions: ['Queen', 'Rabbit', 'Yak'] },
  { letter: 'R', word: 'Rainbow', wordHi: 'इंद्रधनुष', emoji: '🌈', phonics: '/r/ — Ruh', isVowel: false, sentence: 'R is for a bright Rainbow.', sentenceHi: 'R से रंगीन इंद्रधनुष होता है।', color: '#dff0ff', quizOptions: ['Rainbow', 'Apple', 'Kite'] },
  { letter: 'S', word: 'Sun', wordHi: 'सूरज', emoji: '☀️', phonics: '/s/ — Suh', isVowel: false, sentence: 'S is for the smiling Sun.', sentenceHi: 'S से मुस्कुराता सूरज होता है।', color: '#fff6cc', quizOptions: ['Sun', 'Mango', 'Watch'] },
  { letter: 'T', word: 'Tree', wordHi: 'पेड़', emoji: '🌳', phonics: '/t/ — Tuh', isVowel: false, sentence: 'T is for a leafy Tree.', sentenceHi: 'T से हरा-भरा पेड़ होता है।', color: '#dcf8ec', quizOptions: ['Tree', 'Violin', 'Xylophone'] },
  { letter: 'U', word: 'Umbrella', wordHi: 'छाता', emoji: '☂️', phonics: '/ʌ/ — Uh', isVowel: true, sentence: 'U is for a rain Umbrella.', sentenceHi: 'U से बारिश का छाता होता है।', color: '#ede9fe', quizOptions: ['Umbrella', 'Lion', 'Cat'] },
  { letter: 'V', word: 'Violin', wordHi: 'वायलिन', emoji: '🎻', phonics: '/v/ — Vuh', isVowel: false, sentence: 'V is for a singing Violin.', sentenceHi: 'V से मधुर वायलिन होता है।', color: '#ffe4de', quizOptions: ['Violin', 'Duck', 'Star'] },
  { letter: 'W', word: 'Watermelon', wordHi: 'तरबूज', emoji: '🍉', phonics: '/w/ — Wuh', isVowel: false, sentence: 'W is for cool Watermelon.', sentenceHi: 'W से ठंडा तरबूज होता है।', color: '#dcf8ec', quizOptions: ['Watermelon', 'Owl', 'Queen'] },
  { letter: 'X', word: 'Xylophone', wordHi: 'ज़ाइलोफ़ोन', emoji: '🎼', phonics: '/z/ — Zuh', isVowel: false, sentence: 'X is for a music Xylophone.', sentenceHi: 'X से संगीत का ज़ाइलोफ़ोन होता है।', color: '#dff0ff', quizOptions: ['Xylophone', 'Ball', 'Nest'] },
  { letter: 'Y', word: 'Yak', wordHi: 'याक', emoji: '🐃', phonics: '/j/ — Yuh', isVowel: false, sentence: 'Y is for a fluffy Yak.', sentenceHi: 'Y से प्यारा याक होता है।', color: '#fff6cc', quizOptions: ['Yak', 'Grapes', 'Fish'] },
  { letter: 'Z', word: 'Zebra', wordHi: 'ज़ेब्रा', emoji: '🦓', phonics: '/z/ — Zuh', isVowel: false, sentence: 'Z is for a striped Zebra.', sentenceHi: 'Z से धारियों वाला ज़ेब्रा होता है।', color: '#ede9fe', quizOptions: ['Zebra', 'Orange', 'Tree'] },
];

export const CVC_WORDS = [
  { word: 'CAT', emoji: '🐱', sound: 'C - A - T', hi: 'बिल्ली' },
  { word: 'DOG', emoji: '🐶', sound: 'D - O - G', hi: 'कुत्ता' },
  { word: 'SUN', emoji: '☀️', sound: 'S - U - N', hi: 'सूरज' },
  { word: 'HAT', emoji: '👒', sound: 'H - A - T', hi: 'टोपी' },
  { word: 'PEN', emoji: '🖊️', sound: 'P - E - N', hi: 'कलम' },
  { word: 'BUS', emoji: '🚌', sound: 'B - U - S', hi: 'बस' },
  { word: 'CUP', emoji: '☕', sound: 'C - U - P', hi: 'कप' },
  { word: 'NET', emoji: '🥅', sound: 'N - E - T', hi: 'जाल' },
];

export const SIGHT_WORDS = [
  { word: 'I', example: 'I am happy.' },
  { word: 'AM', example: 'I am five.' },
  { word: 'THE', example: 'The sun shines.' },
  { word: 'MY', example: 'My bag is blue.' },
  { word: 'IS', example: 'This is a tree.' },
  { word: 'SEE', example: 'I see a bird.' },
  { word: 'LIKE', example: 'I like apples.' },
  { word: 'CAN', example: 'I can jump.' },
];

export const VOCAB_CATEGORIES = [
  {
    title: 'Fruits & Veggies',
    titleHi: 'फल और सब्ज़ियाँ',
    items: [
      { word: 'Mango', hi: 'आम', emoji: '🥭' },
      { word: 'Banana', hi: 'केला', emoji: '🍌' },
      { word: 'Carrot', hi: 'गाजर', emoji: '🥕' },
      { word: 'Tomato', hi: 'टमाटर', emoji: '🍅' },
    ],
  },
  {
    title: 'Animals & Birds',
    titleHi: 'जानवर और पक्षी',
    items: [
      { word: 'Peacock', hi: 'मोर', emoji: '🦚' },
      { word: 'Rabbit', hi: 'खरगोश', emoji: '🐰' },
      { word: 'Elephant', hi: 'हाथी', emoji: '🐘' },
      { word: 'Butterfly', hi: 'तितली', emoji: '🦋' },
    ],
  },
  {
    title: 'Colours & Shapes',
    titleHi: 'रंग और आकार',
    items: [
      { word: 'Red', hi: 'लाल', emoji: '🔴' },
      { word: 'Blue', hi: 'नीला', emoji: '🔵' },
      { word: 'Yellow', hi: 'पीला', emoji: '🟡' },
      { word: 'Green', hi: 'हरा', emoji: '🟢' },
    ],
  },
];

export const SCIENCE_TOPICS = [
  { id: 'sci-senses', title: 'Five Senses', titleHi: 'पाँच इंद्रियाँ', emoji: '👀', fact: 'Eyes see, ears hear, nose smells, tongue tastes, and skin feels.', factHi: 'आँखें देखती हैं, कान सुनते हैं, नाक सूंघती है, जीभ स्वाद लेती है और त्वचा महसूस करती है।' },
  { id: 'sci-plants', title: 'Plants & Sunlight', titleHi: 'पौधे और धूप', emoji: '🌻', fact: 'Plants drink water with roots and make food using sunlight and green leaves.', factHi: 'पौधे जड़ों से पानी पीते हैं और धूप से अपना भोजन बनाते हैं।' },
  { id: 'sci-water', title: 'Water & Rain', titleHi: 'पानी और बारिश', emoji: '🌧️', fact: 'Warm sun lifts water up to form fluffy clouds that bring gentle rain.', factHi: 'धूप से पानी भाप बनकर बादल बनता है और फिर बारिश आती है।' },
  { id: 'sci-space', title: 'Solar System', titleHi: 'सौर मंडल', emoji: '🪐', fact: 'Eight planets travel around our bright warm Sun, and Earth is our green home.', factHi: 'आठ ग्रह हमारे सूरज के चारों ओर घूमते हैं और पृथ्वी हमारा घर है।' },
  { id: 'sci-daynight', title: 'Day and Night', titleHi: 'दिन और रात', emoji: '🌓', fact: 'As Earth spins slowly, the side facing the Sun has day and the other side has night.', factHi: 'जब पृथ्वी घूमती है, सूरज की तरफ़ दिन और दूसरी तरफ़ रात होती है।' },
  { id: 'sci-healthy', title: 'Healthy Habits', titleHi: 'अच्छी आदतें', emoji: '🪥', fact: 'Brushing teeth twice, eating fruit, drinking clean water, and sleeping early keep us strong.', factHi: 'रोज़ ब्रश करना, फल खाना, पानी पीना और जल्दी सोना हमें स्वस्थ रखता है।' },
];

export const GK_TOPICS = [
  { id: 'gk-india', title: 'India — Our Country', titleHi: 'भारत — हमारा देश', emoji: '🇮🇳', fact: 'India’s capital is New Delhi. Our flag has saffron, white, green, and a blue wheel.', factHi: 'भारत की राजधानी नई दिल्ली है। हमारे झंडे में केसरिया, सफ़ेद, हरा रंग और अशोक चक्र है।' },
  { id: 'gk-symbols', title: 'National Symbols', titleHi: 'राष्ट्रीय प्रतीक', emoji: '🦚', fact: 'Lotus is the national flower, Peacock is the bird, Tiger is the animal, and Mango is the fruit.', factHi: 'कमल राष्ट्रीय फूल, मोर पक्षी, बाघ पशु और आम राष्ट्रीय फल है।' },
  { id: 'gk-helpers', title: 'Community Helpers', titleHi: 'हमारे सहायक', emoji: '👩‍⚕️', fact: 'Teachers help us learn, doctors help us feel well, and farmers grow our tasty food.', factHi: 'शिक्षक पढ़ाते हैं, डॉक्टर इलाज करते हैं और किसान अनाज उगाते हैं।' },
  { id: 'gk-festivals', title: 'Festivals of Joy', titleHi: 'खुशियों के त्योहार', emoji: '🪔', fact: 'Diwali brings glowing diyas, Holi brings colours, Eid brings hugs, and Christmas brings songs.', factHi: 'दिवाली रोशनी, होली रंग, ईद प्यार और क्रिसमस खुशियों के गीत लाता है।' },
  { id: 'gk-transport', title: 'Ways to Travel', titleHi: 'यातायात के साधन', emoji: '🚂', fact: 'Cars drive on roads, trains run on tracks, boats float on water, and planes fly in the sky.', factHi: 'कार सड़क पर, ट्रेन पटरी पर, नाव पानी में और हवाई जहाज़ आसमान में चलता है।' },
  { id: 'gk-continents', title: 'Earth’s Continents', titleHi: 'सात महाद्वीप', emoji: '🌍', fact: 'Our Earth has seven big land pieces called continents. India is in Asia!', factHi: 'पृथ्वी पर सात बड़े महाद्वीप हैं। भारत एशिया में है!' },
];

export const LIFE_SKILLS = [
  {
    id: 'ls-intro',
    title: 'Hello, This Is Me!',
    titleHi: 'नमस्ते, यह मैं हूँ!',
    emoji: '👋',
    scenario: 'When you meet a new friend, smile and say your name and age.',
    prompt: 'Practice saying: "Hello! My name is ___ and I am 5 years old!"',
    choices: [
      { label: 'Smile and say hello', safe: true, note: 'Wonderful! Friendly greetings help us make new friends.' },
      { label: 'Look away quietly', safe: false, note: 'It is okay to feel shy—try a tiny wave first!' },
    ],
  },
  {
    id: 'ls-manners',
    title: 'Magic Words',
    titleHi: 'जादुई शब्द',
    emoji: '🙏',
    scenario: 'Someone gives you a crayon or helps you pick up a book.',
    prompt: 'Which magic word should you say?',
    choices: [
      { label: 'Please & Thank you', safe: true, note: 'Yes! Magic words spread smiles everywhere.' },
      { label: 'Grab it fast', safe: false, note: 'Asking gently with "Please" is much kinder.' },
    ],
  },
  {
    id: 'ls-safety',
    title: 'Safe & Unsafe Choices',
    titleHi: 'सुरक्षित आदतें',
    emoji: '🛡️',
    scenario: 'A stranger offers you a candy outside the park gate.',
    prompt: 'What is the safe choice?',
    choices: [
      { label: 'Say NO and tell a trusted grown-up', safe: true, note: 'Smart and brave! Always tell Mum, Dad, or your teacher.' },
      { label: 'Take it and walk away', safe: false, note: 'Never go with or take snacks from strangers. Stay near trusted adults.' },
    ],
  },
  {
    id: 'ls-emotions',
    title: 'Naming My Feelings',
    titleHi: 'मेरी भावनाएँ',
    emoji: '💛',
    scenario: 'Your tall block tower just fell down and you feel frustrated.',
    prompt: 'What helps your calm heart?',
    choices: [
      { label: 'Take 3 slow breaths and try again', safe: true, note: 'Slow breaths calm our brain so we can rebuild even better!' },
      { label: 'Throw the blocks away', safe: false, note: 'Let’s pause, breathe slowly, and ask for a helping hand.' },
    ],
  },
];

export const VIDEO_LESSONS: VideoLesson[] = [
  {
    id: 'vid-vowels',
    title: 'Meet the Five Friendly Vowels',
    titleHi: 'पाँच प्यारे स्वर (A E I O U)',
    category: 'Phonics',
    minutes: 3,
    level: 'beginner',
    accent: '#dff0ff',
    coverEmoji: '🎶',
    scenes: [
      { heading: 'Hello Vowels!', headingHi: 'नमस्ते स्वर!', narration: 'Five special letters help build almost every word: A, E, I, O, and U!', narrationHi: 'पाँच खास अक्षर लगभग हर शब्द बनाने में मदद करते हैं: A, E, I, O, और U!', visualEmoji: '🅰️', accent: '#dff0ff', durationSec: 6 },
      { heading: 'A & E Sounds', headingHi: 'A और E की आवाज़', narration: 'A says ah like Apple. E says eh like Elephant!', narrationHi: 'A की आवाज़ ऐ, जैसे Apple। E की आवाज़ ए, जैसे Elephant!', visualEmoji: '🍎', accent: '#ffe4de', durationSec: 6 },
      { heading: 'I, O & U Sounds', headingHi: 'I, O और U की आवाज़', narration: 'I says ih like Igloo. O says aw like Orange. U says uh like Umbrella!', narrationHi: 'I जैसे Ice Cream, O जैसे Orange, और U जैसे Umbrella!', visualEmoji: '☂️', accent: '#ede9fe', durationSec: 6 },
    ],
  },
  {
    id: 'vid-counting',
    title: 'Counting Apples from 1 to 10',
    titleHi: '1 से 10 तक सेब गिनना',
    category: 'Maths',
    minutes: 3,
    level: 'beginner',
    accent: '#dcf8ec',
    coverEmoji: '🍎',
    scenes: [
      { heading: 'Start at One', headingHi: 'एक से शुरू करें', narration: 'Let us count slowly together: 1, 2, 3 crisp red apples!', narrationHi: 'आओ साथ में धीरे-धीरे गिनें: एक, दो, तीन लाल सेब!', visualEmoji: '🍎', accent: '#ffe4de', durationSec: 5 },
      { heading: 'Keep Going!', headingHi: 'आगे बढ़ो!', narration: 'Add three more: 4, 5, 6! Look at the basket fill up.', narrationHi: 'तीन और जोड़ें: चार, पाँच, छह! टोकरी भर रही है।', visualEmoji: '🧺', accent: '#dcf8ec', durationSec: 5 },
      { heading: 'Reach Ten!', headingHi: 'दस तक पहुँचो!', narration: '7, 8, 9, and 10 sparkling apples. You counted to ten!', narrationHi: 'सात, आठ, नौ और दस! आपने पूरे दस गिन लिए!', visualEmoji: '🌟', accent: '#fff6cc', durationSec: 6 },
    ],
  },
  {
    id: 'vid-water',
    title: 'How Do Clouds Make Rain?',
    titleHi: 'बादल बारिश कैसे लाते हैं?',
    category: 'Science',
    minutes: 4,
    level: 'growing',
    accent: '#dff0ff',
    coverEmoji: '🌧️',
    scenes: [
      { heading: 'Warm Sunshine', headingHi: 'गुनगुनी धूप', narration: 'The sun warms puddles and rivers so tiny water drops float up into the sky.', narrationHi: 'सूरज की गर्मी से पानी की नन्ही बूँदें भाप बनकर आसमान में उड़ जाती हैं।', visualEmoji: '☀️', accent: '#fff6cc', durationSec: 6 },
      { heading: 'Fluffy Clouds', headingHi: 'रुई जैसे बादल', narration: 'Up in the cool sky, those drops hug together to make a big fluffy cloud.', narrationHi: 'ऊपर ठंडी हवा में वे बूँदें मिलकर बादल बनाती हैं।', visualEmoji: '☁️', accent: '#dff0ff', durationSec: 6 },
      { heading: 'Gentle Rain', headingHi: 'प्यारी बारिश', narration: 'When the cloud gets heavy, down falls rain to water all the flowers and trees!', narrationHi: 'जब बादल भारी हो जाते हैं, तब बारिश पेड़ों और फूलों को पानी देती है!', visualEmoji: '🌧️', accent: '#dcf8ec', durationSec: 6 },
    ],
  },
  {
    id: 'vid-india',
    title: 'Our Beautiful India',
    titleHi: 'हमारा प्यारा भारत',
    category: 'GK',
    minutes: 3,
    level: 'beginner',
    accent: '#fff6cc',
    coverEmoji: '🇮🇳',
    scenes: [
      { heading: 'Tricolour Flag', headingHi: 'तिरंगा झंडा', narration: 'Our flag has saffron for courage, white for peace, green for growth, and the blue Ashoka Chakra.', narrationHi: 'तिरंगे में केसरिया साहस, सफ़ेद शांति, हरा हरियाली और नीला अशोक चक्र प्रगति दिखाता है।', visualEmoji: '🇮🇳', accent: '#fff6cc', durationSec: 6 },
      { heading: 'Peacock & Lotus', headingHi: 'मोर और कमल', narration: 'The dancing peacock is our national bird, and the pink lotus is our national flower.', narrationHi: 'मोर हमारा राष्ट्रीय पक्षी और कमल हमारा राष्ट्रीय फूल है।', visualEmoji: '🦚', accent: '#dcf8ec', durationSec: 6 },
      { heading: 'Sweet Mango', headingHi: 'मीठा आम', narration: 'Golden mango is our national fruit. People across India love sharing smiles and festivals!', narrationHi: 'मीठा आम हमारा राष्ट्रीय फल है। हम सब मिलकर त्योहार मनाते हैं!', visualEmoji: '🥭', accent: '#ffe4de', durationSec: 6 },
    ],
  },
  {
    id: 'vid-manners',
    title: 'The Sharing Tree',
    titleHi: 'बाँटने का जादू',
    category: 'Life Skills',
    minutes: 3,
    level: 'beginner',
    accent: '#ede9fe',
    coverEmoji: '🤝',
    scenes: [
      { heading: 'Two Little Friends', headingHi: 'दो प्यारे दोस्त', narration: 'Mia had four crayons and Leo had zero. Mia smiled and asked, "Want to draw with me?"', narrationHi: 'मिया के पास चार रंग थे। उसने प्यार से पूछा, "क्या तुम मेरे साथ चित्र बनाओगे?"', visualEmoji: '🖍️', accent: '#ffe4de', durationSec: 6 },
      { heading: 'Double the Joy', headingHi: 'खुशी हुई दुगनी', narration: 'Together they painted a rainbow sky! Sharing made both friends twice as happy.', narrationHi: 'दोनों ने मिलकर इंद्रधनुष बनाया। बाँटने से खुशी दुगनी हो जाती है!', visualEmoji: '🌈', accent: '#dff0ff', durationSec: 6 },
    ],
  },
  {
    id: 'vid-rhyme',
    title: 'Twinkle Sky Rhyme',
    titleHi: 'टिमटिम तारे कविता',
    category: 'Rhymes',
    minutes: 2,
    level: 'beginner',
    accent: '#ede9fe',
    coverEmoji: '⭐',
    scenes: [
      { heading: 'Look Up High', headingHi: 'ऊपर देखो', narration: 'Twinkle, twinkle, little star, how I wonder what you are!', narrationHi: 'टिम-टिम करते नन्हे तारे, लगते कितने प्यारे-प्यारे!', visualEmoji: '⭐', accent: '#fff6cc', durationSec: 6 },
      { heading: 'Sparkle Bright', headingHi: 'चमको ऐसे', narration: 'Up above the world so high, like a diamond in the sky!', narrationHi: 'आसमान में दूर चमकते, हीरे जैसे तुम दम-दमकते!', visualEmoji: '🌙', accent: '#ede9fe', durationSec: 6 },
    ],
  },
  {
    id: 'vid-eng-colors',
    title: 'Rainbow Colour Walk',
    titleHi: 'इंद्रधनुष के रंग',
    category: 'English',
    minutes: 3,
    level: 'beginner',
    accent: '#ffe4de',
    coverEmoji: '🌈',
    scenes: [
      { heading: 'Red, Orange, Yellow', headingHi: 'लाल, नारंगी, पीला', narration: 'Red like an apple, orange like a marigold, yellow like the bright sunshine!', narrationHi: 'लाल सेब जैसा, नारंगी संतरे जैसा और पीला सूरज जैसा!', visualEmoji: '🌞', accent: '#fff6cc', durationSec: 6 },
      { heading: 'Green, Blue, Violet', headingHi: 'हरा, नीला, बैंगनी', narration: 'Green like fresh leaves, blue like the clear sky, violet like sweet grapes!', narrationHi: 'हरा पत्तों जैसा, नीला आसमान जैसा और बैंगनी अंगूर जैसा!', visualEmoji: '🍇', accent: '#ede9fe', durationSec: 6 },
    ],
  },
  {
    id: 'vid-story-ant',
    title: 'Tiny Ant & Helpful Dove',
    titleHi: 'चींटी और कबूतर',
    category: 'Stories',
    minutes: 4,
    level: 'beginner',
    accent: '#dcf8ec',
    coverEmoji: '🕊️',
    scenes: [
      { heading: 'A Leaf Boat', headingHi: 'पत्ते की नाव', narration: 'A tiny ant slipped into a stream. A kind dove dropped a green leaf to lift her out.', narrationHi: 'एक चींटी पानी में गिर गई। कबूतर ने उसकी मदद के लिए एक पत्ता गिराया।', visualEmoji: '🍃', accent: '#dcf8ec', durationSec: 6 },
      { heading: 'Kindness Returns', headingHi: 'भलाई का फल', narration: 'Helping hands always come back with smiles. Every small friend matters!', narrationHi: 'सच्ची दोस्ती में हम हमेशा एक-दूसरे की मदद करते हैं!', visualEmoji: '💛', accent: '#fff6cc', durationSec: 6 },
    ],
  },
];

export const STORY_BOOKS: StoryBook[] = [
  {
    id: 'book-pip',
    title: 'Pip the Curious Seed',
    titleHi: 'नन्हा बीज पिप',
    category: 'Picture',
    language: 'en',
    level: 'beginner',
    coverEmoji: '🌱',
    accent: '#dcf8ec',
    pages: [
      { text: 'Pip was a tiny brown seed sleeping under the soft soil.', textHi: 'पिप नरम मिट्टी के नीचे सो रहा एक छोटा बीज था।', illustration: '🌰', vocab: { word: 'soil', meaning: 'soft earth where plants grow', meaningHi: 'मिट्टी' } },
      { text: 'One sunny morning, gentle raindrops sang, "Wake up, Pip!"', textHi: 'एक सुबह बारिश की बूँदों ने कहा, "उठो पिप!"', illustration: '🌧️', vocab: { word: 'gentle', meaning: 'soft and kind', meaningHi: 'कोमल / हल्की' } },
      { text: 'Pip stretched up a tiny green leaf toward the warm sun.', textHi: 'पिप ने सूरज की ओर अपनी नन्ही हरी पत्ती फैलाई।', illustration: '🌱' },
      { text: 'Soon Pip bloomed into a happy yellow flower!', textHi: 'जल्दी ही पिप एक प्यारा पीला फूल बन गया!', illustration: '🌻' },
    ],
    quiz: {
      question: 'What helped Pip wake up?',
      questionHi: 'पिप को जगाने में किसने मदद की?',
      options: ['Gentle raindrops', 'A loud drum', 'A red ball'],
      answerIndex: 0,
    },
  },
  {
    id: 'book-milo',
    title: 'Milo’s Red Hat',
    titleHi: 'माइलो की लाल टोपी',
    category: 'Phonics',
    language: 'en',
    level: 'beginner',
    coverEmoji: '👒',
    accent: '#ffe4de',
    pages: [
      { text: 'Milo is a small cat. He has a big red hat.', textHi: 'माइलो एक छोटी बिल्ली है। उसके पास बड़ी लाल टोपी है।', illustration: '🐱', vocab: { word: 'cat', meaning: 'a soft furry pet', meaningHi: 'बिल्ली' } },
      { text: 'He sits on a mat in the warm yellow sun.', textHi: 'वह धूप में एक चटाई पर बैठता है।', illustration: '☀️', vocab: { word: 'mat', meaning: 'a flat rug to sit on', meaningHi: 'चटाई' } },
      { text: 'Tap, tap, tap! A bug jumps on the hat!', textHi: 'टप, टप! एक छोटा कीड़ा टोपी पर कूदता है!', illustration: '🐞' },
      { text: 'Milo laughs and waves, "Hello, little bug!"', textHi: 'माइलो हँसकर कहता है, "नमस्ते नन्हे दोस्त!"', illustration: '😄' },
    ],
    quiz: {
      question: 'What colour is Milo’s hat?',
      questionHi: 'माइलो की टोपी किस रंग की है?',
      options: ['Red', 'Blue', 'Purple'],
      answerIndex: 0,
    },
  },
  {
    id: 'book-alphabet',
    title: 'A-B-C Picnic',
    titleHi: 'ए-बी-सी पिकनिक',
    category: 'Alphabet',
    language: 'en',
    level: 'beginner',
    coverEmoji: '🧺',
    accent: '#fff6cc',
    pages: [
      { text: 'A packed sweet apples inside the picnic basket.', textHi: 'A ने टोकरी में मीठे सेब रखे।', illustration: '🍎' },
      { text: 'B bounced a blue ball on the soft green grass.', textHi: 'B ने हरी घास पर नीली गेंद उछाली।', illustration: '⚽' },
      { text: 'C shared warm cookies with a smiling cat.', textHi: 'C ने प्यारी बिल्ली के साथ बिस्कुट बाँटे।', illustration: '🍪' },
      { text: 'D played a drum while everyone danced!', textHi: 'D ने ढोल बजाया और सब नाच उठे!', illustration: '🥁' },
    ],
    quiz: {
      question: 'What did A pack for the picnic?',
      questionHi: 'A ने पिकनिक के लिए क्या रखा?',
      options: ['Sweet apples', 'Blue shoes', 'Toy cars'],
      answerIndex: 0,
    },
  },
  {
    id: 'book-tortoise',
    title: 'Steady Turtle Wins',
    titleHi: 'धीमा कछुआ जीता',
    category: 'Moral',
    language: 'en',
    level: 'growing',
    coverEmoji: '🐢',
    accent: '#dff0ff',
    pages: [
      { text: 'Turtle and Rabbit raced along the sunny garden path.', textHi: 'कछुआ और खरगोश ने बगीचे में दौड़ लगाई।', illustration: '🏁' },
      { text: 'Rabbit ran very fast, then stopped to take a nap.', textHi: 'खरगोश तेज़ भागा और फिर पेड़ के नीचे सो गया।', illustration: '😴' },
      { text: 'Turtle walked step by step and never gave up.', textHi: 'कछुआ धीरे-धीरे बिना रुके चलता रहा।', illustration: '🐢' },
      { text: 'Slow and steady Turtle crossed the finish line first!', textHi: 'धीरे पर लगातार चलते हुए कछुआ जीत गया!', illustration: '🏆' },
    ],
    quiz: {
      question: 'Why did Turtle win the race?',
      questionHi: 'कछुआ दौड़ क्यों जीता?',
      options: ['He kept going step by step', 'He flew in a plane', 'He slept under a tree'],
      answerIndex: 0,
    },
  },
  {
    id: 'book-owl',
    title: 'Ollie the Wise Owl',
    titleHi: 'समझदार उल्लू ऑली',
    category: 'Animal',
    language: 'en',
    level: 'growing',
    coverEmoji: '🦉',
    accent: '#ede9fe',
    pages: [
      { text: 'Ollie lives inside a cozy treehouse library.', textHi: 'ऑली एक प्यारी ट्रीहाउस लाइब्रेरी में रहता है।', illustration: '🌳' },
      { text: 'Every night he counts the twinkling silver stars.', textHi: 'हर रात वह चमकते तारे गिनता है।', illustration: '✨' },
      { text: 'He reads picture books to the fox and the little bear.', textHi: 'वह लोमड़ी और छोटे भालू को कहानियाँ सुनाता है।', illustration: '📚' },
    ],
    quiz: {
      question: 'Where does Ollie live?',
      questionHi: 'ऑली कहाँ रहता है?',
      options: ['Treehouse library', 'Under the ocean', 'On a bus'],
      answerIndex: 0,
    },
  },
  {
    id: 'book-hindi-gudiya',
    title: 'प्यारी तितली और फूल',
    titleHi: 'प्यारी तितली और फूल',
    category: 'Hindi',
    language: 'hi',
    level: 'beginner',
    coverEmoji: '🦋',
    accent: '#ffe4de',
    pages: [
      { text: 'बगीचे में एक रंग-बिरंगी तितली उड़ती थी।', textHi: 'A colourful butterfly flew in the garden.', illustration: '🦋', vocab: { word: 'तितली', meaning: 'butterfly', meaningHi: 'तितली' } },
      { text: 'वह लाल और पीले फूलों पर आराम करती थी।', textHi: 'She rested on red and yellow flowers.', illustration: '🌷', vocab: { word: 'फूल', meaning: 'flowers', meaningHi: 'फूल' } },
      { text: 'हर सुबह वह मीठे स्वर में सबका स्वागत करती थी।', textHi: 'Every morning she welcomed everyone happily.', illustration: '☀️' },
    ],
    quiz: {
      question: 'तितली कहाँ उड़ती थी?',
      questionHi: 'तितली कहाँ उड़ती थी?',
      options: ['बगीचे में', 'समुद्र में', 'रेगिस्तान में'],
      answerIndex: 0,
    },
  },
];

export const VISUAL_DIAGRAMS: VisualDiagram[] = [
  {
    id: 'diag-plant',
    title: 'Plant Life Cycle',
    titleHi: 'पौधे का जीवन चक्र',
    category: 'Nature',
    accent: '#dcf8ec',
    hotspots: [
      { id: 'seed', label: '1. Seed', labelHi: 'बीज', x: 18, y: 66, description: 'A tiny seed sleeps warmly in soft soil and waits for water.', descriptionHi: 'छोटा बीज मिट्टी में पानी का इंतज़ार करता है।', color: '#a16207' },
      { id: 'sprout', label: '2. Sprout', labelHi: 'अंकुर', x: 42, y: 50, description: 'Roots grow down and the first little green leaf pops up!', descriptionHi: 'जड़ें नीचे जाती हैं और हरी पत्ती बाहर निकलती है।', color: '#10b981' },
      { id: 'plant', label: '3. Young Plant', labelHi: 'छोटा पौधा', x: 64, y: 38, description: 'Sunlight and clean water help the stem stand tall and strong.', descriptionHi: 'धूप और पानी से पौधा बड़ा होता है।', color: '#059669' },
      { id: 'flower', label: '4. Flower', labelHi: 'फूल', x: 84, y: 28, description: 'A bright flower blooms and makes new seeds for tomorrow!', descriptionHi: 'खिला हुआ फूल फिर से नए बीज बनाता है।', color: '#d97706' },
    ],
    quiz: {
      question: 'What grows first from a seed?',
      options: ['Roots & tiny sprout', 'A ripe mango', 'A wooden house'],
      answerIndex: 0,
    },
  },
  {
    id: 'diag-butterfly',
    title: 'Butterfly Life Cycle',
    titleHi: 'तितली का जीवन चक्र',
    category: 'Nature',
    accent: '#ede9fe',
    hotspots: [
      { id: 'egg', label: '1. Egg', labelHi: 'अंडा', x: 18, y: 32, description: 'A butterfly lays a tiny round egg on a green leaf.', descriptionHi: 'तितली हरी पत्ती पर छोटा अंडा देती है।', color: '#f59e0b' },
      { id: 'cat', label: '2. Caterpillar', labelHi: 'इल्ली', x: 42, y: 62, description: 'The hungry caterpillar munches leaves and grows plump.', descriptionHi: 'इल्ली पत्ते खाकर बड़ी होती है।', color: '#10b981' },
      { id: 'chrysalis', label: '3. Chrysalis', labelHi: 'कोया', x: 68, y: 60, description: 'It wraps up in a cozy shell to rest and change gently.', descriptionHi: 'यह सुरक्षित खोल में आराम करके बदलती है।', color: '#6366f1' },
      { id: 'bf', label: '4. Butterfly', labelHi: 'तितली', x: 84, y: 28, description: 'A colorful butterfly opens its wings and flies to flowers!', descriptionHi: 'सुंदर तितली पंख खोलकर फूलों पर उड़ती है।', color: '#ec4899' },
    ],
    quiz: {
      question: 'What does a caterpillar turn into?',
      options: ['A butterfly', 'A puppy', 'A duck'],
      answerIndex: 0,
    },
  },
  {
    id: 'diag-water',
    title: 'Water Cycle',
    titleHi: 'जल चक्र',
    category: 'Science',
    accent: '#dff0ff',
    hotspots: [
      { id: 'sun', label: 'Sun Warms Water', labelHi: 'धूप पानी गरम करती है', x: 20, y: 22, description: 'Warm sunlight turns river water into invisible vapour rising up.', descriptionHi: 'धूप से पानी भाप बनकर ऊपर उड़ता है।', color: '#f59e0b' },
      { id: 'cloud', label: 'Clouds Form', labelHi: 'बादल बनना', x: 54, y: 22, description: 'Cool air up high turns vapour back into tiny cloud drops.', descriptionHi: 'ऊपर ठंडी हवा में भाप बादल बन जाती है।', color: '#3b82f6' },
      { id: 'rain', label: 'Rain Falls', labelHi: 'बारिश', x: 78, y: 50, description: 'Heavy clouds drop cool rain onto gardens, trees, and hills.', descriptionHi: 'बादलों से बगीचों और पेड़ों पर बारिश होती है।', color: '#0ea5e9' },
      { id: 'river', label: 'Back to River', labelHi: 'नदी में वापसी', x: 46, y: 78, description: 'Rain flows gently back into rivers, ponds, and oceans.', descriptionHi: 'बारिश का पानी फिर नदियों में मिल जाता है।', color: '#0284c7' },
    ],
    quiz: {
      question: 'Where does rain fall from?',
      options: ['Fluffy clouds', 'Green leaves', 'Toy blocks'],
      answerIndex: 0,
    },
  },
  {
    id: 'diag-solar',
    title: 'Solar System',
    titleHi: 'सौर मंडल',
    category: 'Space',
    accent: '#ede9fe',
    hotspots: [
      { id: 'sun', label: 'The Sun', labelHi: 'सूरज', x: 16, y: 50, description: 'Our bright star gives warm light to every planet.', descriptionHi: 'सूरज हमें रोशनी और गर्मी देता है।', color: '#f59e0b' },
      { id: 'earth', label: 'Earth', labelHi: 'पृथ्वी', x: 42, y: 46, description: 'Our home planet with blue oceans, green trees, and fresh air!', descriptionHi: 'हमारा हरा-भरा और नीला घर।', color: '#10b981' },
      { id: 'mars', label: 'Mars', labelHi: 'मंगल', x: 58, y: 58, description: 'The dusty red planet next door to Earth.', descriptionHi: 'लाल रंग का ग्रह मंगल।', color: '#ef4444' },
      { id: 'saturn', label: 'Saturn', labelHi: 'शनि', x: 80, y: 38, description: 'A giant golden planet wearing shiny icy rings!', descriptionHi: 'चमकते छल्लों वाला बड़ा ग्रह।', color: '#8b5cf6' },
    ],
    quiz: {
      question: 'Which planet is our home?',
      options: ['Earth', 'Saturn', 'Mars'],
      answerIndex: 0,
    },
  },
  {
    id: 'diag-senses',
    title: 'Human Body & Five Senses',
    titleHi: 'मानव शरीर और इंद्रियाँ',
    category: 'Body',
    accent: '#ffe4de',
    hotspots: [
      { id: 'eyes', label: 'Eyes — See', labelHi: 'आँखें — देखना', x: 50, y: 26, description: 'We see bright rainbows, smiles, and storybook pictures.', descriptionHi: 'हम रंग, मुस्कान और चित्र देखते हैं।', color: '#2563eb' },
      { id: 'ears', label: 'Ears — Hear', labelHi: 'कान — सुनना', x: 30, y: 32, description: 'We hear music, birds singing, and Mum’s voice.', descriptionHi: 'हम संगीत और प्यारी आवाज़ें सुनते हैं।', color: '#7c3aed' },
      { id: 'nose', label: 'Nose — Smell', labelHi: 'नाक — सूंघना', x: 50, y: 38, description: 'We smell blooming flowers and yummy kitchen food.', descriptionHi: 'हम फूलों की खुशबू सूंघते हैं।', color: '#e11d48' },
      { id: 'mouth', label: 'Tongue — Taste', labelHi: 'जीभ — स्वाद', x: 50, y: 49, description: 'We taste sweet mangoes and crunchy apples.', descriptionHi: 'हम मीठा और खट्टा स्वाद लेते हैं।', color: '#f59e0b' },
      { id: 'hands', label: 'Hands — Touch', labelHi: 'हाथ — छूना', x: 74, y: 68, description: 'Our skin feels soft kittens, warm sun, and cool water.', descriptionHi: 'हम नरम, गरम और ठंडा महसूस करते हैं।', color: '#059669' },
    ],
    quiz: {
      question: 'Which body part helps us smell flowers?',
      options: ['Nose', 'Ears', 'Feet'],
      answerIndex: 0,
    },
  },
];

export const WORKSHEETS: WorksheetItem[] = [
  {
    id: 'ws-alpha-trace',
    title: 'Alphabet Tracing A–F',
    titleHi: 'A–F अक्षर अभ्यास',
    category: 'Alphabet',
    instructions: 'Trace each capital and small letter slowly, then say the word aloud.',
    instructionsHi: 'हर अक्षर को धीरे-धीरे लिखें और शब्द बोलें।',
    kind: 'trace',
    prompts: [
      { prompt: 'A a  ·  🍎 Apple', answer: 'A a', explanation: 'Start at the top, slant left, slant right, then cross in the middle.' },
      { prompt: 'B b  ·  ⚽ Ball', answer: 'B b', explanation: 'Straight line down and two gentle bumps.' },
      { prompt: 'C c  ·  🐱 Cat', answer: 'C c', explanation: 'One smooth curved arc like a half moon.' },
      { prompt: 'D d  ·  🦆 Duck', answer: 'D d', explanation: 'Straight line down and one big friendly curve.' },
      { prompt: 'E e  ·  🐘 Elephant', answer: 'E e', explanation: 'Tall line with three tidy side shelves.' },
      { prompt: 'F f  ·  🐠 Fish', answer: 'F f', explanation: 'Tall line with two shelves on top.' },
    ],
  },
  {
    id: 'ws-missing-vowels',
    title: 'Missing Vowel Explorer',
    titleHi: 'छूटे हुए स्वर खोजें',
    category: 'Phonics',
    instructions: 'Fill in the missing vowel (a, e, i, o, u) to finish each word.',
    instructionsHi: 'सही स्वर (a, e, i, o, u) भरकर शब्द पूरा करें।',
    kind: 'missing',
    prompts: [
      { prompt: 'C _ T  (🐱)', hint: 'a / o', answer: 'a', explanation: 'C-A-T spells Cat!' },
      { prompt: 'D _ G  (🐶)', hint: 'o / u', answer: 'o', explanation: 'D-O-G spells Dog!' },
      { prompt: 'S _ N  (☀️)', hint: 'u / e', answer: 'u', explanation: 'S-U-N spells Sun!' },
      { prompt: 'P _ N  (🖊️)', hint: 'e / i', answer: 'e', explanation: 'P-E-N spells Pen!' },
      { prompt: 'F _ S H  (🐠)', hint: 'i / a', answer: 'i', explanation: 'F-I-S-H spells Fish!' },
    ],
  },
  {
    id: 'ws-count-objects',
    title: 'Count & Match 1–10',
    titleHi: 'गिनें और मिलाएँ',
    category: 'Numbers',
    instructions: 'Count each group of pictures carefully and write the number.',
    instructionsHi: 'चित्रों को गिनें और सही संख्या लिखें।',
    kind: 'count',
    prompts: [
      { prompt: '🍎 🍎 🍎', answer: '3', explanation: 'Count one by one: 1, 2, 3 apples.' },
      { prompt: '⭐ ⭐ ⭐ ⭐ ⭐', answer: '5', explanation: 'There are 5 golden stars.' },
      { prompt: '🦋 🦋', answer: '2', explanation: 'Two happy butterflies.' },
      { prompt: '🌸 🌸 🌸 🌸', answer: '4', explanation: 'Four blooming flowers.' },
      { prompt: '🍓 🍓 🍓 🍓 🍓 🍓', answer: '6', explanation: 'Six sweet strawberries.' },
    ],
  },
  {
    id: 'ws-apple-add',
    title: 'Happy Apple Addition',
    titleHi: 'सेब का जोड़',
    category: 'Maths',
    instructions: 'Count all apples together to find the sum.',
    instructionsHi: 'सारे सेब मिलाकर कुल संख्या लिखें।',
    kind: 'add',
    prompts: [
      { prompt: '🍎🍎  +  🍎  =  ?', answer: '3', explanation: '2 apples plus 1 apple equals 3 apples.' },
      { prompt: '🍊🍊  +  🍊🍊  =  ?', answer: '4', explanation: '2 plus 2 makes 4.' },
      { prompt: '⭐⭐⭐  +  ⭐⭐  =  ?', answer: '5', explanation: '3 stars plus 2 stars makes 5 stars.' },
      { prompt: '🎈🎈🎈🎈  +  🎈  =  ?', answer: '5', explanation: '4 balloons plus 1 more equals 5.' },
    ],
  },
  {
    id: 'ws-shapes',
    title: 'Shape Detective Sheet',
    titleHi: 'आकार खोजें',
    category: 'Shapes',
    instructions: 'Name each friendly shape from its clue.',
    instructionsHi: 'संकेत पढ़कर आकार का नाम लिखें।',
    kind: 'match',
    prompts: [
      { prompt: 'Round like a ball or the Sun', answer: 'Circle', explanation: 'A circle has zero corners and rolls smoothly.' },
      { prompt: 'Has 3 straight sides like a pizza slice', answer: 'Triangle', explanation: 'Tri means three—3 sides and 3 corners.' },
      { prompt: 'Has 4 equal sides like a window', answer: 'Square', explanation: 'All 4 sides of a square are equal.' },
      { prompt: 'Has 4 sides, two long and two short', answer: 'Rectangle', explanation: 'Doors and storybooks are rectangles.' },
    ],
  },
  {
    id: 'ws-gk-india',
    title: 'Discover India Sheet',
    titleHi: 'भारत की जानकारी',
    category: 'GK',
    instructions: 'Write the name of each national symbol of India.',
    instructionsHi: 'भारत के राष्ट्रीय प्रतीकों का नाम लिखें।',
    kind: 'match',
    prompts: [
      { prompt: 'National Bird (🦚)', answer: 'Peacock', explanation: 'The colourful dancing Peacock is India’s national bird.' },
      { prompt: 'National Flower (🪷)', answer: 'Lotus', explanation: 'The pink Lotus blooms on calm water.' },
      { prompt: 'National Fruit (🥭)', answer: 'Mango', explanation: 'Sweet Mango is known as the king of fruits.' },
      { prompt: 'National Animal (🐅)', answer: 'Tiger', explanation: 'The strong striped Royal Bengal Tiger.' },
    ],
  },
];

export const ASSESSMENT_PACKS: AssessmentPack[] = [
  {
    id: 'quiz-daily',
    title: 'Daily Sunshine Quiz',
    titleHi: 'आज का छोटा क्विज़',
    kind: 'daily',
    subject: 'mixed',
    description: '5 cheerful questions from English, Maths, Science & GK.',
    questions: [
      { id: 'd1', subject: 'english', question: 'Which word starts with the letter B?', questionHi: 'कौन सा शब्द B से शुरू होता है?', visual: '⚽', options: ['Ball', 'Apple', 'Sun'], answerIndex: 0, explanation: 'B says /b/ as in Ball!' },
      { id: 'd2', subject: 'maths', question: 'How many apples are here?', questionHi: 'यहाँ कितने सेब हैं?', visual: '🍎🍎🍎', options: ['2', '3', '5'], answerIndex: 1, explanation: 'Count them: 1, 2, 3!' },
      { id: 'd3', subject: 'science', question: 'What helps plants grow tall and green?', questionHi: 'पौधे बढ़ने में किससे मदद मिलती है?', visual: '🌱', options: ['Water & Sunlight', 'Plastic toys', 'Loud music'], answerIndex: 0, explanation: 'Plants need clean water and warm sunshine.' },
      { id: 'd4', subject: 'gk', question: 'Which bird is the national bird of India?', questionHi: 'भारत का राष्ट्रीय पक्षी कौन है?', visual: '🦚', options: ['Peacock', 'Penguin', 'Crow'], answerIndex: 0, explanation: 'The dancing Peacock is India’s national bird!' },
      { id: 'd5', subject: 'lifeskills', question: 'What magic word do we say after getting help?', questionHi: 'मदद मिलने पर कौन सा जादुई शब्द बोलते हैं?', visual: '🙏', options: ['Thank you', 'Go away', 'Nothing'], answerIndex: 0, explanation: '"Thank you" shows kindness and gratitude.' },
    ],
  },
  {
    id: 'quiz-weekly',
    title: 'Weekly Adventure Check',
    titleHi: 'साप्ताहिक अभ्यास',
    kind: 'weekly',
    subject: 'mixed',
    description: 'A gentle 6-question check-in covering this week’s UKG skills.',
    questions: [
      { id: 'w1', subject: 'english', question: 'Which letter is a vowel?', questionHi: 'इनमें से कौन सा अक्षर स्वर (vowel) है?', visual: '🔤', options: ['E', 'B', 'K'], answerIndex: 0, explanation: 'The 5 vowels are A, E, I, O, and U.' },
      { id: 'w2', subject: 'maths', question: '2 apples + 2 apples = ?', questionHi: '2 सेब + 2 सेब = ?', visual: '🍎🍎 + 🍎🍎', options: ['3', '4', '6'], answerIndex: 1, explanation: 'Counting all apples gives 4.' },
      { id: 'w3', subject: 'maths', question: 'Which number comes right after 7?', questionHi: '7 के ठीक बाद कौन सी संख्या आती है?', visual: '7️⃣ → ?', options: ['6', '8', '9'], answerIndex: 1, explanation: 'When counting up: 6, 7, 8!' },
      { id: 'w4', subject: 'science', question: 'We use our ears to...', questionHi: 'हम कानों से क्या करते हैं?', visual: '👂', options: ['Hear music', 'Taste fruit', 'Smell flowers'], answerIndex: 0, explanation: 'Our ears help us hear sounds.' },
      { id: 'w5', subject: 'gk', question: 'Which shape has 3 sides?', questionHi: 'किस आकार की 3 भुजाएँ होती हैं?', visual: '🔺', options: ['Triangle', 'Circle', 'Square'], answerIndex: 0, explanation: 'A triangle has 3 sides and 3 corners.' },
      { id: 'w6', subject: 'creativity', question: 'Mixing red and yellow paint makes...', questionHi: 'लाल और पीला रंग मिलाने से कौन सा रंग बनता है?', visual: '🎨', options: ['Orange', 'Blue', 'Black'], answerIndex: 0, explanation: 'Red + yellow makes warm sunny orange!' },
    ],
  },
  {
    id: 'quiz-english',
    title: 'English Phonics Check',
    titleHi: 'अंग्रेज़ी ध्वनि क्विज़',
    kind: 'subject',
    subject: 'english',
    description: 'Practice starting sounds, vowels, and simple CVC words.',
    questions: [
      { id: 'e1', subject: 'english', question: 'What starts with M?', questionHi: 'M से क्या शुरू होता है?', visual: '🥭', options: ['Mango', 'Kite', 'Duck'], answerIndex: 0, explanation: 'M is for sweet Mango!' },
      { id: 'e2', subject: 'english', question: 'Finish the word: S _ N', questionHi: 'शब्द पूरा करें: S _ N', visual: '☀️', options: ['U', 'B', 'T'], answerIndex: 0, explanation: 'S-U-N spells Sun!' },
      { id: 'e3', subject: 'english', question: 'Which word rhymes with CAT?', questionHi: 'CAT जैसा बोलने वाला शब्द कौन है?', visual: '🐱', options: ['Hat', 'Dog', 'Fish'], answerIndex: 0, explanation: 'Cat and Hat both end with -at!' },
      { id: 'e4', subject: 'english', question: 'Which letter comes after P?', questionHi: 'P के बाद कौन सा अक्षर आता है?', visual: 'P → ?', options: ['Q', 'R', 'O'], answerIndex: 0, explanation: 'In the alphabet song: O, P, Q!' },
    ],
  },
  {
    id: 'quiz-maths',
    title: 'Maths Number Fun',
    titleHi: 'गणित संख्या क्विज़',
    kind: 'subject',
    subject: 'maths',
    description: 'Visual counting, addition, greater/less, and shapes.',
    questions: [
      { id: 'm1', subject: 'maths', question: 'Which number is greater?', questionHi: 'कौन सी संख्या बड़ी है?', visual: '⚖️', options: ['9', '4', '2'], answerIndex: 0, explanation: '9 is bigger than 4 and 2.' },
      { id: 'm2', subject: 'maths', question: '5 stars minus 2 stars = ?', questionHi: '5 तारे घटा 2 तारे = ?', visual: '⭐⭐⭐⭐⭐', options: ['3', '4', '2'], answerIndex: 0, explanation: 'Take away 2 from 5 and 3 stay.' },
      { id: 'm3', subject: 'maths', question: 'What comes before 10?', questionHi: '10 से पहले क्या आता है?', visual: '? → 10', options: ['9', '11', '8'], answerIndex: 0, explanation: 'Count up: 8, 9, 10!' },
      { id: 'm4', subject: 'maths', question: 'A clock face is usually shaped like a...', questionHi: 'घड़ी आमतौर पर किस आकार की होती है?', visual: '🕙', options: ['Circle', 'Triangle', 'Line'], answerIndex: 0, explanation: 'Clocks are round circles.' },
    ],
  },
];

export const OFFLINE_BLOOM_FAQ: { keywords: string[]; answerEn: string; answerHi: string }[] = [
  {
    keywords: ['rainbow', 'color', 'colour', 'इंद्रधनुष'],
    answerEn: 'A rainbow appears when warm sunshine shines through tiny raindrops! It has 7 happy colours: Red, Orange, Yellow, Green, Blue, Indigo, and Violet.',
    answerHi: 'जब बारिश की बूँदों पर धूप पड़ती है, तो इंद्रधनुष बनता है! इसमें सात प्यारे रंग होते हैं।',
  },
  {
    keywords: ['plant', 'grow', 'tree', 'seed', 'पौधा', 'पेड़'],
    answerEn: 'Plants drink water with their roots and catch sunlight with their green leaves. That gives them food to grow tall and bloom!',
    answerHi: 'पौधे जड़ों से पानी पीते हैं और धूप से भोजन बनाते हैं। इसलिए वे हरे-भरे और बड़े होते हैं!',
  },
  {
    keywords: ['sun', 'moon', 'star', 'night', 'day', 'सूरज', 'चाँद'],
    answerEn: 'Our Earth spins slowly like a gentle top. When your side faces the Sun, it is bright daytime. When it turns away, you see the Moon and twinkling stars!',
    answerHi: 'हमारी पृथ्वी धीरे-धीरे घूमती है। सूरज की तरफ़ दिन होता है और दूसरी तरफ़ रात में चाँद-तारे दिखते हैं!',
  },
  {
    keywords: ['vowel', 'a e i o u', 'letter', 'phonics', 'अक्षर'],
    answerEn: 'There are 5 friendly vowels: A, E, I, O, and U! Almost every word needs at least one vowel friend to sing properly.',
    answerHi: 'पाँच प्यारे स्वर होते हैं: A, E, I, O, और U! लगभग हर शब्द में इनमें से कोई एक ज़रूर होता है।',
  },
  {
    keywords: ['add', 'plus', 'count', 'math', 'number', 'गिनती', 'जोड़'],
    answerEn: 'Let’s count together on our fingers! Put 2 apples in one hand and 1 in the other. Count them all: 1, 2, 3 apples!',
    answerHi: 'चलो उंगलियों पर गिनें! एक हाथ में 2 सेब और दूसरे में 1 सेब। मिलाकर हुए 1, 2, 3 सेब!',
  },
  {
    keywords: ['india', 'flag', 'peacock', 'भारत', 'मोर'],
    answerEn: 'India is our wonderful country! Our flag has saffron, white, and green with a blue wheel, and the dancing peacock is our national bird.',
    answerHi: 'भारत हमारा प्यारा देश है! हमारे तिरंगे में केसरिया, सफ़ेद और हरा रंग है, और मोर हमारा राष्ट्रीय पक्षी है।',
  },
];

export function matchOfflineBloom(query: string, lang: 'en' | 'hi'): string {
  const lower = query.toLowerCase();
  const match = OFFLINE_BLOOM_FAQ.find((item) =>
    item.keywords.some((kw) => lower.includes(kw)),
  );
  if (match) {
    return lang === 'hi' ? match.answerHi : match.answerEn;
  }
  return lang === 'hi'
    ? 'आप अभी ऑफ़लाइन हैं, इसलिए मैं केवल सहेजे गए पाठों से मदद कर सकता हूँ। इंद्रधनुष, पौधे, सूरज, स्वर, गिनती या भारत के बारे में पूछकर देखें!'
    : 'You are currently offline, so I can only share saved garden notes right now. Try asking me about rainbows, plants, the sun, vowels, counting, or India!';
}

export const MASCOT_OPTIONS = [
  { id: 'Bloom', name: 'Bloom Sprout', emoji: '🌱', color: '#dcf8ec', motto: 'Curious & kind' },
  { id: 'Milo', name: 'Milo Fox', emoji: '🦊', color: '#ffedd5', motto: 'Clever explorer' },
  { id: 'Ollie', name: 'Ollie Owl', emoji: '🦉', color: '#ede9fe', motto: 'Story reader' },
  { id: 'Sunny', name: 'Sunny Bee', emoji: '🐝', color: '#fff6cc', motto: 'Busy builder' },
];

export const HINDI_LETTERS: HindiLetterEntry[] = [
  { char: 'अ', roman: 'a', word: 'अनार', meaningEn: 'Pomegranate', emoji: '🍎', kind: 'swar', sentence: 'अ से मीठा अनार खाओ।', color: '#ffe4de' },
  { char: 'आ', roman: 'aa', word: 'आम', meaningEn: 'Mango', emoji: '🥭', kind: 'swar', sentence: 'आ से रसीला आम लाओ।', color: '#fff6cc' },
  { char: 'इ', roman: 'i', word: 'इमली', meaningEn: 'Tamarind', emoji: '🌿', kind: 'swar', sentence: 'इ से खट्टी इमली होती है।', color: '#dcf8ec' },
  { char: 'ई', roman: 'ee', word: 'ईख', meaningEn: 'Sugarcane', emoji: '🎋', kind: 'swar', sentence: 'ई से मीठी ईख।', color: '#dff0ff' },
  { char: 'उ', roman: 'u', word: 'उल्लू', meaningEn: 'Owl', emoji: '🦉', kind: 'swar', sentence: 'उ से समझदार उल्लू।', color: '#ede9fe' },
  { char: 'ऊ', roman: 'oo', word: 'ऊन', meaningEn: 'Wool', emoji: '🧶', kind: 'swar', sentence: 'ऊ से नरम ऊन।', color: '#ffe4de' },
  { char: 'ए', roman: 'e', word: 'एड़ी', meaningEn: 'Heel', emoji: '🦶', kind: 'swar', sentence: 'ए से हमारी एड़ी।', color: '#dff0ff' },
  { char: 'ओ', roman: 'o', word: 'ओखली', meaningEn: 'Mortar', emoji: '🥣', kind: 'swar', sentence: 'ओ से दादी की ओखली।', color: '#fff6cc' },
  { char: 'क', roman: 'ka', word: 'कमल', meaningEn: 'Lotus', emoji: '🪷', kind: 'vyanjan', sentence: 'क से सुंदर कमल का फूल।', color: '#ffe4de' },
  { char: 'ख', roman: 'kha', word: 'खरगोश', meaningEn: 'Rabbit', emoji: '🐰', kind: 'vyanjan', sentence: 'ख से प्यारा खरगोश।', color: '#dcf8ec' },
  { char: 'ग', roman: 'ga', word: 'गाय', meaningEn: 'Cow', emoji: '🐄', kind: 'vyanjan', sentence: 'ग से हमारी प्यारी गाय।', color: '#dff0ff' },
  { char: 'घ', roman: 'gha', word: 'घर', meaningEn: 'House', emoji: '🏡', kind: 'vyanjan', sentence: 'घ से हमारा साफ घर।', color: '#fff6cc' },
  { char: 'च', roman: 'cha', word: 'चाँद', meaningEn: 'Moon', emoji: '🌙', kind: 'vyanjan', sentence: 'च से चमकीला चाँद।', color: '#ede9fe' },
  { char: 'छ', roman: 'chha', word: 'छाता', meaningEn: 'Umbrella', emoji: '☂️', kind: 'vyanjan', sentence: 'छ से बारिश का छाता।', color: '#dff0ff' },
  { char: 'त', roman: 'ta', word: 'तितली', meaningEn: 'Butterfly', emoji: '🦋', kind: 'vyanjan', sentence: 'त से रंगीन तितली।', color: '#ffe4de' },
  { char: 'प', roman: 'pa', word: 'पतंग', meaningEn: 'Kite', emoji: '🪁', kind: 'vyanjan', sentence: 'प से उड़ती पतंग।', color: '#fff6cc' },
  { char: 'म', roman: 'ma', word: 'मछली', meaningEn: 'Fish', emoji: '🐠', kind: 'vyanjan', sentence: 'म से तैरती मछली।', color: '#dff0ff' },
  { char: 'स', roman: 'sa', word: 'सूरज', meaningEn: 'Sun', emoji: '☀️', kind: 'vyanjan', sentence: 'स से चमकता सूरज।', color: '#fff6cc' },
];

export const HINDI_WORDS = [
  { word: 'घर', roman: 'Ghar', meaning: 'Home', emoji: '🏡' },
  { word: 'फल', roman: 'Phal', meaning: 'Fruit', emoji: '🍎' },
  { word: 'जल', roman: 'Jal', meaning: 'Water', emoji: '💧' },
  { word: 'कमल', roman: 'Kamal', meaning: 'Lotus', emoji: '🪷' },
  { word: 'कलम', roman: 'Kalam', meaning: 'Pen', emoji: '🖊️' },
  { word: 'बत्तख', roman: 'Battakh', meaning: 'Duck', emoji: '🦆' },
];

export const COMPUTER_TOPICS = [
  { id: 'comp-what', title: 'What is a Computer?', titleHi: 'कंप्यूटर क्या है?', emoji: '💻', fact: 'A computer is a smart electronic helper that helps us learn, draw, listen, and write.', factHi: 'कंप्यूटर एक स्मार्ट मशीन है जो हमें पढ़ने, चित्र बनाने और सीखने में मदद करती है।' },
  { id: 'comp-monitor', title: 'Monitor (Screen)', titleHi: 'मॉनिटर (स्क्रीन)', emoji: '🖥️', fact: 'The monitor looks like a TV screen and shows pictures, letters, and videos.', factHi: 'मॉनिटर टीवी जैसा होता है जिस पर चित्र और अक्षर दिखते हैं।' },
  { id: 'comp-keyboard', title: 'Keyboard', titleHi: 'कीबोर्ड', emoji: '⌨️', fact: 'The keyboard has letter and number keys that we gently press to type words.', factHi: 'कीबोर्ड में अक्षरों और संख्याओं के बटन होते हैं।' },
  { id: 'comp-mouse', title: 'Mouse', titleHi: 'माउस', emoji: '🖱️', fact: 'The mouse moves the little arrow on the screen to point, click, and draw!', factHi: 'माउस स्क्रीन पर तीर को घुमाने और चुनने के काम आता है।' },
  { id: 'comp-safety', title: 'Safe Screen Habits', titleHi: 'सुरक्षित स्क्रीन आदतें', emoji: '👀', fact: 'Sit straight, keep your eyes a good distance away, take breaks, and ask a parent before opening apps.', factHi: 'सीधे बैठें, बीच-बीच में आराम करें और हमेशा माता-पिता से पूछकर ही ऐप खोलें।' },
];

export const CALENDAR_DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
export const SEASONS_LIST = [
  { name: 'Spring', emoji: '🌸', note: 'Flowers bloom and birds sing.' },
  { name: 'Summer', emoji: '☀️', note: 'Warm sunny days and sweet mangoes.' },
  { name: 'Monsoon', emoji: '🌧️', note: 'Clouds bring cool rain and rainbows.' },
  { name: 'Winter', emoji: '🧣', note: 'Chilly mornings and cozy sweaters.' },
];

export const SHOP_ITEMS = [
  { id: 'apple', name: 'Apple', emoji: '🍎', price: 2 },
  { id: 'banana', name: 'Banana', emoji: '🍌', price: 1 },
  { id: 'pencil', name: 'Pencil', emoji: '✏️', price: 3 },
  { id: 'book', name: 'Storybook', emoji: '📘', price: 5 },
  { id: 'ball', name: 'Ball', emoji: '⚽', price: 4 },
];

export const SAFE_EXPERIMENTS = [
  { id: 'exp-float', title: 'Float or Sink Bowl', emoji: '🫧', steps: 'With a parent, gently drop a dry leaf and a spoon into a bowl of water. Light leaves float!' },
  { id: 'exp-shadow', title: 'Sunny Hand Shadows', emoji: '✋', steps: 'Hold your hand in front of a lamp or sunny wall to make bunny and bird shadow shapes.' },
  { id: 'exp-seed', title: 'Cotton Bean Sprout', emoji: '🌱', steps: 'Place a wet cotton ball and a soaked moong bean in a cup near a window. Watch a root appear!' },
];

export const GARDEN_PLANTS = [
  { id: 'sprout', name: 'Happy Sprout', emoji: '🌱', cost: 0, desc: 'Your very first garden friend!' },
  { id: 'tulip', name: 'Pink Tulip', emoji: '🌷', cost: 10, desc: 'Blooms brightly in sunshine.' },
  { id: 'sunflower', name: 'Sunny Sunflower', emoji: '🌻', cost: 20, desc: 'Turns toward happy mornings.' },
  { id: 'hibiscus', name: 'Coral Hibiscus', emoji: '🌺', cost: 30, desc: 'Brings butterflies to visit.' },
  { id: 'lotus', name: 'Calm Lotus', emoji: '🪷', cost: 40, desc: 'India’s peaceful pond bloom.' },
  { id: 'cherry', name: 'Blossom Tree', emoji: '🌸', cost: 60, desc: 'A full tree of learning joy!' },
];

export const MASCOT_ACCESSORIES = [
  { id: 'leaf', label: 'Green Leaf', emoji: '🍃', cost: 0 },
  { id: 'hat', label: 'Explorer Cap', emoji: '🧢', cost: 15 },
  { id: 'glasses', label: 'Smart Glasses', emoji: '👓', cost: 25 },
  { id: 'crown', label: 'Kindness Crown', emoji: '👑', cost: 40 },
  { id: 'medal', label: 'Super Star Medal', emoji: '🏅', cost: 55 },
];

