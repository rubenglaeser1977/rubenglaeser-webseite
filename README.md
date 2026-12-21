# Komplettanleitung rubenglaeser.de

Website betreiben, E-Mail einrichten, Web-Apps und Inhalte pflegen – Schritt für Schritt.

Stand: Dezember 2026 · Domain: **rubenglaeser.de** (netcup) · Hosting: **GitHub Pages** · E-Mail: **iCloud+ / Outlook**

---

## Überblick

Die Website liegt bei **GitHub**, und **GitHub Pages** veröffentlicht sie von dort kostenlos. Es gibt keine weitere Hosting-Plattform. Netlify wird nicht mehr gebraucht.

| Was | Wofür | Kosten |
|---|---|---|
| **GitHub** | Speichert den Code der Website und veröffentlicht sie über GitHub Pages, inkl. HTTPS-Zertifikat | kostenlos |
| **netcup** | Domain und DNS-Einträge („Wegweiser“ im Internet) | bereits bezahlt |
| **iCloud+** | Postfach info@rubenglaeser.de, nutzbar in Apple Mail und Outlook | ab 0,99 € / Monat (50 GB), eigene Domain ohne Aufpreis[^icloud-preis] |

So hängt alles zusammen:

```
Du änderst eine Datei in GitHub  →  GitHub Pages veröffentlicht sie nach 1–2 Minuten
                                                ↑
Besucher tippt rubenglaeser.de  →  netcup-DNS zeigt auf GitHub Pages
E-Mail an info@rubenglaeser.de  →  netcup-DNS (MX) zeigt auf iCloud  →  Mail / Outlook
```

Am Ende findest du im **Anhang A** alle DNS-Einträge auf einen Blick und im **Anhang B** eine Checkliste.

> [!NOTE]
> **Eigene Repositories:** Die Elterngespräche-App liegt nicht in diesem Repository, sondern im eigenen Repository `elterngespraeche.github.io` (eigene GitHub-Organisation, ebenfalls GitHub Pages). Sie wird getrennt gepflegt.

> [!WARNING]
> **Das Repository ist öffentlich.** Jede Datei und jede frühere Version kann jeder ansehen. Lege hier **keine Passwörter, privaten Schlüssel oder persönlichen Daten** ab. Auch gelöschte Dateien bleiben in der Versionsgeschichte sichtbar. Öffentliche Schlüssel (z. B. Supabase `sb_publishable_…`) sind erlaubt, wenn die Datenbank selbst abgesichert ist.

---

## Teil 1 – Website mit GitHub Pages betreiben

### Wie ist das Repository aufgebaut?

```
index.html             Startseite
ueber-mich.html        Über mich
grafik.html            Grafik
fotografie.html        Fotografie
video.html             Video & Animation
online-marketing.html  Social Media & Online-Marketing
web-apps.html          Übersicht der Web-Apps (Kacheln)
app.html               App-Player: app.html?id=<id>
impressum.html, datenschutz.html, 404.html

content/               Hier pflegst du Inhalte (Teil 4)
apps/                  Eigene Web-Apps, je ein Ordner mit index.html (Teil 3)
  shared.css           Gemeinsames Design der Apps
laderechner/           Weiterleitung auf apps/laderechner/ (Kurzadresse)
wikipedia/             Test-Seite, nur per Link erreichbar
links.html             Übersicht der Seiten ohne Menüeintrag, mit PIN (Liste verschlüsselt in content/links.json)
50/, posaunenchor/, kirchennachrichten/   eigene Apps / Seiten
assets/                Bilder (img/), Schriften (fonts/), Videos (video/)
CNAME                  Eigene Domain für GitHub Pages – nicht löschen!
.nojekyll              Schaltet Jekyll ab – nicht löschen!
robots.txt, sitemap.xml, favicon.svg
```

### Wie veröffentliche ich eine Änderung?

Alles geht im Browser auf github.com, ohne Programme:

