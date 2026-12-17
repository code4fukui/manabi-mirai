'use strict';

// ---- 定数 ----
const CSV_URL = 'elementary_units.csv';
const NW = 200;        // ノード幅
const NH = 40;         // ノード高さ
const HG = 46;         // 横の間隔
const VG = 10;         // 縦の間隔
const LEFT = 140;      // 教科ラベル領域
const TOP = 50;        // 学年ラベル領域
const LANE_PAD = 16;
const GRADE_GAP = 70;
const MAX_SUB = 3;     // 学年内の横方向の最大列数
const HUES = [210, 0, 30, 140, 95, 285, 330, 50, 180, 255, 230, 15, 165];

const state = {
  units: [],
  byId: new Map(),
  subjects: [],          // [{name, hue, count}]
  hidden: new Set(),
  layout: 'grade',
  focusOnly: false,
  selected: null,
  pos: new Map(),
  bounds: { width: 0, height: 0 },
  view: { x: 0, y: 0, k: 1 },
};

const $ = (s) => document.querySelector(s);
const svg = $('#graph');
const viewport = $('#viewport');
const detail = $('#detail');
const emptyDetailHTML = detail.innerHTML;

// ---- CSV ----
function parseCSV(text) {
  text = text.replace(/^﻿/, '');
  const rows = [];
  let row = [], field = '', q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) {
      if (c === '"') {
        if (text[i + 1] === '"') { field += '"'; i++; } else q = false;
      } else field += c;
    } else if (c === '"') q = true;
    else if (c === ',') { row.push(field); field = ''; }
    else if (c === '\n' || c === '\r') {
      if (c === '\r' && text[i + 1] === '\n') i++;
      row.push(field); rows.push(row); row = []; field = '';
    } else field += c;
  }
  if (field !== '' || row.length) { row.push(field); rows.push(row); }
  return rows.filter((r) => r.some((v) => v.trim() !== ''));
}

function loadData(text) {
  const rows = parseCSV(text);
  const head = rows.shift().map((h) => h.trim());
  const col = (name) => head.indexOf(name);
  const need = ['ID', '教科', '学年', '単元'];
  const missing = need.filter((n) => col(n) < 0);
  if (missing.length) throw new Error(`CSVに列がありません: ${missing.join(', ')}`);
  const get = (r, n) => (col(n) >= 0 ? (r[col(n)] || '').trim() : '');

  const units = rows.map((r, i) => ({
    order: i,
    id: get(r, 'ID'),
    subject: get(r, '教科'),
    grade: get(r, '学年'),
    gradeCol: parseInt(get(r, '学年'), 10) || 1,
    area: get(r, '領域'),
    name: get(r, '単元'),
    goal: get(r, '達成目標'),
    prereqs: get(r, '前提単元ID').split(/[;；\s]+/).filter(Boolean),
    dependents: [],
  }));

  const byId = new Map(units.map((u) => [u.id, u]));
  const unknown = [];
  for (const u of units) {
    u.prereqs = u.prereqs.filter((p) => {
      if (!byId.has(p)) { unknown.push(`${u.id}→${p}`); return false; }
      return true;
    });
    for (const p of u.prereqs) byId.get(p).dependents.push(u.id);
  }
  if (unknown.length) console.warn('存在しない前提ID:', unknown);

  const subjects = [];
  for (const u of units) {
    let s = subjects.find((x) => x.name === u.subject);
    if (!s) { s = { name: u.subject, hue: HUES[subjects.length % HUES.length], count: 0 }; subjects.push(s); }
    s.count++;
  }

  Object.assign(state, { units, byId, subjects, selected: null });
  state.hidden.clear();
  $('#message').hidden = true;
  buildSubjectChips();
  buildSearchList();
  render(true);
  showDetail();
  const h = decodeURIComponent(location.hash.slice(1));
  if (byId.has(h)) select(h, { center: true });
}

