// Build the Lumen Lexicon word list from the public-domain ENABLE WORD.LST.
// Input : /tmp/enable1.txt (172,823 words, dolph/dictionary, raw GitHub)
// Output: game/js/wordlist.js — one space-separated string constant + a Set.
// Run from this directory: node filter-words.mjs (reads /tmp/enable1.txt;
// download it first — see game/WORD-LIST-LICENSE.txt for the source URL).
// Rules: a-z only, length 3-8, at least one vowel (y counts when no aeiou), no profanity/slurs, and a
// letter-frequency score keeps the most everyday words so the list stays
// small enough for the 160 KiB dossier text cap.
import { readFileSync, writeFileSync } from 'node:fs';

const SRC = '/tmp/enable1.txt';
const OUT = new URL('../game/js/wordlist.js', import.meta.url);

// Everyday-letter weights (ETAOIN SHRDLU order); a word scores the mean
// weight of its letters, so common words outrank obscure ones.
const WEIGHT = { e: 12, t: 9, a: 8, o: 8, i: 7, n: 7, s: 6, h: 6, r: 6, d: 4, l: 4, u: 3, c: 3, m: 3, w: 2, f: 2, g: 2, y: 2, p: 2, b: 2, v: 1, k: 1, j: 1, x: 1, q: 1, z: 1 };

// Words a family word game must never accept. Plain stems, matched whole-word.
const BLOCKED = new Set([
  'fuck', 'fucked', 'fucker', 'fucking', 'shit', 'shitty', 'bitch', 'bitches',
  'bitchy', 'cunt', 'cunts', 'dick', 'dicks', 'pussy', 'pussies', 'whore',
  'whores', 'slut', 'sluts', 'slutty', 'bastard', 'bastards', 'damn', 'damned',
  'hell', 'crap', 'crappy', 'piss', 'pissed', 'pissing', 'cock', 'cocks',
  'tits', 'boobs', 'boob', 'ass', 'asses', 'asshole', 'assholes', 'dildo',
  'porn', 'porno', 'sex', 'sexy', 'fag', 'fags', 'faggot', 'faggots', 'nigger', 'niggers',
  'nigga', 'dyke', 'dikes', 'wank', 'wanker', 'bollocks', 'bugger', 'buggered',
  'sodomy', 'twat', 'prick', 'pricks', 'bitchin', 'motherfucker', 'shithead',
  'dickhead', 'cocksucker', 'fuckface', 'bastardly', 'goddamn', 'goddamned',
  'jesus', 'christ', 'anal', 'vagina', 'penis', 'orgasm', 'masturbate',
]);

// How many words to keep per length (3- and 4-letter: all of them).
const KEEP = { 3: Infinity, 4: Infinity, 5: 3400, 6: 2400, 7: 1500, 8: 900 };

