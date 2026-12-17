'use strict';
/* JA001 国語 1年 知識及び技能「ひらがな」 */

// ---------- データ ----------
const STORE_KEY = 'ja001-best';
const SOUND_KEY = 'ja001-sound';

const KANA_ROWS = [
  'あいうえお', 'かきくけこ', 'さしすせそ', 'たちつてと', 'なにぬねの',
  'はひふへほ', 'まみむめも', 'やゆよ', 'らりるれろ', 'わをん',
];
const KANA = KANA_ROWS.join('').split('');

// にている もじ（まちがいの せんたくしに つかう）
const LOOKALIKE = [
  'ぬめねれわ', 'さちき', 'るろ', 'はほけ', 'いりこに', 'あおめの', 'くへしつ', 'まもよほ', 'うつらろ', 'すむ', 'たなに', 'そん', 'ゆぬ', 'てと', 'ひいし',
];

// え と ことば（せいおん・だくおん・はんだくおん）
const WORDS = [
  ['🐶', 'いぬ'], ['🐱', 'ねこ'], ['🐒', 'さる'], ['🐄', 'うし'], ['🐴', 'うま'], ['🐻', 'くま'],
  ['🦀', 'かに'], ['🐙', 'たこ'], ['🦑', 'いか'], ['🐜', 'あり'], ['🐝', 'はち'], ['🐢', 'かめ'],
  ['🐍', 'へび'], ['☂️', 'かさ'], ['⭐', 'ほし'], ['🌙', 'つき'], ['☁️', 'くも'], ['⛰️', 'やま'],
  ['👂', 'みみ'], ['👓', 'めがね'], ['👟', 'くつ'], ['🪑', 'いす'], ['🔑', 'かぎ'], ['🍎', 'りんご'],
  ['🍉', 'すいか'], ['🍓', 'いちご'], ['🍅', 'とまと'], ['🍆', 'なす'], ['🍌', 'ばなな'], ['🍑', 'もも'],
  ['🌰', 'くり'], ['🥚', 'たまご'], ['🚢', 'ふね'], ['🦊', 'きつね'], ['🐰', 'うさぎ'], ['🐭', 'ねずみ'],
  ['🐤', 'ひよこ'], ['🍙', 'おにぎり'], ['🍣', 'すし'], ['🥁', 'たいこ'], ['❄️', 'ゆき'], ['🐊', 'わに'],
  ['✉️', 'てがみ'], ['🍄', 'きのこ'], ['🐸', 'かえる'], ['🦆', 'あひる'], ['🦷', 'は'], ['🌈', 'にじ'],
  ['🍡', 'だんご'], ['🐟', 'さかな'],
];

// ながく のばす おと・「ん」：[え, ただしい かきかた, まちがい…]
const LONG_WORDS = [
  ['👩', 'おかあさん', 'おかーさん', 'おかさん'],
  ['👨', 'おとうさん', 'おとおさん', 'おとさん'],
  ['👦', 'おにいさん', 'おにーさん', 'おにさん'],
  ['👧', 'おねえさん', 'おねいさん', 'おねさん'],
  ['🧊', 'こおり', 'こうり', 'こり'],
  ['🐺', 'おおかみ', 'おうかみ', 'おかみ'],
  ['⏰', 'とけい', 'とけえ', 'とけー'],
  ['✈️', 'ひこうき', 'ひこおき', 'ひこき'],
  ['🧢', 'ぼうし', 'ぼおし', 'ぼし'],
  ['🐘', 'ぞう', 'ぞお', 'ぞー'],
  ['🎈', 'ふうせん', 'ふーせん', 'ふせん'],
  ['🕯️', 'ろうそく', 'ろおそく', 'ろそく'],
  ['🍊', 'みかん', 'みか', 'みいかん'],
  ['✏️', 'えんぴつ', 'えぴつ', 'えんぴっ'],
  ['☎️', 'でんわ', 'でわ', 'でんは'],
  ['🐧', 'ぺんぎん', 'ぺぎん', 'ぺんぎ'],
  ['🦒', 'きりん', 'きり', 'きいりん'],
  ['🐼', 'ぱんだ', 'ぱだ', 'ぱあだ'],
  ['📕', 'ほん', 'ほう', 'ほお'],
  ['🦁', 'らいおん', 'らいおう', 'らいお'],
];

