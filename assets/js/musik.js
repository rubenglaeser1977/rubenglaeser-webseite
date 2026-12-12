/* Musik-Kacheln: Liste und Stücke sind verschlüsselt, es läuft immer nur ein Stück */
(function () {
  "use strict";
  const K = window.MusikKrypto;
  const grid = document.getElementById("track-grid");
  const gate = document.getElementById("gate");
  if (!grid) return;

  const PLAY = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>';
  const PAUSE = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M6 5h4v14H6zM14 5h4v14h-4z"/></svg>';
  // Kurze Stille: gibt die Wiedergabe beim Antippen frei, während noch entschlüsselt wird (iPhone)
  const SILENCE = "data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YQAAAAA=";
  const audio = new Audio();
  let current = null, session = null, box = null, wanted = null;
  const urls = new Map();

  const time = (s) => isFinite(s) ? Math.floor(s / 60) + ":" + String(Math.floor(s % 60)).padStart(2, "0") : "–:–";
  const el = (tag, cls, text) => {
    const n = document.createElement(tag);
    n.className = cls;
    if (text) n.textContent = text;
    return n;
  };
  const real = () => current && audio.src === urls.get(current.t.datei);

  function build(t) {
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
      if (current === c && real() && audio.duration) audio.currentTime = (range.value / 1000) * audio.duration;
    });
  }

  async function toggle(c) {
    if (current === c && real()) {
      if (audio.paused) audio.play().catch(() => {}); else audio.pause();
      return;
    }
    if (current) { current.card.classList.remove("is-current"); setPlaying(current, false); current.info.textContent = current.t.info || ""; }
    current = c;
    wanted = c;
    c.range.value = 0; c.now.textContent = "0:00"; c.total.textContent = "–:–";
    c.card.classList.add("is-current");

    let url = urls.get(c.t.datei);
    if (!url) {
      audio.src = SILENCE;
      audio.play().catch(() => {});
      c.info.textContent = "Lädt …";
      try {
        const res = await fetch(c.t.datei);
        if (!res.ok) throw new Error(res.status);
        const bytes = await K.open(session.key, new Uint8Array(await res.arrayBuffer()));
        // M4A-Dateien tragen ab Byte 4 die Kennung "ftyp", alles andere ist MP3
        const type = String.fromCharCode(...bytes.subarray(4, 8)) === "ftyp" ? "audio/mp4" : "audio/mpeg";
        url = URL.createObjectURL(new Blob([bytes], { type }));
        urls.set(c.t.datei, url);
      } catch (e) {
        if (wanted === c) c.info.textContent = "Noch nicht verfügbar. Bitte gleich noch einmal antippen.";
        return;
      }
      if (wanted !== c) return;
      c.info.textContent = c.t.info || "";
    }
    audio.src = url;
    audio.play().catch(() => { c.info.textContent = "Geladen. Bitte noch einmal antippen."; });
  }

  function setPlaying(c, on) {
    c.icon.innerHTML = on ? PAUSE : PLAY;
    c.btn.setAttribute("aria-pressed", String(on));
  }

  audio.addEventListener("play", () => { if (real()) { setPlaying(current, true); current.info.textContent = current.t.info || ""; } });
  audio.addEventListener("pause", () => { if (current) setPlaying(current, false); });
  audio.addEventListener("loadedmetadata", () => { if (real()) current.total.textContent = time(audio.duration); });
  audio.addEventListener("timeupdate", () => {
    if (!real()) return;
    current.now.textContent = time(audio.currentTime);
    if (audio.duration) current.range.value = (audio.currentTime / audio.duration) * 1000;
  });
  audio.addEventListener("ended", () => { if (real()) audio.currentTime = 0; });
  document.addEventListener("musik-pause", () => { wanted = null; audio.pause(); });

  const note = (text) => grid.replaceChildren(el("p", "empty", text));

  async function show(s) {
    const tracks = await K.openList(s, box); // schlägt bei falschem Passwort fehl
    session = s;
    gate.hidden = true;
    document.getElementById("lock").hidden = false;
    grid.replaceChildren();
    if (tracks.length) tracks.forEach(build); else note("Hier erscheint bald Musik.");
  }

  gate.addEventListener("submit", async (ev) => {
    ev.preventDefault();
    const msg = document.getElementById("gate-msg");
    msg.textContent = "Prüfe …";
    try {
      const s = await K.derive(document.getElementById("gate-pass").value, box.salt);
      await show(s);
      K.remember(s);
      msg.textContent = "";
      gate.reset();
    } catch (e) { msg.textContent = "Das Passwort stimmt nicht."; }
  });
  document.getElementById("lock").addEventListener("click", () => { K.forget(); location.reload(); });

  fetch("content/musik.json", { cache: "no-cache" })
    .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
    .then(async (data) => {
      if (!data || data.v !== 2) return note("Hier erscheint bald Musik.");
      box = data;
      const s = await K.recall(data.salt);
      if (s) { try { return await show(s); } catch (e) { K.forget(); } }
      gate.hidden = false;
    })
    .catch(() => note("Die Musikliste konnte nicht geladen werden."));
})();