// ---- 学習アプリ（contents/<ID>/index.html があれば「あそぶ」） ----
const APP_DIR = 'contents';
const appUrl = (id) => `${APP_DIR}/${encodeURIComponent(id)}/`;
const appCache = new Map();
function hasApp(id) {
  if (!appCache.has(id)) {
    appCache.set(id, fetch(`${appUrl(id)}index.html`, { method: 'HEAD', cache: 'no-cache' })
      .then((r) => r.ok).catch(() => false));
  }
  return appCache.get(id);
}

// ---- グラフ探索 ----
function collect(id, key) {
  const seen = new Set();
  const stack = [...state.byId.get(id)[key]];
  while (stack.length) {
    const n = stack.pop();
    if (seen.has(n)) continue;
    seen.add(n);
    stack.push(...state.byId.get(n)[key]);
  }
  return seen;
}
const ancestors = (id) => collect(id, 'prereqs');
const descendants = (id) => collect(id, 'dependents');
const hueOf = (subject) => (state.subjects.find((s) => s.name === subject) || { hue: 0 }).hue;

function visibleUnits() {
  let list = state.units.filter((u) => !state.hidden.has(u.subject));
  if (state.focusOnly && state.selected) {
    const keep = new Set([state.selected, ...ancestors(state.selected), ...descendants(state.selected)]);
    list = state.units.filter((u) => keep.has(u.id));
  }
  return list;
}

// 可視ノード間での最長経路の深さ
function depthMap(vis, sameCol) {
  const visSet = new Set(vis.map((u) => u.id));
  const memo = new Map();
  const depth = (u) => {
    if (memo.has(u.id)) return memo.get(u.id);
    memo.set(u.id, 0); // 循環ガード
    let d = 0;
    for (const p of u.prereqs) {
      if (!visSet.has(p)) continue;
      const pu = state.byId.get(p);
      if (sameCol && pu.gradeCol !== u.gradeCol) continue;
      d = Math.max(d, depth(pu) + 1);
    }
    memo.set(u.id, d);
    return d;
  };
  vis.forEach(depth);
  return memo;
}

// ---- レイアウト ----
function layoutGrade(vis) {
  const raw = depthMap(vis, true);
  const sub = new Map([...raw].map(([k, v]) => [k, Math.min(v, MAX_SUB - 1)]));
  const grades = [...new Set(vis.map((u) => u.gradeCol))].sort((a, b) => a - b);
  const cols = [];
  const gradeX = new Map();
  let x = LEFT;
  for (const g of grades) {
    const n = Math.max(...vis.filter((u) => u.gradeCol === g).map((u) => sub.get(u.id))) + 1;
    const w = n * NW + (n - 1) * HG;
    gradeX.set(g, x);
    cols.push({ label: `${g}年`, x, w });
    x += w + GRADE_GAP;
  }
  const width = x - GRADE_GAP + 30;

  const lanes = [];
  const pos = new Map();
  let y = TOP;
  for (const s of state.subjects) {
    const us = vis.filter((u) => u.subject === s.name).sort((a, b) => a.order - b.order);
    if (!us.length) continue;
    const counter = new Map();
    let rowsMax = 0;
    for (const u of us) {
      const key = `${u.gradeCol}:${sub.get(u.id)}`;
      const i = counter.get(key) || 0;
      counter.set(key, i + 1);
      rowsMax = Math.max(rowsMax, i + 1);
      pos.set(u.id, {
        x: gradeX.get(u.gradeCol) + sub.get(u.id) * (NW + HG),
        y: y + LANE_PAD + i * (NH + VG),
      });
    }
    const h = LANE_PAD * 2 + rowsMax * (NH + VG) - VG;
    lanes.push({ name: s.name, hue: s.hue, y, h });
    y += h;
  }
  return { pos, lanes, cols, width, height: y + 20 };
}

