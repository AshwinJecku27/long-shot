#!/usr/bin/env node
// Compiles the human-editable answer bank (bank/*.txt) and the SCOWL English
// word list into the JSON files the game loads at runtime (data/*.json).
//
//   npm run build:data
//
import { readFileSync, writeFileSync, readdirSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { keyOf, singular } from '../js/normalize.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const require = createRequire(import.meta.url);
const warn = (...a) => console.warn('  ⚠', ...a);

// Categories where typing just a surname ("Einstein") should be accepted.
const PEOPLE = new Set(['scientist', 'painter', 'composer', 'uspresident', 'harrypotter', 'starwars', 'superhero', 'actor', 'athlete']);

// ---------------------------------------------------------------- bank ----
function parseBank() {
  const files = readdirSync(join(root, 'bank')).filter((f) => f.endsWith('.txt')).sort();
  const categories = [];
  const byId = new Map();
  const later = []; // "+@id" extension blocks, applied once every category exists
  for (const file of files) {
    const lines = readFileSync(join(root, 'bank', file), 'utf8').split(/\r?\n/);
    let cur = null;
    lines.forEach((raw, i) => {
      const line = raw.trim();
      if (!line || line.startsWith('#')) return;
      const where = `${file}:${i + 1}`;
      if (line.startsWith('+@')) { cur = { ext: line.slice(2).split('|')[0].trim(), rows: [] }; later.push(cur); return; }
      if (line.startsWith('@')) {
        const [id, prompt, group, extra = ''] = line.slice(1).split('|').map((s) => s.trim());
        if (byId.has(id)) throw new Error(`${where} duplicate category id "${id}"`);
        cur = { id, prompt, group: group || 'misc', tiers: [[], [], [], [], []], seen: new Map() };
        if (PEOPLE.has(id)) cur.people = true;
        // "since YYYY-MM-DD": new categories only enter the Daily Sky from that
        // date on, so past (and today's) puzzles never change under players.
        const since = extra.match(/since\s+(\d{4}-\d{2}-\d{2})/);
        if (since) cur.since = since[1];
        categories.push(cur);
        byId.set(id, cur);
        return;
      }
      if (!cur) throw new Error(`${where} line outside a category: ${line.slice(0, 60)}`);
      if (cur.ext) { cur.rows.push([line, where]); return; }
      addLine(cur, line, where);
    });
  }
  for (const block of later) {
    const cat = byId.get(block.ext);
    if (!cat) throw new Error(`extension for unknown category "${block.ext}"`);
    for (const [line, where] of block.rows) addLine(cat, line, where);
  }
  return categories.map(({ seen, ...c }) => c);
}

/** One bank line: "<tier> answer/alias, answer…" or "= existing answer/alias/alias". */
function addLine(cur, line, where) {
  if (line.startsWith('=')) {
    // Extra names for an answer that's already in the category.
    const forms = line.slice(1).split('/').map((s) => s.trim()).filter(Boolean);
    const target = cur.seen.get(singular(keyOf(forms[0])));
    if (!target) { if (process.env.ALIAS_DEBUG) warn(`${where} no answer "${forms[0]}" in ${cur.id}`); return; }
    const fresh = forms.slice(1).filter((f) => { const k = singular(keyOf(f)); if (!k || cur.seen.has(k)) return false; cur.seen.set(k, target); return true; });
    if (fresh.length) target.list[target.at] += '|' + fresh.map((f) => f.replace(/\s+/g, ' ')).join('|');
    return;
  }
  const m = line.match(/^([1-5])\s+(.*)$/);
  if (!m) throw new Error(`${where} cannot parse: ${line.slice(0, 60)}`);
  const list = cur.tiers[Number(m[1]) - 1];
  for (const item of m[2].split(',')) {
    const forms = item.split('/').map((s) => s.trim()).filter(Boolean);
    const keep = [];
    const ref = { list, at: list.length };
    for (const f of forms) {
      const k = singular(keyOf(f));
      if (!k || cur.seen.has(k)) continue; // dup within category: first (most common tier) wins
      cur.seen.set(k, ref);
      keep.push(f.replace(/\s+/g, ' '));
    }
    if (keep.length) list.push(keep.join('|'));
  }
}

// --------------------------------------------------------------- words ----
const LEVELS = [10, 20, 35, 40, 50, 55, 60, 70];
function loadWords() {
  const dir = dirname(require.resolve('wordlist-english/package.json'));
  const level = new Map();
  for (const variety of ['english', 'american']) {
    for (const lv of LEVELS) {
      const list = JSON.parse(readFileSync(join(dir, `${variety}-words-${lv}.json`), 'utf8'));
      for (const w of list) {
        if (!/^[a-z]{3,16}$/.test(w)) continue;
        if (!level.has(w) || level.get(w) > lv) level.set(w, lv);
      }
    }
  }
  // Real-world frequency: words people actually use a lot get an easier level.
  for (const line of readFileSync(join(root, 'scripts', 'word-ease.txt'), 'utf8').split(/\r?\n/)) {
    if (!line || line.startsWith('#')) continue;
    const [lv, ...ws] = line.split(' ');
    for (const w of ws) if (level.has(w) && level.get(w) > Number(lv)) level.set(w, Number(lv));
  }
  return level;
}

// A curated menu of word-pattern prompts. Only the ones with enough
// answers (and enough everyday answers) survive the build.
const WORD_PATTERNS = {
  start: ['qu', 'ph', 'kn', 'wr', 'gn', 'ps', 'sch', 'spr', 'str', 'thr', 'squ', 'oct', 'tri', 'un', 'over', 'under', 'out', 'anti', 'micro', 'cat', 'sun', 'ex', 'zo', 'ja', 'yo', 'ki', 'ze', 'fl', 'gl', 'sn', 'sw', 'tw', 'dw', 'chr', 'scr', 'shr', 'spl', 'pre', 'dis', 'mis', 'auto', 'tele', 'bio', 'geo', 'hyper', 'mono', 'poly', 'water', 'fire', 'star', 'moon', 'book', 'head', 'hand', 'back', 'air', 'snow', 'rain', 'sea', 'sand', 'gold', 'blue', 'cr', 'bl', 'pl', 'ch', 'sh', 'wh', 'ab', 'ox', 'up', 'vi', 'jo', 'ju', 'ku', 'tr', 'gr', 'br', 'dr', 'fr', 'pr', 'sk', 'sl', 'sm', 'sp', 'st', 'wa', 'zi', 'ya', 'ka', 'ny', 'ar', 'el', 'im', 'in', 're', 'de', 'con', 'com', 'inter', 'super', 'trans', 'semi', 'non', 'sub', 'counter', 'photo', 'psych', 'cyber', 'mega', 'dino', 'love', 'mind', 'heart', 'night', 'day', 'black', 'green', 'red', 'cold', 'hot', 'fish', 'bird', 'dog', 'horse', 'foot', 'eye', 'ear', 'tooth', 'sky', 'sweet', 'salt', 'pan', 'pen', 'pin', 'ham', 'bat', 'pop', 'bub', 'wiz', 'lux', 'oy', 'ug', 'oo'],
  end: ['ight', 'tion', 'ology', 'ness', 'ful', 'less', 'ism', 'ship', 'ward', 'wise', 'oon', 'ack', 'ump', 'ook', 'ash', 'itch', 'ough', 'zz', 'oo', 'que', 'cle', 'ery', 'ium', 'ous', 'ive', 'ock', 'ink', 'ology', 'phobia', 'scope', 'graph', 'some', 'hood', 'dom', 'ette', 'esque', 'ade', 'ible', 'able', 'ence', 'ance', 'ster', 'man', 'land', 'ball', 'berry', 'fish', 'house', 'room', 'light', 'work', 'ox', 'ax', 'ix', 'ez', 'aw', 'ow', 'ew', 'uck', 'ing', 'ling', 'ure', 'eer', 'oy', 'ey', 'ice', 'ish', 'ize', 'nk', 'mb', 'gue', 'ology', 'ist', 'ian', 'ent', 'ant', 'ary', 'ory', 'ity', 'ify', 'ism', 'ped', 'pod', 'saur', 'cide', 'cracy', 'phone', 'ware', 'board', 'boat', 'bone', 'bug', 'cake', 'craft', 'dog', 'fly', 'foot', 'head', 'hole', 'line', 'nut', 'pot', 'side', 'stone', 'storm', 'time', 'town', 'way', 'wood', 'worm', 'zy', 'xy', 'ky', 'lly', 'aw', 'eek', 'ool', 'unk', 'ang', 'ong', 'ung', 'irl', 'url', 'ax', 'izz', 'ozz', 'ato', 'ini', 'ola', 'ula', 'a', 'i', 'o', 'u', 'v', 'j', 'q', 'z'],
  contain: ['zz', 'xy', 'qu', 'oo', 'ee', 'ph', 'gh', 'tch', 'rh', 'aa', 'uu', 'kk', 'ff', 'ss', 'pp', 'mm', 'tt', 'ck', 'wk', 'yy', 'ae', 'oi', 'cz', 'dj', 'vv', 'jj', 'x', 'q', 'z', 'j', 'v', 'k', 'w', 'ology', 'cat', 'dog', 'ant', 'ape', 'cow', 'owl', 'pig', 'rat', 'bee', 'eel', 'hen', 'ham', 'egg', 'pea', 'tea', 'pie', 'ice', 'red', 'sun', 'car', 'arm', 'ear', 'eye', 'leg', 'toe', 'man', 'son', 'king', 'ring', 'one', 'two', 'ten', 'age', 'art', 'end', 'oil', 'air', 'ink', 'gum', 'nut', 'fat', 'tan', 'pin', 'pen', 'hat', 'cap', 'bat', 'bow', 'box', 'cup', 'jar', 'map', 'mop', 'net', 'pan', 'pot', 'rug', 'tub', 'van', 'web', 'zip', 'bus', 'cab', 'ape', 'elf', 'imp', 'orc', 'fox', 'yak', 'emu', 'ram', 'ewe', 'kid', 'mom', 'dad', 'pal', 'bro', 'sis', 'law', 'war', 'tax', 'fun', 'joy', 'love', 'hate', 'fire', 'rock', 'star', 'moon', 'hand', 'foot', 'head', 'heart', 'time', 'light', 'dark', 'cold', 'kiss', 'bed', 'tip', 'lip', 'hip', 'rib', 'gem', 'ore', 'sky', 'sea', 'lake', 'wave', 'tree', 'leaf', 'rose', 'corn', 'rice', 'salt', 'meat', 'bun', 'jam', 'fig', 'oat', 'gin', 'ale', 'rum', 'wine', 'cake', 'zz', 'aeo', 'iou', 'qq', 'bb', 'dd', 'gg', 'll', 'nn', 'rr', 'cc', 'xx', 'zzz'],
  double: [1],
};

function buildWordPrompts(words) {
  const prompts = [];
  const entries = [...words];
  const counted = (pred) => {
    let total = 0, common = 0;
    for (const [w, lv] of entries) if (pred(w)) { total++; if (lv <= 35) common++; }
    return { total, common };
  };
  const add = (kind, pattern, prompt, pred, min = 40, minCommon = 8, max = 6000) => {
    const id = `w-${kind}-${pattern}`;
    if (prompts.some((p) => p.id === id)) return;
    const { total, common } = counted(pred);
    if (total >= min && common >= minCommon && total <= max) prompts.push({ id, kind, pattern, prompt, count: total });
  };
  for (const p of WORD_PATTERNS.start) add('start', p, `Name a word that starts with “${p.toUpperCase()}”`, (w) => w.startsWith(p) && w.length > p.length);
  for (const p of WORD_PATTERNS.end) add('end', p, `Name a word that ends with “${p.toUpperCase()}”`, (w) => w.endsWith(p) && w.length > p.length);
  for (const p of WORD_PATTERNS.contain) {
    add('contain', p, p.length === 1 ? `Name a word containing the letter “${p.toUpperCase()}”` : `Name a word containing “${p.toUpperCase()}”`, (w) => w.includes(p) && w !== p, 40, 8, p.length === 1 ? 999999 : 6000);
  }
  // Fun structural prompts.
  add('palindrome', 'pal', 'Name a palindrome (reads the same backwards)', (w) => w.length >= 3 && w === [...w].reverse().join(''), 15, 5);
  add('alldiff', '8', 'Name an 8+ letter word with no repeated letters', (w) => w.length >= 8 && new Set(w).size === w.length, 40, 8, 999999);
  add('novowel', 'y', 'Name a word with no vowels except Y', (w) => !/[aeiou]/.test(w) && w.includes('y'), 20, 5);
  add('vowels', 'aeiou', 'Name a word containing all five vowels', (w) => /a/.test(w) && /e/.test(w) && /i/.test(w) && /o/.test(w) && /u/.test(w), 40, 3, 999999);
  add('double2', 'dd', 'Name a word with two different double letters (like “bookkeeper”)', (w) => (w.match(/(.)\1/g) || []).length >= 2 && new Set(w.match(/(.)\1/g)).size >= 2, 40, 5, 999999);
  add('length', '3x', 'Name a word with three letters', (w) => w.length === 3, 40, 8, 999999);
  add('sameends', 'aa', 'Name a word that starts and ends with the same letter', (w) => w.length >= 3 && w[0] === w[w.length - 1], 40, 8, 999999);
  add('alpha', 'abc', 'Name a word whose letters are in alphabetical order (like “almost”)', (w) => w.length >= 5 && [...w].every((c, i) => !i || w[i - 1] <= c), 15, 3, 999999);
  add('long', '14', 'Name a word with 14 or more letters', (w) => w.length >= 14, 40, 3, 999999);
  for (const pair of ['b-t', 'c-e', 'd-y', 'f-l', 'g-s', 'h-d', 'm-n', 'p-k', 's-h', 't-p', 'w-r', 'b-y', 'c-k', 'f-t', 'l-e', 'r-d', 's-y', 'p-y', 'm-e', 'g-y', 'h-t', 'k-g', 'd-t', 'b-l', 'c-t', 'w-y', 'j-y', 'z-o', 'y-w', 'v-l']) {
    add('startend', pair, `Name a word that starts with “${pair[0].toUpperCase()}” and ends with “${pair[2].toUpperCase()}”`, (w) => w.length >= 3 && w[0] === pair[0] && w[w.length - 1] === pair[2], 40, 8, 4000);
  }
  return prompts;
}

// ----------------------------------------------------------------- run ----
mkdirSync(join(root, 'data'), { recursive: true });
const categories = parseBank();
const words = loadWords();
// Every single-word answer from the curated bank is a real word too (quokka,
// cupuacu, kakapo...). Add any the dictionary is missing as rare words.
// Only common-noun categories — not names, brands, places or Pokémon.
const WORDY = new Set(['fruit', 'vegetable', 'cheese', 'pasta', 'dessert', 'breakfast', 'spice', 'nut', 'soup', 'bread', 'condiment', 'beverage',
  'animal', 'mammal', 'bird', 'fish', 'insect', 'seacreature', 'farmanimal', 'dinosaur', 'reptile', 'tree', 'flower', 'element', 'bone', 'organ',
  'bodypart', 'color', 'shape', 'gemstone', 'metal', 'weather', 'disease', 'unit', 'instrument', 'musicgenre', 'mythcreature', 'sport', 'dance',
  'clothing', 'vehicle', 'toy', 'hobby', 'kitchen', 'tool', 'furniture', 'room', 'emotion', 'currency', 'occupation',
  'herb', 'seafood', 'cookie', 'cake', 'pastry', 'legume', 'mushroom', 'tea', 'sauce', 'primate', 'rodent', 'amphibian', 'rock', 'cloud',
  'muscle', 'phobia', 'mathterm', 'fabric', 'shoe', 'hairstyle', 'jewelry', 'officesupply', 'bathroom', 'camping', 'sportequipment']);
let added = 0;
for (const c of categories.filter((x) => WORDY.has(x.id))) for (const tier of c.tiers) for (const item of tier) {
  for (const form of item.split('|')) {
    const w = form.toLowerCase();
    if (/^[a-z]{3,16}$/.test(w) && !words.has(w)) { words.set(w, 60); added++; }
  }
}
const wordPrompts = buildWordPrompts(words);

let total = 0;
for (const c of categories) {
  const n = c.tiers.reduce((s, t) => s + t.length, 0);
  total += n;
  if (n < 30) warn(`category "${c.id}" only has ${n} answers`);
  c.tiers.forEach((t, i) => { if (!t.length && i < 3) warn(`category "${c.id}" has an empty tier ${i + 1}`); });
}

const bank = {
  version: new Date().toISOString().slice(0, 10),
  stats: { categories: categories.length, answers: total, words: words.size, wordPrompts: wordPrompts.length },
  categories,
  wordPrompts,
};
writeFileSync(join(root, 'data', 'bank.json'), JSON.stringify(bank));

const byLevel = {};
for (const lv of LEVELS) byLevel[lv] = [];
for (const [w, lv] of [...words].sort((a, b) => (a[0] < b[0] ? -1 : 1))) byLevel[lv].push(w);
const wordsOut = { levels: Object.fromEntries(Object.entries(byLevel).map(([k, v]) => [k, v.join(' ')])) };
writeFileSync(join(root, 'data', 'words.json'), JSON.stringify(wordsOut));

console.log(`✔ ${categories.length} categories, ${total.toLocaleString()} curated answers`);
console.log(`✔ ${words.size.toLocaleString()} dictionary words (+${added} from the bank), ${wordPrompts.length} word prompts`);
