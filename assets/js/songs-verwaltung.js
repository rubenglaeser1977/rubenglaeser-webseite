/* Musik verwalten: speichert über die GitHub-API direkt im Repository */
(function () {
  "use strict";
  const REPO = "https://api.github.com/repos/rubenglaeser1977/rubenglaeser-webseite";
  const BRANCH = "main";
  const LIST = "content/songs.json";
  const DIR = "assets/songs";
  const MAX_MB = 40;
  const KEY = "musik-token";

  const $ = (id) => document.getElementById(id);
  let token = "";
  let tracks = [];      // { id, titel, info, datei, neu?: File }
  let playlists = [];   // { name, songs: [id] }
  let view = null;      // null = alle Songs, sonst eine Playlist
  let counter = 0;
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
    e.status === 401 ? "Der Schlüssel ist ungültig oder abgelaufen." :
    e.status === 403 || e.status === 404 ? "Kein Zugriff. Prüfe, ob der Schlüssel für das Repository „Contents: Read and write“ hat." :
    e.status === 409 || e.status === 422 ? "Im Repository hat sich gerade etwas geändert. Bitte noch einmal veröffentlichen." :
    "Das hat nicht geklappt (" + e.message + "). Bitte noch einmal versuchen.";

  const fromB64 = (s) => new TextDecoder().decode(Uint8Array.from(atob(s.replace(/\s/g, "")), (c) => c.charCodeAt(0)));
  const fileB64 = (file) => new Promise((ok, fail) => {
    const r = new FileReader();
    r.onload = () => ok(r.result.slice(r.result.indexOf(",") + 1));
    r.onerror = () => fail(new Error("Datei nicht lesbar"));
    r.readAsDataURL(file);
  });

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
    const data = h.list ? JSON.parse(fromB64(h.list.content)) : {};
    tracks = (data.songs || []).map((t) => ({ ...t, id: t.datei }));
    playlists = (data.playlists || []).map((p) => ({ name: p.name, songs: p.songs.slice() }));
    view = null;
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
  function chip(text, pressed, onClick) {
    const b = document.createElement("button");
    b.type = "button"; b.className = "chip"; b.textContent = text;
    if (pressed !== null) b.setAttribute("aria-pressed", String(pressed));
    b.addEventListener("click", onClick);
    return b;
  }
  const toggle = (p, id) => {
    p.songs = p.songs.includes(id) ? p.songs.filter((x) => x !== id) : [...p.songs, id];
    changed(); draw();
  };
  const shown = () => view ? view.songs.map((id) => tracks.find((t) => t.id === id)).filter(Boolean) : tracks;
  function move(i, d) {
    const list = view ? view.songs : tracks;
    [list[i], list[i + d]] = [list[i + d], list[i]];
    changed(); draw();
  }
  function remove(t) {
    if (view) return toggle(view, t.id);
    if (!confirm("„" + t.titel + "“ ganz löschen? Gelöscht wird erst beim Veröffentlichen.")) return;
    tracks = tracks.filter((x) => x !== t);
    playlists.forEach((p) => { p.songs = p.songs.filter((id) => id !== t.id); });
    changed(); draw();
  }
  function drawViews() {
    $("views").replaceChildren(
      chip("Alle Songs", !view, () => { view = null; draw(); }),
      ...playlists.map((p) => chip(p.name || "Ohne Namen", view === p, () => { view = p; draw(); })),
      chip("+ Neue Playlist", null, () => {
        view = { name: "Playlist " + (playlists.length + 1), songs: [] };
        playlists.push(view);
        changed(); draw();
        $("playlist-name").select();
      })
    );
  }
  function draw() {
    drawViews();
    $("playlist-head").hidden = !view;
    if (view) $("playlist-name").value = view.name;
    const list = shown();
    $("list").replaceChildren(...list.map((t, i) => {
      const li = document.createElement("li");
      const row = document.createElement("div");
      row.className = "row";
      const name = document.createElement("span");
      name.className = "file";
      name.textContent = (i + 1) + ". " + (view ? t.titel : t.neu ? "Neu: " + t.neu.name : t.datei.split("/").pop());
      row.append(
        name,
        button("Nach oben", "↑", i === 0, () => move(i, -1)),
        button("Nach unten", "↓", i === list.length - 1, () => move(i, 1)),
        button(view ? "Aus Playlist nehmen" : "Löschen", "✕", false, () => remove(t))
      );
      li.append(row);
      if (!view) {
        li.append(field(t, "titel", "Titel"), field(t, "info", "Untertitel (optional)"));
        if (playlists.length) {
          const tags = document.createElement("div");
          tags.className = "tags-pick";
          tags.append(...playlists.map((p) => chip(p.name || "Ohne Namen", p.songs.includes(t.id), () => toggle(p, t.id))));
          li.append(tags);
        }
      }
      return li;
    }));
    const rest = view ? tracks.filter((t) => !view.songs.includes(t.id)) : [];
    $("adder").replaceChildren(...rest.map((t) => chip("+ " + t.titel, null, () => toggle(view, t.id))));
    $("publish").disabled = busy || !dirty;
  }
  $("playlist-name").addEventListener("input", () => { view.name = $("playlist-name").value; changed(); drawViews(); });
  $("playlist-delete").addEventListener("click", () => {
    if (!confirm("Playlist „" + view.name + "“ löschen? Die Songs bleiben erhalten.")) return;
    playlists = playlists.filter((p) => p !== view);
    view = null; changed(); draw();
  });

  /* ---------- Neue Dateien ---------- */
  const slug = (s) => s.toLowerCase()
    .replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue").replace(/ß/g, "ss")
    .normalize("NFKD").replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") || "titel";

  $("files").addEventListener("change", () => {
    const skipped = [];
    for (const file of [...$("files").files].sort((x, y) => x.name.localeCompare(y.name, "de", { numeric: true }))) {
      if (!/\.(mp3|m4a)$/i.test(file.name) || file.size > MAX_MB * 1048576) { skipped.push(file.name); continue; }
      const title = file.name.replace(/\.(mp3|m4a)$/i, "");
      const id = "neu-" + ++counter;
      tracks.push({ id, titel: title, info: "", datei: "", neu: file });
      if (view) view.songs.push(id);
      changed();
    }
    $("files").value = "";
    draw();
    if (skipped.length) say("Übersprungen (nur MP3 oder M4A bis " + MAX_MB + " MB): " + skipped.join(", "));
  });

  /* ---------- Veröffentlichen: alles in einem Commit ---------- */
  async function publish() {
    if (tracks.some((t) => !t.titel.trim())) return say("Bitte jedem Song einen Titel geben.");
    if (playlists.some((p) => !p.name.trim())) return say("Bitte jeder Playlist einen Namen geben.");
    busy = true; $("publish").disabled = true; $("editor").inert = true;
    try {
      say("Verbinde mit GitHub …");
      const h = await head();
      if ((h.list ? h.list.sha : null) !== listSha) {
        say("Die Liste wurde inzwischen woanders geändert. Bitte die Seite neu laden.");
        return;
      }
      const taken = new Set(h.files);
      const tree = [];
      const result = [];
      const paths = new Map();
      for (const t of tracks) {
        let datei = t.datei;
        if (t.neu) {
          const base = DIR + "/" + slug(t.neu.name.replace(/\.(mp3|m4a)$/i, ""));
          const ext = t.neu.name.slice(-4).toLowerCase();
          datei = base + ext;
          for (let n = 2; taken.has(datei); n++) datei = base + "-" + n + ext;
          taken.add(datei);
          say("Lade hoch: " + t.neu.name + " …");
          const blob = await api("/git/blobs", { content: await fileB64(t.neu), encoding: "base64" });
          tree.push({ path: datei, mode: "100644", type: "blob", sha: blob.sha });
        }
        paths.set(t.id, datei);
        result.push({ titel: t.titel.trim(), info: (t.info || "").trim(), datei });
      }
      const keep = new Set(result.map((t) => t.datei));
      for (const path of loaded) {
        if (!keep.has(path) && path.startsWith(DIR + "/") && h.files.includes(path)) {
          tree.push({ path, mode: "100644", type: "blob", sha: null });
        }
      }
      const lists = playlists.map((p) => ({ name: p.name.trim(), songs: p.songs.map((id) => paths.get(id)).filter(Boolean) }));
      const json = JSON.stringify({ songs: result, playlists: lists }, null, 2) + "\n";
      tree.push({ path: LIST, mode: "100644", type: "blob", content: json });

      say("Speichere …");
      const parent = await api("/git/commits/" + h.sha);
      const newTree = await api("/git/trees", { base_tree: parent.tree.sha, tree });
      const commit = await api("/git/commits", { message: "Songs aktualisiert", tree: newTree.sha, parents: [h.sha] });
      await api("/git/refs/heads/" + BRANCH, { sha: commit.sha }, "PATCH");
      await load();
      say("Gespeichert. In ein bis zwei Minuten ist die Seite aktuell.");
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
    token = $("token").value.trim();
    $("token").value = "";
    store(() => localStorage.setItem(KEY, token));
    login();
  });
  $("logout").addEventListener("click", () => {
    if (dirty && !confirm("Ungespeicherte Änderungen verwerfen?")) return;
    store(() => localStorage.removeItem(KEY));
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