function layoutLayered(vis) {
  const dep = depthMap(vis, false);
  const visSet = new Set(vis.map((u) => u.id));
  const maxD = Math.max(0, ...dep.values());
  const subjIdx = new Map(state.subjects.map((s, i) => [s.name, i]));
  const layers = Array.from({ length: maxD + 1 }, () => []);
  vis.forEach((u) => layers[dep.get(u.id)].push(u));
  layers.forEach((l) => l.sort((a, b) => subjIdx.get(a.subject) - subjIdx.get(b.subject) || a.order - b.order));

  // 重心法で交差を減らす
  const rank = new Map();
  const setRank = () => layers.forEach((l) => l.forEach((u, i) => rank.set(u.id, i)));
  setRank();
  const bary = (u, key) => {
    const ns = u[key].filter((n) => visSet.has(n));
    return ns.length ? ns.reduce((a, n) => a + rank.get(n), 0) / ns.length : rank.get(u.id);
  };
  for (let it = 0; it < 6; it++) {
    const down = it % 2 === 0;
    const order = down ? layers.slice(1) : layers.slice(0, -1).reverse();
    for (const l of order) {
      const b = new Map(l.map((u) => [u.id, bary(u, down ? 'prereqs' : 'dependents')]));
      l.sort((a, c) => b.get(a.id) - b.get(c.id));
      l.forEach((u, i) => rank.set(u.id, i));
    }
  }

  const maxLen = Math.max(...layers.map((l) => l.length));
  const pos = new Map();
  const cols = [];
  layers.forEach((l, d) => {
    const x = 40 + d * (NW + 90);
    const off = ((maxLen - l.length) * (NH + VG)) / 2;
    cols.push({ label: `段階 ${d + 1}`, x, w: NW });
    l.forEach((u, i) => pos.set(u.id, { x, y: TOP + off + i * (NH + VG) }));
  });
  return {
    pos, lanes: [], cols,
    width: 40 + (maxD + 1) * (NW + 90),
    height: TOP + maxLen * (NH + VG) + 20,
  };
}

// ---- 描画 ----
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const trunc = (s, n) => (s.length > n ? s.slice(0, n - 1) + '…' : s);

function edgePath(s, t) {
  const x1 = s.x + NW, y1 = s.y + NH / 2;
  const x2 = t.x, y2 = t.y + NH / 2;
  const dx = Math.max(40, Math.abs(x2 - x1) / 2);
  return `M${x1},${y1} C${x1 + dx},${y1} ${x2 - dx},${y2} ${x2},${y2}`;
}

function render(fitAfter) {
  const vis = visibleUnits();
  if (!vis.length) {
    viewport.innerHTML = '';
    state.pos = new Map();
    return;
  }
  const L = state.layout === 'grade' ? layoutGrade(vis) : layoutLayered(vis);
  state.pos = L.pos;
  state.bounds = { width: L.width, height: L.height };

  const out = [];
  out.push('<g class="lanes">');
  for (const ln of L.lanes) {
    out.push(`<rect class="lane-bg" x="0" y="${ln.y}" width="${L.width}" height="${ln.h}"/>`);
  }
  out.push('</g>');
  for (const ln of L.lanes) {
    out.push(`<text class="lane-label" x="16" y="${ln.y + 26}" style="fill:hsl(${ln.hue} 55% 45%)">${esc(ln.name)}</text>`);
  }
  for (const c of L.cols) {
    out.push(`<text class="col-label" x="${c.x}" y="${TOP - 18}">${esc(c.label)}</text>`);
    if (state.layout === 'grade') out.push(`<line class="col-line" x1="${c.x - GRADE_GAP / 2}" x2="${c.x - GRADE_GAP / 2}" y1="${TOP - 40}" y2="${L.height}"/>`);
  }

  out.push('<g class="edges">');
  for (const u of vis) {
    const t = L.pos.get(u.id);
    for (const p of u.prereqs) {
      const s = L.pos.get(p);
      if (!s) continue;
      const cross = state.byId.get(p).subject !== u.subject ? ' cross' : '';
      out.push(`<path class="edge${cross}" data-s="${esc(p)}" data-t="${esc(u.id)}" d="${edgePath(s, t)}"/>`);
    }
  }
  out.push('</g><g class="nodes">');
  for (const u of vis) {
    const p = L.pos.get(u.id);
    out.push(
      `<g class="node" data-id="${esc(u.id)}" transform="translate(${p.x},${p.y})" style="--h:${hueOf(u.subject)}">` +
      `<title>${esc(`${u.id} ${u.subject} ${u.grade}年 ${u.name}\n${u.goal}`)}</title>` +
      `<rect width="${NW}" height="${NH}" rx="6"/>` +
      `<text class="nid" x="8" y="14">${esc(u.id)} · ${esc(u.subject)} ${esc(u.grade)}年</text>` +
      `<text class="nname" x="8" y="31">${esc(trunc(u.name, 15))}</text>` +
      '</g>'
    );
  }
  out.push('</g>');
  viewport.innerHTML = out.join('');
  applyHighlight();
  updateStats(vis.length);
  if (fitAfter) fit();
}