1. Öffne im Repository `rubenglaeser1977/rubenglaeser-webseite` die Datei, die du ändern willst.
2. Klicke oben rechts auf den **Stift** (*Edit this file*), ändere den Text und klicke auf **Commit changes…** → **Commit changes**.
3. **Neue Datei:** *Add file → Create new file*. Wenn du als Namen `ordner/datei.html` tippst, legt der Schrägstrich den Ordner gleich mit an.
4. **Bilder oder mehrere Dateien:** *Add file → Upload files*, Dateien hineinziehen, **Commit changes**.
5. **Datei löschen:** Datei öffnen → Menü **⋯** → **Delete file** → **Commit changes**.
6. Nach **1–2 Minuten** ist die Änderung online. Neu laden am Mac mit <kbd>⌘</kbd> + <kbd>⇧</kbd> + <kbd>R</kbd>.

> [!TIP]
> Den Stand der Veröffentlichung zeigt der Reiter **Actions** im Repository. Der Eintrag *pages build and deployment* ist grün, wenn alles online ist. Rot bedeutet einen Fehler, ein Klick darauf zeigt den Grund.

> [!WARNING]
> **Neue Datei oder bestehende ersetzen?** Beim Einfügen in eine bestehende Datei immer zuerst den ganzen alten Inhalt markieren (<kbd>⌘</kbd> + <kbd>A</kbd>) und ersetzen. Die Startseite `index.html` im Hauptverzeichnis nur ändern, wenn du wirklich die Startseite ändern willst. Neue Seiten bekommen eigene Ordner, z. B. `laderechner/index.html`.

### Arbeiten mit Claude

Claude kann das Repository lesen, aber nicht darin speichern. So läuft es:

1. Du sagst, was du willst. Claude baut die Datei und prüft sie.
2. Claude schickt dir die fertige Datei und sagt dir den genauen Ordner und Dateinamen.
3. Du legst sie wie oben in GitHub an (*Create new file* oder Stift) und klickst **Commit changes**.
4. Du prüfst das Ergebnis im Browser und gibst Claude Rückmeldung.

Für bestehende Seiten lässt du Claude zuerst den aktuellen Stand lesen, damit nichts überschrieben wird.

### Änderung rückgängig machen

Jede Änderung wird gespeichert. So holst du einen alten Stand zurück:

1. Datei öffnen → oben rechts **History**.
2. Die Version vor dem Fehler anklicken → **⋯ → View file** → **Raw** bzw. den Text kopieren.
3. Aktuelle Datei mit dem Stift öffnen, alles ersetzen, **Commit changes**.

### Schritt 1.1 – GitHub-Konto

