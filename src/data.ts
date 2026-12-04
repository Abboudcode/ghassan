// Ghassan v2 — per-age curriculum. All content is local/offline, emoji-based.
// Each age band has its OWN distinct content: items and categories carry a
// `bandMin` (index into AGE_BANDS) — they appear only from that band upwards,
// so a 1–2 home screen is genuinely different from a 3–4 home screen.

export interface AgeBand {
  id: string;
  label: string;
  min: number;
  max: number;
  /** Distinct header blurb shown for this band. */
  blurb: string;
  /** Short "what's coming at the next age" line for the bottom of Home. */
  next: string;
  /** Big per-band heading shown on Home, e.g. "Baby Steps". */
  heading: string;
  /** One-line "what's new in this band" summary shown at the top of Home. */
  newSummary: string;
  /** Home background tint for this band's theme. */
  themeBg: string;
  /** Accent colour for this band's theme (chips, titles, badges). */
  themeAccent: string;
}

export const AGE_BANDS: AgeBand[] = [
  {
    id: '1-2', label: '1–2 years', min: 1, max: 2,
    blurb: 'Tap & Hear — first words & sounds!',
    next: 'Coming next at 2–3 years: Numbers 1–5, Opposites, and the first game — Match It!',
    heading: '👶 Baby Steps',
    newSummary: 'Start here: Family, Things at Home and Sky & Weather — tap, hear, and say it together!',
    themeBg: '#FFF3E0', themeAccent: '#EF6C00',
  },
  {
    id: '2-3', label: '2–3 years', min: 2, max: 3,
    blurb: 'Match & Count — more words, numbers 1–5, and a first game!',
    next: 'Coming next at 3–4 years: Letters with phonics, counting to 10, and quiz games!',
    heading: '🧸 Toddler Time',
    newSummary: 'New at 2–3: Numbers, Opposites, Clothes, Feelings and your first game — Match It!',
    themeBg: '#E8F5E9', themeAccent: '#2E7D32',
  },
  {
    id: '3-4', label: '3–4 years', min: 3, max: 4,
    blurb: 'Letters & Quizzes — phonics, numbers to 10, and quiz games!',
    next: 'Ghassan grows with your child up to school age — this is the biggest level. Great job growing!',
    heading: '🎓 Preschool',
    newSummary: 'New at 3–4: Letters with sounds, Actions, Music, Jobs and 3 quiz games!',
    themeBg: '#E3F2FD', themeAccent: '#1565C0',
  },
];

export function bandIndex(band: AgeBand): number {
  const i = AGE_BANDS.findIndex((b) => b.id === band.id);
  return i < 0 ? 0 : i;
}

export interface LearnItem {
  id: string;
  name: string;
  emoji: string;
  subtitle?: string;
  speak?: string;
  color: string;
  /** First age band (index into AGE_BANDS) where this item appears. */
  bandMin: number;
  /** Legacy age hint, kept for compatibility. */
  ageMin: number;
  count?: number;
}

export interface Category {
  id: string;
  name: string;
  emoji: string;
  color: string;
  ageMin: number;
  bandMin: number;
  items: LearnItem[];
}

const item = (
  id: string,
  name: string,
  emoji: string,
  color: string,
  bandMin: number,
  extra?: Partial<LearnItem>,
): LearnItem => ({ id, name, emoji, color, bandMin, ageMin: bandMin + 1, ...extra });

const NUMBER_WORDS = [
  'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten',
];

const numbersItems: LearnItem[] = Array.from({ length: 10 }, (_, i) => {
  const n = i + 1;
  const bandMin = n <= 5 ? 1 : 2;
  return item(`n${n}`, String(n), String(n), '#C8E6C9', bandMin, {
    subtitle: `${NUMBER_WORDS[i]} · Count: ${'🍎'.repeat(n)}`,
    speak: `${n}. ${NUMBER_WORDS[i]}. Let's count: ${Array.from({ length: n }, (_, k) => k + 1).join(', ')}`,
    count: n,
  });
});