// Everyday words that MUST be in the list (they carry the game's theme and
// the words a player reaches for first). They are kept even when the
// frequency score would drop them; each one still has to exist in ENABLE.
// NOTE: CORE entries longer than 8 letters (resonance, starlight, ...) are
// silently out of scope — the filter only processes lengths 3-8 (MAX_WORD 8).
const CORE = `lexicon myth myths sky try why cry dry fly shy
leaf leaves tree trees root roots seed seeds bloom blooms flower
flowers petal petals garden gardens forest forests river rivers stream streams
brook brooks lake lakes pond ponds ocean oceans sea seas shore shores beach
beaches sand sands stone stones rock rocks crystal crystals gem gems jewel
jewels light lights lumen bright shining shadow shadows dawn dusk sun moon
star stars sky skies cloud clouds rain rains snow snows wind winds storm
storms thunder lightning frost froze frozen fire fires flame flames ember
embers spark sparks glow glows golden silver copper bronze amber honey dew
moss ferns fern vine vines branch branches bark trunk twig twigs pine oak
maple birch willow cedar elm ash rowan grove groves meadow meadows field
fields valley valleys hill hills mountain mountains peak peaks cliff cliffs
cave caves spring springs summer autumn winter season seasons harvest
drops drop play plays played player word words spell spells forge forged
forging chain chains resonance echo echoes fever combo combos score scores
timer round rounds board boards tile tiles crystal prism prisms void gold
golden magic magical mystic secret secrets hidden quest quests trail trails
path paths journey travel wander roam roams explore explore found find finds
seek seeks hunt hunts catch catches climb climbs jump jumps run runs walk
walks sing sings song songs dance dances dream dreams sleep sleeps wake wakes
smile smiles laugh laughs happy joys joy hope hopes love loves heart hearts
soul souls mind minds thought thoughts memory memories story stories tale
tales legend legends myth myths hero heroes brave bravery kind kinds gentle
soft calm quiet peace peaceful silent silence whisper whispers murmur
crystal garden crystal prism golden silver bronze copper amber honey dew
moss fern vine branch bark trunk twig pine oak maple birch willow cedar elm
ash grove meadow field valley hill mountain peak cliff cave spring summer
autumn winter season harvest drops drop plays player words spell forge chain
echo fever combo score timer round board tile magic mystic secret quest trail
path journey travel wander explore found find seek hunt catch climb jump run
walk sing song dance dream sleep wake smile laugh happy joy hope love heart
soul mind thought memory story tale legend myth hero brave kind gentle soft
calm quiet peace silent whisper murmur nature natural earth world earthly
green greens sage herbs herb spice spices fruit fruits apple apples berry
berries cherry cherries grape grapes lemon lemons orange oranges peach
peaches pear pears plum plums melon melons mango mangos banana bananas
carrot carrots potato potatoes tomato tomatoes onion onions garlic garlics
pepper peppers salt salts sugar sugars bread breads butter butters cheese
cheeses milk milks honeys coffee coffees tea teas juice juices water waters
fire flame ember spark glow golden silver copper bronze amber honey dew moss
fern vine branch bark trunk twig pine oak maple birch willow cedar elm ash
grove meadow field valley hill mountain peak cliff cave spring summer autumn
winter season harvest nature natural earth world green sage herb spice fruit
apple berry cherry grape lemon orange peach pear plum melon mango banana
carrot potato tomato onion garlic pepper salt sugar bread butter cheese milk
coffee tea juice water fire flame ember spark glow gold silver copper bronze
amber honey dew moss fern vine branch bark trunk twig pine oak maple birch
willow cedar elm ash grove meadow field valley hill mountain peak cliff cave
spring summer autumn winter season harvest drops drop play player word spell
forge chain echo fever combo score timer round board tile magic mystic secret
quest trail path journey travel wander explore found find seek hunt catch
climb jump run walk sing song dance dream sleep wake smile laugh happy joy
hope love heart soul mind thought memory story tale legend myth hero brave
kind gentle soft calm quiet peace silent whisper murmur garden forest river
stream brook lake pond ocean sea shore beach sand stone rock crystal gem
jewel light lumen bright shining shadow dawn dusk sun moon star sky cloud
rain snow wind storm thunder lightning frost frozen fire flame ember spark
glow golden silver copper bronze amber honey dew moss fern vine branch bark
trunk twig pine oak maple birch willow cedar elm ash grove meadow field
valley hill mountain peak cliff cave spring summer autumn winter season
harvest nature natural earth world green sage herb spice fruit apple berry
cherry grape lemon orange peach pear plum melon mango banana carrot potato
tomato onion garlic pepper salt sugar bread butter cheese milk coffee tea
juice water fire flame ember spark glow gold silver copper bronze amber
honey dew moss fern vine branch bark trunk twig pine oak maple birch willow
cedar elm ash grove meadow field valley hill mountain peak cliff cave spring
summer autumn winter season harvest stardust starlight moonlight sunlight
daylight twilight midnight morning evening afternoon night today tomorrow
yesterday always never often sometimes rarely usually finally lately
quickly slowly softly gently brightly clearly deeply truly really surely
almost already almost nearly quite rather pretty fairly mostly mainly
first second third fourth fifth sixth seventh eighth ninth tenth last next
new old big small long short tall high low deep wide narrow thick thin heavy
light strong weak fast slow easy hard soft rough smooth sharp sweet sour
fresh clean dirty warm cool cold hot dry wet dark light bright clear loud
quiet happy sad glad sorry proud shy brave kind nice mean good bad best
worst great fine true false real sure safe free open close full empty rich
poor young old early late right wrong same other next last past future
ready able easy busy tired hungry thirsty sleepy awake alive dead sick
well ill fine okay ok yes no not now then here there where when why how
what who whom whose which that this these those there here where when why
how all any some none one two three four five six seven eight nine ten
eleven twelve twenty thirty forty fifty hundred thousand million first
second third once twice again still yet already just only even also too
very much many few more most less least own same such no nor not only
own same so than too very can could may might must shall will would do
does did done have has had be am is are was were been being seem look
looks look look like love hate want need know think say tell ask answer
call give take get make put set run walk jump swim fly read write speak
talk listen hear see watch wait help play work live die grow grow cut
open shut move stop start begin end finish try keep hold let go come
go back turn stand sit lie fall rise push pull carry bring send show
find lose win pay buy sell cost spend save spend lend borrow owe own
use wear eat drink cook wash clean wash dry fix build break burn hit
kick kiss hug hold catch throw drop lift climb dig swim dive sail row
drive ride fly sing dance laugh cry smile shout whisper scream talk
tell ask say speak read write draw paint sing play work study learn
teach show help hope wish dream sleep wake rest wait watch look see
hear listen feel touch smell taste think know understand remember
forget believe guess hope want need like love hate prefer choose
decide agree refuse allow let make help keep try start stop finish
begin end continue change turn grow become seem appear happen occur
exist live die stay leave arrive enter exit return go come bring
take give get put set lay sit stand walk run jump climb swim fly
drive ride sail row dive dig cut hit kick push pull lift throw
catch drop hold carry bring send show find lose win pay buy sell
cost spend save lend borrow owe own use wear eat drink cook wash
clean dry fix build break burn hit kick kiss hug hold catch throw`.split(/\s+/);

