import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import {
  AGE_BANDS, CATEGORIES, LETTER_WORDS, bandIndex, categoriesForBand, itemsForBand, poolForBand,
  type AgeBand, type Category, type LearnItem,
} from './src/data';
import { setTeachingBand, speak, speakItemTeaching, stopSpeaking } from './src/speech';
import { playClip, stopVoice } from './src/voice';

/* ---- Recorded teacher voice helpers ----
 * The recorded clips are the voice of the app now. Device speech
 * (src/speech.ts) is ONLY a fallback if a clip id is ever missing. */

function playClipOrSpeak(clipId: string, fallbackText: string): void {
  stopSpeaking();
  if (!playClip(clipId)) {
    stopVoice();
    speak(fallbackText);
  }
}

function playLearnItem(item: LearnItem, bandMinAge: number): void {
  stopSpeaking();
  if (!playClip(`learn-${item.id}`)) {
    stopVoice();
    speakItemTeaching(item, bandMinAge);
  }
}

/** Rotating recorded praise: praise-1, praise-2, praise-3, … */
function usePraise() {
  const idx = useRef(0);
  return useCallback((fallbackText: string) => {
    const clipId = `praise-${(idx.current % 3) + 1}`;
    idx.current += 1;
    playClipOrSpeak(clipId, fallbackText);
  }, []);
}

/** Rotating recorded encouragement: goodtry-1, goodtry-2, … */
function useGoodTry() {
  const idx = useRef(0);
  return useCallback((fallbackText: string) => {
    const clipId = `goodtry-${(idx.current % 2) + 1}`;
    idx.current += 1;
    playClipOrSpeak(clipId, fallbackText);
  }, []);
}

type GameKind = 'match' | 'find' | 'firstLetter' | 'counting';

type Screen =
  | { kind: 'home' }
  | { kind: 'grid'; categoryId: string }
  | { kind: 'learn'; categoryId: string; index: number }
  | { kind: 'game'; game: GameKind };

interface GameDef { kind: GameKind; label: string; color: string; }

function gamesForBand(band: AgeBand): GameDef[] {
  switch (band.id) {
    case '2-3':
      return [{ kind: 'match', label: '🧩  Match It!', color: '#7ED957' }];
    case '3-4':
      return [
        { kind: 'find', label: '🎮  Find It!', color: '#7ED957' },
        { kind: 'firstLetter', label: '🔤  First Letter', color: '#64B5F6' },
        { kind: 'counting', label: '🍎  Counting', color: '#FFB74D' },
      ];
    default: // 1-2: tap & hear only, no games
      return [];
  }
}

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

/** 3 distinct number choices including the answer. */
function numberChoices(answer: number, max: number): number[] {
  const set = new Set<number>([answer]);
  const candidates = shuffle([answer - 2, answer - 1, answer + 1, answer + 2, answer + 3, answer - 3]
    .filter((n) => n >= 0 && n <= Math.max(max, answer + 3)));
  for (const c of candidates) {
    if (set.size >= 3) break;
    set.add(c);
  }
  let extra = answer + 4;
  while (set.size < 3) { set.add(extra); extra += 1; }
  return shuffle([...set]);
}

function BigButton({ label, color, onPress, small }: { label: string; color: string; onPress: () => void; small?: boolean }) {
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.bigBtn, { backgroundColor: color }, small && styles.bigBtnSmall, pressed && styles.pressed]}>
      <Text style={[styles.bigBtnText, small && styles.bigBtnTextSmall]}>{label}</Text>
    </Pressable>
  );
}