// ちいさい「ゃ ゅ ょ っ」：[え, ただしい かきかた, まちがい…]
const SMALL_WORDS = [
  ['🚃', 'でんしゃ', 'でんしや', 'でんしょ'],
  ['🚂', 'きしゃ', 'きしや', 'きしゅ'],
  ['🚲', 'じてんしゃ', 'じてんしや', 'じてしゃ'],
  ['🦋', 'ちょうちょ', 'ちようちよ', 'ちょおちょ'],
  ['🥛', 'ぎゅうにゅう', 'ぎゆうにゆう', 'ぎゅにゅう'],
  ['🥒', 'きゅうり', 'きゆうり', 'きゅり'],
  ['📷', 'しゃしん', 'しやしん', 'しゃし'],
  ['🧸', 'おもちゃ', 'おもちや', 'おもちょ'],
  ['🎺', 'らっぱ', 'らつぱ', 'らぱ'],
  ['🦗', 'ばった', 'ばつた', 'ばた'],
  ['🎫', 'きっぷ', 'きつぷ', 'きぷ'],
  ['🏫', 'がっこう', 'がつこう', 'がこう'],
  ['🧼', 'せっけん', 'せつけん', 'せけん'],
  ['🍃', 'はっぱ', 'はつぱ', 'はぱ'],
  ['🚒', 'しょうぼうしゃ', 'しようぼうしや', 'しょうぼしゃ'],
];

// 「は・へ・を」のぶん。[こたえ, まちがい] が あなに なる
const SENTENCES = [
  [['わ', 'は'], 'たし', ['は', 'わ'], ' がっこう', ['へ', 'え'], ' いきます。'],
  ['ぼく', ['は', 'わ'], ' ほん', ['を', 'お'], ' よみます。'],
  ['ねこ', ['は', 'わ'], ' さかな', ['を', 'お'], ' たべます。'],
  ['わたし', ['は', 'わ'], ' みず', ['を', 'お'], ' のみます。'],
  ['とり', ['は', 'わ'], ' そら', ['へ', 'え'], ' とびます。'],
  ['ともだち', ['は', 'わ'], ' こうえん', ['へ', 'え'], ' いきました。'],
  ['くま', ['は', 'わ'], ' はちみつ', ['を', 'お'], ' なめます。'],
  ['ぼく', ['は', 'わ'], ' ', ['え', 'へ'], ['を', 'お'], ' かきます。'],
  [['お', 'を'], 'かあさん', ['は', 'わ'], ' みせ', ['へ', 'え'], ' いきます。'],
  ['いもうと', ['は', 'わ'], ' うた', ['を', 'お'], ' うたいます。'],
  ['ぼく', ['は', 'わ'], ' ', ['お', 'を'], 'にぎり', ['を', 'お'], ' たべます。'],
  ['あさ', ['は', 'わ'], ' かお', ['を', 'お'], ' あらいます。'],
  ['ねずみ', ['は', 'わ'], ' あな', ['へ', 'え'], ' にげました。'],
  ['こども', ['は', 'わ'], ' ', ['え', 'へ'], 'ほん', ['を', 'お'], ' かいました。'],
];

// いつもの ことばの え（もじ → え の もんだいに つかう）
const byInitial = (ch) => WORDS.filter(([, w]) => w[0] === ch);

// ---------- ユーティリティ ----------
const $ = (s) => document.querySelector(s);
const rand = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const shuffle = (arr) => {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function el(tag, props = {}, ...children) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (v == null || v === false) continue;
    if (k === 'class') e.className = v;
    else if (k === 'style') e.style.cssText = v;
    else if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else e.setAttribute(k, v === true ? '' : v);
  }
  for (const c of children.flat()) {
    if (c == null || c === false) continue;
    e.append(c instanceof Node ? c : document.createTextNode(String(c)));
  }
  return e;
}


