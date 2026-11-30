// Cocktail des Tages auf der Startseite. Er wird aus dem Datum berechnet,
// deshalb sehen alle Besucher am selben Tag denselben Cocktail, ganz ohne eigenen Server.
import { ladeCocktails } from "./daten.js";

const bild = document.querySelector("#tag-bild");
const name = document.querySelector("#tag-name");
const info = document.querySelector("#tag-info");
const zutaten = document.querySelector("#tag-zutaten");
const anleitung = document.querySelector("#tag-anleitung");

function cocktailFuerHeute(cocktails) {
  // Nach ID sortieren, damit die Reihenfolge nicht davon abhängt, wie die API antwortet
  const sortiert = [...cocktails].sort((a, b) => Number(a.id) - Number(b.id));
  const heute = new Date();
  // Tage seit 1970, gerechnet mit dem lokalen Datum, damit um Mitternacht gewechselt wird
  const tag = Math.floor(Date.UTC(heute.getFullYear(), heute.getMonth(), heute.getDate()) / 86400000);
  return sortiert[tag % sortiert.length];
}

function zeige(cocktail) {
  name.textContent = cocktail.name;
  info.textContent = `${cocktail.alkoholisch ? "Mit Alkohol" : "Alkoholfrei"}, ${cocktail.kategorie}, serviert im ${cocktail.glas}.`;
  zutaten.replaceChildren(
    ...cocktail.zutaten.map((z) => {
      const li = document.createElement("li");
      li.textContent = z.menge ? `${z.menge} ${z.name}` : z.name;
      return li;
    })
  );
  anleitung.textContent = cocktail.anleitung;
  bild.src = `${cocktail.bild}/medium`;
  bild.alt = `Ein ${cocktail.name} im Glas`;
  bild.hidden = false;
}

ladeCocktails()
  .then((cocktails) => zeige(cocktailFuerHeute(cocktails)))
  .catch((fehler) => {
    console.error("Cocktail des Tages konnte nicht geladen werden:", fehler);
    info.textContent = "Die Cocktail-Datenbank ist gerade nicht erreichbar. Lade die Seite später noch einmal.";
  });
