# Fehlersuche (Blatt 6, A4)

Baustein `t6-fehlersuche`. Die reparierte Fassung liegt in `notizen/fehlersuche/`. Die Fehler bauen aufeinander auf, deshalb stehen sie hier in der Reihenfolge, in der sie aufgefallen sind.

## 1. Tippfehler im Eventnamen

- **Symptom:** Beim Absenden lädt die Seite neu, und an der Adresse hängt ein `?`. In der Konsole steht nichts.
- **Ursache:** `addEventListener("sumbit", …)`. Ein Event mit diesem Namen gibt es nicht, der Listener wird also nie aufgerufen, und das Formular schickt sich ganz normal ab.
- **Fix:** `"submit"`.

## 2. Falsche ID beim Eingabefeld

- **Symptom:** `Uncaught TypeError: Cannot read properties of null (reading 'value')` in der Zeile mit `eingabe.value`.
- **Ursache:** `querySelector("#eingabe")`, das Feld heißt im HTML aber `id="halt"`. `querySelector` gibt dann `null` zurück, und der Fehler kommt erst beim Zugriff auf `.value`, nicht schon beim Suchen.
- **Fix:** `querySelector("#halt")`.

## 3. Großbuchstabe in der ID der Liste

- **Symptom:** `Uncaught TypeError: Cannot read properties of null (reading 'appendChild')`. Der Zähler ändert sich nicht, weil das Script vorher abbricht.
- **Ursache:** `querySelector("#Liste")`, im HTML steht `id="liste"`. IDs unterscheiden Groß- und Kleinschreibung.
- **Fix:** `querySelector("#liste")`.

## 4. Tippfehler bei `length`

- **Symptom:** Der Eintrag erscheint, aber der Zähler zeigt „undefined Haltestellen“. Keine Fehlermeldung.
- **Ursache:** `haltestellen.lenght`. Eine Eigenschaft, die es nicht gibt, ist in JavaScript einfach `undefined` und kein Fehler.
- **Fix:** `haltestellen.length`.

## 5. Zuweisung statt Vergleich

- **Symptom:** Drei Leerzeichen lassen sich als Haltestelle hinzufügen, in der Liste steht dann ein leerer Eintrag und der Zähler geht hoch. Keine Fehlermeldung.
- **Ursache:** `if (name.length = 0)` ist eine Zuweisung, kein Vergleich. Der Ausdruck hat den Wert `0`, der ist falsy, also wird nie abgebrochen. `minlength="3"` im HTML hilft nicht, weil drei Leerzeichen auch drei Zeichen sind und erst `trim()` sie entfernt.
- **Fix:** `if (name.length === 0)`.

## Was mir aufgefallen ist

- Zwei Fehler melden sich in der Konsole (2 und 3), drei nur im Verhalten (1, 4, 5). Die README des Bausteins sagt das auch so, der Hinweis auf der Seite selbst spricht von vier in der Konsole, das stimmt nicht.
- Bei den unsichtbaren Fehlern hat ein `console.log(name, name.length)` vor dem `if` bzw. ein Breakpoint auf dem `push` am meisten gebracht.