// ---------- おと ----------
let soundOn = localStorage.getItem(SOUND_KEY) !== 'off';
let actx = null;
function tone(freqs, dur = 0.12, type = 'sine', vol = 0.22) {
  if (!soundOn) return;
  try {
    actx = actx || new (window.AudioContext || window.webkitAudioContext)();
    if (actx.state === 'suspended') actx.resume();
    let t = actx.currentTime;
    for (const f of freqs) {
      const o = actx.createOscillator();
      const g = actx.createGain();
      o.type = type;
      o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(vol, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g).connect(actx.destination);
      o.start(t);
      o.stop(t + dur + 0.03);
      t += dur * 0.85;
    }
  } catch (e) { /* おとが だせない かんきょう */ }
}
const sfx = {
  tap: () => tone([620], 0.07, 'triangle', 0.15),
  ok: () => tone([784, 988, 1319], 0.13, 'triangle'),
  ng: () => tone([330, 262], 0.2, 'sine', 0.2),
  fanfare: () => tone([523, 659, 784, 1047, 784, 1047], 0.16, 'triangle'),
};



// 選択ボタン（text：ことば／kana：おおきな もじ／pic：え）
function choiceRow(values, label, onPick, { text = false, kana = false, pic = false, word = false } = {}) {
  const row = el('div', { class: 'choices' + (word ? ' column' : '') });
  for (const v of values) {
    const cls = 'choice' + (text ? ' text' : '') + (kana ? ' kana' : '') + (pic ? ' pic' : '');
    const b = el('button', { class: cls }, label(v));
    b.addEventListener('click', () => {
      if (game.busy || b.classList.contains('wrong')) return;
      onPick(v, b);
    });
    row.append(b);
  }
  return row;
}

// ---------- ゲーム進行 ----------
let game = null;

function loadBest() {
  try { return JSON.parse(localStorage.getItem(STORE_KEY)) || {}; } catch { return {}; }
}
function saveBest(id, stars) {
  const b = loadBest();
  if ((b[id] || 0) < stars) { b[id] = stars; localStorage.setItem(STORE_KEY, JSON.stringify(b)); }
}
function starsHTML(n) {
  return [0, 1, 2].map((i) => `<span class="${i < n ? '' : 'off'}">★</span>`).join('');
}

function show(id) {
  for (const s of document.querySelectorAll('.screen')) s.hidden = s.id !== id;
  $('#homeBtn').hidden = id === 'home';
  window.scrollTo(0, 0);
}

function renderMenu() {
  const best = loadBest();
  const menu = $('#menu');
  menu.innerHTML = '';
  MODES.forEach((m, i) => {
    const card = el('button', { class: 'menu-card' },
      el('span', { class: 'm-icon', style: `background:${m.color}` }, m.icon),
      el('span', {},
        el('span', { class: 'm-title' }, `${i + 1}. ${m.title}`),
        el('span', { class: 'm-desc' }, m.desc),
        el('span', { class: 'm-stars' })));
    card.querySelector('.m-stars').innerHTML = starsHTML(best[m.id] || 0);
    card.addEventListener('click', () => { sfx.tap(); startMode(m); });
    menu.append(card);
  });
  show('home');
}

function startMode(mode) {
  game = { mode, idx: 0, score: 0, missed: false, busy: false, results: [], memo: {} };
  show('play');
  nextQuestion();
}

function nextQuestion() {
  if (game.idx >= game.mode.total) return finish();
  game.missed = false;
  game.busy = false;
  renderProgress();
  $('#stage').innerHTML = '';
  game.mode.make(api);
}

function renderProgress() {
  const p = $('#progress');
  p.innerHTML = '';
  for (let i = 0; i < game.mode.total; i++) {
    const cls = i < game.idx ? (game.results[i] ? 'ok' : 'ng') : i === game.idx ? 'now' : '';
    p.append(el('span', { class: cls }));
  }
}

function showFeedback(mark, hint) {
  const fb = $('#feedback');
  fb.classList.remove('show');
  fb.innerHTML = '';
  fb.append(el('div', { class: 'fb-inner' }, mark, hint ? el('span', { class: 'hint' }, hint) : null));
  void fb.offsetWidth;
  fb.classList.add('show');
  clearTimeout(showFeedback.timer);
  showFeedback.timer = setTimeout(() => { fb.classList.remove('show'); fb.innerHTML = ''; }, 1000);
}
const reduceMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

