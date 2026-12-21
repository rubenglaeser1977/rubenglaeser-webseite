/* Lese-Ansicht: Schriftgröße, Hell/Dunkel, Fortschritt und Lesestelle (alles nur auf diesem Gerät) */
(function () {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const root = document.documentElement;
  const lies = (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } };
  const merke = (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} };
  const absaetze = Array.from(document.querySelectorAll(".kapitel p"));
  const STELLE = "buch-stelle:" + location.pathname.replace(/index\.html$/, "");

  // Oberster sichtbarer Absatz
  function aktuelle() {
    let lo = 0, hi = absaetze.length - 1;
    while (lo < hi) {
      const m = (lo + hi) >> 1;
      if (absaetze[m].getBoundingClientRect().bottom > 72) hi = m; else lo = m + 1;
    }
    return lo;
  }
  // Der Seitenkopf klebt oben, deshalb etwas Abstand
  const zeige = (i) => scrollTo(0, absaetze[i].getBoundingClientRect().top + scrollY - 72);

  /* Schriftgröße */
  const STUFEN = [0.85, 1, 1.15, 1.3, 1.5];
  let stufe = STUFEN.indexOf(Number(lies("buch-schrift")));
  if (stufe < 0) stufe = 1;
  function groesse() {
    document.body.style.fontSize = "calc(var(--groesse) * " + STUFEN[stufe] + ")";
    $("kleiner").disabled = stufe === 0;
    $("groesser").disabled = stufe === STUFEN.length - 1;
  }
  function aendern(d) {
    const imText = absaetze[0].getBoundingClientRect().top < 72, i = aktuelle();
    stufe += d;
    groesse();
    merke("buch-schrift", STUFEN[stufe]);
    if (imText) zeige(i);
  }
  $("kleiner").addEventListener("click", () => aendern(-1));
  $("groesser").addEventListener("click", () => aendern(1));
  groesse();

  /* Hell/Dunkel */
  let farbe = lies("buch-farbe") || (matchMedia("(prefers-color-scheme: dark)").matches ? "dunkel" : "hell");
  function faerben() {
    root.dataset.farbe = farbe;
    $("farbe").textContent = farbe === "dunkel" ? "Hell" : "Dunkel";
  }
  $("farbe").addEventListener("click", () => {
    farbe = farbe === "dunkel" ? "hell" : "dunkel";
    merke("buch-farbe", farbe);
    faerben();
  });
  faerben();

  /* Lesestelle */
  const alt = Number(lies(STELLE));
  if (alt > 0 && alt < absaetze.length - 1) {
    const kapitel = absaetze[alt].closest(".kapitel").id.split("-")[1];
    const knopf = $("weiterlesen");
    knopf.textContent = "Weiterlesen in Kapitel " + kapitel;
    knopf.addEventListener("click", (ev) => { ev.preventDefault(); zeige(alt); });
  }
  let wartet = 0;
  addEventListener("scroll", () => {
    const weg = root.scrollHeight - innerHeight;
    $("fortschritt").style.transform = "scaleX(" + (weg > 0 ? Math.min(1, scrollY / weg) : 0) + ")";
    clearTimeout(wartet);
    wartet = setTimeout(() => {
      if (absaetze[0].getBoundingClientRect().top < 72) merke(STELLE, aktuelle());
    }, 250);
  }, { passive: true });
})();
