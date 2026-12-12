/* Musik verwalten: speichert über die GitHub-API direkt im Repository */
(function () {
  "use strict";
  const REPO = "https://api.github.com/repos/rubenglaeser1977/rubenglaeser-webseite";
  const BRANCH = "main";
  const LIST = "content/musik.json";
  const DIR = "assets/audio";
  const MAX_MB = 40;
  const KEY = "musik-token";

  const $ = (id) => document.getElementById(id);
  const K = window.MusikKrypto;
  let token = "";
  let session = null;   // Schlüssel aus dem Musik-Passwort
  let tracks = [];      // { titel, info, datei, neu?: File }
  let loaded = [];      // Stand im Repository beim Laden
  let listSha = null;
  let dirty = false;
  let busy = false;

  const store = (fn) => { try { return fn(); } catch (e) { return null; } };
  const say = (text) => { $("msg").textContent = text; $("msg").hidden = !text; if (text) $("msg").scrollIntoView({ block: "nearest" }); };

  async function api(path, body, method) {
    const res = await fetch(REPO + path, {
      method: method || (body ? "POST" : "GET"),
      cache: "no-store",
      headers: { Authorization: "Bearer " + token, Accept: "application/vnd.github+json" },
      body: body ? JSON.stringify(body) : undefined
    });
    if (!res.ok) throw Object.assign(new Error("GitHub " + res.status), { status: res.status });
    return res.json();
  }
  const optional = (p) => p.catch((e) => { if (e.status === 404) return null; throw e; });
  const explain = (e) =>
    e.plain ? e.message :
    e.status === 401 ? "Der Schlüssel ist ungültig oder abgelaufen." :
    e.status === 403 || e.status === 404 ? "Kein Zugriff. Prüfe, ob der Schlüssel für das Repository „Contents: Read and write“ hat." :
    e.status === 409 || e.status === 422 ? "Im Repository hat sich gerade etwas geändert. Bitte noch einmal veröffentlichen." :
    "Das hat nicht geklappt (" + e.message + "). Bitte noch einmal versuchen.";

  const parse = (s) => JSON.parse(new TextDecoder().decode(K.fromB64(s)));
  const need = (text) => Object.assign(new Error(text), { plain: true });

  async function head() {
    const ref = await api("/git/ref/heads/" + BRANCH);
    const sha = ref.object.sha;
    const [list, files] = await Promise.all([
      optional(api("/contents/" + LIST + "?ref=" + sha)),
      optional(api("/contents/" + DIR + "?ref=" + sha))
    ]);
    return { sha, list, files: (files || []).map((f) => f.path) };
  }

  async function load() {
    const h = await head();
    const box = h.list ? parse(h.list.content) : null;
    const locked = box && box.v === 2;
    // Beim allerersten Mal wird das Passwort festgelegt
    $("pass2").hidden = $("pass2-label").hidden = $("pass-hint").hidden = !!locked;
    let s = session;
    const typed = $("pass").value;
    if (locked) {
      if (!s || s.salt !== box.salt) s = typed ? await K.derive(typed, box.salt) : await K.recall(box.salt);
      if (!s) throw need("Bitte das Musik-Passwort eingeben.");
      try { tracks = await K.openList(s, box); } catch (e) { K.forget(); throw need("Das Musik-Passwort stimmt nicht."); }
    } else {
      if (!s) {
        if (typed.length < 12) throw need("Lege ein Musik-Passwort mit mindestens 12 Zeichen fest.");
        if (typed !== $("pass2").value) throw need("Die beiden Passwörter stimmen nicht überein.");
        s = await K.derive(typed, K.newSalt());
      }
      tracks = [];
    }
    session = s;
    K.remember(s);
    $("pass").value = $("pass2").value = "";
    loaded = tracks.map((t) => t.datei);
    listSha = h.list ? h.list.sha : null;
    dirty = false;
    $("login").hidden = true;
    $("editor").hidden = false;
    draw();
  }

  /* ---------- Liste ---------- */
  function changed() { dirty = true; $("publish").disabled = busy; say(""); }

  function button(label, text, off, onClick) {
    const b = document.createElement("button");
    b.type = "button"; b.className = "icon-btn"; b.textContent = text; b.disabled = off;
    b.setAttribute("aria-label", label);
    b.addEventListener("click", onClick);
    return b;
  }
  function field(t, key, label) {
    const i = document.createElement("input");
    i.type = "text"; i.value = t[key] || ""; i.placeholder = label;
    i.setAttribute("aria-label", label);
    i.addEventListener("input", () => { t[key] = i.value; changed(); });
    return i;
  }
  function move(i, d) {
    [tracks[i], tracks[i + d]] = [tracks[i + d], tracks[i]];
    changed(); draw();
  }
  function draw() {
    $("list").replaceChildren(...tracks.map((t, i) => {
      const li = document.createElement("li");
      const row = document.createElement("div");
      row.className = "row";
      const name = document.createElement("span");
      name.className = "file";
      name.textContent = (i + 1) + ". " + (t.neu ? "Neu: " + t.neu.name : t.datei.split("/").pop());
      row.append(
        name,
        button("Nach oben", "↑", i === 0, () => move(i, -1)),
        button("Nach unten", "↓", i === tracks.length - 1, () => move(i, 1)),
        button("Entfernen", "✕", false, () => {
          if (!confirm("„" + t.titel + "“ entfernen? Gelöscht wird erst beim Veröffentlichen.")) return;
          tracks.splice(i, 1); changed(); draw();
        })
      );
      li.append(row, field(t, "titel", "Titel"), field(t, "info", "Untertitel (optional)"));
      return li;
    }));
    $("publish").disabled = busy || !dirty;
  }

  /* ---------- Neue Dateien ---------- */
  $("files").addEventListener("change", () => {
    const skipped = [];
    for (const file of [...$("files").files].sort((x, y) => x.name.localeCompare(y.name, "de", { numeric: true }))) {
      if (!/\.(mp3|m4a)$/i.test(file.name) || file.size > MAX_MB * 1048576) { skipped.push(file.name); continue; }
      const title = file.name.replace(/\.(mp3|m4a)$/i, "");
      tracks.push({ titel: title, info: "", datei: "", neu: file });
      changed();
    }
    $("files").value = "";
    draw();
    if (skipped.length) say("Übersprungen (nur MP3 oder M4A bis " + MAX_MB + " MB): " + skipped.join(", "));
  });

  /* ---------- Veröffentlichen: alles in einem Commit ---------- */
  async function publish() {
    if (tracks.some((t) => !t.titel.trim())) return say("Bitte jedem Stück einen Titel geben.");
    busy = true; $("publish").disabled = true; $("editor").inert = true;
    try {
      say("Verbinde mit GitHub …");
      const h = await head();
      if ((h.list ? h.list.sha : null) !== listSha) {
        say("Die Liste wurde inzwischen woanders geändert. Bitte die Seite neu laden.");
        return;
      }
      const tree = [];
      const result = [];
      let n = 0;
      for (const t of tracks) {
        let datei = t.datei;
        if (t.neu) {
          datei = DIR + "/" + Array.from(K.random(16), (b) => b.toString(16).padStart(2, "0")).join("") + ".bin";
          say("Verschlüssle und lade hoch (" + ++n + "): " + t.neu.name + " …");
          const sealed = await K.seal(session.key, new Uint8Array(await t.neu.arrayBuffer()));
          const blob = await api("/git/blobs", { content: K.toB64(sealed), encoding: "base64" });
          tree.push({ path: datei, mode: "100644", type: "blob", sha: blob.sha });
        }
        result.push({ titel: t.titel.trim(), info: (t.info || "").trim(), datei });
      }
      const keep = new Set(result.map((t) => t.datei));
      for (const path of loaded) {
        if (!keep.has(path) && path.startsWith(DIR + "/") && h.files.includes(path)) {
          tree.push({ path, mode: "100644", type: "blob", sha: null });
        }
      }
      const json = await K.sealList(session, result);
      tree.push({ path: LIST, mode: "100644", type: "blob", content: json });

      say("Speichere …");
      const parent = await api("/git/commits/" + h.sha);
      const newTree = await api("/git/trees", { base_tree: parent.tree.sha, tree });
      const commit = await api("/git/commits", { message: "Musik aktualisiert", tree: newTree.sha, parents: [h.sha] });
      await api("/git/refs/heads/" + BRANCH, { sha: commit.sha }, "PATCH");
      await load();
      say("Gespeichert. In ein bis zwei Minuten ist die Musikseite aktuell.");
    } catch (e) {
      say(explain(e));
    } finally {
      busy = false; $("editor").inert = false; $("publish").disabled = !dirty;
    }
  }

  /* ---------- Anmelden ---------- */
  async function login() {
    say("Lade …");
    try { await load(); say(""); }
    catch (e) { say(explain(e)); }
  }
  $("login").addEventListener("submit", (ev) => {
    ev.preventDefault();
    token = $("token").value.trim() || token;
    if (!token) return say("Bitte den GitHub-Zugangsschlüssel eingeben.");
    $("token").value = "";
    store(() => localStorage.setItem(KEY, token));
    login();
  });
  $("logout").addEventListener("click", () => {
    if (dirty && !confirm("Ungespeicherte Änderungen verwerfen?")) return;
    store(() => localStorage.removeItem(KEY));
    K.forget();
    dirty = false;
    location.reload();
  });
  $("publish").addEventListener("click", publish);
  addEventListener("beforeunload", (e) => { if (dirty || busy) e.preventDefault(); });

  token = store(() => localStorage.getItem(KEY)) || "";

  /* ---------- Umschalten zwischen Musik und Verwaltung ---------- */
  document.querySelectorAll("[data-view]").forEach((b) => b.addEventListener("click", () => {
    const admin = b.dataset.view === "admin";
    $("player").hidden = admin;
    $("admin").hidden = !admin;
    if (admin) {
      document.dispatchEvent(new Event("musik-pause"));
      if (token && $("editor").hidden) login();
    }
    scrollTo(0, 0);
  }));
})();
