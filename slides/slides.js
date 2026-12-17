// README.md を読み込み、見出しと表からスライドを組み立てる。
// README の表を更新すれば、スライドも自動で変わる。
(() => {
  "use strict";

  const README_URL = "../README.md";
  const COLORS = ["#f08c00", "#1c7ed6", "#2b8a3e", "#ae3ec9", "#e8590c", "#0c8599"];

  const $ = (id) => document.getElementById(id);
  const deck = $("deck");
  let slides = [];
  let cur = 0;

  // ---------- Markdown の読み取り（README で使っている書式だけ） ----------
  const esc = (s) => s.replace(/[&<>"']/g, (c) =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  // 相対リンクは README の場所（1つ上のフォルダ）を基準にする
  const resolve = (url) => /^[a-z]+:/i.test(url) || url.startsWith("#") ? url : "../" + url;

  // インライン（`code` と [text](url)）を HTML に
  function inline(md) {
    let out = "";
    const re = /`([^`]+)`|\[([^\]]+)\]\(([^)\s]+)\)/g;
    let last = 0, m;
    while ((m = re.exec(md))) {
      out += esc(md.slice(last, m.index));
      if (m[1] !== undefined) out += `<code>${esc(m[1])}</code>`;
      else out += `<a href="${esc(resolve(m[3]))}" target="_blank" rel="noopener">${inline(m[2])}</a>`;
      last = re.lastIndex;
    }
    return out + esc(md.slice(last));
  }
  const plain = (md) => md.replace(/\[([^\]]+)\]\([^)]+\)/g, "$1").replace(/`([^`]+)`/g, "$1");
  const links = (md) => [...md.matchAll(/\[([^\]]+)\]\(([^)\s]+)\)/g)].map((m) => ({ text: plain(m[1]), url: resolve(m[2]) }));

  function parseReadme(text) {
    const doc = { title: "", intro: [], refTitle: "", refNote: [], sections: [] };
    let mode = "intro", sec = null, header = null;
    for (const raw of text.split(/\r?\n/)) {
      const line = raw.trim();
      if (line.startsWith("# ")) { doc.title = line.slice(2); continue; }
      if (line.startsWith("## ")) { doc.refTitle = line.slice(3); mode = "ref"; continue; }
      if (line.startsWith("### ")) {
        sec = { title: line.slice(4), items: [] };
        doc.sections.push(sec); header = null; mode = "sec"; continue;
      }
      if (line.startsWith("|")) {
        const cells = line.replace(/^\||\|$/g, "").split("|").map((c) => c.trim());
        if (cells.every((c) => /^:?-+:?$/.test(c))) continue; // 区切り行
        if (!sec) continue;
        if (!header) { header = cells; continue; }
        const [name, desc, lic] = cells;
        const ls = links(name);
        sec.items.push({
          name: ls.length ? ls[0].text : plain(name),
          links: ls,
          desc, lic: lic || "",
          licLabel: header[2] || "ライセンス",
        });
        continue;
      }
      if (!line) continue;
      if (mode === "intro") doc.intro.push(line);
      else if (mode === "ref") doc.refNote.push(line);
    }
    return doc;
  }

  // ---------- スライドの組み立て ----------
  function linkLabel(l, i) {
    if (i > 0) return l.text;
    return /github\.com/.test(l.url) ? "GitHub" : "サイト";
  }

  function build(doc) {
    const list = [];
    const total = doc.sections.reduce((n, s) => n + s.items.length, 0);
    const subtitle = doc.title.split(/\s+—\s+/).pop();

    list.push({ cls: "s-title", color: COLORS[0], html: `
      <p class="kicker">${esc(subtitle)}</p>
      <h1>${esc(doc.refTitle.replace(/^参考リンク：/, ""))}</h1>
      <p class="sub">${doc.refNote.map(inline).join("<br>")}</p>
      <span class="tag">${doc.sections.length} 分野・${total} プロジェクト</span>` });

    list.push({ cls: "s-agenda", color: COLORS[0], html: `
      <h2>紹介する分野</h2>
      <ol class="agenda">${doc.sections.map((s, i) => `
        <li style="--c:${COLORS[i % COLORS.length]}">
          <span class="num">${i + 1}</span><span>${esc(s.title)}</span>
          <span class="cnt">${s.items.length} 件</span></li>`).join("")}
      </ol>` });

    doc.sections.forEach((s, si) => {
      const color = COLORS[si % COLORS.length];
      list.push({ cls: "s-section", color, html: `
        <p class="num">${String(si + 1).padStart(2, "0")}</p>
        <h2>${esc(s.title)}</h2>
        <div class="names">${s.items.map((it) => `<span>${esc(it.name)}</span>`).join("")}</div>` });

      s.items.forEach((it, ii) => {
        list.push({ cls: "s-project", color, section: s.title, html: `
          <p class="kicker">${si + 1}. ${esc(s.title)}　${ii + 1} / ${s.items.length}</p>
          <h2>${esc(it.name)}</h2>
          <p class="desc">${inline(it.desc)}</p>
          ${it.lic ? `<div class="meta"><span class="lic-label">${esc(it.licLabel)}</span>
            ${it.lic.split(/\s*[\/、]\s*/).map((t) => `<span class="lic">${inline(t)}</span>`).join("")}</div>` : ""}
          <div class="links">${it.links.map((l, i) => `
            <a href="${esc(l.url)}" target="_blank" rel="noopener">
              <span class="lbl">${esc(linkLabel(l, i))}</span><span class="url">${esc(l.url)}</span></a>`).join("")}
          </div>` });
      });
    });

    list.push({ cls: "s-end", color: COLORS[0], html: `
      <p class="kicker">${esc(subtitle)}</p>
      <h2>このリポジトリでつくっているもの</h2>
      <ul>${doc.intro.map((p) => `<li>${inline(p)}</li>`).join("")}</ul>` });

    return list;
  }

  function render(list) {
    deck.innerHTML = "";
    slides = list.map((s, i) => {
      const thumb = document.createElement("div");
      thumb.className = "thumb";
      const el = document.createElement("section");
      el.className = "slide " + s.cls;
      el.style.setProperty("--sec", s.color);
      el.setAttribute("aria-label", `スライド ${i + 1}`);
      el.innerHTML = s.html + `<div class="foot"><span>${esc(s.section || "")}</span><span>${i + 1} / ${list.length}</span></div>`;
      el.addEventListener("click", (e) => {
        if (document.body.classList.contains("ov")) { toggleOverview(false); go(i); }
        else if (!e.target.closest("a")) go(e.clientX < innerWidth / 3 ? cur - 1 : cur + 1);
      });
      thumb.appendChild(el);
      deck.appendChild(thumb);
      return el;
    });
  }

  // ---------- 表示と操作 ----------
  function fit() {
    const s = Math.min(innerWidth / 1280, innerHeight / 720) * 0.96;
    document.documentElement.style.setProperty("--scale", s);
    const t = deck.querySelector(".thumb");
    if (t && document.body.classList.contains("ov")) {
      document.documentElement.style.setProperty("--thumb", t.clientWidth / 1280);
    }
  }

  function go(n) {
    if (!slides.length) return;
    cur = Math.max(0, Math.min(slides.length - 1, n));
    slides.forEach((el, i) => el.classList.toggle("active", i === cur));
    $("counter").textContent = `${cur + 1} / ${slides.length}`;
    $("bar").style.width = `${((cur + 1) / slides.length) * 100}%`;
    if (location.hash !== "#" + (cur + 1)) history.replaceState(null, "", "#" + (cur + 1));
  }

  function toggleOverview(on = !document.body.classList.contains("ov")) {
    document.body.classList.toggle("ov", on);
    fit();
    if (on) slides[cur].scrollIntoView({ block: "center" });
  }

  function toggleFull() {
    if (document.fullscreenElement) document.exitFullscreen();
    else document.documentElement.requestFullscreen?.();
  }

  document.addEventListener("keydown", (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    const k = e.key;
    if (["ArrowRight", "ArrowDown", "PageDown", " ", "Enter"].includes(k)) go(cur + (e.shiftKey && k === " " ? -1 : 1));
    else if (["ArrowLeft", "ArrowUp", "PageUp", "Backspace"].includes(k)) go(cur - 1);
    else if (k === "Home") go(0);
    else if (k === "End") go(slides.length - 1);
    else if (k === "f" || k === "F") toggleFull();
    else if (k === "o" || k === "O") toggleOverview();
    else if (k === "Escape" && document.body.classList.contains("ov")) toggleOverview(false);
    else return;
    e.preventDefault();
  });

  let touchX = null;
  addEventListener("touchstart", (e) => { touchX = e.touches[0].clientX; }, { passive: true });
  addEventListener("touchend", (e) => {
    if (touchX === null || document.body.classList.contains("ov")) return;
    const dx = e.changedTouches[0].clientX - touchX;
    if (Math.abs(dx) > 50) go(dx < 0 ? cur + 1 : cur - 1);
    touchX = null;
  });

  $("prev").onclick = () => go(cur - 1);
  $("next").onclick = () => go(cur + 1);
  $("overview").onclick = () => toggleOverview();
  $("full").onclick = toggleFull;
  addEventListener("resize", fit);
  addEventListener("hashchange", () => go(parseInt(location.hash.slice(1), 10) - 1 || 0));

  // ---------- 起動 ----------
  fetch(README_URL, { cache: "no-cache" })
    .then((r) => { if (!r.ok) throw new Error(r.status); return r.text(); })
    .then((text) => {
      const doc = parseReadme(text);
      if (!doc.sections.length) throw new Error("README に「### 見出し」と表が見つかりません");
      render(build(doc));
      fit();
      go(parseInt(location.hash.slice(1), 10) - 1 || 0);
    })
    .catch((err) => {
      const box = $("error");
      box.hidden = false;
      box.innerHTML = `README.md を読み込めませんでした（${esc(String(err.message || err))}）。<br>
        プロジェクトのフォルダで <code>python3 -m http.server</code> を実行し、<br>
        <code>http://localhost:8000/slides/</code> を開いてください。`;
    });
})();
