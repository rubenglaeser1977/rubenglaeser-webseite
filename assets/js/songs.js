/* Songs: Kacheln mit Playlists, es läuft immer nur ein Song */
(function () {
  "use strict";
  const grid = document.getElementById("track-grid");
  const chips = document.getElementById("playlists");
  if (!grid) return;

  const PLAY = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>';
  const PAUSE = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M6 5h4v14H6zM14 5h4v14h-4z"/></svg>';
  const audio = new Audio();
  let current = null;   // laufender Song
  let queue = [];       // Reihenfolge, in der er gestartet wurde
  let visible = [];     // Songs der gewählten Ansicht
  let cards = new Map();
  let failed = false;

  const time = (s) => isFinite(s) ? Math.floor(s / 60) + ":" + String(Math.floor(s % 60)).padStart(2, "0") : "–:–";
  const el = (tag, cls, text) => {
    const n = document.createElement(tag);
    n.className = cls;
    if (text) n.textContent = text;
    return n;
  };

  function build(t) {
    const card = el("article", "track");
    const btn = el("button", "track-btn");
    btn.type = "button";
    const icon = el("span", "track-icon");
    const text = el("span", "");
    const info = el("span", "track-info", t.info);
    text.append(el("span", "track-title", t.titel), info);
    btn.append(icon, text);

    const bar = el("div", "track-progress");
    const now = el("span", "", "0:00");
    const range = el("input", "");
    range.type = "range"; range.min = 0; range.max = 1000; range.value = 0;
    range.setAttribute("aria-label", "Position in " + t.titel);
    const total = el("span", "", "–:–");
    bar.append(now, range, total);
    card.append(btn, bar);
    grid.append(card);

    btn.addEventListener("click", () => {
      queue = visible;
      if (current !== t) return start(t);
      if (failed) return start(t);
      if (audio.paused) audio.play().catch(() => {}); else audio.pause();
    });
    range.addEventListener("input", () => {
      if (current === t && audio.duration) audio.currentTime = (range.value / 1000) * audio.duration;
    });
    cards.set(t, { card, btn, icon, info, now, range, total });
  }

  function paint() {
    cards.forEach((c, t) => {
      const mine = t === current;
      const playing = mine && !audio.paused && !failed;
      c.card.classList.toggle("is-current", mine);
      c.icon.innerHTML = playing ? PAUSE : PLAY;
      c.btn.setAttribute("aria-pressed", String(playing));
      c.info.textContent = mine && failed ? "Datei konnte nicht geladen werden." : t.info || "";
    });
    progress();
  }
  function progress() {
    const c = cards.get(current);
    if (!c) return;
    c.now.textContent = time(audio.currentTime);
    c.total.textContent = audio.duration ? time(audio.duration) : "–:–";
    c.range.value = audio.duration ? (audio.currentTime / audio.duration) * 1000 : 0;
  }
  function start(t) {
    current = t;
    failed = false;
    audio.src = t.datei;
    audio.play().catch(() => {});
    paint();
  }

  function show(list) {
    visible = list;
    cards = new Map();
    grid.replaceChildren();
    if (list.length) list.forEach(build); else grid.append(el("p", "empty", "Hier erscheint bald Musik."));
    paint();
  }

  audio.addEventListener("play", paint);
  audio.addEventListener("pause", paint);
  audio.addEventListener("loadedmetadata", progress);
  audio.addEventListener("timeupdate", progress);
  audio.addEventListener("ended", () => {
    const next = queue[queue.indexOf(current) + 1];
    if (next) start(next); else audio.currentTime = 0;
  });
  audio.addEventListener("error", () => { failed = true; paint(); });
  document.addEventListener("musik-pause", () => audio.pause());

  fetch("content/songs.json", { cache: "no-cache" })
    .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
    .then((data) => {
      const songs = data.songs || [];
      const lists = (data.playlists || []).map((p) => ({
        name: p.name, songs: p.songs.map((d) => songs.find((t) => t.datei === d)).filter(Boolean)
      }));
      const all = [{ name: "Alle", songs }, ...lists];
      chips.hidden = !lists.length;
      chips.replaceChildren(...all.map((p, i) => {
        const b = el("button", "chip", p.name);
        b.type = "button";
        b.setAttribute("aria-pressed", String(i === 0));
        b.addEventListener("click", () => {
          chips.querySelectorAll(".chip").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
          show(p.songs);
        });
        return b;
      }));
      show(songs);
    })
    .catch(() => grid.replaceChildren(el("p", "empty", "Die Songs konnten nicht geladen werden.")));
})();
