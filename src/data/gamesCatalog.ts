export type GameCategory =
  | 'All'
  | 'English'
  | 'Hindi'
  | 'Maths'
  | 'Science'
  | 'Brain'
  | 'Life & Real'
  | 'Creative';

export type GameMode =
  | 'match'
  | 'memory'
  | 'math'
  | 'missing'
  | 'sequence'
  | 'colour'
  | 'shop'
  | 'cook'
  | 'sentence'
  | 'sort'
  | 'plant'
  | 'keyboard'
  | 'rhythm'
  | 'maze'
  | 'jigsaw'
  | 'listen'
  | 'drawlink';

export interface GameDef {
  id: string;
  title: string;
  category: Exclude<GameCategory, 'All'>;
  emoji: string;
  color: string;
  mode: GameMode;
  desc: string;
  hint: string;
}

export interface QuizPair {
  q: string;
  visual?: string;
  options: string[];
  answer: number;
}

export const FIFTY_GAMES: GameDef[] = [
  // English & Literacy (9)
  { id: 'alphabet-adv', title: 'Alphabet Games', category: 'English', emoji: '🔤', color: '#dcf8ec', mode: 'match', desc: 'Match letters A–Z to friendly pictures.', hint: 'Say the starting sound out loud!' },
  { id: 'phonics-race', title: 'Phonics Games', category: 'English', emoji: '🏁', color: '#ffe4de', mode: 'match', desc: 'Spot matching starting sounds calmly.', hint: 'Match /b/ with Ball and /s/ with Sun.' },
  { id: 'word-matching', title: 'Word Matching', category: 'English', emoji: '🔗', color: '#dff0ff', mode: 'memory', desc: 'Pair words and cute pictures together.', hint: 'Remember where you saw each tile.' },
  { id: 'spelling-puzzles', title: 'Spelling Puzzles', category: 'English', emoji: '🧩', color: '#ede9fe', mode: 'missing', desc: 'Pick missing vowels in simple words.', hint: 'Try A, E, I, O, U slowly.' },
  { id: 'sentence-building', title: 'Sentence Building', category: 'English', emoji: '🧱', color: '#fff6cc', mode: 'sentence', desc: 'Tap blocks to build neat sentences.', hint: 'Start with the capital word.' },
  { id: 'vocab-treasure', title: 'Vocabulary Treasure Hunt', category: 'English', emoji: '💎', color: '#ede9fe', mode: 'match', desc: 'Find everyday words to unlock gems.', hint: 'Think of colours, fruits, and toys.' },
  { id: 'word-detective', title: 'Word Detective', category: 'English', emoji: '🕵️', color: '#dff0ff', mode: 'match', desc: 'Read clues to spot the mystery word.', hint: 'Listen for the first letter clue.' },
  { id: 'story-comprehension', title: 'Story Comprehension', category: 'English', emoji: '📖', color: '#dcf8ec', mode: 'match', desc: 'Answer fun questions from mini-tales.', hint: 'Notice who the story talks about.' },
  { id: 'picture-story', title: 'Picture Storytelling', category: 'English', emoji: '🖼️', color: '#ffe4de', mode: 'sentence', desc: 'Put picture story words in order.', hint: 'Ask what happens first!' },

  // Hindi (2)
  { id: 'hindi-letter-match', title: 'Hindi Letter Matching', category: 'Hindi', emoji: '🪷', color: '#ffe4de', mode: 'match', desc: 'Match स्वर और व्यंजन with pictures.', hint: 'अ से अनार, क से कमल!' },
  { id: 'hindi-matra-practice', title: 'Hindi Matra Challenge', category: 'Hindi', emoji: '✨', color: '#fff6cc', mode: 'match', desc: 'Spot words with आ (ा), इ (ि), and ई (ी) matras.', hint: 'Listen for the long "aa" sound.' },

  // Maths & Time (11)
  { id: 'number-counting', title: 'Number Counting', category: 'Maths', emoji: '🔢', color: '#fff6cc', mode: 'math', desc: 'Count joyful fruits and shapes.', hint: 'Point to each picture one by one.' },
  { id: 'add-sub', title: 'Maths Race', category: 'Maths', emoji: '🏎️', color: '#ffe4de', mode: 'math', desc: 'Solve friendly addition & subtraction sums!', hint: 'Use your fingers to count along!' },
  { id: 'multiplication-monster', title: 'Multiplication Monster', category: 'Maths', emoji: '🦖', color: '#dcf8ec', mode: 'match', desc: 'Feed the monster equal groups & tables!', hint: 'Count equal baskets step by step.' },
  { id: 'division-chef', title: 'Division Chef', category: 'Maths', emoji: '👨‍🍳', color: '#ede9fe', mode: 'match', desc: 'Share pizzas & cookies fairly on plates!', hint: 'Give one to each friend equally.' },
  { id: 'shape-matching', title: 'Shape Matching', category: 'Maths', emoji: '🔺', color: '#dcf8ec', mode: 'match', desc: 'Find circles, triangles, and squares.', hint: 'Count the corners carefully.' },
  { id: 'pattern-puzzles', title: 'Pattern Puzzles', category: 'Maths', emoji: '🌀', color: '#ede9fe', mode: 'sequence', desc: 'Continue repeating fruit patterns.', hint: 'Look at the last two items.' },
  { id: 'time-clock', title: 'Clock Challenge', category: 'Maths', emoji: '⏰', color: '#fff6cc', mode: 'match', desc: 'Read o’clock & half-past hours on a clock.', hint: 'Short hand shows the hour!' },
  { id: 'calendar-games', title: 'Calendar Games', category: 'Maths', emoji: '📅', color: '#dff0ff', mode: 'sequence', desc: 'Order days of the week happily.', hint: 'Monday starts our school week.' },
  { id: 'pretend-shopping', title: 'Money Master', category: 'Maths', emoji: '₹', color: '#dcf8ec', mode: 'shop', desc: 'Buy snacks with pretend ₹ coins & notes!', hint: 'Count total rupees in your cart.' },
  { id: 'object-sorting', title: 'Object Sorting', category: 'Maths', emoji: '🧺', color: '#ede9fe', mode: 'sort', desc: 'Sort items into Fruit, Animal, or Toy.', hint: 'Can you eat it or play with it?' },

  // Science, Nature & World (10)
  { id: 'animal-id', title: 'Animal Safari', category: 'Science', emoji: '🦁', color: '#fff6cc', mode: 'match', desc: 'Spot farm, jungle, and wild animals!', hint: 'Look at stripes, trunk, or ears.' },
  { id: 'animal-sounds', title: 'Animal Sounds', category: 'Science', emoji: '🐮', color: '#dcf8ec', mode: 'listen', desc: 'Hear clues and guess who makes it.', hint: 'Tap Listen to hear the sound clue.' },
  { id: 'plant-sim', title: 'Plant-Growing Simulation', category: 'Science', emoji: '🌱', color: '#dcf8ec', mode: 'plant', desc: 'Give soil, water & sun to bloom!', hint: 'Water and sunlight make flowers grow.' },
  { id: 'solar-system', title: 'Space Mission', category: 'Science', emoji: '🚀', color: '#ede9fe', mode: 'match', desc: 'Blast off to Sun, Earth, Mars & Saturn!', hint: 'Earth is our blue & green home.' },
  { id: 'body-parts', title: 'Body Parts Learning', category: 'Science', emoji: '👀', color: '#ffe4de', mode: 'match', desc: 'Discover eyes, ears, nose & hands.', hint: 'Point to the part on yourself!' },
  { id: 'weather-games', title: 'Water Cycle Puzzle', category: 'Science', emoji: '🌧️', color: '#dff0ff', mode: 'match', desc: 'Follow rain, clouds, sun & rivers!', hint: 'Sun warms water up to make clouds.' },
  { id: 'map-puzzles', title: 'Map Puzzles', category: 'Science', emoji: '🗺️', color: '#dcf8ec', mode: 'match', desc: 'Discover continents & Earth facts.', hint: 'India is in Asia!' },
  { id: 'flag-matching', title: 'Flag Matching', category: 'Science', emoji: '🇮🇳', color: '#fff6cc', mode: 'match', desc: 'Recognise friendly world flags.', hint: 'India has saffron, white & green.' },
  { id: 'science-quizzes', title: 'Science Quizzes', category: 'Science', emoji: '🔬', color: '#ede9fe', mode: 'match', desc: 'Fun curious questions about nature.', hint: 'Think about how rain and plants work.' },
  { id: 'eco-awareness', title: 'Nature Protector', category: 'Science', emoji: '🌍', color: '#dcf8ec', mode: 'match', desc: 'Save water, plant trees & keep Earth clean!', hint: 'Choose the Earth-loving action.' },

  // Brain, Logic & Tech (10)
  { id: 'memory-cards', title: 'Memory Cards', category: 'Brain', emoji: '🃏', color: '#ede9fe', mode: 'memory', desc: 'Flip tiles to match hidden pairs.', hint: 'Go slow and remember each spot.' },
  { id: 'jigsaw-puzzles', title: 'Jigsaw Puzzles', category: 'Brain', emoji: '🧩', color: '#fff6cc', mode: 'jigsaw', desc: 'Swap tiles to finish the picture order.', hint: 'Tap two tiles to swap them.' },
  { id: 'maze-games', title: 'Maze Games', category: 'Brain', emoji: '🧭', color: '#dff0ff', mode: 'maze', desc: 'Guide the sprout to the star goal!', hint: 'Use arrow buttons around walls.' },
  { id: 'keyboard-games', title: 'Keyboard Games', category: 'Brain', emoji: '⌨️', color: '#dff0ff', mode: 'keyboard', desc: 'Press the matching glowing letter key.', hint: 'Tap the key on screen or keyboard.' },
  { id: 'coding-sequence', title: 'Coding Sequence Puzzles', category: 'Brain', emoji: '🤖', color: '#ede9fe', mode: 'sequence', desc: 'Spot the next robot arrow command.', hint: 'Follow the arrow trail carefully.' },
  { id: 'shadow-matching', title: 'Shadow Matching', category: 'Brain', emoji: '👤', color: '#ffe4de', mode: 'memory', desc: 'Match buddies to their outlines.', hint: 'Watch the shape closely.' },
  { id: 'find-difference', title: 'Find the Difference', category: 'Brain', emoji: '🔍', color: '#ffe4de', mode: 'colour', desc: 'Spot the slightly different shade tile.', hint: 'Scan the grid calmly row by row.' },
  { id: 'logical-reasoning', title: 'Find the Mistake', category: 'Brain', emoji: '🕵️', color: '#ede9fe', mode: 'match', desc: 'Spot the odd one out or silly mistake!', hint: 'Group the matching items first.' },
  { id: 'direction-games', title: 'Direction Games', category: 'Brain', emoji: '⬆️', color: '#dff0ff', mode: 'match', desc: 'Practice up, down, left, and right.', hint: 'Wave your left and right hands!' },
  { id: 'daily-mixed', title: 'Daily Mixed Challenges', category: 'Brain', emoji: '🌟', color: '#fff6cc', mode: 'math', desc: 'A cheerful surprise mix every day.', hint: 'Take your time — effort shines!' },

  // Life Skills & Real-Life (7)
  { id: 'emotion-matching', title: 'Emotion Matching', category: 'Life & Real', emoji: '😊', color: '#fff6cc', mode: 'match', desc: 'Name happy, calm, shy & brave moods.', hint: 'Look at the smile or eyebrows.' },
  { id: 'good-habits', title: 'School Simulator', category: 'Life & Real', emoji: '🏫', color: '#dcf8ec', mode: 'match', desc: 'Pack your bag & practice kind school routines!', hint: 'What do we do first in morning?' },
  { id: 'safety-learning', title: 'Body Safety Quiz', category: 'Life & Real', emoji: '🛡️', color: '#ffe4de', mode: 'match', desc: 'Gentle safety rules: say NO, move away, tell!', hint: 'Always talk to a trusted adult.' },
  { id: 'traffic-hero', title: 'Traffic Hero', category: 'Life & Real', emoji: '🚦', color: '#fff6cc', mode: 'match', desc: 'Stop on red, look on yellow, go on green!', hint: 'Always hold an adult’s hand.' },
  { id: 'pretend-cooking', title: 'Pretend Cooking', category: 'Life & Real', emoji: '🥗', color: '#dcf8ec', mode: 'cook', desc: 'Mix healthy fruit bowl ingredients!', hint: 'Tap 3 yummy fresh items to serve.' },
  { id: 'listening-challenges', title: 'Listening Challenges', category: 'Life & Real', emoji: '👂', color: '#dff0ff', mode: 'listen', desc: 'Listen carefully & tap what you hear.', hint: 'Tap the Listen button again anytime.' },
  { id: 'comm-challenges', title: 'Communication Challenges', category: 'Life & Real', emoji: '💬', color: '#ede9fe', mode: 'match', desc: 'Choose kind words with friends.', hint: 'Magic words spread smiles!' },

  // Creative & Music (4)
  { id: 'drawing-challenges', title: 'Drawing Challenges', category: 'Creative', emoji: '✏️', color: '#ffe4de', mode: 'drawlink', desc: 'Open canvas to draw a smiling sun!', hint: 'Launches the Drawing Studio.' },
  { id: 'colouring-games', title: 'Colouring Games', category: 'Creative', emoji: '🎨', color: '#ede9fe', mode: 'drawlink', desc: 'Paint bright rainbows and flowers.', hint: 'Launches the Colouring Studio.' },
  { id: 'music-rhythm', title: 'Music Rhythm Games', category: 'Creative', emoji: '🎵', color: '#fff6cc', mode: 'rhythm', desc: 'Listen & repeat musical rainbow notes.', hint: 'Watch the glowing note order!' },
  { id: 'creative-building', title: 'Creative Building Games', category: 'Creative', emoji: '🏰', color: '#dcf8ec', mode: 'drawlink', desc: 'Combine shapes and stickers freely.', hint: 'Opens the Studio for building art.' },
];