1. Konto anlegen auf [github.com/signup](https://github.com/signup), E-Mail bestätigen.
2. **Zwei-Faktor-Authentifizierung** einrichten: Profilbild → *Settings* → *Password and authentication*.

### Schritt 1.2 – GitHub Pages einschalten (nur einmal nötig, ist bereits erledigt)

1. Im Repository: **Settings → Pages**.
2. Unter **Build and deployment → Source**: *Deploy from a branch*, Branch `main`, Ordner `/ (root)` → **Save**.
3. Unter **Custom domain** `rubenglaeser.de` eintragen → **Save**. GitHub legt die Datei `CNAME` im Repository an. **Diese Datei darf nicht gelöscht werden.**
4. Sobald **DNS check successful** erscheint, **Enforce HTTPS** anhaken. GitHub stellt das Zertifikat selbst aus und erneuert es automatisch.

### Schritt 1.3 – DNS bei netcup eintragen

1. Melde dich im **Customer Control Panel** an: [customercontrolpanel.de](https://www.customercontrolpanel.de).
2. **Domains** → bei `rubenglaeser.de` auf das **Lupen-Symbol** → Registerkarte **DNS** (bei neuen Domains **CloudDNS**).[^netcup-cloud]
3. **Alte Einträge entfernen**, die die Website betreffen: netcup-Parkseite, alte A- und AAAA-Einträge für `@` und `www`, vor allem **alle Netlify-Einträge** (z. B. `75.2.60.5` oder `*.netlify.app`). MX-Einträge für E-Mail nicht anfassen.
4. **Neue Einträge anlegen:**

| Host | Typ | Ziel |
|---|---|---|
| `@` | **A** | `185.199.108.153` |
| `@` | **A** | `185.199.109.153` |
| `@` | **A** | `185.199.110.153` |
| `@` | **A** | `185.199.111.153` |
| `www` | **CNAME** | `rubenglaeser1977.github.io.` |

5. Speichern und anwenden. Die Übernahme dauert bei netcup meist etwa 10 Minuten.[^netcup-dns]

> [!NOTE]
> Das sind die Werte aus der GitHub-Dokumentation.[^gh-dns] Prüfe bei Änderungen dort die aktuellen Adressen, sie haben Vorrang. Optional gibt es dort auch vier AAAA-Einträge für IPv6.
> Meckert netcup beim CNAME-Ziel, trage es ohne Punkt am Ende ein.

### Schritt 1.4 – Testen

- `https://rubenglaeser.de` und `https://www.rubenglaeser.de` öffnen: beide zeigen die Seite mit Schloss-Symbol.
- Unterseiten funktionieren ohne `.html`, z. B. `rubenglaeser.de/grafik`.
- Ob die DNS angekommen ist, prüfst du auf [dnschecker.org](https://dnschecker.org) (Typ A für `rubenglaeser.de`).
- In GitHub unter **Settings → Pages** muss **DNS check successful** stehen.

### Was GitHub Pages nicht kann

- **Keine eigenen HTTP-Header.** Die früheren Sicherheits- und Cache-Einstellungen aus `netlify.toml` entfallen. Unkritisch für diese Seite. Die Datei `netlify.toml` hat keine Wirkung mehr und kann gelöscht werden.
- **Keine serverseitigen Umleitungen.** Dafür gibt es kleine Weiterleitungsseiten (siehe Teil 3, Kurzadresse).
- **Keine geheimen Daten und kein eigener Server.** Apps, die Daten speichern, nutzen eine Datenbank wie Supabase.

### Netlify abschalten (Aufräumen)

Wenn Netlify nicht mehr genutzt wird, räume es auf:

1. [app.netlify.com](https://app.netlify.com) → altes Projekt öffnen → **Domain management**: `rubenglaeser.de` und `www` entfernen.
2. Dasselbe Projekt: **Project configuration → General → Danger zone → Delete this project**.
3. GitHub: **Settings → Applications → Installed GitHub Apps → Netlify → Configure → Uninstall**.
4. Im Repository `netlify.toml` löschen.

Löschst du ein Netlify-Projekt, wird nichts auf GitHub gelöscht.

---

## Teil 2 – E-Mail info@rubenglaeser.de mit iCloud+

### Welche Lösung?

**Microsoft 365 Single reicht dafür leider nicht:** Seit dem 30.11.2023 können Abonnenten von Microsoft 365 Single/Personal und Family keine neuen Adressen mit eigener Domain mehr in Outlook.com anlegen.[^ms-personal]

**Einfacher und günstiger ist iCloud+:** Du hast schon einen Apple Account. Mit iCloud+ kannst du deine eigene Domain kostenlos dazunehmen, ab 0,99 € im Monat für 50 GB.[^icloud-preis]

| Was | Details |
|---|---|
| Voraussetzungen | iCloud+-Abo, Zwei-Faktor-Authentifizierung, eine @icloud.com-Adresse als Hauptadresse[^icloud-add] |
| Adressen | bis zu 3 aktive Adressen pro Person und Domain, z. B. `info@`, `ruben@`, `kontakt@`[^icloud-add] |
| Nutzung | Apple Mail, iCloud.com und **Outlook** |
| Kosten | keine Zusatzkosten zum iCloud+-Abo |

> [!TIP]
> Dein Outlook bleibt dein Mailprogramm. Das Postfach liegt bei Apple, gelesen und geschrieben wird in Outlook oder Apple Mail.

### Schritt 2.1 – iCloud+ prüfen oder buchen

1. iPhone: **Einstellungen → [dein Name] → iCloud**. Steht dort *iCloud+*, bist du fertig.
2. Falls nicht: Upgrade auf iCloud+ (50 GB).
3. Unter **Anmelden und Sicherheit** prüfen, ob die **Zwei-Faktor-Authentifizierung** aktiv ist.

### Schritt 2.2 – Domain bei iCloud hinzufügen

1. Am Mac im Browser [icloud.com/icloudplus](https://www.icloud.com/icloudplus) öffnen und anmelden.
2. **Eigene E-Mail-Domain** → **Eine Domain hinzufügen, die du besitzt**.[^icloud-add]
3. **Nur du** wählen → `rubenglaeser.de` eingeben → **Fortfahren**.
4. Frage nach vorhandenen Adressen: **Keine E-Mail-Adressen** wählen.
5. Bei *Einträge deines Domain-Registrars aktualisieren* auf **Anzeigen** klicken. Apple zeigt dir alle Einträge, darunter deinen **persönlichen TXT-Eintrag** (`apple-domain=…`). Lass das Fenster offen.

### Schritt 2.3 – E-Mail-DNS-Einträge bei netcup setzen

1. netcup **CCP → Domains → Lupe → DNS** bzw. **CloudDNS**.
2. **Alle vorhandenen MX-Einträge löschen** und einen eventuell vorhandenen alten SPF-Eintrag (`v=spf1 …`) entfernen. Es darf nur **einen** SPF-Eintrag geben.[^icloud-dns]
3. Diese Einträge anlegen (Werte immer mit der Anzeige bei iCloud abgleichen):

| Host | Typ | Priorität | Ziel |
|---|---|---|---|
| `@` | **MX** | `10` | `mx01.mail.icloud.com.` |
| `@` | **MX** | `10` | `mx02.mail.icloud.com.` |
| `@` | **TXT** | – | `apple-domain=…` *(dein persönlicher Wert von iCloud)* |
| `@` | **TXT** | – | `v=spf1 include:icloud.com ~all` |
| `sig1._domainkey` | **CNAME** | – | `sig1.dkim.rubenglaeser.de.at.icloudmailadmin.com.` |
| `_dmarc` | **TXT** | – | `v=DMARC1; p=none; rua=mailto:info@rubenglaeser.de` |

4. Speichern. Lehnt netcup den Punkt am Ende oder die Anführungszeichen ab, lass sie weg. TTL `3600`, falls gefragt.[^icloud-dns]

> [!WARNING]
> Die **A-Einträge** und den **CNAME `www`** aus Teil 1 **nicht löschen**. E-Mail (MX) und Website (A/CNAME) laufen unabhängig voneinander.

5. Ca. 10–30 Minuten warten, dann bei iCloud **Bestätigen** klicken. Den Status siehst du unter icloud.com/icloudplus → **Eigene E-Mail-Domain → Verwalten**.[^icloud-dns]

### Schritt 2.4 – Adresse info@rubenglaeser.de anlegen

1. Bei iCloud **Einrichtung abschließen** und den Anweisungen folgen.
2. Neue Adresse **info@rubenglaeser.de** anlegen, optional bis zu zwei weitere.
3. `info@rubenglaeser.de` als **Standardadresse zum Senden** wählen.[^icloud-add]

Eine Adresse mit eigener Domain kann nicht als Anmeldename für den Apple Account dienen. Du meldest dich weiter wie bisher an.

### Schritt 2.5 – Mail auf Mac, iPhone und im Web

**Apple Mail:** Funktioniert automatisch, sobald *Mail* in den iCloud-Einstellungen aktiv ist.[^icloud-use] Beim Schreiben im Feld **Von** `info@rubenglaeser.de` wählen.

**Im Browser:** [icloud.com/mail](https://www.icloud.com/mail).

**Outlook (Mac und iPhone)** braucht ein **app-spezifisches Passwort**:[^ms-icloud]

1. [account.apple.com](https://account.apple.com) → **Anmelden und Sicherheit → App-spezifische Passwörter → erstellen**, Name z. B. „Outlook“.[^apple-asp]
2. Das Passwort (Format `xxxx-xxxx-xxxx-xxxx`) kopieren.
3. Outlook für Mac: **Outlook → Einstellungen → Konten → + → Neues Konto**. Outlook auf dem iPhone: **Konto hinzufügen**.
4. Deine **@icloud.com-Adresse** eingeben (nicht info@) und das app-spezifische Passwort einfügen.
5. In den Kontoeinstellungen bei **Absender / Alias** `info@rubenglaeser.de` hinzufügen und beim Schreiben auswählen.

### Schritt 2.6 – Testen

1. Schicke von einer anderen Adresse eine Mail an `info@rubenglaeser.de` und antworte darauf.
2. Auf [mxtoolbox.com](https://mxtoolbox.com) → *MX Lookup* `rubenglaeser.de`: Dort sollten `mx01.mail.icloud.com` und `mx02.mail.icloud.com` stehen.

---

## Teil 3 – Web-Apps einpflegen

Auf der Seite **Web-Apps** werden alle Apps aus `content/web-apps.js` als Kacheln angezeigt. Mit **Ausprobieren** öffnet sich die App im App-Player (`app.html?id=…`) mit Desktop-, Tablet- und Mobil-Ansicht, Fokus-Modus und „Neuer Tab“.

### Drei Arten von Apps

| Art | Beispiel | Was du tust |
|---|---|---|
| **A – Einfache App** | Ordner mit `index.html` (+ CSS/JS), z. B. Laderechner | Ordner in `apps/` anlegen |
| **B – Gebaute App** | React/Vite-Projekt | erst bauen, dann den Inhalt von `dist/` in `apps/` legen |
| **C – Externe App** | läuft schon woanders | nur die Adresse eintragen |

### Schritt 3.1 – App-Dateien ablegen (Art A und B)

1. In GitHub: **Add file → Create new file** und als Namen `apps/mein-projekt/index.html` tippen. Nur Kleinbuchstaben, Bindestriche, keine Umlaute oder Leerzeichen.
2. Inhalt der App einfügen, **Commit changes**. Weitere Dateien (CSS, JS, Bilder) über *Add file → Upload files* in denselben Ordner.
3. Die Startdatei muss **`index.html`** heißen.
4. **Nur bei Art B (Vite/React):** In `vite.config.js` `base: "./"` setzen, `npm run build`, dann den **Inhalt** von `dist/` hochladen.

Für das gemeinsame Design bindest du in der App `<link rel="stylesheet" href="../shared.css">` ein. Es liefert Farben, die Schrift Gemunu Libre und den Dark Mode der Seite.

### Schritt 3.2 – Kachel eintragen

Öffne `content/web-apps.js` (Stift) und füge innerhalb der eckigen Klammern `[ … ]` einen Block hinzu. Am einfachsten kopierst du einen bestehenden Block und passt ihn an:

```js
  {
    id: "mein-projekt",             // eindeutiger Kurzname, gleich wie der Ordner
    titel: "Mein Projekt",
    kurz: "Ein Satz, was die App kann.",
    url: "apps/mein-projekt/",      // Art C: "https://…"
    vorschau: "assets/img/apps/mein-projekt.jpg",   // optional
    status: "Beta",                 // Live, Beta, Prototyp
    tags: ["Tag1", "Tag2"],
    jahr: "2026"
  },
```

> [!WARNING]
> **Die drei häufigsten Fehler:**
> 1. Das **Komma** am Blockende vergessen oder `};` statt `},` getippt.
> 2. Anführungszeichen nicht geschlossen.
> 3. Typografische Anführungszeichen („ “) statt gerader (`" "`).
>
> Wenn plötzlich gar keine App mehr angezeigt wird, liegt es fast immer daran.

### Schritt 3.3 – Vorschaubild (optional)

- Format **16 : 9**, z. B. 1600 × 900 px, JPG oder WebP.
- Ablegen unter `assets/img/apps/` und bei `vorschau:` eintragen.
- Ohne Bild erscheint eine Kachel im Markenstil mit den Initialen der App.

### Schritt 3.4 – Kurzadresse (z. B. rubenglaeser.de/laderechner)

GitHub Pages kennt keine Umleitungsregeln. Stattdessen legst du einen Ordner mit einer kleinen `index.html` an, die weiterleitet. Als Datei `mein-projekt/index.html` im Hauptverzeichnis:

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
<p><a href="../apps/mein-projekt/">Weiter zum Projekt</a></p>
</body>
</html>
```

Vorlage im Repository: `laderechner/index.html`.

### Schritt 3.5 – Seiten, die nur per Link erreichbar sind

Möchtest du eine Seite ohne Kachel, die nur über den Link gefunden wird (z. B. `rubenglaeser.de/wikipedia`):

1. Seite als `ordnername/index.html` anlegen.
2. In den `<head>` gehört `<meta name="robots" content="noindex,nofollow">`.
3. Keine Kachel in `web-apps.js`, keinen Link auf der Seite und keinen Eintrag in `sitemap.xml` setzen.

> [!NOTE]
> Das verbirgt die Seite nur, schützt sie aber nicht. Das Repository ist öffentlich, die Datei kann jeder sehen, der die Adresse kennt. Für Vertrauliches ist das nicht geeignet.

### Hell/Dunkel übernehmen

Apps im App-Player können auf den Design-Schalter reagieren:

```js
addEventListener("message", (e) => {
  if (e.data?.type === "theme") document.documentElement.dataset.theme = e.data.theme;
});
```

### Fehlerbehebung Apps

| Problem | Ursache und Lösung |
|---|---|
| App zeigt eine weiße Fläche | Die App nutzt absolute Pfade wie `/assets/app.js`. In relative Pfade ändern: `./assets/app.js` (bei Vite: `base: "./"`). |
| Externe App: „Verbindung abgelehnt“ | Die fremde Seite verbietet das Einbetten (`X-Frame-Options`). Dann bleibt nur „Neuer Tab“. Eigene Apps auf GitHub Pages lassen sich einbetten. |
| Kachel fehlt oder alle Kacheln weg | Syntaxfehler in `content/web-apps.js` (Komma, Anführungszeichen). |
| App braucht Login, Datenbank oder geheime Schlüssel | Nicht sicher in einer statischen Seite. Datenbank wie Supabase verwenden, öffentliche Schlüssel nur mit abgesicherter Datenbank (Row Level Security). |
| Seite zeigt noch den alten Stand | 1–2 Minuten warten, hart neu laden (<kbd>⌘</kbd> + <kbd>⇧</kbd> + <kbd>R</kbd>), im Reiter *Actions* den Build prüfen. |

---

## Teil 4 – Inhalte auf den Unterseiten pflegen

Alle Inhalte stehen in einfachen Textdateien im Ordner **`content/`**. Bilder liegen in **`assets/img/`**. Du musst kein HTML anfassen.

| Datei | Steuert |
|---|---|
| `content/site.js` | E-Mail-Adresse, Social-Media-Links (Footer) |
| `content/grafik.js` | Seite **Grafik** – Kacheln, Filter, Detailansicht. `freigestellt: true` für Motive ohne Hintergrund, `link` für einen Button |
| `content/fotografie.js` | Seite **Fotografie** – Galerie, Filter, Großansicht |
| `content/online-marketing.js` | Seite **Social Media & Online-Marketing** – Kampagnen und Anzeigen, Filter nach Kategorie |
| `content/video.js` | Seite **Video & Animation**. `video:` für eine eigene MP4 aus `assets/video/`, `link` für externe Videos |
| `content/web-apps.js` | Seite **Web-Apps** (siehe Teil 3) |
| `index.html` | Texte der Startseite (Hero, Über mich kurz, Kontakt) |
| `ueber-mich.html` | Seite **Über mich** |
| `impressum.html`, `datenschutz.html` | Rechtstexte |

### Schritt 4.1 – Bilder vorbereiten (Lightroom)

Exporteinstellungen (**Datei → Exportieren**):

| Einstellung | Grafik | Fotografie |
|---|---|---|
| Format | JPEG | JPEG |
| Farbraum | sRGB | sRGB |
| Qualität | 80 | 75–80 |
| Größe (lange Kante) | 1600–2000 px | 2000 px |
| Metadaten | Nur Copyright | Nur Copyright (entfernt GPS-Daten) |
| Ziel-Dateigröße | möglichst unter 500 KB | möglichst unter 600 KB |

**Dateinamen:** nur Kleinbuchstaben, Zahlen und Bindestriche, keine Leerzeichen, Umlaute oder ß. Beispiel: `plakat-ausbildung-2026.jpg`.

Grafiken wirken in den Kacheln am besten im Format **4 : 3** (z. B. 1600 × 1200 px). Fotos dürfen jedes Format haben.

### Schritt 4.2 – Grafik-Projekt hinzufügen

1. Bild in den Ordner `assets/img/grafik/` hochladen (*Add file → Upload files*).
2. `content/grafik.js` öffnen und einen Block anlegen:

```js
  {
    titel: "Imagekampagne Radio Dresden",
    kategorie: "Kampagne",          // wird automatisch zum Filter
    jahr: "2019",
    bild: "assets/img/grafik/radio-kampagne-01.jpg",
    alt: "Plakatmotiv mit Moderatorin am Mikrofon",
    kunde: "Radio Beispiel",
    leistung: "Konzept, Gestaltung, Druckvorstufe",
    beschreibung: "Ziel, Zielgruppe und Idee in zwei, drei Sätzen."
  },
```

3. Die **Reihenfolge** in der Datei ist die Reihenfolge auf der Seite. Neues am besten nach oben.
4. **Platzhalter entfernen:** Beispiel-Blöcke komplett löschen, von `{` bis `},`.

> [!TIP]
> Mit `kategorie` sortierst du nach Art der Arbeit (Plakat, Kampagne, Corporate Design …). Die Branche schreibst du in `kunde` oder `beschreibung`, so bleiben die Filter übersichtlich.

### Schritt 4.3 – Foto hinzufügen

1. Foto in `assets/img/fotografie/` hochladen.
2. In `content/fotografie.js` einen Block ergänzen:

```js
  {
    titel: "Abendstimmung an der Elbe",
    serie: "Landschaft",            // wird automatisch zum Filter
    ort: "Dresden",
    jahr: "2026",
    bild: "assets/img/fotografie/elbe-abend-01.jpg",
    alt: "Elbufer im Abendlicht mit Altstadtsilhouette",
    kamera: "Kamera / Objektiv (optional)",
    beschreibung: "Optionaler Text für die Großansicht."
  },
```

Das Feld `format` ("hoch", "quer", "quadrat") brauchst du nur für Platzhalter ohne Bild.

### Schritt 4.4 – Texte, Kontakt und Social Media

- **Social-Media-Links:** In `content/site.js` bei `url:` die Adresse eintragen. Leere Links werden automatisch ausgeblendet.
- **Startseite:** In `index.html` steht der Text direkt lesbar zwischen den Tags. Nur den Text zwischen `>` und `<` ändern.
- **Leistungen und Branchen** unter „Über mich“: in `index.html` jeweils ein `<li>…</li>` pro Begriff.

### Fehlerbehebung Inhalte

| Problem | Lösung |
|---|---|
| Seite Grafik/Fotografie ist plötzlich leer | Tippfehler in der `.js`-Datei (Komma, Anführungszeichen). In Safari: **Entwickler → JavaScript-Konsole einblenden** (Menü aktivieren unter *Safari → Einstellungen → Erweitert*). |
| Bild wird nicht angezeigt | Pfad und Dateiname prüfen. Groß-/Kleinschreibung zählt: `Bild.JPG` ≠ `bild.jpg`. |
| Änderung ist nicht online | Im Reiter **Actions** prüfen, ob der Build grün ist. Dann hart neu laden. |
| Seite ist gar nicht erreichbar | Zuerst in **Settings → Pages** schauen, ob *DNS check successful* steht. Dann die DNS-Einträge bei netcup prüfen. Im Dezember 2026 war die Seite wegen eines **DNSSEC**-Problems bei netcup nicht erreichbar. DNSSEC wurde deshalb deaktiviert. Aktiviere es nur wieder, wenn du es bewusst und mit passenden Einträgen neu einrichtest. |
| Etwas ist kaputt nach einer Änderung | Alten Stand über **History** zurückholen (siehe Teil 1). |

---

## Anhang A – Alle DNS-Einträge auf einen Blick

| Host | Typ | Priorität | Ziel | Zweck |
|---|---|---|---|---|
| `@` | A | – | `185.199.108.153` | Website (GitHub Pages) |
| `@` | A | – | `185.199.109.153` | Website (GitHub Pages) |
| `@` | A | – | `185.199.110.153` | Website (GitHub Pages) |
| `@` | A | – | `185.199.111.153` | Website (GitHub Pages) |
| `www` | CNAME | – | `rubenglaeser1977.github.io.` | Website (GitHub Pages) |
| `@` | MX | 10 | `mx01.mail.icloud.com.` | E-Mail-Empfang |
| `@` | MX | 10 | `mx02.mail.icloud.com.` | E-Mail-Empfang |
| `@` | TXT | – | `apple-domain=…` (von iCloud) | Domain-Bestätigung Apple |
| `@` | TXT | – | `v=spf1 include:icloud.com ~all` | SPF – Absender-Schutz |
| `sig1._domainkey` | CNAME | – | `sig1.dkim.rubenglaeser.de.at.icloudmailadmin.com.` | DKIM |
| `_dmarc` | TXT | – | `v=DMARC1; p=none; rua=mailto:info@rubenglaeser.de` | DMARC |

**Zu löschen:** netcup-Standard-Einträge für `@` und `www`, alle Netlify-Einträge (`75.2.60.5`, `*.netlify.app`), alte MX- und SPF-Einträge.

## Anhang B – Checkliste

- [x] GitHub-Konto, Repository `rubenglaeser-webseite`
- [x] GitHub Pages aktiv, Domain `rubenglaeser.de`, HTTPS erzwungen
- [x] netcup: 4 × A `@` und CNAME `www` auf GitHub Pages
- [ ] Netlify: Domain entfernt, Projekt gelöscht, GitHub-App deinstalliert, `netlify.toml` gelöscht
- [ ] iCloud+ aktiv, Zwei-Faktor-Authentifizierung an
- [ ] Domain bei icloud.com/icloudplus hinzugefügt
- [ ] netcup: 2 × MX, TXT apple-domain, SPF, DKIM, DMARC gesetzt
- [ ] Domain bei iCloud bestätigt, `info@rubenglaeser.de` als Standardadresse
- [ ] App-spezifisches Passwort erstellt, Outlook auf Mac und iPhone eingerichtet
- [ ] Test-Mail empfangen und beantwortet
- [ ] Impressum und Datenschutz final geprüft
- [ ] Platzhalter in `grafik.js` und `fotografie.js` durch echte Arbeiten ersetzt

## Quellen

[^gh-dns]: GitHub Docs – Managing a custom domain for your GitHub Pages site: <https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site>
[^ms-personal]: Microsoft Support – Personalisierte E-Mail-Adresse in Microsoft 365 (seit 30.11.2023 keine neuen Adressen): <https://support.microsoft.com/en-gb/onedrive/changes-to-microsoft-365-email-features-and-storage>
[^icloud-preis]: Apple – iCloud+ (Preise Deutschland): <https://www.apple.com/de/icloud/>
[^icloud-add]: Apple Support – Eigene Domain bei iCloud Mail hinzufügen: <https://support.apple.com/de-de/guide/icloud/mma473945269/icloud>
[^icloud-dns]: Apple Support – Set up an existing domain with iCloud Mail (DNS-Einträge): <https://support.apple.com/en-us/102374>
[^icloud-use]: Apple Support – Eigene E-Mail-Domain in iCloud Mail verwenden: <https://support.apple.com/de-de/guide/icloud/mm772b937369/icloud>
[^ms-icloud]: Microsoft Support – iCloud-E-Mail-Konto in Outlook hinzufügen: <https://support.microsoft.com/de-de/outlook/getstarted/add-or-manage-an-icloud-email-account-in-outlook>
[^apple-asp]: Apple Support – App-spezifische Passwörter: <https://support.apple.com/de-de/102654>
[^netcup-dns]: netcup Helpcenter – DNS-Einstellungen: <https://www.netcup.com/de/helpcenter/dokumentation/domain/dns-einstellungen>
[^netcup-cloud]: netcup Helpcenter – DNS-Einstellungen (CloudDNS): <https://www.netcup.com/de/helpcenter/dokumentation/domain/dns-einstellungen-cloud-dns>
