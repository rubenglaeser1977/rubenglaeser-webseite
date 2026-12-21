/* Link-Übersicht: Die Liste liegt verschlüsselt in content/links.json und wird erst mit der PIN lesbar */
(function () {
  "use strict";
  const K = window.MusikKrypto;
  const list = document.getElementById("links");
  if (!list || !K) return;
  const KEY = "links-schluessel";
  const $ = (id) => document.getElementById(id);
  const gate = $("gate"), pin = $("gate-pin"), gateMsg = $("gate-msg");
  let box = null;

  async function recall(salt) {
    try {
      const s = JSON.parse(localStorage.getItem(KEY));
      if (!s || s.salt !== salt) return null;
      const key = await crypto.subtle.importKey("raw", K.fromB64(s.raw), "AES-GCM", false, ["decrypt"]);
      return { salt, key };
    } catch (e) { return null; }
  }
  // Gemerkt wird nur der abgeleitete Schlüssel, nicht die PIN
  const remember = (s) => { try { localStorage.setItem(KEY, JSON.stringify({ salt: s.salt, raw: s.raw })); } catch (e) {} };
  const forget = () => { try { localStorage.removeItem(KEY); } catch (e) {} };

  const span = (cls, text) => {
    const n = document.createElement("span");
    n.className = cls;
    n.textContent = text;
    return n;
  };

  async function show(s) {
    const links = await K.openList(s, box); // schlägt bei falscher PIN fehl
    list.replaceChildren(...links.map((l) => {
      const a = document.createElement("a");
      a.href = l.url;
      a.target = "_blank";
      a.rel = "noopener";
      const adresse = new URL(l.url, "https://rubenglaeser.de");
      a.append(span("link-title", l.titel), span("link-text", l.text), span("link-url", adresse.host + adresse.pathname.replace(/\/$/, "")));
      const li = document.createElement("li");
      li.append(a);
      return li;
    }));
    $("intro").textContent = "Seiten, die nicht im Menü stehen und nur über ihre Adresse erreichbar sind.";
    gate.hidden = true; list.hidden = false; $("lock").hidden = false;
  }

  gate.addEventListener("submit", async (ev) => {
    ev.preventDefault();
    gateMsg.textContent = "Prüfe …";
    try {
      const s = await K.derive(pin.value.trim(), box.salt);
      await show(s);
      remember(s);
      gateMsg.textContent = "";
    } catch (e) { gateMsg.textContent = "Die PIN stimmt nicht."; }
    gate.reset();
  });
  $("lock").addEventListener("click", () => { forget(); location.reload(); });

  fetch("content/links.json", { cache: "no-cache" })
    .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
    .then(async (data) => {
      box = data;
      const s = await recall(data.salt);
      if (s) { try { return await show(s); } catch (e) { forget(); } }
      gate.hidden = false;
    })
    .catch(() => { $("msg").hidden = false; $("msg").textContent = "Die Seite konnte nicht geladen werden."; });
})();
