# Cocktail-Finder

Der Cocktail-Finder zeigt dir, welche Cocktails du mit den Zutaten mixen kannst, die du gerade zu Hause hast, auch mit mehreren Zutaten gleichzeitig. Dazu gibt es jeden Tag einen Cocktail des Tages, der für alle Besucher derselbe ist.

**Live:** <https://max-guenther.github.io/Web-Engineering/>
**Team:** Max Günther, Simon Schneider

![Startseite des Cocktail-Finders mit dem Cocktail des Tages](docs/screenshot.png)

## Was die App kann

- Cocktails nach Zutaten finden, die man zu Hause hat (auch mehrere gleichzeitig), aus allen 441 Cocktails von TheCocktailDB
- Zu jedem Treffer Bild und aufklappbares Rezept
- Filtern nach alkoholisch/alkoholfrei und höchstens x Zutaten, sortieren nach Name oder Anzahl der Zutaten
- Cocktail des Tages auf der Startseite, für alle Besucher am selben Tag derselbe
- Merkt sich Zutaten und Filter über den Reload
- Läuft auf dem Handy wie am Desktop und hat einen Dark Mode

## Warum diese Idee

Fünf Ideen standen zur Auswahl, genommen haben wir den Cocktail-Finder: Die Zutatensuche ist von Natur aus ein Formular, und weil die API sie mit dem Test-Key nicht kann, müssen wir das Filtern selbst lösen.

- **Erdbeben-Radar:** Außer Mindeststärke und Zeitraum gibt es nichts einzugeben, ein Formular mit Validierung wäre also nur aufgesetzt.
- **Mini-Pokédex:** Die Listen-Anfrage liefert nur Name und Link, für Bild und Typ bräuchte jedes der 151 Pokémon eine eigene Anfrage, also 152 Requests beim Start.
- **Serien-Watchlist:** Der Kern der App ist die eigene Liste im `localStorage`, und die `summary`-Texte von TVmaze enthalten HTML, das wir erst gegen XSS absichern müssten.
- **Raketenstart-Countdown:** Ohne Key erlaubt Launch Library 2 nur 15 Anfragen pro Stunde, die sind beim Entwickeln mit Live Server nach ein paar Reloads weg.

## Datenquelle