/** Letter -> word/emoji/phonics sound, used for Letters learn + First Letter game. */
export const LETTER_WORDS: { letter: string; word: string; emoji: string; sound: string }[] = [
  { letter: 'A', word: 'Apple', emoji: '🍎', sound: 'ah' },
  { letter: 'B', word: 'Ball', emoji: '⚽', sound: 'buh' },
  { letter: 'C', word: 'Cat', emoji: '🐱', sound: 'kuh' },
  { letter: 'D', word: 'Dog', emoji: '🐶', sound: 'duh' },
  { letter: 'E', word: 'Elephant', emoji: '🐘', sound: 'eh' },
  { letter: 'F', word: 'Fish', emoji: '🐠', sound: 'fff' },
  { letter: 'G', word: 'Grapes', emoji: '🍇', sound: 'guh' },
  { letter: 'H', word: 'Horse', emoji: '🐴', sound: 'huh' },
  { letter: 'I', word: 'Ice cream', emoji: '🍦', sound: 'ih' },
  { letter: 'J', word: 'Juice', emoji: '🧃', sound: 'juh' },
  { letter: 'K', word: 'Kite', emoji: '🪁', sound: 'kuh' },
  { letter: 'L', word: 'Lemon', emoji: '🍋', sound: 'lll' },
  { letter: 'M', word: 'Moon', emoji: '🌙', sound: 'mmm' },
  { letter: 'N', word: 'Nose', emoji: '👃', sound: 'nnn' },
  { letter: 'O', word: 'Orange', emoji: '🍊', sound: 'oh' },
  { letter: 'P', word: 'Penguin', emoji: '🐧', sound: 'puh' },
  { letter: 'Q', word: 'Queen', emoji: '👸', sound: 'kwuh' },
  { letter: 'R', word: 'Rainbow', emoji: '🌈', sound: 'rrr' },
  { letter: 'S', word: 'Sun', emoji: '☀️', sound: 'sss' },
  { letter: 'T', word: 'Tiger', emoji: '🐯', sound: 'tuh' },
  { letter: 'U', word: 'Umbrella', emoji: '☂️', sound: 'uh' },
  { letter: 'V', word: 'Violin', emoji: '🎻', sound: 'vvv' },
  { letter: 'W', word: 'Whale', emoji: '🐳', sound: 'wuh' },
  { letter: 'X', word: 'Xylophone', emoji: '🎵', sound: 'ks' },
  { letter: 'Y', word: 'Yo-yo', emoji: '🪀', sound: 'yuh' },
  { letter: 'Z', word: 'Zebra', emoji: '🦓', sound: 'zzz' },
];

const lettersItems: LearnItem[] = LETTER_WORDS.map(({ letter, word, emoji, sound }) =>
  item(`letter-${letter}`, letter, letter, '#BBDEFB', 2, {
    subtitle: `${letter} is for ${word} ${emoji}`,
    speak: `${letter}! ${letter} says ${sound}. ${letter} is for ${word}.`,
  }),
);

const opp = (
  id: string, name: string, emoji: string, other: string, color: string, bandMin: number, speakText: string,
): LearnItem => item(id, name, emoji, color, bandMin, { subtitle: `${name} — not ${other.toLowerCase()}`, speak: speakText });