function applyHighlight() {
  const sel = state.selected;
  svg.classList.toggle('has-sel', !!sel);
  const anc = sel ? ancestors(sel) : new Set();
  const desc = sel ? descendants(sel) : new Set();
  viewport.querySelectorAll('.node').forEach((el) => {
    const id = el.dataset.id;
    el.classList.toggle('sel', id === sel);
    el.classList.toggle('anc', anc.has(id));
    el.classList.toggle('desc', desc.has(id));
  });
  viewport.querySelectorAll('.edge').forEach((el) => {
    const { s, t } = el.dataset;
    el.classList.toggle('anc', anc.has(s) && (anc.has(t) || t === sel));
    el.classList.toggle('desc', desc.has(t) && (desc.has(s) || s === sel));
  });
}

// ---- 表示位置 ----
function setView() {
  const { x, y, k } = state.view;
  viewport.setAttribute('transform', `translate(${x},${y}) scale(${k})`);
}
function fit() {
  const r = svg.getBoundingClientRect();
  const { width, height } = state.bounds;
  if (!width || !r.width) return;
  const k = Math.min(r.width / width, r.height / height, 1.2) * 0.96;
  state.view = { k, x: (r.width - width * k) / 2, y: Math.max(8, (r.height - height * k) / 2) };
  setView();
}
function centerOn(id) {
  const p = state.pos.get(id);
  if (!p) return;
  const r = svg.getBoundingClientRect();
  const k = Math.max(state.view.k, 0.8);
  state.view = { k, x: r.width / 2 - (p.x + NW / 2) * k, y: r.height / 2 - (p.y + NH / 2) * k };
  setView();
}

// ---- 選択 ----
function select(id, { center = false } = {}) {
  if (id && !state.byId.has(id)) return;
  state.selected = id;
  if (id) {
    const u = state.byId.get(id);
    if (state.hidden.has(u.subject)) { state.hidden.delete(u.subject); buildSubjectChips(); render(); }
  }
  if (state.focusOnly) render(true);
  else applyHighlight();
  showDetail(); // 下部パネルの高さが変わるので先に描画してから中央寄せ
  if (id && center) centerOn(id);
  history.replaceState(null, '', id ? `#${encodeURIComponent(id)}` : location.pathname + location.search);
}

function unitLink(id, cls = '') {
  const u = state.byId.get(id);
  return `<button type="button" class="unit-link ${cls}" data-go="${esc(id)}" style="--h:${hueOf(u.subject)}">` +
    `<span class="dot"></span><span class="uid">${esc(id)}</span><span>${esc(u.name)}</span>` +
    `<span class="g">${esc(u.subject)} ${esc(u.grade)}年</span></button>`;
}

// 前提単元を学ぶ順に並べる（深さ→元の順）
function learningPath(id) {
  const set = ancestors(id);
  const list = [...set].map((x) => state.byId.get(x));
  const dep = depthMap(list, false);
  return list.sort((a, b) => dep.get(a.id) - dep.get(b.id) || a.gradeCol - b.gradeCol || a.order - b.order);
}