export default function App() {
  const [band, setBand] = useState<AgeBand>(AGE_BANDS[0]);
  const [screen, setScreen] = useState<Screen>({ kind: 'home' });

  // The teacher voice follows the selected age band: the younger the
  // child, the slower ALL speech is (learn cards, games, feedback).
  useEffect(() => { setTeachingBand(band.min); }, [band]);

  const goHome = useCallback(() => { stopSpeaking(); stopVoice(); setScreen({ kind: 'home' }); }, []);

  const category: Category | undefined =
    screen.kind === 'grid' || screen.kind === 'learn'
      ? CATEGORIES.find((c) => c.id === screen.categoryId)
      : undefined;

  return (
    <View style={styles.root}>
      <StatusBar style="dark" />
      {screen.kind === 'home' && (
        <HomeScreen band={band} onBandChange={setBand}
          onOpen={(id) => setScreen({ kind: 'grid', categoryId: id })}
          onPlay={(game) => setScreen({ kind: 'game', game })} />
      )}
      {screen.kind === 'grid' && category && (
        <GridScreen category={category} band={band} onBack={goHome}
          onOpenItem={(index) => setScreen({ kind: 'learn', categoryId: category.id, index })} />
      )}
      {screen.kind === 'learn' && category && (
        <LearnScreen category={category} band={band} index={screen.index}
          onBack={() => setScreen({ kind: 'grid', categoryId: category.id })}
          onNavigate={(index) => setScreen({ kind: 'learn', categoryId: category.id, index })} />
      )}
      {screen.kind === 'game' && screen.game === 'match' && (
        <PictureFindGame band={band} onBack={goHome} title="🧩 Match It!" verb="Find" />
      )}
      {screen.kind === 'game' && screen.game === 'find' && (
        <PictureFindGame band={band} onBack={goHome} title="🎮 Find It!" verb="Which one is" />
      )}
      {screen.kind === 'game' && screen.game === 'firstLetter' && <FirstLetterGame band={band} onBack={goHome} />}
      {screen.kind === 'game' && screen.game === 'counting' && <CountingGame band={band} onBack={goHome} />}
                      </View>
  );
}

/* ---------------- Home ---------------- */

function HomeScreen({ band, onBandChange, onOpen, onPlay }: {
  band: AgeBand; onBandChange: (b: AgeBand) => void; onOpen: (id: string) => void; onPlay: (g: GameKind) => void;
}) {
  const cats = categoriesForBand(band); // ONLY this band's own categories
  const games = gamesForBand(band);
  const idx = bandIndex(band);
  const accent = band.themeAccent;
  return (
    <ScrollView style={{ backgroundColor: band.themeBg }} contentContainerStyle={styles.scroll}>
      <Image source={require('./assets/ghassan-face.jpg')} style={[styles.homePhoto, { borderColor: accent }]} resizeMode="cover" />
      <Text style={styles.logo} numberOfLines={1} adjustsFontSizeToFit>🌟 Ghassan 🌟</Text>
      <Text style={styles.tagline}>Hi Ghassan! Let's learn — play and say it out loud!</Text>

      <Text style={[styles.sectionTitle, { color: accent }]}>How old is your child?</Text>
      <View style={styles.ageRow}>
        {AGE_BANDS.map((b) => (
          <Pressable key={b.id} onPress={() => onBandChange(b)}
            style={[styles.ageChip, { borderColor: b.themeAccent }, band.id === b.id && { backgroundColor: b.themeAccent }]}>
            <Text style={[styles.ageChipText, band.id === b.id && styles.ageChipTextActive]}>{b.label}</Text>
          </Pressable>
        ))}
      </View>

      {/* Slim per-band banner: one-line heading + focus, then the what's-new line */}
      <View style={[styles.bandBanner, { borderColor: accent }]}>
        <Text style={[styles.bandHeading, { color: accent }]} numberOfLines={1} adjustsFontSizeToFit>
          {band.heading} · {band.blurb.split('—')[0].trim()}
        </Text>
        <Text style={[styles.newSummary, { color: accent }]} numberOfLines={2}>{band.newSummary}</Text>
      </View>

      <Text style={[styles.sectionTitle, { color: accent }]}>Tap to learn</Text>
      <View style={styles.cardGrid}>
        {cats.map((c) => {
          const isNewCategory = c.bandMin === idx && idx > 0;
          const hasNewItems = idx > 0 && c.items.some((i) => i.bandMin === idx);
          const showNew = isNewCategory || hasNewItems;
          return (
            <Pressable key={c.id} onPress={() => onOpen(c.id)}
              style={({ pressed }) => [styles.catCard, { backgroundColor: c.color }, pressed && styles.pressed]}>
              {showNew ? <Text style={[styles.newBadge, { backgroundColor: accent }]}>NEW!</Text> : null}
              <Text style={styles.catEmoji}>{c.emoji}</Text>
              <Text style={styles.catName}>{c.name}</Text>
              <Text style={styles.catMeta}>{itemsForBand(c, band).length} to learn</Text>
            </Pressable>
          );
        })}
      </View>

      {games.length > 0 ? (
        <>
          <Text style={[styles.sectionTitle, { color: accent }]}>Play time!</Text>
          {games.map((g) => (
            <View key={g.kind} style={styles.gameBtnWrap}>
              <BigButton label={g.label} color={g.color} onPress={() => onPlay(g.kind)} />
              {idx > 0 ? <Text style={[styles.newBadge, styles.gameBadge, { backgroundColor: accent }]}>NEW!</Text> : null}
            </View>
          ))}
        </>
      ) : (
        <Text style={styles.quizHint}>🧸 Just tap &amp; hear at this age — the first game, Match It!, starts at 2–3 years!</Text>
      )}

      <Text style={styles.nextHint}>🌱 {band.next}</Text>

      <View style={styles.parentNote}>
        <Text style={styles.parentTitle}>For parents 👨‍👩‍👧</Text>
        <Text style={styles.parentText}>
          Ghassan is made for learning together, for ages 1 to 4 — up to school age. Each age above looks
          different and has its own lessons and games: watch the colours, heading and NEW! badges change when
          you switch age. Tap any card and the word is spoken aloud. There are no ads, no links and no
          purchases in this app, and everything works offline. Short sessions (5–10 minutes) work best.
        </Text>
      </View>
    </ScrollView>
  );
}

