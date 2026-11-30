// Lädt alle Cocktails aus TheCocktailDB. Wird vom Finder und von der Startseite benutzt.
// filter.php?i= liefert mit dem Test-Key nur einen Treffer, deshalb holen wir alles über
// search.php?f= (a bis z, 0 bis 9) und filtern im Browser.

const API = "https://www.thecocktaildb.com/api/json/v1/1/search.php?f=";
const ZEICHEN = [..."abcdefghijklmnopqrstuvwxyz0123456789"];
const CACHE_SCHLUESSEL = "cocktail-finder-daten";
const CACHE_VERSION = 1;
// Die Datenbank ändert sich selten, einen Tag lang reicht die gespeicherte Kopie
const CACHE_DAUER = 24 * 60 * 60 * 1000;

export async function ladeCocktails() {
  const aus = ausCache();
  if (aus) return aus;

  // 36 Anfragen gleichzeitig statt nacheinander, sonst dauert es 36-mal so lange
  const antworten = await Promise.all(ZEICHEN.map(ladeBuchstabe));
  const cocktails = antworten.flat().map(umbauen);

  speichereCache(cocktails);
  return cocktails;
}

async function ladeBuchstabe(zeichen) {
  const res = await fetch(API + zeichen);
  // fetch wirft bei 404 oder 500 keinen Fehler, das muss man selbst prüfen
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const daten = await res.json();
  // Für Buchstaben ohne Cocktail (z. B. x) kommt { drinks: null }
  return daten.drinks ?? [];
}

// Nur die Felder, die wir brauchen, und die 15 Zutat-Felder als echte Liste
function umbauen(drink) {
  const zutaten = [];
  for (let i = 1; i <= 15; i++) {
    const name = drink[`strIngredient${i}`]?.trim();
    if (name) zutaten.push({ name, menge: drink[`strMeasure${i}`]?.trim() ?? "" });
  }
  return {
    id: drink.idDrink,
    name: drink.strDrink,
    alkoholisch: drink.strAlcoholic !== "Non alcoholic",
    kategorie: drink.strCategory,
    glas: drink.strGlass,
    bild: drink.strDrinkThumb,
    anleitung: drink.strInstructionsDE || drink.strInstructions || "",
    zutaten,
  };
}

function ausCache() {
  try {
    const cache = JSON.parse(localStorage.getItem(CACHE_SCHLUESSEL));
    const gueltig =
      cache?.version === CACHE_VERSION &&
      Date.now() - cache.zeit < CACHE_DAUER &&
      Array.isArray(cache.cocktails) &&
      cache.cocktails.length > 0;
    return gueltig ? cache.cocktails : null;
  } catch {
    return null;
  }
}

function speichereCache(cocktails) {
  try {
    localStorage.setItem(CACHE_SCHLUESSEL, JSON.stringify({ version: CACHE_VERSION, zeit: Date.now(), cocktails }));
  } catch {
    // Speicher voll oder gesperrt: dann wird beim nächsten Mal eben neu geladen
  }
}
