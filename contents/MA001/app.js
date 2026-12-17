'use strict';
/* MA001 算数 1年 数と計算「10までのかず」 */

// ---------- データ ----------
const READ = ['ぜろ', 'いち', 'に', 'さん', 'よん', 'ご', 'ろく', 'なな', 'はち', 'きゅう', 'じゅう'];
const READ_LABEL = ['ぜろ・れい', 'いち', 'に', 'さん', 'よん・し', 'ご', 'ろく', 'なな・しち', 'はち', 'きゅう・く', 'じゅう'];
const KANJI = ['〇', '一', '二', '三', '四', '五', '六', '七', '八', '九', '十'];
const ITEMS = [
  ['🍎', 'りんご'], ['🐟', 'さかな'], ['🌸', 'はな'], ['🚗', 'くるま'], ['⭐', 'ほし'],
  ['🐤', 'ひよこ'], ['🍓', 'いちご'], ['🎈', 'ふうせん'], ['🐞', 'てんとうむし'], ['🍩', 'ドーナツ'],
];
const STORE_KEY = 'ma001-best';
const SOUND_KEY = 'ma001-sound';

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

// 正解の近くの数から、まちがいの選択肢をつくる
function nearChoices(ans, count = 4, min = 0, max = 10) {
  const set = new Set([ans]);
  const cand = shuffle([-1, 1, -2, 2, -3, 3].map((d) => ans + d).filter((v) => v >= min && v <= max));
  for (const v of cand) { if (set.size >= count) break; set.add(v); }
  while (set.size < count) set.add(rand(min, max));
  return [...set].sort((a, b) => a - b);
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

let jaVoice = null;
function loadVoice() {
  if (!('speechSynthesis' in window)) return;
  const vs = speechSynthesis.getVoices();
  jaVoice = vs.find((v) => v.lang === 'ja-JP' && /Kyoko|O-ren|Google/.test(v.name)) || vs.find((v) => v.lang.startsWith('ja')) || null;
}
if ('speechSynthesis' in window) {
  loadVoice();
  speechSynthesis.addEventListener?.('voiceschanged', loadVoice);
}
function speak(text) {
  if (!soundOn || !text || !('speechSynthesis' in window)) return;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = 'ja-JP';
  u.rate = 0.95;
  u.pitch = 1.15;
  if (jaVoice) u.voice = jaVoice;
  speechSynthesis.speak(u);
}

// ---------- 画面部品 ----------
// 10のわく（ten frame）
function tenFrame(n, emoji, { small = false, tappable = false } = {}) {
  const f = el('div', { class: 'frame' + (small ? ' small' : '') });
  let counted = 0;
  for (let i = 0; i < 10; i++) {
    const cell = el('div', { class: 'cell' });
    if (i < n) {
      if (tappable) {
        const b = el('button', { class: 'item', 'aria-label': 'かぞえる' }, emoji);
        b.addEventListener('click', () => {
          if (b.classList.contains('counted')) return;
          counted++;
          b.classList.add('counted');
          b.append(el('span', { class: 'tag' }, counted));
          sfx.tap();
          speak(READ[counted]);
        });
        cell.append(b);
      } else {
        cell.append(emoji);
      }
    }
    f.append(cell);
  }
  return f;
}

// ちらばった ものの え（タップすると かぞえられる）
function scatterBox(n, emoji) {
  const box = el('div', { class: 'scatter' });
  const cells = shuffle([...Array(15).keys()]).slice(0, n);
  let counted = 0;
  for (const c of cells) {
    const col = c % 5, row = Math.floor(c / 5);
    const x = 10 + col * 20 + rand(-4, 4);
    const y = 17 + row * 33 + rand(-6, 6);
    const b = el('button', { class: 'item', style: `left:${x}%;top:${y}%`, 'aria-label': 'かぞえる' }, emoji);
    b.addEventListener('click', () => {
      if (b.classList.contains('counted')) return;
      counted++;
      b.classList.add('counted');
      b.append(el('span', { class: 'tag' }, counted));
      sfx.tap();
      speak(READ[counted]);
    });
    box.append(b);
  }
  return box;
}

// 選択ボタン
function choiceRow(values, label, onPick, { text = false } = {}) {
  const row = el('div', { class: 'choices' });
  for (const v of values) {
    const b = el('button', { class: 'choice' + (text ? ' text' : '') }, label(v));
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

const MODES = [
  { id: 'count', icon: '🍎', color: '#ffe0d2', title: 'かぞえよう', desc: 'いくつ あるかな？', total: 10, make: makeCount },
  { id: 'make', icon: '🧺', color: '#d9f2ff', title: 'ならべよう', desc: 'かずだけ おいてね', total: 8, make: makeArrange },
  { id: 'trace', icon: '✏️', color: '#e6f8dd', title: 'すうじを かこう', desc: 'なぞって かこう', total: 6, make: makeTrace },
  { id: 'yomi', icon: '🗣️', color: '#fff0c2', title: 'よみかた', desc: 'いち・に・さん', total: 10, make: makeYomi },
  { id: 'compare', icon: '⚖️', color: '#ffe0ec', title: 'どっちが おおきい', desc: 'かずを くらべよう', total: 10, make: makeCompare },
  { id: 'order', icon: '🔢', color: '#ece3ff', title: 'じゅんばん', desc: 'かずの ならびかた', total: 10, make: makeOrder },
];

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
  game = { mode, idx: 0, score: 0, missed: false, busy: false, results: [], speakText: '', memo: {} };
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
  prompt(text, say) {
    $('#prompt').textContent = text;
    game.speakText = say || text;
    speak(game.speakText);
  },
  // ok: せいかい / say: よみあげ / hint: まちがいの ときの ヒント
  async answer(ok, { say, hint } = {}) {
    if (game.busy) return;
    if (ok) {
      game.busy = true;
      if (!game.missed) game.score++;
      game.results[game.idx] = !game.missed;
      sfx.ok();
      game.streak = game.missed ? 0 : (game.streak || 0) + 1;
      celebrate(game.streak);
      speak(say || 'せいかい！');
      await sleep(1500);
      game.idx++;
      nextQuestion();
    } else {
      game.missed = true;
      game.streak = 0;
      sfx.ng();
      showFeedback('❌', hint);
      if (hint) speak(hint);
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
  speak($('#resultTitle').textContent);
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

// 同じ数が つづかないように えらぶ
function freshNumber(key, min, max, weightZero = 0) {
  const memo = game.memo;
  if (!memo[key] || memo[key].length === 0) {
    const arr = [];
    for (let v = min; v <= max; v++) arr.push(v);
    memo[key] = shuffle(arr);
  }
  if (weightZero && min > 0 && Math.random() < weightZero) return 0;
  return memo[key].pop();
}

// =====================================================
// 1. かぞえよう
// =====================================================
function makeCount(api) {
  const n = freshNumber('count', 1, 10, 0.08);
  const [emoji, name] = pick(ITEMS);
  api.prompt(`${emoji} は いくつ あるかな？`, `${name}は いくつ あるかな？`);
  const pic = Math.random() < 0.6 ? scatterBox(n, emoji) : tenFrame(n, emoji, { tappable: true });
  const note = el('p', { class: 'reading', style: 'margin:0;font-size:16px' }, 'タップすると かぞえられるよ');
  const row = choiceRow(nearChoices(n), (v) => v, (v, b) => {
    if (v === n) {
      b.classList.add('right');
      api.answer(true, { say: n === 0 ? 'ぜろ。なにも ないね。せいかい！' : `${READ[n]}こ。せいかい！` });
    } else {
      b.classList.add('wrong');
      api.answer(false, { hint: 'ゆびで さして かぞえてみよう' });
    }
  });
  api.stage.append(pic, note, row);
}

// =====================================================
// 2. ならべよう（すうじ → りょう）
// =====================================================
function makeArrange(api) {
  const n = freshNumber('make', 1, 10);
  const [emoji, name] = pick(ITEMS);
  api.prompt(`${emoji} を ${n}こ おこう`, `${name}を ${READ[n]}こ おこう`);
  const target = el('div', { class: 'panel', style: 'text-align:center;min-width:150px' },
    el('div', { class: 'bignum' }, n),
    el('div', { class: 'reading' }, READ_LABEL[n]));
  target.addEventListener('click', () => speak(READ[n]));

  const frame = el('div', { class: 'frame input' });
  const filled = new Array(10).fill(false);
  for (let i = 0; i < 10; i++) {
    const cell = el('button', { class: 'cell', 'aria-label': `わく ${i + 1}` });
    cell.addEventListener('click', () => {
      if (game.busy) return;
      filled[i] = !filled[i];
      cell.textContent = filled[i] ? emoji : '';
      if (filled[i]) { cell.classList.remove('pop'); void cell.offsetWidth; cell.classList.add('pop'); }
      sfx.tap();
    });
    frame.append(cell);
  }
  const clear = el('button', { class: 'big-btn gray' }, 'ぜんぶ けす');
  clear.addEventListener('click', () => {
    filled.fill(false);
    frame.querySelectorAll('.cell').forEach((c) => { c.textContent = ''; });
  });
  const done = el('button', { class: 'big-btn' }, 'できた！');
  done.addEventListener('click', () => {
    if (game.busy) return;
    const cnt = filled.filter(Boolean).length;
    if (cnt === n) api.answer(true, { say: `${READ[n]}こ。せいかい！` });
    else if (cnt < n) api.answer(false, { hint: `いま ${cnt}こ。あと ${n - cnt}こ だよ` });
    else api.answer(false, { hint: `いま ${cnt}こ。${cnt - n}こ おおいよ` });
  });
  api.stage.append(
    el('div', { class: 'target-box' }, target, el('div', { style: 'font-size:40px' }, '👉'), frame),
    el('div', { class: 'btn-row' }, clear, done));
}

// =====================================================
// 3. すうじを かこう（なぞりがき）
// =====================================================
const FONT = '"Hiragino Maru Gothic ProN","Arial Rounded MT Bold","M PLUS Rounded 1c","BIZ UDPGothic",sans-serif';

function makeTrace(api) {
  const n = freshNumber('trace', 0, 10);
  const [emoji] = pick(ITEMS);
  api.prompt(`「${n}」を なぞって かこう`, `${READ[n]}を なぞって かこう`);

  const info = el('div', { class: 'trace-info' },
    el('div', { class: 'reading' }, `${READ_LABEL[n]}`),
    el('div', { class: 'kanji' }, `かんじ：${KANJI[n]}`),
    tenFrame(n, emoji, { small: true }));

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
    const t = String(n);
    gctx.font = `bold ${n === 10 ? S * 0.62 : S * 0.82}px ${FONT}`;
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
      api.answer(true, { say: `じょうずに かけたね。${READ[n]}！` });
    } else if (coverage < 0.33) {
      api.answer(false, { hint: 'もうすこし ぜんぶ なぞってみよう' });
    } else {
      api.answer(false, { hint: 'はみださないように かいてみよう' });
    }
  });
}

// =====================================================
// 4. よみかた（すうじ・よみ・かんすうじ）
// =====================================================
function makeYomi(api) {
  const n = freshNumber('yomi', 0, 10);
  const type = pick(['num2read', 'read2num', 'kanji2num', 'num2kanji']);
  const choices = shuffle(nearChoices(n, 3));
  const ok = (b) => { b.classList.add('right'); api.answer(true, { say: `${READ_LABEL[n].replace('・', '、')}。せいかい！` }); };
  const ng = (b) => { b.classList.add('wrong'); api.answer(false, { hint: 'もういちど かんがえよう' }); };
  const handler = (v, b) => (v === n ? ok(b) : ng(b));
  let big;
  let row;
  if (type === 'num2read') {
    api.prompt('この すうじの よみかたは？');
    big = el('div', { class: 'panel' }, el('div', { class: 'bignum' }, n));
    row = choiceRow(choices, (v) => READ_LABEL[v], handler, { text: true });
  } else if (type === 'read2num') {
    api.prompt(`「${READ_LABEL[n]}」は どれ？`, `${READ[n]} は どれ？`);
    big = el('div', { class: 'panel' }, el('div', { class: 'bignum', style: 'font-size:clamp(44px,12vw,72px)' }, READ_LABEL[n]));
    big.addEventListener('click', () => speak(READ[n]));
    row = choiceRow(choices, (v) => v, handler);
  } else if (type === 'kanji2num') {
    api.prompt('この かんじは どの すうじ？');
    big = el('div', { class: 'panel' }, el('div', { class: 'bignum', style: 'color:var(--blue)' }, KANJI[n]));
    row = choiceRow(choices, (v) => v, handler);
  } else {
    api.prompt(`「${n}」を かんじで かくと どれ？`, `${READ[n]}を かんじで かくと どれ？`);
    big = el('div', { class: 'panel' }, el('div', { class: 'bignum' }, n));
    row = choiceRow(choices, (v) => KANJI[v], handler);
  }
  api.stage.append(big, row);
}

// =====================================================
// 5. どっちが おおきい（だいしょう）
// =====================================================
function makeCompare(api) {
  const a = rand(0, 10);
  let b;
  // ちかい かずほど むずかしい → まぜて だす
  do { b = Math.random() < 0.5 ? a + pick([-2, -1, 1, 2]) : rand(0, 10); } while (b === a || b < 0 || b > 10);
  const askBig = Math.random() < 0.6;
  const style = pick(['items', 'num', 'num', 'mix']);
  const [emoji, name] = pick(ITEMS);

  if (style === 'items') {
    api.prompt(askBig ? 'おおいのは どっち？' : 'すくないのは どっち？', `${name}が ${askBig ? 'おおい' : 'すくない'}のは どっち？`);
  } else {
    api.prompt(askBig ? 'おおきいのは どっち？' : 'ちいさいのは どっち？');
  }
  const answerVal = askBig ? Math.max(a, b) : Math.min(a, b);
  const wrap = el('div', { class: 'compare' });
  [a, b].forEach((v, i) => {
    const asItems = style === 'items' || (style === 'mix' && i === 0);
    const content = asItems ? tenFrame(v, emoji, { small: true }) : el('div', { class: 'bignum' }, v);
    const card = el('button', { class: 'cmp-card' }, content);
    card.addEventListener('click', () => {
      if (game.busy || card.classList.contains('wrong')) return;
      const big = Math.max(a, b), small = Math.min(a, b);
      if (v === answerVal) {
        card.classList.add('right');
        api.answer(true, {
          say: askBig ? `${READ[big]}は ${READ[small]}より おおきいね。せいかい！` : `${READ[small]}は ${READ[big]}より ちいさいね。せいかい！`,
        });
      } else {
        card.classList.add('wrong');
        api.answer(false, { hint: style === 'items' ? 'ひとつずつ くらべてみよう' : 'かずの じゅんばんを おもいだそう' });
      }
    });
    wrap.append(card);
  });
  api.stage.append(wrap);
}

// =====================================================
// 6. じゅんばん（じゅんじょ）
// =====================================================
function makeOrder(api) {
  const type = pick(['seq', 'seq', 'neighbor', 'sort']);
  if (type === 'seq') orderSeq(api);
  else if (type === 'neighbor') orderNeighbor(api);
  else orderSort(api);
}

// かずの ならびの □ に はいる かず
function orderSeq(api) {
  const len = 5;
  const start = rand(0, 10 - (len - 1));
  const desc = Math.random() < 0.3;
  let seq = Array.from({ length: len }, (_, i) => start + i);
  if (desc) seq = seq.reverse();
  const blank = rand(0, len - 1);
  const ans = seq[blank];
  api.prompt('？に はいる かずは なにかな？', 'はてなに はいる かずは なにかな？');
  const row = el('div', { class: 'seq' });
  const cards = seq.map((v, i) => el('div', { class: 'num-card' + (i === blank ? ' blank' : '') }, i === blank ? '？' : v));
  row.append(...cards);
  const arrow = el('div', { class: 'seq-arrow' }, desc ? '← 1ずつ ちいさく なるよ' : '1ずつ おおきく なるよ →');
  const choices = choiceRow(shuffle(nearChoices(ans, 3)), (v) => v, (v, b) => {
    if (v === ans) {
      b.classList.add('right');
      cards[blank].textContent = ans;
      cards[blank].classList.remove('blank');
      cards[blank].classList.add('filled');
      api.answer(true, { say: seq.map((x) => READ[x]).join('、') });
    } else {
      b.classList.add('wrong');
      api.answer(false, { hint: 'まえと うしろの かずを みてみよう' });
    }
  });
  api.stage.append(row, arrow, choices);
}

// 〇の つぎ／まえの かず（かずのせん）
function orderNeighbor(api) {
  const next = Math.random() < 0.6;
  const n = next ? rand(0, 9) : rand(1, 10);
  const ans = next ? n + 1 : n - 1;
  api.prompt(`${n} の ${next ? 'つぎ' : 'まえ'}の かずは？`, `${READ[n]}の ${next ? 'つぎ' : 'まえ'}の かずは？`);

  const W = 680, H = 120, x0 = 40, gap = (W - 80) / 10, yLine = 62;
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
  const add = (tag, attrs, text) => {
    const e = document.createElementNS(ns, tag);
    for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v);
    if (text != null) e.textContent = text;
    svg.append(e);
    return e;
  };
  add('line', { x1: 20, y1: yLine, x2: W - 14, y2: yLine, stroke: '#c9b9a0', 'stroke-width': 5, 'stroke-linecap': 'round' });
  add('polygon', { points: `${W - 4},${yLine} ${W - 20},${yLine - 9} ${W - 20},${yLine + 9}`, fill: '#c9b9a0' });
  let qText = null;
  for (let v = 0; v <= 10; v++) {
    const x = x0 + v * gap;
    const isN = v === n, isA = v === ans;
    add('line', { x1: x, y1: yLine - 12, x2: x, y2: yLine + 12, stroke: isN ? '#ff8a5b' : isA ? '#ffd34d' : '#c9b9a0', 'stroke-width': isN || isA ? 6 : 4, 'stroke-linecap': 'round' });
    if (isN) {
      add('circle', { cx: x, cy: yLine + 36, r: 21, fill: '#ff8a5b' });
      add('text', { x, y: yLine + 46, 'text-anchor': 'middle', 'font-size': 28, 'font-weight': 'bold', fill: '#fff', 'font-family': 'inherit' }, v);
    } else if (isA) {
      add('circle', { cx: x, cy: yLine + 36, r: 21, fill: '#fff6d6', stroke: '#ffd34d', 'stroke-width': 3, 'stroke-dasharray': '5 4' });
      qText = add('text', { x, y: yLine + 46, 'text-anchor': 'middle', 'font-size': 28, 'font-weight': 'bold', fill: '#ff8a5b', 'font-family': 'inherit' }, '？');
    }
  }
  add('text', { x: x0, y: 24, 'text-anchor': 'middle', 'font-size': 16, fill: '#7a7a90', 'font-family': 'inherit' }, 'ちいさい');
  add('text', { x: x0 + 10 * gap, y: 24, 'text-anchor': 'middle', 'font-size': 16, fill: '#7a7a90', 'font-family': 'inherit' }, 'おおきい');

  const line = el('div', { class: 'numline panel' });
  line.append(svg);
  const choices = choiceRow(shuffle(nearChoices(ans, 3)), (v) => v, (v, b) => {
    if (v === ans) {
      b.classList.add('right');
      qText.textContent = ans;
      api.answer(true, { say: `${READ[n]}の ${next ? 'つぎ' : 'まえ'}は ${READ[ans]}。せいかい！` });
    } else {
      b.classList.add('wrong');
      api.answer(false, { hint: next ? 'つぎは 1 おおきい かずだよ' : 'まえは 1 ちいさい かずだよ' });
    }
  });
  api.stage.append(line, choices);
}

// ちいさい（おおきい）じゅんに タップ
function orderSort(api) {
  const asc = Math.random() < 0.65;
  const nums = shuffle([...Array(11).keys()]).slice(0, 4);
  const order = [...nums].sort((a, b) => (asc ? a - b : b - a));
  api.prompt(asc ? 'ちいさい じゅんに タップしよう' : 'おおきい じゅんに タップしよう');
  const slots = el('div', { class: 'seq' });
  const slotCards = order.map(() => el('div', { class: 'num-card slot' }, '・'));
  slots.append(...slotCards);
  const pool = el('div', { class: 'seq' });
  let step = 0;
  for (const v of nums) {
    const c = el('button', { class: 'num-card' }, v);
    c.addEventListener('click', () => {
      if (game.busy) return;
      if (v === order[step]) {
        sfx.tap();
        speak(READ[v]);
        c.classList.add('used');
        slotCards[step].textContent = v;
        slotCards[step].className = 'num-card filled';
        step++;
        if (step === order.length) api.answer(true, { say: order.map((x) => READ[x]).join('、') + '。せいかい！' });
      } else {
        c.animate([{ translate: '-8px' }, { translate: '8px' }, { translate: '0' }], { duration: 300 });
        api.answer(false, { hint: asc ? 'いちばん ちいさい かずは どれかな？' : 'いちばん おおきい かずは どれかな？' });
      }
    });
    pool.append(c);
  }
  api.stage.append(slots, el('div', { class: 'seq-arrow' }, asc ? 'ちいさい → おおきい' : 'おおきい → ちいさい'), pool);
}

// ---------- はじまり ----------
function updateSoundBtn() {
  $('#soundBtn').textContent = soundOn ? '🔊' : '🔇';
}
$('#soundBtn').addEventListener('click', () => {
  soundOn = !soundOn;
  localStorage.setItem(SOUND_KEY, soundOn ? 'on' : 'off');
  if (!soundOn && 'speechSynthesis' in window) speechSynthesis.cancel();
  updateSoundBtn();
  sfx.tap();
});
$('#homeBtn').addEventListener('click', () => { if ('speechSynthesis' in window) speechSynthesis.cancel(); renderMenu(); });
$('#menuBtn').addEventListener('click', renderMenu);
$('#againBtn').addEventListener('click', () => startMode(game.mode));
$('#replayBtn').addEventListener('click', () => speak(game?.speakText));
$('#resetBtn').addEventListener('click', () => {
  if (confirm('★の きろくを けしますか？')) { localStorage.removeItem(STORE_KEY); renderMenu(); }
});

updateSoundBtn();
renderMenu();