/* ---------------- Category grid ---------------- */

function GridScreen({ category, band, onBack, onOpenItem }: {
  category: Category; band: AgeBand; onBack: () => void; onOpenItem: (index: number) => void;
}) {
  const items = itemsForBand(category, band);
  // No speech on grid tap — the Learn screen speaks once, slowly, when it
  // opens. Speaking here too used to cut the first word off mid-sound.
  return (
    <ScrollView contentContainerStyle={styles.scroll}>
      <BigButton label="⬅  Home" color="#FFD93D" onPress={onBack} small />
      <Text style={styles.screenTitle}>{category.emoji} {category.name}</Text>
      <Text style={styles.bandBlurb}>Tap a card to see it big and hear it!</Text>
      <View style={styles.cardGrid}>
        {items.map((it, idx) => (
          <Pressable key={it.id} onPress={() => onOpenItem(idx)}
            style={({ pressed }) => [styles.itemCard, { backgroundColor: it.color }, pressed && styles.pressed]}>
            {category.id === 'colors' ? (
              <View style={[styles.swatch, { backgroundColor: it.color }]} />
            ) : (
              <Text style={styles.itemEmoji}>{it.emoji}</Text>
            )}
            <Text style={styles.itemName}>{it.name}</Text>
            {it.subtitle ? <Text style={styles.itemSub} numberOfLines={2}>{it.subtitle}</Text> : null}
          </Pressable>
        ))}
      </View>
    </ScrollView>
  );
}

/* ---------------- Learn (full-screen card) ---------------- */

function LearnScreen({ category, band, index, onBack, onNavigate }: {
  category: Category; band: AgeBand; index: number; onBack: () => void; onNavigate: (i: number) => void;
}) {
  const items = itemsForBand(category, band);
  const safeIndex = Math.min(Math.max(index, 0), Math.max(items.length - 1, 0));
  const it: LearnItem | undefined = items[safeIndex];

  useEffect(() => { if (it) playLearnItem(it, band.min); }, [it, band]);

  if (!it) {
    return (
      <View style={styles.learnRoot}>
        <ScrollView contentContainerStyle={styles.learnScroll}>
          <BigButton label="⬅  Back" color="#FFFFFF" onPress={onBack} small />
          <Text style={styles.learnName}>Nothing here yet</Text>
        </ScrollView>
      </View>
    );
  }

  return (
    <View style={[styles.learnRoot, { backgroundColor: it.color }]}>
      <ScrollView contentContainerStyle={styles.learnScroll}>
        <BigButton label="⬅  Back" color="#FFFFFF" onPress={() => { stopSpeaking(); stopVoice(); onBack(); }} small />
        {category.id === 'colors' ? (
          <View style={[styles.bigSwatch, { backgroundColor: it.color }]} />
        ) : (
          <Text style={styles.learnEmoji}>{it.emoji}</Text>
        )}
        <Text style={styles.learnName}>{it.name}</Text>
        {it.subtitle ? <Text style={styles.learnSub}>{it.subtitle}</Text> : null}
        {typeof it.count === 'number' ? (
          <Text style={styles.learnDots}>{'● '.repeat(it.count).trim()}</Text>
        ) : null}
        <Pressable onPress={() => playLearnItem(it, band.min)} style={({ pressed }) => [styles.hearBtn, pressed && styles.pressed]}>
          <Text style={styles.hearBtnText}>🔊 Hear it again</Text>
        </Pressable>
        <Text style={styles.learnCount}>{safeIndex + 1} of {items.length}</Text>
        <View style={styles.navRow}>
          <BigButton label="⬅ Prev" color="#FFFFFF" onPress={() => onNavigate((safeIndex - 1 + items.length) % items.length)} />
          <BigButton label="Next ➡" color="#FFFFFF" onPress={() => onNavigate((safeIndex + 1) % items.length)} />
        </View>
      </ScrollView>
    </View>
  );
}

