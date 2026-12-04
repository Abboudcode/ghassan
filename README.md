# Ghassan 🌟

A teaching app for kids **from 1 to 4 years old — up to school age**, built with Expo / React Native (TypeScript).
Named **Ghassan** (his photo is the app icon and the home-screen photo). Bundle/package: `com.mohaboud.ghassan` · iPhone **and** iPad (`supportsTablet: true`).

Published to Expo Go (project `02249783-3c70-4dc8-9a59-92c62c01cf80`, preview channel) — open the latest group link in Expo Go.

## v3 — ages 1–4 only, with big visible differences per age

The 4–6 band was removed (by that age kids are in school), along with its Words reading category, Numbers 11–20, and the Math / Patterns / Odd One Out games. Ghassan now covers **1–2, 2–3 and 3–4 years**, and 3–4 is the top, most advanced level.

Switching age **visibly transforms the home screen**: every band has its own theme (background tint + accent colour used on the age chips, headings, section titles and badges), its own big heading, and a "what's new" summary line at the top. Categories and games that are new in the selected band carry a bright **NEW!** badge. Home shows **only** the selected band's own Learn categories and Play games (plus one short line saying what comes at the next age). Content is explicit per band (`bandMin` on every category and item in `src/data.ts`), not a single filtered list.

| Band | Theme (bg / accent) | Heading | Learn (only this band's) | Play (only this band's) |
|---|---|---|---|---|
| **1–2 years** | `#FFF3E0` warm orange / `#EF6C00` | 👶 Baby Steps — Tap & Hear | Animals & Sounds (9), Colors basic 4, Shapes basic 4, Fruits (6), Vehicles & Sounds (6), My Body basic (6) — **35 items** | **None** — tap & hear only, with a hint line |
| **2–3 years** | `#E8F5E9` green / `#2E7D32` | 🧸 Toddler Time — Match & Count | Everything from 1–2, expanded, **plus Numbers 1–5** and **plus Opposites** (Big/Small, Hot/Cold, Up/Down, Day/Night, Happy/Sad, Fast/Slow) — **73 items** | **Match It!** (1 game) — target picture shown big + spoken "Find the Lion!", 3 big picture choices, stars |
| **3–4 years** | `#E3F2FD` blue / `#1565C0` | 🎓 Preschool — Letters & Quizzes | Everything above, expanded, **plus Letters A–Z with phonics** ("A! A says ah. A is for Apple."), **Numbers 1–10**, Opposites full set (adds Open/Closed, Wet/Dry, Loud/Quiet, Tall/Short) — **127 items** | **Find It!**, **First Letter** ("What letter does Lion start with?" — 3 letter choices), **Counting** (count a group of emojis, 3 number choices, up to 10) — **3 games** |

For 3–4, the "coming next" line reads: *"Ghassan grows with your child up to school age — this is the biggest level."*

- **Learn mode** — tap a card in the grid → full-screen big view: huge visual + huge word, spoken aloud with `expo-speech`, "🔊 Hear it again", huge Prev / Next buttons.
- **Games** — spoken question on open, stars ⭐ + celebration on a correct answer, gentle "Good try!" retry on a wrong one (no penalty, no failure state).
- **Kid-safe by design:** no ads, no external links, no purchases, no accounts, no tracking — everything is bundled and **works fully offline**.

## Project structure

```
App.tsx          Screens: Home (per-band themes + NEW! badges) / CategoryGrid / LearnCard + games (Match, Find, First Letter, Counting)
src/data.ts      Per-band curriculum: AGE_BANDS (with themeBg/themeAccent/heading/newSummary), CATEGORIES, LETTER_WORDS — every item/category carries bandMin
src/speech.ts    expo-speech wrapper (speak / speakItem / stopSpeaking)
app.json         Expo config — name Ghassan, slug ghassan, supportsTablet: true, EAS project id + updates URL
eas.json         Build profiles
index.ts         registerRootComponent entry
assets/          icon.png = Ghassan's photo (1024×1024 face crop), ghassan-face.jpg used on Home
scripts/         publish_update.py — EAS Update publish driver (preview branch/channel)
```

## How to run / preview

```bash
cd ~/workspace/ghassan
npm install
npx expo start        # then open in Expo Go on iPhone/iPad, or press w for web
```

Checks used for verification:

```bash
npx tsc --noEmit
npx expo export --output-dir dist-update   # always re-export before publishing
PUBLISH_MESSAGE="Ghassan v3: ..." python3 scripts/publish_update.py
```

## Next steps

1. Mohamad's verdict on v3's per-age themes and differences.
2. Ideas for later: Arabic language toggle, tracing letters/numbers, songs/rhymes, saved stars/progress, TestFlight build (where the photo icon shows on the home screen of the phone itself).