// それぞれの もんだいから つかう きのう
const api = {
  get stage() { return $('#stage'); },
  get memo() { return game.memo; },
  prompt(text) {
    $('#prompt').textContent = text;
  },
  // ok: せいかい / hint: まちがいの ときの ヒント
  async answer(ok, { hint } = {}) {
    if (game.busy) return;
    if (ok) {
      game.busy = true;
      if (!game.missed) game.score++;
      game.results[game.idx] = !game.missed;
      sfx.ok();
      game.streak = game.missed ? 0 : (game.streak || 0) + 1;
      celebrate(game.streak);
      await sleep(1500);
      game.idx++;
      nextQuestion();
    } else {
      game.missed = true;
      game.streak = 0;
      sfx.ng();
      showFeedback('❌', hint);
    }
  },
};

// ---------- せいかいの リアクション ----------
const PRAISE = ['すごい！', 'やったね！', 'せいかい！', 'じょうず！', 'かんぺき！', 'いいね！', 'ばっちり！'];
const FRIENDS = ['🐻', '🐰', '🐱', '🐶', '🐼', '🦊', '🐸', '🐧'];
let lastPoint = null;
document.addEventListener('pointerdown', (e) => { lastPoint = { x: e.clientX, y: e.clientY, t: Date.now() }; }, true);

function celebrate(streak) {
  // 1) まるい ⭕
  showFeedback('⭕');
  // 2) タップした ところから ほしが はじける
  const recent = lastPoint && Date.now() - lastPoint.t < 3000;
  const ox = recent ? lastPoint.x : innerWidth / 2;
  const oy = recent ? lastPoint.y : innerHeight / 2;
  if (!reduceMotion()) burst(ox, oy);
  // 3) どうぶつの ともだちが ほめてくれる
  const box = $('#cheer');
  box.innerHTML = '';
  const msg = streak >= 3 ? `${streak}もん れんぞく！` : pick(PRAISE);
  box.append(
    el('span', { class: 'cheer-friend' }, pick(FRIENDS)),
    el('span', { class: 'cheer-bubble' }, msg));
  box.classList.remove('show');
  void box.offsetWidth;
  box.classList.add('show');
  clearTimeout(celebrate.timer);
  celebrate.timer = setTimeout(() => box.classList.remove('show'), 1500);
  // 4) もんだいの ばめんが ぴょんと はねる
  const st = $('#stage');
  st.classList.remove('hop');
  void st.offsetWidth;
  st.classList.add('hop');
  // 5) 3もん れんぞくごとに かみふぶき
  if (streak >= 3 && streak % 3 === 0) confetti(30);
}

function burst(x, y) {
  const layer = $('#burst');
  const parts = ['⭐', '✨', '💖', '🌟', '🎵'];
  const N = 14;
  for (let i = 0; i < N; i++) {
    const a = (Math.PI * 2 * i) / N + Math.random() * 0.4;
    const d = 70 + Math.random() * 90;
    const p = el('span', { class: 'spark' }, pick(parts));
    p.style.left = `${x}px`;
    p.style.top = `${y}px`;
    p.style.fontSize = `${18 + Math.random() * 18}px`;
    layer.append(p);
    p.animate([
      { transform: 'translate(-50%,-50%) scale(.3)', opacity: 1 },
      { transform: `translate(calc(-50% + ${Math.cos(a) * d}px), calc(-50% + ${Math.sin(a) * d}px)) scale(1.1) rotate(${rand(-90, 90)}deg)`, opacity: 1, offset: 0.6 },
      { transform: `translate(calc(-50% + ${Math.cos(a) * d * 1.2}px), calc(-50% + ${Math.sin(a) * d * 1.2 + 40}px)) scale(.8)`, opacity: 0 },
    ], { duration: 900 + Math.random() * 300, easing: 'cubic-bezier(.2,.8,.3,1)' }).onfinish = () => p.remove();
  }
}

function finish() {
  const { score, mode } = game;
  const total = mode.total;
  const ratio = score / total;
  const stars = ratio === 1 ? 3 : ratio >= 0.7 ? 2 : ratio >= 0.4 ? 1 : 0;
  saveBest(mode.id, stars);
  $('#resultTitle').textContent = stars === 3 ? 'ぜんもん せいかい！' : stars >= 2 ? 'よく できました！' : 'がんばったね！';
  $('#resultStars').innerHTML = starsHTML(stars);
  $('#resultScore').textContent = `${total}もん のうち ${score}もん いっかいで せいかい`;
  show('result');
  sfx.fanfare();
  if (stars >= 2) confetti();
}

