# Echte Cocktails statt Beispieldaten

## Ziel
Finder und Startseite zeigen echte Cocktails aus TheCocktailDB statt der acht Beispiel-Cocktails. Auf der Startseite steht jeden Tag ein anderer Cocktail des Tages, für alle Besucher derselbe.

## Nicht Teil davon
- Keine eigene Detailseite pro Cocktail, das Rezept klappt in der Liste auf
- Kein Premium-Key, keine Suche über `filter.php`
- Keine Übersetzung der Zutaten ins Deutsche
- Kein eigener Server, kein Framework, keine neue Abhängigkeit
- Keine Favoriten

## Akzeptanzkriterien
- [ ] Beim ersten Besuch werden alle 441 Cocktails über `search.php?f=` (a–z, 0–9) geladen
- [ ] Während des Ladens steht „Lade Cocktails …“ statt einer leeren Fläche
- [ ] Passt kein Cocktail, steht ein Hinweis, was man ändern kann
- [ ] Ist die API nicht erreichbar oder antwortet mit 404, erscheint ein verständlicher Satz und ein Button „Erneut versuchen“, kein Stacktrace
- [ ] Jeder Treffer zeigt Bild, Name, alkoholisch/alkoholfrei und ein aufklappbares Rezept, per Tastatur bedienbar
- [ ] Mehr als 30 Treffer werden nicht alle gezeigt, der Text sagt, wie viele es insgesamt sind
- [ ] Innerhalb von 24 Stunden kommen die Daten aus dem `localStorage`, ein Reload löst keine Anfrage an die API aus
- [ ] Der Cocktail des Tages ist auf zwei Rechnern am selben Tag derselbe
- [ ] Alles von der API wird per `textContent` geschrieben

## Technik
`daten.js` lädt und speichert, `finder.js` und `tag.js` benutzen es. Im Zustand des Finders kommen `status` („laedt“, „fertig“, „fehler“) und `cocktails` dazu. Cocktail des Tages: Liste nach ID sortieren, Tage seit 1970 modulo Anzahl.

## Offene Fragen
- Was, wenn ein einzelner Buchstabe fehlschlägt? Entscheidung: dann gilt alles als Fehler, halbe Daten wären verwirrender.