/* ---------------- Shared game frame ---------------- */

type Feedback = 'correct' | 'try' | null;

function GameFrame({ title, onBack, stars, question, speakText, onHear, feedback, correctText, onNext, children }: {
  title: string; onBack: () => void; stars: number; question: React.ReactNode;
  speakText: string; onHear?: () => void; feedback: Feedback; correctText: string; onNext: () => void; children: React.ReactNode;
}) {
  return (
    <ScrollView contentContainerStyle={styles.scroll}>
      <BigButton label="⬅  Home" color="#FFD93D" onPress={onBack} small />
      <Text style={styles.screenTitle}>{title}</Text>
      <Text style={styles.stars}>{'⭐'.repeat(Math.min(stars, 10))}{stars > 10 ? ` ×${stars}` : ''}</Text>
      {question}
      <Pressable onPress={onHear ?? (() => speak(speakText))} style={({ pressed }) => [styles.hearBtn, pressed && styles.pressed]}>
        <Text style={styles.hearBtnText}>🔊 Hear the question</Text>
      </Pressable>
      {children}
      {feedback === 'correct' && (
        <View style={styles.celebrate}>
          <Text style={styles.celebrateText}>🎉 {correctText} 🎉</Text>
          <BigButton label="▶  Next one" color="#7ED957" onPress={onNext} />
        </View>
      )}
      {feedback === 'try' && <Text style={styles.tryText}>Good try! 💪 Try again — you can do it!</Text>}
    </ScrollView>
  );
}

function useStars() {
  const [stars, setStars] = useState(0);
  const [feedback, setFeedback] = useState<Feedback>(null);
  return { stars, feedback, setFeedback, addStar: () => setStars((s) => s + 1) };
}

/* ---------------- Match It! (2–3) & Find It! (3–4) ---------------- */

interface PictureRound { target: LearnItem; choices: LearnItem[]; }

function makePictureRound(band: AgeBand): PictureRound {
  let pool = poolForBand(band, ['numbers', 'letters']);
  if (pool.length < 3) pool = poolForBand(band);
  const pickEntry = pick(pool);
  const target = pickEntry.item;
  const sameCat = shuffle(pool.filter((p) => p.cat.id === pickEntry.cat.id && p.item.id !== target.id).map((p) => p.item));
  const others = shuffle(pool.filter((p) => p.cat.id !== pickEntry.cat.id && p.item.id !== target.id).map((p) => p.item));
  const distractors = [...sameCat, ...others].slice(0, 2);
  return { target, choices: shuffle([target, ...distractors]) };
}