function confetti(count = 70) {
  const box = $('#confetti');
  const colors = ['#ff8a5b', '#4fa3f7', '#3cc38a', '#ffd34d', '#ff7fa8', '#a98bff'];
  for (let i = 0; i < count; i++) {
    const c = el('i', {
      style: `left:${Math.random() * 100}%;background:${pick(colors)};animation-duration:${1.8 + Math.random() * 1.8}s;animation-delay:${Math.random() * 0.6}s`,
    });
    box.append(c);
  }
  setTimeout(() => { for (const c of box.querySelectorAll('i')) if (c.getAnimations().every((a) => a.playState === 'finished')) c.remove(); }, 4500);
}


const FONT = '"Hiragino Maru Gothic ProN","Arial Rounded MT Bold","M PLUS Rounded 1c","BIZ UDPGothic",sans-serif';


// ---------- もんだいの もと ----------
const MODES = [
  { id: 'read', icon: '📖', color: '#fff0c2', title: 'もじを よもう', desc: 'よんで えらぼう', total: 10, make: makeRead },
  { id: 'trace', icon: '✏️', color: '#e6f8dd', title: 'もじを かこう', desc: 'なぞって かこう', total: 6, make: makeTrace },
  { id: 'build', icon: '🧩', color: '#d9f2ff', title: 'ことばを つくろう', desc: 'もじを ならべよう', total: 8, make: makeBuild },
  { id: 'long', icon: '🎈', color: '#ffe0d2', title: 'のばす おと・ん', desc: 'おかあさん・みかん', total: 10, make: makeLong },
  { id: 'small', icon: '🚃', color: '#ece3ff', title: 'ちいさい ゃゅょっ', desc: 'でんしゃ・らっぱ', total: 10, make: makeSmall },
  { id: 'particle', icon: '💬', color: '#ffe0ec', title: '「は・へ・を」', desc: 'ぶんを かこう', total: 8, make: makeParticle },
];

// 同じ もんだいが つづかないように えらぶ
function freshPick(key, arr) {
  const memo = game.memo;
  if (!memo[key] || memo[key].length === 0) memo[key] = shuffle(arr);
  return memo[key].pop();
}

// にている もじを あつめる
function lookalikes(ch) {
  const set = new Set();
  for (const g of LOOKALIKE) if (g.includes(ch)) for (const c of g) if (c !== ch) set.add(c);
  return shuffle([...set]);
}

// せいかいの ほかに まちがいの もじを えらぶ
function kanaChoices(ch, count = 4) {
  const set = new Set([ch]);
  for (const c of lookalikes(ch)) { if (set.size >= Math.min(count, 3)) break; set.add(c); }
  while (set.size < count) set.add(pick(KANA));
  return shuffle([...set]);
}

// ことばの 1もじを にている もじに かえた「まちがい」を つくる
function misspell(word) {
  const idx = shuffle([...Array(word.length).keys()]);
  for (const i of idx) {
    const alt = lookalikes(word[i]);
    if (alt.length) return word.slice(0, i) + alt[0] + word.slice(i + 1);
  }
  return null;
}

const SMALL_TO_BIG = { 'ゃ': 'や', 'ゅ': 'ゆ', 'ょ': 'よ', 'っ': 'つ' };

// =====================================================
// 1. もじを よもう
// =====================================================
function makeRead(api) {
  const type = pick(['word2pic', 'kana2pic', 'pic2word']);
  if (type === 'word2pic') readWordToPic(api);
  else if (type === 'kana2pic') readKanaToPic(api);
  else readPicToWord(api);
}

// ことばを よんで えを えらぶ
function readWordToPic(api) {
  const [emoji, word] = freshPick('w2p', WORDS.filter(([, w]) => w.length >= 2));
  const others = shuffle(WORDS.filter(([e, w]) => e !== emoji && w !== word)).slice(0, 2);
  const opts = shuffle([[emoji, word], ...others]);
  api.prompt('この ことばの えは どれ？');
  const big = el('div', { class: 'panel' }, el('div', { class: 'bigword' }, word));
  const row = choiceRow(opts, ([e]) => e, ([e, w], b) => {
    if (w === word) { b.classList.add('right'); api.answer(true); }
    else { b.classList.add('wrong'); b.append(el('span', { class: 'cap' }, w)); api.answer(false, { hint: 'いちもじずつ ゆっくり よんでみよう' }); }
  }, { pic: true });
  api.stage.append(big, row);
}