function showDetail() {
  const id = state.selected;
  if (!id) {
    detail.innerHTML = emptyDetailHTML;
    updateStats();
    return;
  }
  const u = state.byId.get(id);
  const anc = ancestors(id), desc = descendants(id);
  const list = (ids, cls) => ids.length ? `<ul>${ids.map((x) => `<li>${unitLink(x, cls)}</li>`).join('')}</ul>` : '<p class="none">なし</p>';
  const path = learningPath(id);
  const descSorted = [...desc].sort((a, b) => state.byId.get(a).gradeCol - state.byId.get(b).gradeCol || state.byId.get(a).order - state.byId.get(b).order);
  detail.innerHTML = `
    <section class="d-col d-main">
      <button type="button" class="close" data-close>閉じる</button>
      <div class="meta">${esc(u.id)} ・ ${esc(u.subject)} ${esc(u.grade)}年 ・ ${esc(u.area)}</div>
      <h2>${esc(u.name)}</h2>
      <p class="goal">${esc(u.goal)}</p>
      <div class="play-slot"></div>
    </section>
    <section class="d-col">
      <h3>学ぶために必要な単元（直接の前提 ${u.prereqs.length}）</h3>
      ${list(u.prereqs, 'anc-l')}
      <h3>この単元を土台にする単元（直接の後続 ${u.dependents.length}）</h3>
      ${list(u.dependents, 'desc-l')}
    </section>
    <section class="d-col">
      <h3>ここまでの学習順（さかのぼった前提すべて ${anc.size}）</h3>
      ${path.length ? `<ol class="path">${path.map((p) => `<li>${unitLink(p.id)}</li>`).join('')}</ol>` : '<p class="none">なし</p>'}
    </section>
    <section class="d-col">
      <h3>この単元の先につながる単元すべて（${desc.size}）</h3>
      ${list(descSorted)}
    </section>`;
  fillPlay(id);
}

function fillPlay(id) {
  hasApp(id).then((ok) => {
    const slot = detail.querySelector('.play-slot');
    if (!ok || !slot || state.selected !== id) return;
    slot.innerHTML = `<a class="play" href="${appUrl(id)}" target="_blank" rel="noopener">▶ あそぶ</a>`;
  });
}

function updateStats(visCount) {
  const el = $('#stats');
  if (!el) return;
  const edges = state.units.reduce((a, u) => a + u.prereqs.length, 0);
  const shown = visCount ?? viewport.querySelectorAll('.node').length;
  el.textContent = `全${state.units.length}単元・${edges}本のつながり（表示中 ${shown}単元）`;
}

// ---- UI ----
function buildSubjectChips() {
  const nav = $('#subjects');
  nav.innerHTML = state.subjects.map((s) =>
    `<button type="button" class="chip ${state.hidden.has(s.name) ? 'off' : ''}" data-subject="${esc(s.name)}" style="--h:${s.hue}" aria-pressed="${!state.hidden.has(s.name)}">` +
    `${esc(s.name)} <span class="n">${s.count}</span></button>`
  ).join('') + '<button type="button" class="chip" data-subject="*" style="--h:0;--node-s:0%">すべて表示</button>';
}

function buildSearchList() {
  $('#unit-list').innerHTML = state.units.map((u) =>
    `<option value="${esc(u.id)} ${esc(u.name)}">${esc(u.subject)} ${esc(u.grade)}年</option>`).join('');
}

function findUnit(q) {
  q = q.trim();
  if (!q) return null;
  const idPart = q.split(/\s+/)[0].toUpperCase();
  if (state.byId.has(idPart)) return state.byId.get(idPart);
  return state.units.find((u) => u.name.includes(q)) ||
    state.units.find((u) => `${u.subject}${u.grade}年${u.name}${u.goal}`.includes(q)) || null;
}