const oppositesItems: LearnItem[] = [
  opp('big', 'Big', '🐘', 'Small', '#FFE0B2', 1, 'Big! The elephant is big.'),
  opp('small', 'Small', '🐭', 'Big', '#F1F8E9', 1, 'Small! The mouse is small.'),
  opp('hot', 'Hot', '🔥', 'Cold', '#FFCDD2', 1, 'Hot! Fire is hot. Careful!'),
  opp('cold', 'Cold', '❄️', 'Hot', '#B2EBF2', 1, 'Cold! Snow is cold. Brrr!'),
  opp('up', 'Up', '⬆️', 'Down', '#FFF9C4', 1, 'Up! Up to the sky!'),
  opp('down', 'Down', '⬇️', 'Up', '#D1C4E9', 1, 'Down! Down to the ground.'),
  opp('day', 'Day', '☀️', 'Night', '#FFF9C4', 1, 'Day! The sun is up.'),
  opp('night', 'Night', '🌙', 'Day', '#C5CAE9', 1, 'Night! The moon is out. Sleep tight.'),
  opp('happy', 'Happy', '😀', 'Sad', '#FFECB3', 1, 'Happy! I am happy!'),
  opp('sad', 'Sad', '😢', 'Happy', '#BBDEFB', 1, 'Sad. It is okay to be sad.'),
  opp('fast', 'Fast', '🐆', 'Slow', '#C8E6C9', 1, 'Fast! The cheetah runs fast!'),
  opp('slow', 'Slow', '🐢', 'Fast', '#E8F5E9', 1, 'Slow. The turtle goes slow.'),
  // Fuller set from 3–4
  opp('open', 'Open', '📖', 'Closed', '#FFECB3', 2, 'Open! The book is open.'),
  opp('closed', 'Closed', '📕', 'Open', '#FFCDD2', 2, 'Closed. The book is closed.'),
  opp('wet', 'Wet', '💧', 'Dry', '#B2EBF2', 2, 'Wet! Splashing in water is wet.'),
  opp('dry', 'Dry', '🏜️', 'Wet', '#FFE0B2', 2, 'Dry. The sand is dry.'),
  opp('loud', 'Loud', '🔊', 'Quiet', '#E1BEE7', 2, 'Loud! That is a loud sound!'),
  opp('quiet', 'Quiet', '🤫', 'Loud', '#ECEFF1', 2, 'Quiet. Shhh, be quiet.'),
  opp('tall', 'Tall', '🦒', 'Short', '#FFF9C4', 2, 'Tall! The giraffe is tall.'),
  opp('short', 'Short', '🐜', 'Tall', '#D7CCC8', 2, 'Short. The ant is short and small.'),
];