function PictureFindGame({ band, onBack, title, verb }: {
  band: AgeBand; onBack: () => void; title: string; verb: string;
}) {
  const [round, setRound] = useState<PictureRound>(() => makePictureRound(band));
  const { stars, feedback, setFeedback, addStar } = useStars();
  const playPraise = usePraise();
  const playGoodTry = useGoodTry();
  const questionText = verb === 'Find' ? `Find the ${round.target.name}!` : `Which one is the ${round.target.name}?`;
  const questionClip = `find-${round.target.id}`;

  useEffect(() => { playClipOrSpeak(questionClip, questionText); }, [round]); // eslint-disable-line react-hooks/exhaustive-deps

  const nextRound = useCallback(() => { setFeedback(null); setRound(makePictureRound(band)); }, [band]); // eslint-disable-line react-hooks/exhaustive-deps

  const choose = (choice: LearnItem) => {
    if (feedback === 'correct') return;
    if (choice.id === round.target.id) {
      setFeedback('correct'); addStar();
      playPraise(`Yes! That's the ${round.target.name}! Great job!`);
    } else {
      setFeedback('try');
      playGoodTry(`Good try! Let's look again. ${questionText}`);
    }
  };

  return (
    <GameFrame title={title} onBack={onBack} stars={stars} speakText={questionText} onHear={() => playClipOrSpeak(questionClip, questionText)} feedback={feedback}
      correctText={`Great job! You found the ${round.target.name}!`} onNext={nextRound}
      question={verb === 'Find'
        ? <><Text style={styles.quizQuestion}>Find the</Text><Text style={styles.bigTargetEmoji}>{round.target.emoji}</Text><Text style={styles.quizTarget}>{round.target.name}!</Text></>
        : <Text style={styles.quizQuestion}>Which one is the{'\n'}<Text style={styles.quizTarget}>{round.target.name}?</Text></Text>}>
      <View style={styles.quizGrid}>
        {round.choices.map((c) => (
          <Pressable key={c.id} onPress={() => choose(c)}
            style={({ pressed }) => [styles.quizCard, { backgroundColor: c.color }, pressed && styles.pressed]}>
            <Text style={styles.itemEmoji}>{c.emoji}</Text>
            {feedback === 'correct' && c.id === round.target.id ? <Text style={styles.itemName}>{c.name}</Text> : null}
          </Pressable>
        ))}
      </View>
    </GameFrame>
  );
}

/* ---------------- First Letter (3–4) ---------------- */

interface LetterRound { word: string; emoji: string; letter: string; choices: string[]; }

function makeLetterRound(_band: AgeBand): LetterRound {
  const entry = pick(LETTER_WORDS);
  const distractors = shuffle(LETTER_WORDS.filter((l) => l.letter !== entry.letter).map((l) => l.letter)).slice(0, 2);
  return { word: entry.word, emoji: entry.emoji, letter: entry.letter, choices: shuffle([entry.letter, ...distractors]) };
}

function FirstLetterGame({ band, onBack }: { band: AgeBand; onBack: () => void }) {
  const [round, setRound] = useState<LetterRound>(() => makeLetterRound(band));
  const { stars, feedback, setFeedback, addStar } = useStars();
  const playPraise = usePraise();
  const playGoodTry = useGoodTry();
  const questionText = `What letter does ${round.word} start with?`;
  const questionClip = `letter-${round.letter}`;

  useEffect(() => { playClipOrSpeak(questionClip, questionText); }, [round]); // eslint-disable-line react-hooks/exhaustive-deps
  const nextRound = useCallback(() => { setFeedback(null); setRound(makeLetterRound(band)); }, [band]); // eslint-disable-line react-hooks/exhaustive-deps

  const choose = (letter: string) => {
    if (feedback === 'correct') return;
    if (letter === round.letter) {
      setFeedback('correct'); addStar();
      playPraise(`Yes! ${round.word} starts with ${round.letter}! Great job!`);
    } else {
      setFeedback('try');
      playGoodTry(`Good try! ${questionText}`);
    }
  };

  return (
    <GameFrame title="🔤 First Letter" onBack={onBack} stars={stars} speakText={questionText} onHear={() => playClipOrSpeak(questionClip, questionText)} feedback={feedback}
      correctText={`${round.word} starts with ${round.letter}!`} onNext={nextRound}
      question={<><Text style={styles.bigTargetEmoji}>{round.emoji}</Text><Text style={styles.quizQuestion}>What letter does{'\n'}<Text style={styles.quizTarget}>{round.word}</Text> start with?</Text></>}>
      <View style={styles.quizGrid}>
        {round.choices.map((letter) => (
          <Pressable key={letter} onPress={() => choose(letter)}
            style={({ pressed }) => [styles.quizCard, { backgroundColor: '#BBDEFB' }, pressed && styles.pressed]}>
            <Text style={styles.letterChoice}>{letter}</Text>
          </Pressable>
        ))}
      </View>
    </GameFrame>
  );
}

/* ---------------- Counting (3–4, to 10) ---------------- */