// もじを みて、その もじから はじまる えを えらぶ
function readKanaToPic(api) {
  const initials = [...new Set(WORDS.map(([, w]) => w[0]))];
  const ch = freshPick('initial', initials);
  const [emoji, word] = pick(byInitial(ch));
  const others = shuffle(WORDS.filter(([, w]) => w[0] !== ch)).slice(0, 2);
  const opts = shuffle([[emoji, word], ...others]);
  api.prompt(`「${ch}」から はじまる ものは どれ？`);
  const big = el('div', { class: 'panel' }, el('div', { class: 'bigkana' }, ch));
  const row = choiceRow(opts, ([e]) => e, ([e, w], b) => {
    if (w === word) { b.classList.add('right'); b.append(el('span', { class: 'cap' }, w)); api.answer(true); }
    else { b.classList.add('wrong'); b.append(el('span', { class: 'cap' }, w)); api.answer(false, { hint: `それは「${w}」。「${w[0]}」から はじまるね` }); }
  }, { pic: true });
  api.stage.append(big, row);
}

// えを みて ただしい ことばを えらぶ
function readPicToWord(api) {
  const [emoji, word] = freshPick('word', WORDS.filter(([, w]) => w.length >= 2));
  const set = new Set([word]);
  const bad = misspell(word);
  if (bad) set.add(bad);
  while (set.size < 3) set.add(pick(WORDS)[1]);
  api.prompt('この えの ことばは どれ？');
  const pic = el('div', { class: 'panel' }, el('div', { class: 'bigpic' }, emoji));
  const row = choiceRow(shuffle([...set]), (v) => v, (v, b) => {
    if (v === word) { b.classList.add('right'); api.answer(true); }
    else { b.classList.add('wrong'); api.answer(false, { hint: 'いちもじずつ よく みてね' }); }
  }, { text: true });
  api.stage.append(pic, row);
}