export const CATEGORIES: Category[] = [
  {
    id: 'animals', name: 'Animals & Sounds', emoji: '🐶', color: '#FFE0B2', ageMin: 1, bandMin: 0,
    items: [
      item('cow', 'Cow', '🐄', '#F1F8E9', 0, { subtitle: 'Moo!', speak: 'Cow. Moo!' }),
      item('dog', 'Dog', '🐶', '#EFEBE9', 0, { subtitle: 'Woof woof!', speak: 'Dog. Woof woof!' }),
      item('cat', 'Cat', '🐱', '#FFF3E0', 0, { subtitle: 'Meow!', speak: 'Cat. Meow!' }),
      item('duck', 'Duck', '🦆', '#FFFDE7', 0, { subtitle: 'Quack!', speak: 'Duck. Quack!' }),
      item('pig', 'Pig', '🐷', '#FCE4EC', 0, { subtitle: 'Oink!', speak: 'Pig. Oink!' }),
      item('frog', 'Frog', '🐸', '#E8F5E9', 0, { subtitle: 'Ribbit!', speak: 'Frog. Ribbit!' }),
      item('bird', 'Bird', '🐦', '#E3F2FD', 0, { subtitle: 'Tweet tweet!', speak: 'Bird. Tweet tweet!' }),
      item('fish', 'Fish', '🐠', '#E0F7FA', 0, { subtitle: 'Splash!', speak: 'Fish. Splash!' }),
      item('horse', 'Horse', '🐴', '#EFEBE9', 1, { subtitle: 'Neigh!', speak: 'Horse. Neigh!' }),
      item('sheep', 'Sheep', '🐑', '#FAFAFA', 1, { subtitle: 'Baa!', speak: 'Sheep. Baa!' }),
      item('monkey', 'Monkey', '🐵', '#FFF8E1', 1, { subtitle: 'Ooh ooh ah ah!', speak: 'Monkey. Ooh ooh ah ah!' }),
      item('elephant', 'Elephant', '🐘', '#ECEFF1', 1, { subtitle: 'Toot!', speak: 'Elephant. Toot!' }),
      item('bear', 'Bear', '🐻', '#EFEBE9', 1, { subtitle: 'Growl!', speak: 'Bear. Growl!' }),
      item('owl', 'Owl', '🦉', '#EDE7F6', 1, { subtitle: 'Hoot hoot!', speak: 'Owl. Hoot hoot!' }),
      item('tiger', 'Tiger', '🐯', '#FFE0B2', 2, { subtitle: 'Roar!', speak: 'Tiger. Roar!' }),
      item('penguin', 'Penguin', '🐧', '#ECEFF1', 2, { subtitle: 'Waddle waddle!', speak: 'Penguin. Waddle waddle!' }),
      item('zebra', 'Zebra', '🦓', '#FAFAFA', 2, { subtitle: 'Neigh!', speak: 'Zebra. Neigh!' }),
    ],
  },
  {
    id: 'colors', name: 'Colors', emoji: '🌈', color: '#FFCDD2', ageMin: 1, bandMin: 0,
    items: [
      item('red', 'Red', '🔴', '#EF5350', 0),
      item('blue', 'Blue', '🔵', '#42A5F5', 0),
      item('yellow', 'Yellow', '🟡', '#FFEE58', 0),
      item('green', 'Green', '🟢', '#66BB6A', 0),
      item('orange', 'Orange', '🟠', '#FFA726', 1),
      item('purple', 'Purple', '🟣', '#AB47BC', 1),
      item('pink', 'Pink', '🩷', '#F8BBD0', 1),
      item('brown', 'Brown', '🟤', '#8D6E63', 2),
      item('black', 'Black', '⚫', '#616161', 2),
      item('white', 'White', '⚪', '#EEEEEE', 2),
    ],
  },
  {
    id: 'shapes', name: 'Shapes', emoji: '⭐', color: '#FFF9C4', ageMin: 1, bandMin: 0,
    items: [
      item('circle', 'Circle', '⭕', '#FFECB3', 0),
      item('star', 'Star', '⭐', '#FFF9C4', 0),
      item('heart', 'Heart', '❤️', '#FFCDD2', 0),
      item('square', 'Square', '🟦', '#BBDEFB', 0),
      item('triangle', 'Triangle', '🔺', '#C8E6C9', 1),
      item('rectangle', 'Rectangle', '🟪', '#D1C4E9', 1),
      item('diamond', 'Diamond', '🔷', '#B2EBF2', 1),
      item('oval', 'Oval', '🥚', '#FFE0B2', 2),
    ],
  },
  {
    id: 'fruits', name: 'Fruits', emoji: '🍎', color: '#FFECB3', ageMin: 1, bandMin: 0,
    items: [
      item('apple', 'Apple', '🍎', '#FFCDD2', 0),
      item('banana', 'Banana', '🍌', '#FFF9C4', 0),
      item('orange-food', 'Orange', '🍊', '#FFE0B2', 0),
      item('grapes', 'Grapes', '🍇', '#E1BEE7', 0),
      item('strawberry', 'Strawberry', '🍓', '#FFCDD2', 0),
      item('watermelon', 'Watermelon', '🍉', '#C8E6C9', 0),
      item('pear', 'Pear', '🍐', '#F1F8E9', 1),
      item('peach', 'Peach', '🍑', '#FFE0B2', 1),
      item('lemon', 'Lemon', '🍋', '#FFF9C4', 1),
      item('carrot', 'Carrot', '🥕', '#FFE0B2', 1),
      item('bread', 'Bread', '🍞', '#FFECB3', 2),
      item('cheese', 'Cheese', '🧀', '#FFF9C4', 2),
      item('egg', 'Egg', '🥚', '#FAFAFA', 2),
      item('cake', 'Cake', '🍰', '#FCE4EC', 2, { subtitle: 'Yummy!' }),
    ],
  },
  {
    id: 'vehicles', name: 'Vehicles & Sounds', emoji: '🚗', color: '#B2DFDB', ageMin: 1, bandMin: 0,
    items: [
      item('car', 'Car', '🚗', '#FFCDD2', 0, { subtitle: 'Beep beep!', speak: 'Car. Beep beep!' }),
      item('bus', 'Bus', '🚌', '#FFF9C4', 0, { subtitle: 'Beep beep!', speak: 'Bus. Beep beep!' }),
      item('train', 'Train', '🚂', '#CFD8DC', 0, { subtitle: 'Choo choo!', speak: 'Train. Choo choo!' }),
      item('airplane', 'Airplane', '✈️', '#BBDEFB', 0, { subtitle: 'Whoosh!', speak: 'Airplane. Whoosh!' }),
      item('boat', 'Boat', '⛵', '#B2EBF2', 0, { subtitle: 'Splash!', speak: 'Boat. Splash!' }),
      item('truck', 'Truck', '🚚', '#FFE0B2', 0, { subtitle: 'Vroom!', speak: 'Truck. Vroom!' }),
      item('bicycle', 'Bicycle', '🚲', '#C8E6C9', 1, { subtitle: 'Ring ring!', speak: 'Bicycle. Ring ring!' }),
      item('firetruck', 'Fire Truck', '🚒', '#FFCDD2', 1, { subtitle: 'Wee-oo!', speak: 'Fire truck. Wee oo!' }),
      item('police', 'Police Car', '🚓', '#BBDEFB', 1, { subtitle: 'Wee-oo!', speak: 'Police car. Wee oo!' }),
      item('helicopter', 'Helicopter', '🚁', '#E1BEE7', 2, { subtitle: 'Whirr!', speak: 'Helicopter. Whirr!' }),
      item('rocket', 'Rocket', '🚀', '#D1C4E9', 2, { subtitle: 'Blast off!', speak: 'Rocket. Blast off!' }),
    ],
  },
  {
    id: 'body', name: 'My Body', emoji: '👋', color: '#F8BBD0', ageMin: 1, bandMin: 0,
    items: [
      item('eyes', 'Eyes', '👀', '#E3F2FD', 0, { subtitle: 'I see you!' }),
      item('nose', 'Nose', '👃', '#FFF3E0', 0, { subtitle: 'Sniff sniff!' }),
      item('mouth', 'Mouth', '👄', '#FFCDD2', 0, { subtitle: 'Smile!' }),
      item('ears', 'Ears', '👂', '#FFECB3', 0, { subtitle: 'I hear you!' }),
      item('hands', 'Hands', '🙌', '#FFF9C4', 0, { subtitle: 'Wave hello!' }),
      item('feet', 'Feet', '🦶', '#D7CCC8', 0, { subtitle: 'Stomp stomp!' }),
      item('hair', 'Hair', '💇', '#D1C4E9', 1),
      item('teeth', 'Teeth', '🦷', '#FAFAFA', 1, { subtitle: 'Brush brush!' }),
      item('tongue', 'Tongue', '👅', '#F8BBD0', 2, { subtitle: 'Taste!' }),
      item('belly', 'Belly', '🫃', '#FFE0B2', 2, { subtitle: 'Tickle!' }),
    ],
  },
  {
    id: 'family', name: 'Family', emoji: '👨‍👩‍👧', color: '#FFCCBC', ageMin: 1, bandMin: 0,
    items: [
      item('mama', 'Mama', '👩', '#FCE4EC', 0, { subtitle: 'I love Mama!' }),
      item('baba', 'Baba', '👨', '#E3F2FD', 0, { subtitle: 'I love Baba!', speak: 'Baba' }),
      item('baby', 'Baby', '👶', '#FFF9C4', 0, { subtitle: 'Hello, baby!' }),
      item('grandma', 'Grandma', '👵', '#F1F8E9', 0, { subtitle: 'I love Grandma!' }),
      item('grandpa', 'Grandpa', '👴', '#EFEBE9', 0, { subtitle: 'I love Grandpa!' }),
      item('brother', 'Brother', '👦', '#E0F7FA', 0, { subtitle: 'My brother!' }),
      item('sister', 'Sister', '👧', '#FCE4EC', 0, { subtitle: 'My sister!' }),
    ],
  },
  {
    id: 'home', name: 'Things at Home', emoji: '🏠', color: '#D7CCC8', ageMin: 1, bandMin: 0,
    items: [
      item('cup', 'Cup', '🥤', '#E3F2FD', 0, { subtitle: 'Drink up!' }),
      item('spoon', 'Spoon', '🥄', '#FAFAFA', 0, { subtitle: 'Scoop scoop!' }),
      item('chair', 'Chair', '🪑', '#FFECB3', 0, { subtitle: 'Sit down!' }),
      item('bed', 'Bed', '🛏️', '#EDE7F6', 0, { subtitle: 'Sleep tight!' }),
      item('door', 'Door', '🚪', '#D7CCC8', 0, { subtitle: 'Open and close!' }),
      item('ball', 'Ball', '⚽', '#F1F8E9', 0, { subtitle: 'Bounce bounce!' }),
      item('book', 'Book', '📖', '#FFF3E0', 0, { subtitle: 'Read with me!' }),
      item('key', 'Key', '🔑', '#FFF9C4', 0, { subtitle: 'Click, unlock!' }),
    ],
  },
  {
    id: 'weather', name: 'Sky & Weather', emoji: '☀️', color: '#B3E5FC', ageMin: 1, bandMin: 0,
    items: [
      item('sun', 'Sun', '☀️', '#FFF9C4', 0, { subtitle: 'The sun is warm!' }),
      item('moon', 'Moon', '🌙', '#C5CAE9', 0, { subtitle: 'The moon shines at night!' }),
      item('star-sky', 'Star', '⭐', '#FFFDE7', 0, { subtitle: 'Twinkle twinkle!' }),
      item('cloud', 'Cloud', '☁️', '#ECEFF1', 0, { subtitle: 'Soft and fluffy!' }),
      item('rain', 'Rain', '🌧️', '#BBDEFB', 0, { subtitle: 'Splish splash!' }),
      item('snow', 'Snow', '❄️', '#E0F7FA', 0, { subtitle: 'Brrr, so cold!' }),
      item('rainbow', 'Rainbow', '🌈', '#FFECB3', 0, { subtitle: 'So many colors!' }),
    ],
  },
  {
    id: 'numbers', name: 'Numbers', emoji: '🔢', color: '#C8E6C9', ageMin: 2, bandMin: 1,
    items: numbersItems,
  },
  {
    id: 'opposites', name: 'Opposites', emoji: '↔️', color: '#E1BEE7', ageMin: 2, bandMin: 1,
    items: oppositesItems,
  },
  {
    id: 'clothes', name: 'Clothes', emoji: '👕', color: '#C5CAE9', ageMin: 2, bandMin: 1,
    items: [
      item('hat', 'Hat', '🧢', '#FFECB3', 1, { subtitle: 'On my head!' }),
      item('shirt', 'Shirt', '👕', '#BBDEFB', 1),
      item('shoes', 'Shoes', '👟', '#FFCDD2', 1, { subtitle: 'On my feet!' }),
      item('socks', 'Socks', '🧦', '#E1BEE7', 1),
      item('pants', 'Pants', '👖', '#C5CAE9', 1),
      item('dress', 'Dress', '👗', '#F8BBD0', 1),
      item('coat', 'Coat', '🧥', '#D7CCC8', 1, { subtitle: 'Warm and cozy!' }),
    ],
  },
  {
    id: 'feelings', name: 'Feelings', emoji: '😊', color: '#FFF59D', ageMin: 2, bandMin: 1,
    items: [
      item('feel-happy', 'Happy', '😊', '#FFF9C4', 1, { subtitle: 'I feel happy!' }),
      item('feel-sad', 'Sad', '😢', '#BBDEFB', 1, { subtitle: 'I feel sad.' }),
      item('feel-sleepy', 'Sleepy', '😴', '#C5CAE9', 1, { subtitle: 'I feel sleepy.' }),
      item('feel-hungry', 'Hungry', '🤤', '#FFE0B2', 1, { subtitle: 'I feel hungry!' }),
      item('feel-angry', 'Angry', '😠', '#FFCDD2', 1, { subtitle: 'I feel angry.' }),
      item('feel-scared', 'Scared', '😨', '#E0F7FA', 1, { subtitle: 'I feel scared.' }),
      item('feel-silly', 'Silly', '🤪', '#FFECB3', 1, { subtitle: 'I feel silly!' }),
    ],
  },
  {
    id: 'letters', name: 'Letters', emoji: '🔤', color: '#BBDEFB', ageMin: 3, bandMin: 2,
    items: lettersItems,
  },
  {
    id: 'actions', name: 'Actions', emoji: '🏃', color: '#DCEDC8', ageMin: 3, bandMin: 2,
    items: [
      item('run', 'Run', '🏃', '#C8E6C9', 2, { subtitle: 'I can run fast!' }),
      item('jump', 'Jump', '🤸', '#FFF9C4', 2, { subtitle: 'I can jump high!' }),
      item('eat', 'Eat', '🍽️', '#FFECB3', 2, { subtitle: 'Yummy yummy!' }),
      item('drink', 'Drink', '🧃', '#FFCDD2', 2, { subtitle: 'Sip sip!' }),
      item('read', 'Read', '📚', '#BBDEFB', 2, { subtitle: 'I love stories!' }),
      item('sing', 'Sing', '🎤', '#E1BEE7', 2, { subtitle: 'La la la!' }),
      item('dance', 'Dance', '💃', '#F8BBD0', 2, { subtitle: 'Dance, dance!' }),
      item('clap', 'Clap', '👏', '#FFE0B2', 2, { subtitle: 'Clap your hands!' }),
    ],
  },
  {
    id: 'music', name: 'Music', emoji: '🎵', color: '#D1C4E9', ageMin: 3, bandMin: 2,
    items: [
      item('drum', 'Drum', '🥁', '#FFCDD2', 2, { subtitle: 'Boom boom!' }),
      item('piano', 'Piano', '🎹', '#ECEFF1', 2, { subtitle: 'Plink plonk!' }),
      item('guitar', 'Guitar', '🎸', '#FFE0B2', 2, { subtitle: 'Strum strum!' }),
      item('trumpet', 'Trumpet', '🎺', '#FFF9C4', 2, { subtitle: 'Toot toot!' }),
      item('violin', 'Violin', '🎻', '#D7CCC8', 2, { subtitle: 'Sweet music!' }),
      item('bell', 'Bell', '🔔', '#FFECB3', 2, { subtitle: 'Ding ding!' }),
    ],
  },
  {
    id: 'jobs', name: 'Jobs', emoji: '👩‍⚕️', color: '#CFD8DC', ageMin: 3, bandMin: 2,
    items: [
      item('doctor', 'Doctor', '👩‍⚕️', '#E0F7FA', 2, { subtitle: 'The doctor helps us feel better!' }),
      item('teacher', 'Teacher', '👩‍🏫', '#FFF3E0', 2, { subtitle: 'The teacher helps us learn!' }),
      item('farmer', 'Farmer', '👨‍🌾', '#F1F8E9', 2, { subtitle: 'The farmer grows our food!' }),
      item('police-officer', 'Police Officer', '👮', '#BBDEFB', 2, { subtitle: 'The police officer keeps us safe!' }),
      item('cook', 'Cook', '👨‍🍳', '#FFECB3', 2, { subtitle: 'The cook makes yummy food!' }),
      item('firefighter', 'Firefighter', '👨‍🚒', '#FFCDD2', 2, { subtitle: 'The firefighter puts out fires!' }),
    ],
  },
];

export function itemsForBand(category: Category, band: AgeBand): LearnItem[] {
  const idx = bandIndex(band);
  const filtered = category.items.filter((i) => i.bandMin <= idx);
  return filtered.length > 0 ? filtered : category.items;
}

/** ONLY this band's own categories — nothing for older ages is shown. */
export function categoriesForBand(band: AgeBand): Category[] {
  const idx = bandIndex(band);
  return CATEGORIES.filter((c) => c.bandMin <= idx);
}

export function categoryFitsBand(category: Category, band: AgeBand): boolean {
  return category.bandMin <= bandIndex(band);
}

/** Flat pool of learn items available in this band, with their category. */
export function poolForBand(band: AgeBand, excludeCategoryIds: string[] = []): { item: LearnItem; cat: Category }[] {
  const pool: { item: LearnItem; cat: Category }[] = [];
  for (const cat of categoriesForBand(band)) {
    if (excludeCategoryIds.includes(cat.id)) continue;
    for (const it of itemsForBand(cat, band)) pool.push({ item: it, cat });
  }
  return pool;
}
