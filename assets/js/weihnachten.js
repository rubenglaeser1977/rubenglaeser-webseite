/* Weihnachtslieder: Liste und Texte sind verschlüsselt (Passwort), Texte werden hier eingegeben und über GitHub gespeichert */
(function () {
  "use strict";
  const K = window.MusikKrypto;
  const list = document.getElementById("lieder");
  if (!list || !K) return;
  const OWNER = "rubenglaeser1977", REPO = "rubenglaeser-webseite", BRANCH = "main", PATH = "content/weihnachten.json";
  const TOKEN = "weihnachten-token", KEY = "weihnachten-schluessel";
  const $ = (id) => document.getElementById(id);
  const gate = $("gate"), login = $("login"), toolbar = $("toolbar"), msgBox = $("msg");
  const editBtn = $("edit-btn"), publishBtn = $("publish"), doneBtn = $("done");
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

  const wiki = (q) => "https://de.wikisource.org/w/index.php?search=" + encodeURIComponent(q);
  const web = (q) => "https://www.google.com/search?q=" + encodeURIComponent(q + " Liedtext");

  function render() {
    list.replaceChildren();
    songs.forEach((s, i) => {
      const li = el("li", "lied");
      const head = el("div", "lied-head");
      head.append(el("span", "lied-nr", String(i + 1)));
      const t = el("div", "lied-titel");
      t.append(el("strong", "", s.t), el("span", "lied-meta", (s.eg ? "EG " + s.eg : "nicht im EG") + " · PDF-Seite " + s.p.join(", ")));
      head.append(t);
      li.append(head);
      if (editing) {
        const ta = el("textarea", "lied-text");
        ta.rows = 8;
        ta.value = s.text || "";
        ta.setAttribute("aria-label", "Text von " + s.t);
        ta.placeholder = "Text hier einfügen oder eintippen";
        ta.addEventListener("input", () => { s.text = ta.value; setDirty(true); });
        li.append(ta);
      } else if (s.text && s.text.trim()) {
        const d = el("details");
        d.append(el("summary", "", "Text anzeigen"), el("div", "lied-text-body", s.text));
        li.append(d);
      } else if (s.geschuetzt) {
        li.append(el("p", "lied-links", "Text noch urheberrechtlich geschützt, bitte im Gesangbuch nachlesen."));
      } else {
        const p = el("p", "lied-links", "Text suchen: ");
        [["Wikisource", wiki(s.q)], ["Im Web", web(s.q)]].forEach(([name, href]) => {
          const a = el("a", "", name);
          a.href = href; a.target = "_blank"; a.rel = "noopener noreferrer";
          p.append(a);
        });
        li.append(p);
      }
      list.append(li);
    });
  }

  function mode(on) {
    editing = on;
    editBtn.hidden = on;
    publishBtn.hidden = !on;
    doneBtn.hidden = !on;
    if (on) say("");
    render();
  }

  async function show(s) {
    songs = await K.openList(s, box); // schlägt bei falschem Passwort fehl
    session = s;
    gate.hidden = true;
    list.hidden = false;
    toolbar.hidden = false;
    $("lieder-hint").hidden = false;
    $("lock").hidden = false;
    render();
  }

  async function publish() {
    const token = getToken();
    if (!token) { login.hidden = false; return; }
    publishBtn.disabled = true;
    say("Speichere …");
    const h = { Authorization: "Bearer " + token, Accept: "application/vnd.github+json", "X-GitHub-Api-Version": "2022-11-28" };
    const url = "https://api.github.com/repos/" + OWNER + "/" + REPO + "/contents/" + PATH;
    try {
      const g = await fetch(url + "?ref=" + BRANCH, { headers: h, cache: "no-store" });
      if (!g.ok) throw new Error(g.status);
      const sha = (await g.json()).sha;
      const body = await K.sealList(session, songs);
      const p = await fetch(url, {
        method: "PUT",
        headers: Object.assign({ "Content-Type": "application/json" }, h),
        body: JSON.stringify({ message: "Weihnachtslieder: Texte aktualisiert", content: K.toB64(new TextEncoder().encode(body)), sha, branch: BRANCH })
      });
      if (!p.ok) throw new Error(p.status);
      setDirty(false);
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
    .catch(() => { list.hidden = false; list.replaceChildren(el("li", "lied", "Die Liederliste konnte nicht geladen werden.")); });
})();