$('#subjects').addEventListener('click', (e) => {
  const b = e.target.closest('[data-subject]');
  if (!b) return;
  const name = b.dataset.subject;
  if (name === '*') state.hidden.clear();
  else if (e.shiftKey) {
    state.hidden = new Set(state.subjects.map((s) => s.name).filter((n) => n !== name));
  } else if (state.hidden.has(name)) state.hidden.delete(name);
  else state.hidden.add(name);
  buildSubjectChips();
  render(true);
});

$('#search').addEventListener('change', (e) => {
  const u = findUnit(e.target.value);
  if (u) select(u.id, { center: true });
});
$('#search').addEventListener('keydown', (e) => {
  if (e.key !== 'Enter') return;
  const u = findUnit(e.target.value);
  if (u) select(u.id, { center: true });
});

$('#layout').addEventListener('change', (e) => { state.layout = e.target.value; render(true); });
$('#focus-only').addEventListener('change', (e) => { state.focusOnly = e.target.checked; render(true); });
$('#fit').addEventListener('click', fit);

detail.addEventListener('click', (e) => {
  const go = e.target.closest('[data-go]');
  if (go) select(go.dataset.go, { center: true });
  if (e.target.closest('[data-close]')) select(null);
});

document.addEventListener('keydown', (e) => {
  if (e.target.matches('input, select')) return;
  if (e.key === 'Escape') select(null);
  if (e.key === 'f' || e.key === 'F') fit();
});

// パン・ズーム・クリック
let drag = null;
svg.addEventListener('pointerdown', (e) => {
  drag = { x: e.clientX, y: e.clientY, vx: state.view.x, vy: state.view.y, moved: false, id: e.pointerId };
});
svg.addEventListener('pointermove', (e) => {
  if (!drag) return;
  const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
  if (!drag.moved && Math.hypot(dx, dy) > 4) {
    drag.moved = true;
    svg.setPointerCapture(drag.id);
    svg.classList.add('dragging');
  }
  if (drag.moved) {
    state.view.x = drag.vx + dx;
    state.view.y = drag.vy + dy;
    setView();
  }
});
svg.addEventListener('pointerup', (e) => {
  if (drag && !drag.moved) {
    const n = e.target.closest('.node');
    select(n ? n.dataset.id : null);
  }
  drag = null;
  svg.classList.remove('dragging');
});
svg.addEventListener('pointercancel', () => { drag = null; svg.classList.remove('dragging'); });
svg.addEventListener('wheel', (e) => {
  e.preventDefault();
  const r = svg.getBoundingClientRect();
  const mx = e.clientX - r.left, my = e.clientY - r.top;
  const { x, y, k } = state.view;
  const nk = Math.min(3, Math.max(0.08, k * Math.exp(-e.deltaY * 0.0015)));
  state.view = { k: nk, x: mx - ((mx - x) * nk) / k, y: my - ((my - y) * nk) / k };
  setView();
}, { passive: false });

window.addEventListener('resize', () => setView());

// ---- 読み込み ----
function readFile(file) {
  file.text().then((t) => {
    try { loadData(t); } catch (err) { showMessage(err.message); }
  });
}
$('#file').addEventListener('change', (e) => { if (e.target.files[0]) readFile(e.target.files[0]); });
document.addEventListener('dragover', (e) => e.preventDefault());
document.addEventListener('drop', (e) => {
  e.preventDefault();
  const f = e.dataTransfer.files[0];
  if (f) readFile(f);
});

function showMessage(html) {
  const m = $('#message');
  m.innerHTML = html;
  m.hidden = false;
}

fetch(CSV_URL)
  .then((r) => { if (!r.ok) throw new Error(r.status); return r.text(); })
  .then(loadData)
  .catch(() => showMessage(
    `<div><strong>${CSV_URL}</strong> を自動で読み込めませんでした。<br>` +
    '右上の「CSVを開く」から選ぶか、この画面にCSVファイルをドラッグしてください。<br>' +
    '<small>（ファイルを直接開いた場合は、フォルダで <code>python3 -m http.server</code> などを実行して http://localhost:8000/jorney.html を開くと自動で読み込まれます）</small></div>'
  ));