[TheCocktailDB](https://www.thecocktaildb.com/api.php) mit dem öffentlichen Test-Key `1`.

Der Zutaten-Filter (`filter.php?i=`) liefert mit dem Test-Key nur einen Treffer. Deshalb lädt die App alle Cocktails über `search.php?f=a` bis `z` und `0` bis `9` (rund 440 Stück mit allen Zutaten) und filtert sie im Browser. Genutzt werden vor allem `strDrink`, `strDrinkThumb`, `strAlcoholic`, `strCategory`, `strIngredient1–15`, `strMeasure1–15` und `strInstructionsDE`.

Vor dem Einbauen geprüft (mit `curl` und im Browser):

1. **Key:** Ja, aber der Test-Key `1` ist öffentlich und für Entwicklung und Lernprojekte gedacht. Nur wer eine App im App Store veröffentlicht, braucht den Premium-Key. Geheim ist hier also nichts.
2. **Anfragen pro Stunde:** Die Doku nennt kein festes Limit. Wir brauchen 36 Anfragen pro Besucher und Tag, danach kommt alles aus dem Cache.
3. **CORS:** Erlaubt, die Antwort hat `access-control-allow-origin: *`.
4. **Die drei wichtigsten Felder:** `strDrink` (Name), `strIngredient1–15` (zum Suchen) und `strAlcoholic` (für den Filter).

## Lokal starten

```bash
npm install     # einmalig, holt Vite und Tailwind
npm run dev     # Dev-Server auf http://localhost:5173
npm run build   # fertige Seite nach dist/
npm run preview # dist/ lokal ansehen
npm run server  # Mini-Server mit /api/cocktails auf Port 3000 (Bonus Blatt 5)
```

Live Server reicht nicht mehr, weil die Tailwind-Klassen erst durch Vite zu CSS werden.

Online geht die Seite automatisch: Bei jedem Push auf `main` baut eine GitHub Action (`.github/workflows/deploy.yml`) das Projekt und veröffentlicht `dist/` auf GitHub Pages.

## Technik

- **Mehrere HTML-Seiten statt Single-Page:** Start, Finder und Über haben unterschiedliche Aufgaben, und jede Seite bekommt so einen eigenen Titel und eine eigene URL.
- **Formular mit JavaScript:** `finder.js` fängt das Absenden ab, prüft selbst und zeigt die Treffer ohne Reload. Ohne JavaScript bleibt es ein normales `GET`-Formular, und `finder.html?zutaten=gin` (wie in der `SearchAction`) funktioniert auch als Link.
- **Ein Zustand, eine Zeichenfunktion:** Alles, was der Finder anzeigt, steht in `zustand`. Jede Aktion geht über `setze()`, das speichert und `zeichne()` aufruft. Nur `zeichne()` ändert den DOM.
- **Daten laden (`daten.js`):** 36 Anfragen gleichzeitig mit `Promise.all`, jede prüft `res.ok`. Die Antwort wird auf die Felder reduziert, die wir brauchen, und einen Tag lang im `localStorage` gehalten. Finder und Startseite teilen sich die Datei.
- **Cocktail des Tages (`tag.js`):** Tage seit 1970 modulo Anzahl der Cocktails. Dadurch sieht jeder am selben Tag denselben Cocktail, ohne Server.
- **Suche im Browser statt per API:** `filter.php?i=` liefert mit dem Test-Key nur einen Treffer, also laden wir alle Cocktails und filtern selbst (siehe Datenquelle).
- **`robots.txt`, `sitemap.xml`, `llms.txt` und JSON-LD:** Damit Suchmaschinen und KI-Crawler wissen, welche Seiten es gibt und worum es geht.

## Sicherheit

1. **Keine Geheimnisse:** Code und `git log --all -p` nach `key`, `secret`, `token`, `VITE_` durchsucht, nichts gefunden. `.env` steht in der `.gitignore`, der Test-Key `1` ist öffentlich.
2. **Fremde Daten als Text:** Kein `innerHTML` im Projekt (`grep`), nur `textContent`. `<img src=x onerror=alert(1)>` in Feld, URL und `localStorage` getestet: kein Fenster.
3. **Eingaben prüfen:** Leer, über 100 Zeichen, Sonderzeichen, Zutat unter 3 Buchstaben, über 10 Zutaten und Zahl außerhalb 2–15 geben je eine eigene Meldung.
4. **HTTPS live:** Live-URL ist `https://`, `http://` wird mit 301 umgeleitet (`curl -I`). Alle externen Links sind `https://`.
5. **GitHub gehärtet:** 2FA an, Dependabot und Secret Scanning mit Push Protection im Repo aktiviert, `npm audit` meldet 0 Lücken.
6. **Saubere Fehler:** Kurze Meldungen ohne technische Details, der Mini-Server schickt bei 404 nur einen Satz.

## KI-Log

| Werkzeug | Wofür ich es benutzt habe |
| --- | --- |
| Claude | Ideenfindung: mir fünf Projektideen mit passender öffentlicher API vorschlagen lassen (Blatt 1, Teil B) |
| Claude | Die vorgeschlagenen APIs antesten lassen, ob sie ohne Key und direkt aus dem Browser funktionieren |
| Claude | Blatt 2: HTML auf Semantik prüfen lassen und Lighthouse-Meldungen erklären lassen |
| Claude | Blatt 2: Gramatik und Rechtschreibungsprüfung |
| Claude | Blatt 3: Gramatik und Rechtschreibungsprüfung |
| Claude | Blatt 4: Gramatik und Rechtschreibungsprüfung, Fehler mit Node 18 erklären lassen |
| Claude | Blatt 5: 404er der Live-Seite erklären lassen, GitHub Action fürs Deployment erklären lassen |
| Claude | Blatt 6: Eingaben mit kaputten Werten durchtesten lassen, Sicherheits-Check nach der Checkliste |
| Claude | Blatt 7: Fehlerfall und Cache im Browser durchgetestet |
| Claude | Blatt 8: Spec gegenlesen lassen, Diff mit der Review-Checkliste durchgegangen |


**Ein Fall, in dem KI geholfen hat:** Bevor ich mich auf den Cocktail-Finder festgelegt habe, habe ich die API gründlich testen lassen. Dabei kam heraus, dass `filter.php?i=Gin` mit dem Test-Key immer nur einen einzigen Cocktail liefert. Daraufhin habe ich das Konzept umgestellt: Alle Cocktails werden über `search.php?f=` geladen und im Browser gefiltert. Dadurch geht jetzt sogar die Suche nach mehreren Zutaten.

**Ein Fall, in dem KI falsch lag:** In der ersten Ideenliste stand beim Cocktail-Finder, der Zutaten-Filter liefere Name, Bild und ID und könne nur eine Zutat auf einmal. Das klang plausibel, stimmte aber nicht: Beim genaueren Nachtesten kam pro Zutat immer nur ein Treffer zurück. Seitdem verlasse ich mich bei API-Aussagen nicht auf die Beschreibung, sondern rufe die URL selbst auf und schaue mir die Antwort an.

**Blatt 6, geholfen:** Ich habe mir Fälle aufzählen lassen, die das Laden aus dem `localStorage` kaputt machen (kaputtes JSON, alte Version, falsche Typen, HTML in einer Zutat), und alle im Browser durchprobiert. Der Finder fällt jetzt jedes Mal auf die Standardwerte zurück.

**Blatt 6, falsch gelegen:** Die KI hat die Zutatensuche mit `includes()` gebaut. Beim Testen fand „gin“ den alkoholfreien Shirley Temple, weil „gin“ in „Ginger Ale“ steckt. Jetzt wird auf ganze Wörter geprüft, auch im Mini-Server, wo der Fehler seit Blatt 5 drin war.

## Übungsblätter

Was die Blätter ausdrücklich in der README sehen wollen, steht hier, nach Blatt sortiert.

### Blatt 1 · Setup und erster Start

Projektname und Team stehen oben, die Begründung der verworfenen Ideen unter „Warum diese Idee“.

### Blatt 2 · Das Gerüst

- Drei Seiten (`index.html`, `finder.html`, `ueber.html`), jede mit `header`/`nav`, `main`, `footer` und genau einem `h1`
- Suchformular in `finder.html`: Pflichtfeld mit `minlength` und `pattern`, dazu Radio-Buttons, Zahlenfeld und Auswahlliste, ohne JavaScript
- Lighthouse Accessibility: 100 auf allen drei Seiten
- `robots.txt` und `sitemap.xml` im Wurzelverzeichnis

**Bonus, maschinenlesbar:** Im `head` der Startseite stehen zwei JSON-LD-Blöcke: `WebSite` mit `SearchAction` für die Seite selbst und `Recipe` für den Cocktail des Tages. Dazu liegt ein `llms.txt` im Wurzelverzeichnis.

Den ersten Test mit nur dem `WebSite`-Block hat der Rich Results Test mit „Keine Elemente erkannt“ beantwortet. Das JSON-LD war gültig, aber Google zeigt für `WebSite` kein Rich Result mehr an. Mit dem `Recipe`-Block erkennt der Test ein gültiges Element. Die 14 nicht kritischen Hinweise betreffen optionale Felder wie Bewertung, Zubereitungszeit und Video.

![Rich Results Test: 1 gültiges Element erkannt (Rezepte)](docs/rich-results.png)

**Verständnisfragen**

1. *Warum `<button>` statt `<div onclick="…">`?* Ein `button` ist von selbst per Tab erreichbar und löst mit Enter und Leertaste aus, ein `div` bekommt weder Fokus noch Tastenereignisse. Außerdem sagt der Screenreader „Schaltfläche“ an, bei einem `div` hört man nur den Text und weiß nicht, dass man darauf klicken kann.
2. *Wofür ist `name` da?* `name` ist der Schlüssel, unter dem der Wert beim Absenden übertragen wird, bei uns `?zutaten=Gin`. Fehlt es, wird das Feld ohne jede Fehlermeldung einfach nicht mitgeschickt. Bei Radio-Buttons sorgt der gleiche `name` außerdem dafür, dass nur einer ausgewählt sein kann.
3. *Zwei `h1` auf einer Seite: wen stört das?* Screenreader-Nutzer, die sich über die Überschriften einen Überblick verschaffen: Zwei `h1` sind zwei Hauptthemen, und man weiß nicht, worum es auf der Seite geht. Suchmaschinen stört es auch, weil das `h1` ein starkes Signal für das Thema ist. Der Browser zeigt beides problemlos an, sichtbar geht also nichts kaputt.

### Blatt 3 · Eigenes CSS

- Ein Stylesheet für alle drei Seiten. Farben, Abstände, Radius und die drei Schriftgrößen stehen als Variablen in `:root`, ändert man `--akzent`, ändern sich Navigation, Überschriften, Button, Badge und Fokusrahmen mit.
- Navigation mit `:hover` und einem gestalteten `:focus-visible`-Rahmen, die aktuelle Seite ist über `aria-current` hervorgehoben.
- Abschnitte als Karten mit `padding`, `border-radius` und `gap`, Textbreite auf `65ch` begrenzt. Bei 360 px scrollt nichts seitlich.
- Der Header klebt oben (`position: sticky`), das Badge „Heute“ sitzt in der Ecke der Karte vom Cocktail des Tages (`relative` an der Karte, `absolute` am Badge).

**Kollision:** `nav a` setzt die Linkfarbe auf `--text`, `nav a[aria-current="page"]` setzt sie für die aktuelle Seite auf `--bg` (helle Schrift auf der Akzentfläche).
In den DevTools ist beim aktiven Link das `color` von `nav a` durchgestrichen. Es gewinnt `nav a[aria-current="page"]` mit Spezifität (0,1,2) gegen (0,0,2).
Der Attributselektor zählt wie eine Klasse in der mittleren Spalte, deshalb würde die Regel auch gewinnen, wenn sie weiter oben stünde.

**Bonus, Dark Mode:** `@media (prefers-color-scheme: dark)` überschreibt nur die Farbvariablen in `:root`, der Rest des Stylesheets bleibt gleich.

**Verständnisfragen**

1. *`nav a { color: grey }` gegen `.aktiv { color: blue }`?* Blau gewinnt. `.aktiv` hat (0,1,0), `nav a` nur (0,0,2), und verglichen wird von links nach rechts: Eine Klasse schlägt beliebig viele Elementselektoren. Die Reihenfolge im Stylesheet spielt erst bei gleicher Spezifität eine Rolle.
2. *Warum `rem` statt `px`?* `rem` richtet sich nach der Schriftgröße des Wurzelelements, und die kann man im Browser einstellen. Wer schlecht sieht und dort 20 statt 16 px einstellt, bekommt mit `rem` überall größere Schrift, mit `px` bleibt sie fest.
3. *`z-index: 999` wirkt nicht?* Vermutlich ist das Element nicht positioniert: `z-index` greift nur bei `position` ungleich `static` (oder bei Flex- und Grid-Kindern). Der zweite häufige Grund ist ein Elternelement, das einen eigenen Stapelkontext mit niedrigerem `z-index` bildet. Dann zählt die 999 nur innerhalb dieses Elternelements.

### Blatt 4 · Layout mit Flexbox und Grid

- Der `main` verwendet Grid. Ab 768 px und 1280 px bekommt der Inhaltsbereich mehr Breite und Abstand, bleibt aber bewusst einspaltig, weil das für Text und Formulare übersichtlicher ist. Navigation, Formular, Radio-Auswahl und Footer nutzen Flexbox.
- Die Karte „Cocktail des Tages“ auf der Startseite ist auf Tailwind umgestellt, der Rest bleibt eigenes CSS. Die Farben kommen weiter aus unseren Variablen (`bg-(--akzent)`), deshalb funktioniert der Dark Mode auch in der Karte. Tailwind ist ohne Preflight eingebunden, weil dessen Reset sonst auf allen Seiten z. B. die Listenpunkte entfernt hätte.
- Navigation, Footer und Abschnittskarten werden auf allen Seiten konsistent gestaltet. Die gemeinsamen Werte stehen zentral in `style.css`: Der Abstand heißt `--abstand`, der Radius `--radius` und die Farben heißen `--bg`, `--text`, `--akzent`, `--flaeche` und `--rand`. `nav` und `footer` kommen auf `index.html`, `finder.html` und `ueber.html` vor, `main section` wird auf den Inhaltsseiten mehrfach als Karte verwendet.
- Das Projekt läuft jetzt mit npm und Vite. `npm run build` baut alle drei Seiten nach `dist/`, `node_modules/` und `dist/` stehen in der `.gitignore`. `robots.txt`, `sitemap.xml` und `llms.txt` liegen in `public/`, Vite kopiert sie unverändert nach `dist/`.

**Eigenes CSS gegen Tailwind** (Karte und Badge, vorher in `style.css`):

| Vorher (eigenes CSS) | Tailwind |
| --- | --- |
| `position: relative` / `absolute` | `relative` / `absolute` |
| `padding: var(--abstand)` (1rem) | `p-4` |
| `top` und `right: var(--abstand)` | `top-4 right-4` |
| `border-radius: var(--radius)` (12px) | `rounded-xl` |
| `background: var(--bg)` | `bg-(--bg)` |
| `color: var(--bg)` | `text-(--bg)` |
| `padding: .125rem .625rem` | `py-0.5 px-2.5` |
| `font-size: var(--schrift-klein)` mit Zeilenhöhe 1.5 | `text-sm/normal` |
| `font-weight: 700` | `font-bold` |
| `padding-right: 4.5rem` am `h3` | `pr-18` |
| `margin-bottom: 0` am letzten Absatz | `mb-0` |

Eine Tailwind-Stufe ist `0.25rem`, `p-4` sind also 1rem. Die Karte sieht vorher und nachher gleich aus, das habe ich mit Screenshots bei 360 und 1280 px verglichen.

**Bonus, Vite mit Tailwind-Build:** Statt Play CDN baut das Tailwind-Plugin für Vite das CSS. In `dist/assets/` liegt danach eine einzige CSS-Datei mit 4,1 kB (1,5 kB gzip), davon sind nur rund 1,4 kB Tailwind. Sie bleibt so klein, weil Tailwind beim Build die Dateien des Projekts nach Klassennamen durchsucht und nur für die gefundenen Klassen CSS erzeugt. Die anderen tausenden Klassen existieren nur als Möglichkeit. Weil Tailwind dabei nur nach Wörtern sucht, landen auch `static` und `sticky` in der Datei: Die beiden Wörter stehen in dieser README.

Tailwind ist auf 4.1 festgelegt, weil die Versionen ab 4.2 Node 20 voraussetzen und bei uns noch Node 18 läuft.

**Verständnisfragen**

1. *Was bedeutet die Einheit `fr` in `grid-template-columns: 1fr 3fr`?* `fr` steht für fraction. Der verfügbare Platz wird dabei entsprechend den angegebenen Anteilen aufgeteilt. In diesem Beispiel wird er in vier gleich große Teile geteilt. Die erste Spalte erhält ein Viertel und die zweite drei Viertel des verfügbaren Platzes.
2. *Was macht `npm run build` mit dem Projektordner?* Es startet `vite build` aus den `scripts` in `package.json`. Vite liest die drei HTML-Seiten, bündelt CSS und JavaScript, lässt Tailwind nur die benutzten Klassen erzeugen, minifiziert alles und hängt einen Hash an die Dateinamen (`app-CVLrnnRM.css`), damit der Browser nach einer Änderung nicht die alte Version aus dem Cache nimmt. Das Ergebnis steht in `dist/`. Auf den Server kommt nur `dist/`: `node_modules/`, `package.json` und die Quelldateien braucht der Browser nicht, und `node_modules/` allein ist schon viel größer als die ganze Seite.
3. *Warum `node_modules/` nicht ins Repo, `package-lock.json` aber schon?* `node_modules/` lässt sich mit `npm install` jederzeit neu erzeugen, ist groß und enthält teilweise Dateien für das jeweilige Betriebssystem, bei Tailwind zum Beispiel ein eigenes Programm für Linux. `package-lock.json` hält fest, welche Version jedes Pakets genau installiert wurde. Ohne die Datei würde `"^6.0.0"` bei Simon vielleicht eine andere Vite-Version installieren als bei mir.

### Blatt 5 · Online gehen

- Die Seite läuft unter <https://max-guenther.github.io/Web-Engineering/>. Weil wir mit Vite bauen, veröffentlicht eine GitHub Action bei jedem Push den Inhalt von `dist/`, nicht den Projektordner.
- Network-Tab der Live-Seite nach dem Neuladen: Alle Requests der drei Seiten kommen mit 200 zurück.
- Im Repo stehen keine Geheimnisse. Ich habe Arbeitskopie und Git-Historie nach `key`, `token`, `secret`, `password` und typischen Key-Formaten durchsucht. Der einzige Schlüssel im Projekt ist der Test-Key `1` von TheCocktailDB, der öffentlich in deren Doku steht. `.env` steht in der `.gitignore`, falls später doch ein geheimer Key dazukommt.

**Lokal gegen live:** Bevor die Action eingerichtet war, hat GitHub Pages einfach den Branch `main` ausgeliefert, also die Quelldateien statt des Builds.

1. Die Karte „Cocktail des Tages“ war live ungestylt, das Badge stand als normaler Text über dem Namen. Lokal macht Vite aus den Tailwind-Klassen CSS, live wurde `style.css` roh ausgeliefert und die Imports `tailwindcss/theme.css` und `utilities.css` liefen auf 404.
2. `robots.txt`, `sitemap.xml` und `llms.txt` gaben live 404. Sie liegen seit Blatt 4 in `public/`, und erst der Build kopiert sie nach oben in `dist/`.
3. `/favicon.ico` gab 404, und zwar an der Domain-Wurzel `max-guenther.github.io/favicon.ico`, nicht in unserem Repo-Ordner. Lokal fällt so etwas nicht auf, weil dort die Domain-Wurzel `localhost:5173/` und der Projektordner dasselbe sind. Jetzt gibt jede Seite mit `<link rel="icon">` ein eigenes Favicon an. Dazu baut Vite mit `base: "./"`, damit alle Pfade relativ bleiben und unter `/Web-Engineering/` stimmen.

**Bonus, eigener Server:** `server/server.js` ist der Mini-Server aus dem Baustein mit einer eigenen Route `/api/cocktails`, die nach `?zutat=` und `?alkohol=alkoholisch|alkoholfrei` filtert, zum Beispiel `/api/cocktails?zutat=lime&alkohol=alkoholfrei`.
Ein eigener Server ist nötig, sobald etwas geheim bleiben muss (ein API-Key, eine Datenbank, Passwörter) oder Daten von allen Besuchern gespeichert werden sollen. Für unsere Seite reicht GitHub Pages, weil TheCocktailDB ohne geheimen Key direkt aus dem Browser abgefragt werden kann und GitHub nur fertige Dateien ausliefern muss.

**Verständnisfragen**

1. *200, 404, 500 und wer ist schuld?* 200 heißt, die Anfrage hat geklappt. 404 heißt, unter dieser Adresse gibt es nichts: Meist ist der Client schuld, also ein falscher Pfad im HTML oder ein Tippfehler in der URL. Deshalb beginnen alle 4xx-Codes mit 4. 500 heißt, der Server ist beim Bearbeiten abgestürzt oder hat einen Fehler im eigenen Code. Da ist der Server schuld, und der Client kann durch neues Laden nichts ändern.
2. *Lokal geht es, live nicht: drei Ursachen?*
   - Absolute Pfade wie `/style.css` zeigen live auf die Domain-Wurzel statt in den Repo-Ordner. Prüfen: Network-Tab, bei der roten Zeile die angefragte URL ansehen.
   - Groß- und Kleinschreibung: `Logo.png` gegen `logo.png` ist unter Windows und macOS dasselbe, auf dem Server nicht. Prüfen: Dateinamen im Repo auf GitHub mit dem Pfad im HTML vergleichen.
   - Es wurde der falsche Stand ausgeliefert, zum Beispiel der Quellordner statt `dist/`, oder der Push ist noch nicht durch. Prüfen: Im Actions-Tab nachsehen, ob der letzte Lauf grün ist, und im Browser per Quelltext ansehen, ob die Dateinamen den Hash aus dem Build haben.
3. *Datei, lokaler Server, Hosting?* Eine Datei öffnet der Browser direkt von der Festplatte (`file:///…`). Da läuft kein HTTP, und manches wie Module oder `fetch` auf lokale Dateien geht dann nicht. Ein lokaler Server (`npm run dev`, Live Server) liefert die Dateien per HTTP aus, aber nur auf dem eigenen Rechner unter `localhost`. Hosting ist ein Server im Internet, der immer läuft und unter einer öffentlichen Adresse für alle erreichbar ist, bei uns GitHub Pages.

### Blatt 6 · Interaktiv und sicher

- `app.js` und `finder.js` laufen als `type="module"` (wie `defer`), in der Konsole steht „app.js läuft“.
- Das Suchformular lädt nicht neu: `preventDefault()`, Eingabe prüfen, Zutaten per `textContent` als Liste anzeigen.
- An einem Zustand hängen Zutatenliste mit Zähler, Trefferliste mit Zähler und Filter. Nach dem Entfernen (×) passt alles zusammen. Bis die API kommt, sind es acht Beispiel-Cocktails.
- Fehlersuche: [notizen/fehlersuche.md](notizen/fehlersuche.md), reparierte Seite in `notizen/fehlersuche/`.
- KI-Log und Sicherheit: siehe oben.

**Bonus, localStorage:** Zutaten und Filter werden gespeichert und beim Start gelesen. Damit alte oder kaputte Daten nichts zerschießen, hat der Eintrag eine Versionsnummer, `JSON.parse` steht im `try/catch` und jeder Wert wird geprüft. Was nicht passt, wird durch den Standard ersetzt.

**Verständnisfragen**

1. *`textContent` gegen `innerHTML`?* `textContent` setzt reinen Text, `innerHTML` wird als HTML gelesen. Steht in fremden Daten `<img src=x onerror=…>`, läuft der Code mit allen Rechten der Seite (XSS).
2. *`event.preventDefault()` beim `submit`?* Verhindert das Absenden und den Reload. Ohne lädt die Seite neu, und alles, was JavaScript angezeigt hat, ist weg.
3. *Warum `defer`?* Ohne läuft das Script im `head` sofort, bevor der `body` da ist, und `querySelector` gibt `null`. Mit `defer` läuft es erst, wenn das HTML fertig gelesen ist.
4. *Frontend-Prüfung keine Sicherheit?* Den Knopf kann man in den DevTools wieder einblenden oder die Anfrage selbst mit `fetch` schicken. Ob jemand löschen darf, muss der Server bei jeder Anfrage prüfen.
5. *XSS und SQL-Injection?* Bei beiden werden Daten als Befehl ausgeführt. Schutz: Daten und Befehle trennen, also `textContent` und SQL-Platzhalter.
6. *Vorfälle Oktober 2026?* Hochschulservicezentrum BW: Schadsoftware, viele Hochschulen inkl. DHBW offline, wahrscheinlich Daten abgeflossen. Schutz: 2FA und schnelle Updates. LiteLLM 1.107.0: Release über gestohlene GitHub-Tokens, die Version hat Keys geklaut. Schutz: Tokens mit minimalen Rechten und Ablaufdatum.

### Blatt 7 · Echte Daten

- Die vier Fragen zur API stehen unter „Datenquelle“.
- `daten.js` holt die Daten mit `async`/`await`, prüft `res.ok` und wirft sonst einen Fehler, `finder.js` fängt ihn mit `try`/`catch`.
- Alle vier Fälle sind sichtbar, im Finder wie auf der Startseite:

| Fall | Was man sieht | Vorführen |
| --- | --- | --- |
| lädt | „Lade Cocktails …“ | DevTools → Application → `cocktail-finder-daten` löschen, Network auf „Slow 3G“ |
| Daten da | Trefferliste mit Bild und Rezept | z. B. `lemon juice, grenadine` |
| nichts gefunden | „Kein Cocktail passt. Entferne eine Zutat …“ | z. B. `Blabla` |
| Fehler | „Die Cocktail-Datenbank ist gerade nicht erreichbar …“ und „Erneut versuchen“ | Cache löschen, Network auf „Offline“ |

Mit einem absichtlich falschen Pfad (`gibtsnicht.php`) kommt 404 und dieselbe Fehlermeldung, die Details stehen nur in der Konsole.

**Bibliothek: Chart.js** (Stand 30.11.2026): 16,7 Mio. Downloads pro Woche, Version 4.6.2 vom 23.11.2026, 207 kB (71 kB gzip) laut bundlephobia, MIT-Lizenz. **Nein, brauchen wir nicht.** Gepflegt und verbreitet ist sie, aber wir haben keine Zahlen, die man sinnvoll als Diagramm zeigen könnte, und 71 kB wären mehr als zehnmal so viel wie unser ganzes JavaScript.

**Bonus, Caching:** Die Cocktails liegen einen Tag lang im `localStorage`. Vorher: 36 Anfragen bei jedem Seitenaufruf, also auch beim Wechsel zwischen Start und Finder. Nachher: 36 beim ersten Besuch, danach 0 bis zum nächsten Tag. Im Network-Tab nachgezählt.

**Verständnisfragen**

1. *Warum wirft `fetch` bei 404 keinen Fehler?* Für `fetch` ist die Anfrage gelungen, sobald eine Antwort vom Server kommt, egal mit welchem Status. Fehler gibt es nur, wenn gar keine Antwort kommt (offline, CORS). Deshalb prüfen wir `res.ok` und werfen selbst einen Fehler.
2. *CORS in drei Sätzen?* Der Browser blockiert, wenn eine Seite per JavaScript Daten von einer anderen Domain lesen will, die das nicht erlaubt. Das schützt die Nutzer, damit eine fremde Seite nicht mit ihren Cookies z. B. ihr Mailpostfach ausliest. Helfen kann nur der Server mit `Access-Control-Allow-Origin` oder ein eigener Server dazwischen.
3. *Was heißt asynchron?* Die Anfrage läuft im Hintergrund, und der Code macht weiter, bis die Antwort da ist. Wäre `fetch` synchron, würde die ganze Seite einfrieren, bis alle 36 Antworten da sind, man könnte nicht scrollen, tippen oder klicken.

### Blatt 8 · Feinschliff und Abgabe

- Spec: [specs/api-anbindung.md](specs/api-anbindung.md), das Feature ist die Anbindung an die echte API.
- Regeln für die KI: [AGENTS.md](AGENTS.md), mit den Korrekturen, die wir wirklich machen mussten.
- Review: Den Diff haben wir mit der Checkliste aus `t8-review-checkliste` durchgesehen. Rausgeflogen sind dabei die Beispieldaten in `finder.js` und der Hinweis darauf in `finder.html`.

**Mindestanforderungen**

- [x] Mehrere Seiten mit Navigation: Start, Finder, Über
- [x] Semantisches HTML, Formular mit Validierung: Finder, Prüfung in `finder.js`
- [x] Responsive, drei wiederverwendete Komponenten: Navigation, Abschnittskarten, Footer (siehe Blatt 4)
- [x] JavaScript ohne Reload: Finder (Blatt 6)
- [x] Daten aus einer öffentlichen API, Fehlerfall sichtbar: TheCocktailDB (Blatt 7)
- [x] Deployed: <https://max-guenther.github.io/Web-Engineering/>
- [x] README mit KI-Log

**Bonus:** Sauberer Vite-Build mit Deployment-Action (`.github/workflows/deploy.yml`, siehe Blatt 5) und der eigene Node-Server in `server/`.

**Plan B ohne WLAN:**

![Finder mit der Suche nach lemon juice und grenadine](docs/finder.png)

**Verständnisfragen**

1. *Wo steht der Zustand, wer darf ihn ändern?* In `finder.js` im Objekt `zustand`. Ändern darf ihn nur `setze()`, das danach speichert und `zeichne()` aufruft.
2. *Warum diese API, was, wenn sie ausfällt?* Kostenlos, ohne geheimen Key, CORS erlaubt und mit deutschen Anleitungen. Fällt sie aus, zeigt die Seite eine Meldung mit „Erneut versuchen“, und wer schon da war, hat die Daten noch einen Tag im Cache.
3. *Als Nächstes, und was anders?* Als Nächstes Favoriten und deutsche Zutatennamen. Anders: früher mit npm und Vite anfangen und Suchen gleich mit mehreren Beispielen testen, statt nur mit einem.
