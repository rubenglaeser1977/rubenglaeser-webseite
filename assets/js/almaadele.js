/* Musik-Kacheln: es läuft immer nur ein Stück */
(function () {
  "use strict";
  const grid = document.getElementById("track-grid");
  if (!grid) return;

  const PLAY = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>';
  const PAUSE = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M6 5h4v14H6zM14 5h4v14h-4z"/></svg>';
  const audio = new Audio();
  let current = null;
  document.addEventListener("musik-pause", () => audio.pause());

  const time = (s) => isFinite(s) ? Math.floor(s / 60) + ":" + String(Math.floor(s % 60)).padStart(2, "0") : "–:–";
  const el = (tag, cls, text) => {
    const n = document.createElement(tag);
    n.className = cls;
    if (text) n.textContent = text;
    return n;
  };

  const build = (t) => {
    const card = el("article", "track");
    const btn = el("button", "track-btn");
    btn.type = "button";
    btn.setAttribute("aria-pressed", "false");
    const icon = el("span", "track-icon");
    icon.innerHTML = PLAY;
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

    const c = { t, card, btn, icon, info, now, range, total };
    btn.addEventListener("click", () => toggle(c));
    range.addEventListener("input", () => {
      if (current === c && audio.duration) audio.currentTime = (range.value / 1000) * audio.duration;
    });
  };

  const note = (text) => grid.replaceChildren(el("p", "empty", text));
  fetch("content/almaadele.json", { cache: "no-cache" })
    .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
    .then((tracks) => (tracks.length ? tracks.forEach(build) : note("Hier erscheint bald Musik.")))
    .catch(() => note("Die Musikliste konnte nicht geladen werden."));

  function toggle(c) {
    if (current !== c) {
      if (current) { current.card.classList.remove("is-current"); setPlaying(current, false); }
      current = c;
      c.info.textContent = c.t.info || "";
      c.range.value = 0; c.now.textContent = "0:00"; c.total.textContent = "–:–";
      c.card.classList.add("is-current");
      audio.src = c.t.datei;
    } else if (audio.error) {
      audio.load();
    } else if (!audio.paused) {
      audio.pause();
      return;
    }
    audio.play().catch(() => {});
  }

  function setPlaying(c, on) {
    c.icon.innerHTML = on ? PAUSE : PLAY;
    c.btn.setAttribute("aria-pressed", String(on));
  }

  audio.addEventListener("play", () => setPlaying(current, true));
  audio.addEventListener("pause", () => setPlaying(current, false));
  audio.addEventListener("loadedmetadata", () => (current.total.textContent = time(audio.duration)));
  audio.addEventListener("timeupdate", () => {
    current.now.textContent = time(audio.currentTime);
    if (audio.duration) current.range.value = (audio.currentTime / audio.duration) * 1000;
  });
  audio.addEventListener("ended", () => { audio.currentTime = 0; });
  audio.addEventListener("error", () => {
    current.info.textContent = "Datei konnte nicht geladen werden.";
    setPlaying(current, false);
  });
})();