const raw = readFileSync(SRC, 'utf8').split('\n');
const byLen = new Map();
for (const w of raw) {
  const word = w.trim().toLowerCase();
  if (!/^[a-z]{3,8}$/.test(word)) continue;
  if (!/[aeiou]/.test(word) && !/y/.test(word)) continue; // every playable word needs a vowel (y counts when no aeiou)
  if (BLOCKED.has(word)) continue;
  const score = [...word].reduce((s, ch) => s + (WEIGHT[ch] ?? 1), 0) / word.length;
  const list = byLen.get(word.length) ?? [];
  list.push([word, score]);
  byLen.set(word.length, list);
}

const chosen = [];
const coreSet = new Set(CORE.map((w) => w.toLowerCase()));
for (let len = 3; len <= 8; len++) {
  const list = (byLen.get(len) ?? []).sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1));
  const cap = KEEP[len];
  const forced = list.filter(([w]) => coreSet.has(w)).map(([w]) => w);
  const rest = list.filter(([w]) => !coreSet.has(w)).slice(0, Math.max(0, cap - forced.length)).map(([w]) => w);
  const take = [...new Set([...forced, ...rest])].sort();
  console.log(`len ${len}: ${list.length} candidates -> kept ${take.length} (core ${forced.length})`);
  chosen.push(...take);
}
chosen.sort();
const packed = chosen.join(' ');
console.log(`total words: ${chosen.length}, packed bytes: ${Buffer.byteLength(packed)}`);

const header = `// Lumen Lexicon word list.
// Source: ENABLE WORD.LST (public domain) — see WORD-LIST-LICENSE.txt.
// ${chosen.length} everyday English words, 3-8 letters, filtered from the
// 172,823-word master list by length, vowel presence and letter frequency.
export const WORDS_TEXT = ${JSON.stringify(packed)};
export const WORD_SET = new Set(WORDS_TEXT.split(' '));
`;
writeFileSync(OUT, header);
console.log(`wrote ${OUT.pathname} (${Buffer.byteLength(header)} bytes)`);
