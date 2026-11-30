# Regeln für KI-Agenten in diesem Projekt

Was hier steht, haben wir mindestens einmal korrigieren müssen.

## Sprache und Stil
- Texte, Kommentare und README auf Deutsch, kurz, ohne Emojis. Kommentare erklären das Warum, nicht jede Zeile.
- Kein Framework, kein TypeScript, keine neue Abhängigkeit ohne Rückfrage. Es bleibt bei HTML, CSS, Tailwind, Vite und reinem JavaScript.
- Tailwind bleibt auf `~4.1`. Ab 4.2 braucht es Node 20, bei uns läuft Node 18.

## Code
- Alles von Nutzern, aus der URL, aus dem `localStorage` oder von der API kommt per `textContent` in den DOM, nie per `innerHTML`.
- Der Finder hat einen Zustand und eine Zeichenfunktion. Ereignisse ändern nur den Zustand über `setze()`, den DOM fasst nur `zeichne()` an.
- Jeder `fetch` prüft `res.ok` und hat einen sichtbaren Lade-, Leer- und Fehlerzustand.
- Pfade immer relativ (`style.css`, nicht `/style.css`), die Seite liegt live unter `/Web-Engineering/`.

## Prüfen
- Aussagen über die API nie glauben, sondern die URL aufrufen. Die Zutatensuche `filter.php?i=` sah laut erster KI-Antwort brauchbar aus, liefert mit dem Test-Key aber nur einen Treffer.
- Suchen mit mehreren Eingaben testen, nicht nur mit einem Beispiel. „gin“ fand über `includes()` auch „Ginger Ale“, aufgefallen ist es erst beim zweiten Wort.
- Vor dem Abgeben `npm run build` laufen lassen und die Seite im Browser ohne Fehler in der Konsole öffnen.

## Was du nicht tust
- Nicht committen und nicht pushen, das machen wir selbst.
- Keine Dateien löschen oder umbenennen, die nicht zum Auftrag gehören.
- Keine Beispieldaten so aussehen lassen, als wären sie echt.
