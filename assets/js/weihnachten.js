/* Weihnachtslieder: Titel und Texte sind verschlüsselt (Passwort), Verwaltung speichert über GitHub */
(function () {
  "use strict";
  const K = window.MusikKrypto;
  const list = document.getElementById("lieder");
  if (!list || !K) return;
  const OWNER = "rubenglaeser1977", REPO = "rubenglaeser-webseite", BRANCH = "main", PATH = "content/weihnachten.json";
  const TOKEN = "weihnachten-token", KEY = "weihnachten-schluessel";
  const $ = (id) => document.getElementById(id);
  const gate = $("gate"), login = $("login"), toolbar = $("toolbar"), msgBox = $("msg");
  const editBtn = $("edit-btn"), addBtn = $("add"), publishBtn = $("publish"), doneBtn = $("done");
  let box = null, session = null, songs = [], editing = false, dirty = false;

  const el = (tag, cls, text) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text) n.textContent = text;
    return n;
  };
  const say = (text) => { msgBox.hidden = !text; msgBox.textContent = text || ""; };
  const getToken = () => { try { return localStorage.getItem(TOKEN); } catch (e) { return null; } };
  const setDirty = (v) => { dirty = v; publishBtn.disabled = !v; };
  const clean = (t) => t.replace(/^[^\p{L}\p{N}]+/u, "");
  const sorted = (a) => a.slice().sort((x, y) => clean(x.t).localeCompare(clean(y.t), "de", { sensitivity: "base" }) || x.t.localeCompare(y.t, "de"));

  async function recall(salt) {
    try {
      const s = JSON.parse(localStorage.getItem(KEY));
      if (!s || s.salt !== salt) return null;
      const key = await crypto.subtle.importKey("raw", K.fromB64(s.raw), "AES-GCM", false, ["encrypt", "decrypt"]);
      return { salt, raw: s.raw, key };
    } catch (e) { return null; }
  }
  const remember = (s) => { try { localStorage.setItem(KEY, JSON.stringify({ salt: s.salt, raw: s.raw })); } catch (e) {} };
  const forget = () => { try { localStorage.removeItem(KEY); localStorage.removeItem(TOKEN); } catch (e) {} };

  function render(focusNew) {
    list.replaceChildren();
    if (!editing) {
      sorted(songs).forEach((s) => {
        const d = el("details", "lied");
        d.append(el("summary", "", s.t), el("div", "lied-text-body", s.text || ""));
        const li = el("li"); li.append(d); list.append(li);
      });
      return;
    }
    songs.forEach((s, i) => {
      const li = el("li");
      const f = el("div", "lied-edit");
      const title = el("input"); title.type = "text"; title.value = s.t; title.placeholder = "Titel";
      title.setAttribute("aria-label", "Titel");
      title.addEventListener("input", () => { s.t = title.value; setDirty(true); });
      const ta = el("textarea"); ta.rows = 10; ta.value = s.text || ""; ta.placeholder = "Text";
      ta.setAttribute("aria-label", "Text");
      ta.addEventListener("input", () => { s.text = ta.value; setDirty(true); });
      const del = el("button", "btn btn-ghost", "Löschen"); del.type = "button";
      del.addEventListener("click", () => {
        if (!confirm("„" + (s.t || "Neues Lied") + "“ löschen?")) return;
        songs.splice(i, 1); setDirty(true); render();
      });
      f.append(title, ta, del); li.append(f); list.append(li);
      if (focusNew && i === 0) setTimeout(() => title.focus(), 0);
    });
  }

  function mode(on) {
    editing = on;
    editBtn.hidden = on; addBtn.hidden = !on; publishBtn.hidden = !on; doneBtn.hidden = !on;
    say("");
    if (on) songs = sorted(songs);
    render();
  }

  async function show(s) {
    songs = await K.openList(s, box); // schlägt bei falschem Passwort fehl
    session = s;
    gate.hidden = true; list.hidden = false; toolbar.hidden = false; $("lock").hidden = false;
    render();
  }

  async function publish() {
    const token = getToken();
    if (!token) { login.hidden = false; return; }
    const keep = songs.filter((s) => s.t.trim());
    if (keep.length !== songs.length && !confirm("Lieder ohne Titel werden nicht gespeichert. Fortfahren?")) return;
    songs = keep.map((s) => ({ t: s.t.trim(), text: s.text || "" }));
    publishBtn.disabled = true;
    say("Speichere …");
    const h = { Authorization: "Bearer " + token, Accept: "application/vnd.github+json", "X-GitHub-Api-Version": "2022-11-28" };
    const url = "https://api.github.com/repos/" + OWNER + "/" + REPO + "/contents/" + PATH;
    try {
      const g = await fetch(url + "?ref=" + BRANCH, { headers: h, cache: "no-store" });
      if (!g.ok) throw new Error(g.status);
      const sha = (await g.json()).sha;
      const body = await K.sealList(session, sorted(songs));
      const p = await fetch(url, {
        method: "PUT",
        headers: Object.assign({ "Content-Type": "application/json" }, h),
        body: JSON.stringify({ message: "Weihnachtslieder aktualisiert", content: K.toB64(new TextEncoder().encode(body)), sha, branch: BRANCH })
      });
      if (!p.ok) throw new Error(p.status);
      setDirty(false);
      render();
      say("Gespeichert. Auf anderen Geräten ist es nach etwa einer Minute zu sehen.");
    } catch (e) {
      publishBtn.disabled = false;
      say("Das hat nicht geklappt (Fehler " + e.message + "). Stimmt der GitHub-Zugangsschlüssel? Er braucht Schreibrechte auf „Contents“.");
    }
  }

  gate.addEventListener("submit", async (ev) => {
    ev.preventDefault();
    const m = $("gate-msg");
    m.textContent = "Prüfe …";
    try {
      const s = await K.derive($("gate-pass").value, box.salt);
      await show(s);
      remember(s);
      m.textContent = "";
      gate.reset();
    } catch (e) { m.textContent = "Das Passwort stimmt nicht."; }
  });
  editBtn.addEventListener("click", () => { if (getToken()) mode(true); else login.hidden = false; });
  addBtn.addEventListener("click", () => { songs.unshift({ t: "", text: "" }); setDirty(true); render(true); });
  login.addEventListener("submit", (ev) => {
    ev.preventDefault();
    const v = $("token").value.trim();
    if (!v) return;
    try { localStorage.setItem(TOKEN, v); } catch (e) {}
    $("token").value = "";
    login.hidden = true;
    mode(true);
  });
  publishBtn.addEventListener("click", publish);
  doneBtn.addEventListener("click", () => {
    if (dirty && !confirm("Es gibt Änderungen, die noch nicht veröffentlicht sind. Trotzdem beenden?")) return;
    setDirty(false);
    songs = songs.filter((s) => s.t.trim());
    mode(false);
  });
  $("lock").addEventListener("click", () => { forget(); location.reload(); });
  window.addEventListener("beforeunload", (e) => { if (dirty) { e.preventDefault(); e.returnValue = ""; } });

  fetch("content/weihnachten.json", { cache: "no-cache" })
    .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
    .then(async (data) => {
      if (!data || data.v !== 2) throw new Error("format");
      box = data;
      const s = await recall(data.salt);
      if (s) { try { return await show(s); } catch (e) { forget(); } }
      gate.hidden = false;
    })
    .catch(() => say("Die Seite konnte nicht geladen werden."));
})();
