#!/usr/bin/env node
/* Build scripts/voice_manifest.json from the compiled app data.
 * Compile data first: npx tsc src/data.ts --outDir /tmp/ghassan-data --module commonjs --target es2020 --skipLibCheck
 * Then: node scripts/build_voice_manifest.js
 */
const fs = require('fs');
const path = require('path');
const { CATEGORIES, LETTER_WORDS } = require('/tmp/ghassan-data/data.js');

const NUMBER_WORDS = ['One','Two','Three','Four','Five','Six','Seven','Eight','Nine','Ten','Eleven','Twelve','Thirteen','Fourteen','Fifteen','Sixteen','Seventeen','Eighteen','Nineteen','Twenty'];

function learnText(cat, it) {
  if (cat.id === 'numbers') {
    const n = it.count;
    const word = NUMBER_WORDS[n - 1];
    const list = NUMBER_WORDS.slice(0, n).join(', ');
    return `${word}. Let's count. ${list}!`;
  }
  if (cat.id === 'letters') {
    const lw = LETTER_WORDS.find((l) => l.letter === it.name);
    if (lw) return `${lw.letter}! ${lw.letter} says ${lw.sound}. ${lw.letter} is for ${lw.word}.`;
    return `${it.name}. Say it with me. ${it.name}.`;
  }
  if (cat.id === 'opposites') {
    let sentence = '';
    if (it.speak) {
      sentence = it.speak.replace(new RegExp(`^${it.name}[!.]\\s*`), '').trim();
    }
    return `${it.name}. Say it with me. ${it.name}.${sentence ? ' ' + sentence : ''}`;
  }
  if (it.subtitle) {
    return `${it.name}. Say it with me. ${it.name}. ${it.subtitle}`;
  }
  return `${it.name}. Say it with me. ${it.name}.`;
}

const clips = [];
const seen = new Set();
function add(id, text) {
  if (seen.has(id)) throw new Error('duplicate clip id ' + id);
  seen.add(id);
  clips.push({ id, text });
}

// 1. Learn clips — every item in every category
for (const cat of CATEGORIES) {
  for (const it of cat.items) {
    add(`learn-${it.id}`, learnText(cat, it));
  }
}

// 2a. Find clips — every item that can appear in Match It / Find It pools
// (poolForBand excludes numbers and letters categories)
for (const cat of CATEGORIES) {
  if (cat.id === 'numbers' || cat.id === 'letters') continue;
  for (const it of cat.items) {
    add(`find-${it.id}`, cat.id === 'colors' ? `Find ${it.name}!` : `Find the ${it.name}!`);
  }
}

// 2b. First Letter question clips — one per letter word
for (const lw of LETTER_WORDS) {
  add(`letter-${lw.letter}`, `What letter does ${lw.word} start with?`);
}

// 2c. Generic counting question
add('count-q', 'How many do you see? Count with me, slowly!');

// 3. Praise / encouragement
add('praise-1', 'Yes! Great job!');
add('praise-2', 'Well done! You did it!');
add('praise-3', 'Wonderful! Great work!');
add('goodtry-1', 'Good try! Try again, you can do it!');
add('goodtry-2', "Almost! Let's try again!");

const out = path.join(__dirname, 'voice_manifest.json');
fs.writeFileSync(out, JSON.stringify(clips, null, 2) + '\n');
console.log(`wrote ${clips.length} clips to ${out}`);