const COUNTABLES = [
  { emoji: '🍎', name: 'apples' }, { emoji: '🍌', name: 'bananas' }, { emoji: '🍓', name: 'strawberries' },
  { emoji: '⚽', name: 'balls' }, { emoji: '🐶', name: 'dogs' }, { emoji: '🌟', name: 'stars' },
  { emoji: '🐠', name: 'fish' }, { emoji: '🍇', name: 'grapes' },
];

interface CountingRound { emoji: string; name: string; count: number; choices: number[]; }

function makeCountingRound(_band: AgeBand): CountingRound {
  const max = 10;
  const c = pick(COUNTABLES);
  const count = 2 + Math.floor(Math.random() * (max - 1));
  return { emoji: c.emoji, name: c.name, count, choices: numberChoices(count, max) };
}

function CountingGame({ band, onBack }: { band: AgeBand; onBack: () => void }) {
  const [round, setRound] = useState<CountingRound>(() => makeCountingRound(band));
  const { stars, feedback, setFeedback, addStar } = useStars();
  const playPraise = usePraise();
  const playGoodTry = useGoodTry();
  const questionText = `How many ${round.name}? Count them!`;
  const questionClip = 'count-q';

  useEffect(() => { playClipOrSpeak(questionClip, questionText); }, [round]); // eslint-disable-line react-hooks/exhaustive-deps
  const nextRound = useCallback(() => { setFeedback(null); setRound(makeCountingRound(band)); }, [band]); // eslint-disable-line react-hooks/exhaustive-deps

  const choose = (n: number) => {
    if (feedback === 'correct') return;
    if (n === round.count) {
      setFeedback('correct'); addStar();
      playPraise(`Yes! There are ${round.count} ${round.name}! Great counting!`);
    } else {
      setFeedback('try');
      playGoodTry(`Good try! Count slowly. ${questionText}`);
    }
  };

  return (
    <GameFrame title="🍎 Counting" onBack={onBack} stars={stars} speakText={questionText} onHear={() => playClipOrSpeak(questionClip, questionText)} feedback={feedback}
      correctText={`You counted ${round.count} ${round.name}!`} onNext={nextRound}
      question={<Text style={styles.quizQuestion}>How many <Text style={styles.quizTarget}>{round.name}?</Text></Text>}>
      <Text style={styles.countEmojis}>{round.emoji.repeat(round.count)}</Text>
      <View style={styles.quizGrid}>
        {round.choices.map((n) => (
          <Pressable key={n} onPress={() => choose(n)}
            style={({ pressed }) => [styles.quizCard, { backgroundColor: '#FFE0B2' }, pressed && styles.pressed]}>
            <Text style={styles.letterChoice}>{n}</Text>
          </Pressable>
        ))}
      </View>
    </GameFrame>
  );
}

