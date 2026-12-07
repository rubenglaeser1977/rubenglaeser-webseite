# ruben gläser/ – Portfolio

> Ausführliche Schritt-für-Schritt-Anleitung (Inhalte, Apps, E-Mail): siehe **ANLEITUNG.md**. Diese Datei ist die kurze Übersicht und hat bei Hosting-Fragen Vorrang.

Statische Website (HTML, CSS, JavaScript) ohne Build-Schritt. Gehostet über **GitHub Pages** unter [rubenglaeser.de](https://rubenglaeser.de). Es gibt nur diese eine Plattform: Was im Branch `main` liegt, ist nach ein bis zwei Minuten live.

## Struktur

```
index.html             Startseite (Hero, Bereiche, Über mich, Kontakt)
ueber-mich.html        Über mich
grafik.html            Grafik-Arbeiten mit Filter und Detailansicht
fotografie.html        Foto-Galerie mit Großansicht
video.html             Video & Animation
online-marketing.html  Social Media & Online-Marketing
web-apps.html          Übersicht der Web-Apps
app.html               App-Player: app.html?id=<id> bettet eine App ein
impressum.html         Impressum
datenschutz.html       Datenschutz
404.html               Fehlerseite

content/               HIER pflegst du die Inhalte
  site.js              E-Mail, Social-Media-Links
  grafik.js            Grafik-Projekte
  fotografie.js        Fotos
  video.js             Video & Animation
  online-marketing.js  Social Media & Online-Marketing
  web-apps.js          Web-Apps (Kacheln auf web-apps.html)

apps/                  Eigene Web-Apps (je ein Ordner mit index.html)
  shared.css           Gemeinsames Design der Apps (Farben, Schrift, Dark Mode)
laderechner/           Weiterleitung auf apps/laderechner/ (Kurzadresse /laderechner)
50/                    Geburtstagsseite
posaunenchor/          Posaunenchor-App
kirchennachrichten/    Kirchennachrichten-App
assets/img/            Bilder (grafik/, fotografie/, video/, online-marketing/, apps/)
assets/fonts/          Gemunu Libre, lokal gehostet (DSGVO)
favicon.svg            Favicon
CNAME                  Eigene Domain für GitHub Pages (nicht löschen!)
.nojekyll              Sagt GitHub Pages: keine Jekyll-Verarbeitung (nicht löschen!)
robots.txt, sitemap.xml
```

Die Elterngespräche-App liegt nicht hier, sondern in einem eigenen Repository (`elterngespraeche.github.io`, eigene Organisation, ebenfalls GitHub Pages).

## Änderungen veröffentlichen

Alles läuft über die GitHub-Weboberfläche, ohne Terminal:

1. Im Repository die Datei öffnen und oben rechts auf den Stift (Edit) klicken. Für neue Dateien: **Add file → Create new file** bzw. **Upload files**.
2. Änderung vornehmen und unten auf **Commit changes** klicken.
3. Ein bis zwei Minuten warten, dann die Seite neu laden (am Mac: Cmd + Shift + R).

Fortschritt und Fehler zeigt der Reiter **Actions** (Eintrag „pages build and deployment“).

## Inhalte ergänzen

1. Bild nach `assets/img/grafik/` bzw. `assets/img/fotografie/` legen (JPG oder WebP, lange Kante ca. 2000 px).
2. In `content/grafik.js` oder `content/fotografie.js` den Pfad bei `bild:` eintragen und Titel/Text anpassen.
3. Solange `bild` leer ist, zeigt die Seite einen Platzhalter im Markenstil.

Kategorien bzw. Serien werden automatisch zu Filtern.

## Web-App hinzufügen

- Eigene App: Ordner `apps/mein-projekt/` mit einer `index.html` anlegen. Für das Design `<link rel="stylesheet" href="../shared.css">` einbinden. Bei Vite/React vorher bauen und den Inhalt von `dist/` kopieren (in Vite: `base: "./"`, also relative Pfade).
- Externe App: einfach die vollständige URL eintragen. Die App muss Einbetten erlauben (kein `X-Frame-Options: DENY`), sonst funktioniert nur „Neuer Tab“.
- Eintrag in `content/web-apps.js` ergänzen. **Achtung:** Jeder Block endet mit `},` (Komma!). Ein falsches Zeichen lässt die ganze App-Liste leer erscheinen.
- Aufruf danach über `app.html?id=mein-projekt`.

Optional reagieren Apps auf das Hell/Dunkel-Design der Hauptseite:

```js
addEventListener("message", (e) => {
  if (e.data?.type === "theme") document.documentElement.dataset.theme = e.data.theme;
});
```

### Kurzadresse für eine App (z. B. rubenglaeser.de/laderechner)

GitHub Pages kennt keine Umleitungsregeln. Stattdessen genügt ein Ordner mit einer kleinen `index.html`, die weiterleitet. Vorlage: `laderechner/index.html`.

```html
<!doctype html>
<html lang="de">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Mein Projekt</title>
<meta http-equiv="refresh" content="0; url=../apps/mein-projekt/">
<link rel="canonical" href="https://rubenglaeser.de/apps/mein-projekt/">
</head>
<body>
<p><a href="../apps/mein-projekt/">Weiter zur App</a></p>
</body>
</html>
```

Diese Datei als `mein-projekt/index.html` ablegen (neuer Ordner im Hauptverzeichnis). Die Startseite `index.html` bleibt dabei unberührt.

## Domain

Die Domain `rubenglaeser.de` ist bei Netcup registriert. Die Verbindung zu GitHub Pages besteht aus drei Teilen:

- Datei `CNAME` im Repository mit dem Inhalt `rubenglaeser.de`.
- DNS-Einträge bei Netcup, die auf GitHub Pages zeigen (A-Einträge für `@`, CNAME für `www`). Die aktuell gültigen Werte stehen in der GitHub-Dokumentation „Managing a custom domain for your GitHub Pages site“ und haben Vorrang.
- In GitHub unter **Settings → Pages**: Custom domain `rubenglaeser.de` und **Enforce HTTPS** angehakt. HTTPS-Zertifikat erneuert GitHub automatisch.

Wenn die Seite nicht erreichbar ist: zuerst bei **Settings → Pages** prüfen, ob „DNS check successful“ angezeigt wird.

## Was GitHub Pages nicht kann

- **Keine eigenen HTTP-Header** (frühere Sicherheits-Header aus `netlify.toml` und Cache-Einstellungen entfallen). Unkritisch für diese Seite.
- **Keine serverseitigen Umleitungen** – dafür die Weiterleitungsseiten oben.
- **Keine Geheimnisse im Repository.** Das Repository ist öffentlich, jede Datei und jede frühere Version ist einsehbar. Keine Passwörter, privaten Schlüssel oder persönlichen Daten ablegen. Öffentliche Schlüssel (z. B. Supabase `sb_publishable_…`) sind erlaubt, wenn die Datenbank selbst abgesichert ist.
- Eine Datei `netlify.toml` im Repository hat keine Wirkung mehr und kann gelöscht werden.

## Vor dem Livegang einer neuen Seite

- [ ] `content/site.js`: E-Mail und Social-Links aktuell
- [ ] Neue Kachel in `content/web-apps.js` (Komma am Blockende!)
- [ ] Seite im Browser und am Handy prüfen, hell und dunkel
- [ ] `sitemap.xml` ergänzen, wenn die Seite öffentlich gefunden werden soll

## Styleguide

Laut „kreativbergwerk Master 2026“:

- Indigo `#312783` (C100 M100 Y0 K0)
- Magenta `#E6007E` (C0 M100 Y0 K0)
- Hellblau `#ACDDF9` (C36 M0 Y0 K0)
- Schrift: Gemunu Libre – ExtraBold für Headlines, Regular für Text