// =====================================================
// 2. もじを かこう（なぞりがき）
// =====================================================
function makeTrace(api) {
  const ch = freshPick('trace', KANA);
  api.prompt(`「${ch}」を なぞって かこう`);
  const ex = byInitial(ch)[0];
  const row = KANA_ROWS.find((r) => r.includes(ch));
  const rowEl = el('div', { class: 'kana-row' }, ...row.split('').map((c) => el('span', { class: c === ch ? 'on' : '' }, c)));
  const info = el('div', { class: 'trace-info' },
    rowEl,
    ex ? el('div', { class: 'example' }, el('span', { class: 'bigpic small' }, ex[0]), el('span', {}, ex[1])) : null);

  const box = el('div', { class: 'canvas-box' });
  const guide = el('canvas');
  const ink = el('canvas');
  box.append(guide, ink);
  const clearBtn = el('button', { class: 'big-btn gray' }, 'けす');
  const doneBtn = el('button', { class: 'big-btn' }, 'できた！');
  api.stage.append(el('div', { class: 'trace-wrap' }, box, info), el('div', { class: 'btn-row' }, clearBtn, doneBtn));


  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  let S = 0;
  let gctx, ictx;
  function setup() {
    S = box.clientWidth;
    for (const c of [guide, ink]) { c.width = Math.round(S * dpr); c.height = Math.round(S * dpr); }
    gctx = guide.getContext('2d');
    ictx = ink.getContext('2d', { willReadFrequently: true });
    gctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ictx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const t = ch;
    gctx.font = `bold ${S * 0.8}px ${FONT}`;
    gctx.textAlign = 'center';
    gctx.textBaseline = 'alphabetic';
    const m = gctx.measureText(t);
    const y = S / 2 + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2;
    gctx.fillStyle = '#e3e9f2';
    gctx.fillText(t, S / 2, y);
    gctx.setLineDash([6, 6]);
    gctx.lineWidth = 2;
    gctx.strokeStyle = '#a9b8cc';
    gctx.strokeText(t, S / 2, y);
    ictx.lineCap = 'round';
    ictx.lineJoin = 'round';
    ictx.lineWidth = S * 0.075;
    ictx.strokeStyle = '#ff7a59';
  }
  setup();

  let drawing = false;
  let last = null;
  const pos = (e) => {
    const r = ink.getBoundingClientRect();
    return [(e.clientX - r.left) * (S / r.width), (e.clientY - r.top) * (S / r.height)];
  };
  ink.addEventListener('pointerdown', (e) => {
    if (game.busy) return;
    drawing = true;
    ink.setPointerCapture(e.pointerId);
    last = pos(e);
    ictx.beginPath();
    ictx.moveTo(...last);
    ictx.lineTo(last[0] + 0.1, last[1] + 0.1);
    ictx.stroke();
  });
  ink.addEventListener('pointermove', (e) => {
    if (!drawing) return;
    const p = pos(e);
    ictx.beginPath();
    ictx.moveTo(...last);
    ictx.lineTo(...p);
    ictx.stroke();
    last = p;
  });
  const end = () => { drawing = false; };
  ink.addEventListener('pointerup', end);
  ink.addEventListener('pointercancel', end);

  clearBtn.addEventListener('click', () => {
    ictx.save();
    ictx.setTransform(1, 0, 0, 1, 0, 0);
    ictx.clearRect(0, 0, ink.width, ink.height);
    ictx.restore();
  });

  doneBtn.addEventListener('click', () => {
    if (game.busy) return;
    const W = ink.width, H = ink.height;
    const g = gctx.getImageData(0, 0, W, H).data;
    const k = ictx.getImageData(0, 0, W, H).data;
    let guideCnt = 0, covered = 0, inkCnt = 0, spill = 0;
    const step = Math.max(2, Math.round(3 * dpr));
    for (let y = 0; y < H; y += step) {
      for (let x = 0; x < W; x += step) {
        const i = (y * W + x) * 4 + 3;
        const isG = g[i] > 40;
        const isK = k[i] > 40;
        if (isG) { guideCnt++; if (isK) covered++; }
        if (isK) { inkCnt++; if (!isG) spill++; }
      }
    }
    if (inkCnt === 0) return api.answer(false, { hint: 'ゆびで なぞって かいてね' });
    const coverage = covered / guideCnt;
    const spillRate = spill / inkCnt;
    if (coverage >= 0.33 && spillRate <= 0.55) {
      api.answer(true);
    } else if (coverage < 0.33) {
      api.answer(false, { hint: 'もうすこし ぜんぶ なぞってみよう' });
    } else {
      api.answer(false, { hint: 'はみださないように かいてみよう' });
    }
  });
}


// =====================================================
// 3. ことばを つくろう
// =====================================================
function makeBuild(api) {
  // ふつうの ことばに、ときどき のばす おと・ちいさい もじの ことばも まぜる
  const r = Math.random();
  const [emoji, word] = r < 0.65
    ? freshPick('build', WORDS.filter(([, w]) => w.length >= 2))
    : r < 0.83 ? pick(LONG_WORDS) : pick(SMALL_WORDS);
  const chars = word.split('');
  api.prompt('えを みて ことばを つくろう');

  // まちがいの もじ：ちいさい もじには おおきい もじ、ほかは にている もじ
  const extra = new Set();
  for (const c of shuffle(chars)) {
    if (SMALL_TO_BIG[c]) extra.add(SMALL_TO_BIG[c]);
    else for (const l of lookalikes(c).slice(0, 1)) extra.add(l);
    if (extra.size >= 3) break;
  }
  while (extra.size < 2) extra.add(pick(KANA));
  const tiles = shuffle([...chars, ...[...extra].slice(0, chars.length <= 3 ? 2 : 3)]);

  const pic = el('div', { class: 'panel' }, el('div', { class: 'bigpic' }, emoji));
  const slots = el('div', { class: 'seq' });
  const slotCards = chars.map(() => el('div', { class: 'num-card slot kana' }, '・'));
  slots.append(...slotCards);
  const pool = el('div', { class: 'seq' });
  let step = 0;
  for (const t of tiles) {
    const c = el('button', { class: 'num-card kana' }, t);
    c.addEventListener('click', () => {
      if (game.busy) return;
      if (t === chars[step]) {
        sfx.tap();
        c.classList.add('used');
        slotCards[step].textContent = t;
        slotCards[step].className = 'num-card kana filled';
        step++;
        if (step === chars.length) api.answer(true);
      } else {
        c.animate([{ translate: '-8px' }, { translate: '8px' }, { translate: '0' }], { duration: 300 });
        const next = chars[step];
        const hint = SMALL_TO_BIG[next] && t === SMALL_TO_BIG[next] ? 'ちいさい もじを さがしてみよう'
          : `${step + 1}もじめは なにかな？ ゆっくり いってみよう`;
        api.answer(false, { hint });
      }
    });
    pool.append(c);
  }
  api.stage.append(pic, slots, pool);
}