/* ---------------- Styles ---------------- */

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#FFF8E7' },
  scroll: { padding: 16, paddingTop: 60, paddingBottom: 32, gap: 10 },
  pressed: { opacity: 0.75, transform: [{ scale: 0.97 }] },
  homePhoto: { width: 96, height: 96, borderRadius: 48, borderWidth: 5, borderColor: '#FFD93D', alignSelf: 'center' },
  logo: { fontSize: 30, fontWeight: '900', textAlign: 'center', color: '#333' },
  tagline: { fontSize: 15, textAlign: 'center', color: '#666' },
  sectionTitle: { fontSize: 20, fontWeight: '800', color: '#333', marginTop: 4 },
  ageRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  ageChip: { backgroundColor: '#fff', borderWidth: 3, borderColor: '#FFD93D', borderRadius: 999, paddingVertical: 9, paddingHorizontal: 14 },
  ageChipActive: { backgroundColor: '#FFD93D' },
  ageChipText: { fontSize: 16, fontWeight: '700', color: '#555' },
  ageChipTextActive: { color: '#333' },
  bandBlurb: { fontSize: 17, color: '#777', textAlign: 'center' },
  bandBanner: { backgroundColor: '#fff', borderWidth: 3, borderRadius: 18, padding: 12, alignItems: 'center', gap: 4 },
  bandHeading: { fontSize: 21, fontWeight: '900', textAlign: 'center' },
  newSummary: { fontSize: 14, fontWeight: '700', textAlign: 'center' },
  newBadge: { position: 'absolute', top: 10, right: 10, color: '#fff', fontSize: 13, fontWeight: '900', paddingVertical: 3, paddingHorizontal: 9, borderRadius: 999, overflow: 'hidden' },
  gameBtnWrap: { alignSelf: 'stretch' },
  gameBadge: { top: -8, right: 14 }, 
  cardGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, justifyContent: 'space-between' },
  catCard: { width: '47%', minHeight: 112, borderRadius: 20, padding: 10, alignItems: 'center', justifyContent: 'center', gap: 4 },
  catEmoji: { fontSize: 40 },
  catName: { fontSize: 19, fontWeight: '800', color: '#333', textAlign: 'center' },
  catMeta: { fontSize: 13, color: '#555' },
  itemCard: { width: '47%', minHeight: 112, borderRadius: 20, padding: 10, alignItems: 'center', justifyContent: 'center', gap: 4 },
  itemEmoji: { fontSize: 46 },
  itemName: { fontSize: 20, fontWeight: '800', color: '#333', textAlign: 'center' },
  itemSub: { fontSize: 15, color: '#555', textAlign: 'center' },
  swatch: { width: 64, height: 64, borderRadius: 32, borderWidth: 3, borderColor: 'rgba(0,0,0,0.15)' },
  bigBtn: { borderRadius: 999, paddingVertical: 18, paddingHorizontal: 24, alignItems: 'center', alignSelf: 'stretch' },
  bigBtnSmall: { alignSelf: 'flex-start', paddingVertical: 12 },
  bigBtnText: { fontSize: 24, fontWeight: '900', color: '#333' },
  bigBtnTextSmall: { fontSize: 19 },
  quizHint: { fontSize: 17, color: '#777', textAlign: 'center', paddingVertical: 8 },
  nextHint: { fontSize: 15, color: '#888', textAlign: 'center', paddingVertical: 4 },
  parentNote: { backgroundColor: '#fff', borderRadius: 20, padding: 18, marginTop: 16, borderWidth: 2, borderColor: '#FFE082' },
  parentTitle: { fontSize: 18, fontWeight: '800', color: '#555', marginBottom: 6 },
  parentText: { fontSize: 15, lineHeight: 22, color: '#666' },
  screenTitle: { fontSize: 34, fontWeight: '900', color: '#333', textAlign: 'center' },
  learnRoot: { flex: 1 },
  learnScroll: { padding: 20, paddingTop: 56, paddingBottom: 40, gap: 16, alignItems: 'center' },
  learnEmoji: { fontSize: 170, textAlign: 'center' },
  bigSwatch: { width: 200, height: 200, borderRadius: 100, borderWidth: 4, borderColor: 'rgba(0,0,0,0.15)' },
  learnName: { fontSize: 64, fontWeight: '900', color: '#333', textAlign: 'center' },
  learnSub: { fontSize: 28, color: '#555', textAlign: 'center' },
  learnDots: { fontSize: 30, color: '#E65100', textAlign: 'center', letterSpacing: 2 },
  learnCount: { fontSize: 16, color: '#777' },
  hearBtn: { backgroundColor: '#333', borderRadius: 999, paddingVertical: 14, paddingHorizontal: 26, alignItems: 'center', alignSelf: 'center' },
  hearBtnText: { fontSize: 20, fontWeight: '800', color: '#fff' },
  navRow: { flexDirection: 'row', gap: 14, alignSelf: 'stretch', justifyContent: 'space-between' },
  stars: { fontSize: 26, textAlign: 'center', minHeight: 32 },
  quizQuestion: { fontSize: 28, fontWeight: '700', color: '#333', textAlign: 'center' },
  quizTarget: { fontSize: 40, fontWeight: '900', color: '#E65100', textAlign: 'center' },
  bigTargetEmoji: { fontSize: 110, textAlign: 'center' },
  letterChoice: { fontSize: 52, fontWeight: '900', color: '#333', textAlign: 'center' },
  countEmojis: { fontSize: 44, textAlign: 'center', lineHeight: 58 },
  quizGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 14, justifyContent: 'center' },
  quizCard: { width: '30%', minWidth: 100, minHeight: 130, borderRadius: 24, padding: 10, alignItems: 'center', justifyContent: 'center' },
  celebrate: { gap: 12, alignItems: 'center' },
  celebrateText: { fontSize: 24, fontWeight: '800', color: '#2E7D32', textAlign: 'center' },
  tryText: { fontSize: 21, fontWeight: '700', color: '#6A1B9A', textAlign: 'center' },
});