export const DOMAIN_QUIZ_BANKS: Record<string, QuizPair[]> = {
  'hindi-letter-match': [
    { q: 'Which picture begins with अ?', visual: 'अ', options: ['🍎 अनार', '🥭 आम', '🪷 कमल'], answer: 0 },
    { q: 'Which picture begins with क?', visual: 'क', options: ['🪷 कमल', '🐰 खरगोश', '🌙 चाँद'], answer: 0 },
    { q: 'Which picture begins with त?', visual: 'त', options: ['🦋 तितली', '🪁 पतंग', '🐠 मछली'], answer: 0 },
    { q: 'Which picture begins with स?', visual: 'स', options: ['☀️ सूरज', '🏡 घर', '☂️ छाता'], answer: 0 },
  ],
  'hindi-matra-practice': [
    { q: 'Which word has आ की मात्रा (ा)?', visual: 'ा', options: ['आम', 'कल', 'घर'], answer: 0 },
    { q: 'Which word has आ की मात्रा (ा)?', visual: 'ा', options: ['काम', 'जल', 'मन'], answer: 0 },
    { q: 'Which word means "Lotus"?', visual: '🪷', options: ['कमल', 'मछली', 'पतंग'], answer: 0 },
  ],
  'shape-matching': [
    { q: 'Which shape is round with NO corners?', visual: '⚪', options: ['Circle', 'Square', 'Triangle'], answer: 0 },
    { q: 'Which shape has 3 straight sides?', visual: '🔺', options: ['Triangle', 'Circle', 'Rectangle'], answer: 0 },
    { q: 'Which shape has 4 equal sides?', visual: '🟦', options: ['Square', 'Triangle', 'Oval'], answer: 0 },
  ],
  'time-clock': [
    { q: 'Short hand on 3, long hand on 12:', visual: '🕒', options: ['3 o’clock', '12 o’clock', '6 o’clock'], answer: 0 },
    { q: 'Short hand on 9, long hand on 12:', visual: '🕘', options: ['9 o’clock', '3 o’clock', '1 o’clock'], answer: 0 },
    { q: 'When we eat dinner at night, it is:', visual: '🌙', options: ['Evening / Night', 'Early Morning', 'Noon'], answer: 0 },
  ],
  'animal-id': [
    { q: 'Which animal has black & white stripes?', visual: '🦓', options: ['Zebra', 'Lion', 'Duck'], answer: 0 },
    { q: 'Which gentle giant has a long trunk?', visual: '🐘', options: ['Elephant', 'Cat', 'Parrot'], answer: 0 },
    { q: 'Which colourful bird loves to dance in rain?', visual: '🦚', options: ['Peacock', 'Fish', 'Rabbit'], answer: 0 },
  ],
  'solar-system': [
    { q: 'Which planet is our green & blue home?', visual: '🌍', options: ['Earth', 'Mars', 'Saturn'], answer: 0 },
    { q: 'Which planet wears shiny rings?', visual: '🪐', options: ['Saturn', 'Earth', 'Sun'], answer: 0 },
    { q: 'What gives Earth warm light in the day?', visual: '☀️', options: ['The Sun', 'A cloud', 'A tree'], answer: 0 },
  ],
  'body-parts': [
    { q: 'We see bright rainbows with our...', visual: '👀', options: ['Eyes', 'Ears', 'Feet'], answer: 0 },
    { q: 'We smell blooming flowers with our...', visual: '👃', options: ['Nose', 'Hands', 'Teeth'], answer: 0 },
    { q: 'We hear music and birds with our...', visual: '👂', options: ['Ears', 'Eyes', 'Knees'], answer: 0 },
  ],
  'weather-games': [
    { q: 'What heats rivers and puddles so water rises as clouds?', visual: '☀️', options: ['The Sun', 'A rock', 'A bicycle'], answer: 0 },
    { q: 'When clouds get heavy and cool, what falls down?', visual: '🌧️', options: ['Rain', 'Candy', 'Leaves'], answer: 0 },
    { q: 'When sun meets rain, we may see a...', visual: '🌈', options: ['Rainbow', 'Snowman', 'Lamp'], answer: 0 },
    { q: 'On a chilly winter morning, we wear a...', visual: '🧣', options: ['Warm Sweater', 'Raincoat', 'Swimsuit'], answer: 0 },
  ],
  'map-puzzles': [
    { q: 'Which continent is India in?', visual: '🇮🇳', options: ['Asia', 'Europe', 'Antarctica'], answer: 0 },
    { q: 'How many continents are on Earth?', visual: '🌍', options: ['7', '3', '12'], answer: 0 },
    { q: 'Which big blue water covers most of Earth?', visual: '🌊', options: ['Oceans', 'Puddles', 'Roads'], answer: 0 },
  ],
  'flag-matching': [
    { q: 'India’s flag has saffron, white, and...', visual: '🇮🇳', options: ['Green', 'Purple', 'Pink'], answer: 0 },
    { q: 'What blue symbol sits in the middle of India’s flag?', visual: '🛞', options: ['Ashoka Chakra', 'Star', 'Moon'], answer: 0 },
  ],
  'eco-awareness': [
    { q: 'What should we do while brushing teeth?', visual: '🪥', options: ['Turn off the tap', 'Waste clean water', 'Throw trash outside'], answer: 0 },
    { q: 'Where should fruit peels and wrappers go?', visual: '🗑️', options: ['In the dustbin', 'On the road', 'In a river'], answer: 0 },
  ],
  'emotion-matching': [
    { q: 'A big warm smile usually means someone feels...', visual: '😄', options: ['Happy', 'Sleepy', 'Angry'], answer: 0 },
    { q: 'When we feel upset, what helps us calm down?', visual: '💛', options: ['3 slow breaths', 'Shouting loudly', 'Throwing toys'], answer: 0 },
  ],
  'good-habits': [
    { q: 'What should go inside your school bag before class?', visual: '🎒', options: ['Books, pencil & water bottle', 'Muddy shoes', 'TV remote'], answer: 0 },
    { q: 'We wash hands with soap before...', visual: '🧼', options: ['Eating meals', 'Going to play in mud', 'Reading a poster'], answer: 0 },
    { q: 'How many times should we brush each day?', visual: '😁', options: ['Twice (morning & night)', 'Never', 'Once a week'], answer: 0 },
  ],
  'multiplication-monster': [
    { q: '2 baskets × 3 apples in each basket =', visual: '🧺', options: ['6 apples', '4 apples', '5 apples'], answer: 0 },
    { q: '3 plates × 2 cookies on each plate =', visual: '🍪', options: ['6 cookies', '5 cookies', '8 cookies'], answer: 0 },
    { q: '4 × 2 =', visual: '🦖', options: ['8', '6', '10'], answer: 0 },
  ],
  'division-chef': [
    { q: 'Share 6 pizzas equally for 2 friends:', visual: '🍕', options: ['3 each', '2 each', '4 each'], answer: 0 },
    { q: 'Share 8 strawberries among 4 plates:', visual: '🍓', options: ['2 each', '4 each', '1 each'], answer: 0 },
    { q: '10 ÷ 2 =', visual: '👨‍🍳', options: ['5', '4', '6'], answer: 0 },
  ],
  'traffic-hero': [
    { q: 'What does a RED traffic light tell cars?', visual: '🔴', options: ['Stop', 'Go fast', 'Turn around'], answer: 0 },
    { q: 'Where should we walk when crossing a road?', visual: '🚸', options: ['Zebra crossing with an adult', 'Middle of traffic', 'Running alone'], answer: 0 },
    { q: 'What does GREEN light mean?', visual: '🟢', options: ['Go safely', 'Stop', 'Sleep'], answer: 0 },
  ],
  'safety-learning': [
    { q: 'If a touch makes you uncomfortable, you should...', visual: '🛡️', options: ['Say NO, move away & tell a trusted adult', 'Keep it secret', 'Stay quiet'], answer: 0 },
    { q: 'Whose fault is it if someone crosses your body boundaries?', visual: '💛', options: ['NEVER your fault', 'Your fault'], answer: 0 },
    { q: 'Before crossing a road, we should...', visual: '🚸', options: ['Hold a parent’s hand', 'Run across alone', 'Close our eyes'], answer: 0 },
  ],
  'direction-games': [
    { q: 'Where do birds and clouds float?', visual: '☁️', options: ['Up', 'Down', 'Under'], answer: 0 },
    { q: 'Which direction does ⬅️ point?', visual: '⬅️', options: ['Left', 'Right', 'Up'], answer: 0 },
  ],
  'comm-challenges': [
    { q: 'When a friend shares a crayon, we say:', visual: '🖍️', options: ['Thank you!', 'Go away', 'Mine only'], answer: 0 },
    { q: 'When we want to ask politely, we say:', visual: '🙏', options: ['Please', 'Give now', 'No!'], answer: 0 },
  ],
  'logical-reasoning': [
    { q: 'Find the odd one out — which is NOT a fruit?', visual: '🤔', options: ['Chair', 'Apple', 'Mango'], answer: 0 },
    { q: 'Which animal can swim in water?', visual: '🌊', options: ['Fish', 'Tiger', 'Parrot'], answer: 0 },
  ],
  'story-comprehension': [
    { q: 'Pip the tiny seed woke up because of...', visual: '🌱', options: ['Gentle raindrops', 'A loud horn', 'A toy train'], answer: 0 },
    { q: 'Why did Steady Turtle win the race?', visual: '🐢', options: ['He kept walking step by step', 'He took a nap', 'He drove a car'], answer: 0 },
  ],
};