// =====================================================
// 4・5. のばす おと・「ん」／ちいさい「ゃ ゅ ょ っ」
// =====================================================
function spellingQuiz(api, key, list, hint) {
  const [emoji, right, ...wrongs] = freshPick(key, list);
  api.prompt('ただしい かきかたは どれ？');
  const pic = el('div', { class: 'panel' }, el('div', { class: 'bigpic' }, emoji));
  const row = choiceRow(shuffle([right, ...wrongs]), (v) => v, (v, b) => {
    if (v === right) { b.classList.add('right'); api.answer(true); }
    else { b.classList.add('wrong'); api.answer(false, { hint }); }
  }, { text: true, word: true });
  api.stage.append(pic, row);
}
function makeLong(api) {
  spellingQuiz(api, 'long', LONG_WORDS, 'のばす おとや「ん」に きを つけて よもう');
}
function makeSmall(api) {
  spellingQuiz(api, 'small', SMALL_WORDS, 'ちいさく かく もじに きを つけよう');
}

// =====================================================
// 6. 「は・へ・を」
// =====================================================
function makeParticle(api) {
  const tokens = freshPick('sentence', SENTENCES);
  const full = tokens.map((t) => (Array.isArray(t) ? t[0] : t)).join('');
  api.prompt('あてはまる もじを えらぼう');
  const line = el('div', { class: 'sentence panel' });
  const blanks = [];
  for (const t of tokens) {
    if (Array.isArray(t)) {
      const b = el('span', { class: 'blank' }, '？');
      blanks.push({ el: b, ans: t[0], alt: t[1] });
      line.append(b);
    } else {
      line.append(el('span', {}, t));
    }
  }
  const choiceBox = el('div', { class: 'choices-wrap' });
  let cur = 0;
  function renderChoices() {
    blanks.forEach((b, i) => b.el.classList.toggle('now', i === cur));
    choiceBox.innerHTML = '';
    const bl = blanks[cur];
    choiceBox.append(choiceRow(shuffle([bl.ans, bl.alt]), (v) => v, (v, btn) => {
      if (v === bl.ans) {
        sfx.tap();
        bl.el.textContent = v;
        bl.el.classList.remove('now');
        bl.el.classList.add('done');
        cur++;
        if (cur === blanks.length) {
          btn.classList.add('right');
          api.answer(true);
        } else {
          renderChoices();
        }
      } else {
        btn.classList.add('wrong');
        const isParticle = 'はへを'.includes(bl.ans);
        const hint = isParticle
          ? `ことばと ことばを つなぐ ときは「${bl.ans}」と かくよ`
          : 'ことばの なかの もじは きこえる とおりに かくよ';
        api.answer(false, { hint });
      }
    }, { kana: true }));
  }
  renderChoices();
  api.stage.append(line, choiceBox,
    el('p', { class: 'note' }, '「わ」と よんでも「は」、「え」と よんでも「へ」、「お」と よんでも「を」と かく ことが あるよ'));
}

// ---------- はじまり ----------
function updateSoundBtn() {
  $('#soundBtn').textContent = soundOn ? '🔊' : '🔇';
}
$('#soundBtn').addEventListener('click', () => {
  soundOn = !soundOn;
  localStorage.setItem(SOUND_KEY, soundOn ? 'on' : 'off');
  updateSoundBtn();
  sfx.tap();
});
$('#homeBtn').addEventListener('click', renderMenu);
$('#menuBtn').addEventListener('click', renderMenu);
$('#againBtn').addEventListener('click', () => startMode(game.mode));
$('#resetBtn').addEventListener('click', () => {
  if (confirm('★の きろくを けしますか？')) { localStorage.removeItem(STORE_KEY); renderMenu(); }
});

updateSoundBtn();
renderMenu();
