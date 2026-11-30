// Zutatensuche im Finder: ein Zustand, eine Zeichenfunktion.
// Ereignisse ändern nur den Zustand, den DOM baut ausschließlich zeichne().

import { ladeCocktails } from "./daten.js";

const MAX_ZEICHEN = 100;
const MAX_ZUTATEN_LISTE = 10;
// Bei "lime" passen über 100 Cocktails, so viele Karten will niemand durchscrollen
const MAX_TREFFER = 30;
// Gleiche Regel wie das pattern im HTML, damit Browser und JavaScript dasselbe prüfen
const ERLAUBT = /^[A-Za-zÄÖÜäöüß ,\-]+$/;
const SPEICHER_SCHLUESSEL = "cocktail-finder";
const SPEICHER_VERSION = 1;

const formular = document.querySelector("#suche");
const eingabe = document.querySelector("#zutaten");
const maxFeld = document.querySelector("#max-zutaten");
const sortierFeld = document.querySelector("#sortierung");
const meldung = document.querySelector("#meldung");
const zutatenListe = document.querySelector("#zutaten-liste");
const zutatenZaehler = document.querySelector("#zutaten-zaehler");
const trefferZaehler = document.querySelector("#treffer-zaehler");
const trefferListe = document.querySelector("#treffer-liste");

const STANDARD = { zutaten: [], alkohol: "alle", maxZutaten: 15, sortierung: "name" };

// status: "laedt" | "fertig" | "fehler". cocktails kommt aus der API und wird nicht gespeichert.
let zustand = { ...STANDARD, meldung: "", status: "laedt", cocktails: [] };

function setze(teil) {
  zustand = { ...zustand, ...teil };
  speichere();
  zeichne();
}

// ---- Anzeige ----

function zeichne() {
  // Formularfelder spiegeln den Zustand, z. B. nach dem Laden aus dem localStorage
  document.querySelector(`input[name="alkohol"][value="${zustand.alkohol}"]`).checked = true;
  maxFeld.value = zustand.maxZutaten;
  sortierFeld.value = zustand.sortierung;

  meldung.textContent = zustand.meldung;

  const anzahl = zustand.zutaten.length;
  zutatenZaehler.textContent = anzahl === 1 ? "1 Zutat" : `${anzahl} Zutaten`;
  zutatenListe.replaceChildren(...zustand.zutaten.map(zutatEintrag));

  trefferListe.replaceChildren();

  // Die vier Fälle aus Blatt 7: lädt, Fehler, nichts gefunden, Daten da
  if (zustand.status === "laedt") {
    trefferZaehler.textContent = "Lade Cocktails …";
    return;
  }
  if (zustand.status === "fehler") {
    trefferZaehler.textContent =
      "Die Cocktail-Datenbank ist gerade nicht erreichbar. Prüf deine Internetverbindung und versuch es noch einmal.";
    const nochmal = document.createElement("button");
    nochmal.type = "button";
    nochmal.textContent = "Erneut versuchen";
    nochmal.addEventListener("click", starteLaden);
    const li = document.createElement("li");
    li.append(nochmal);
    trefferListe.append(li);
    return;
  }
  if (anzahl === 0) {
    trefferZaehler.textContent = `Noch keine Suche. Gib oben deine Zutaten ein, ${zustand.cocktails.length} Cocktails warten.`;
    return;
  }

  const treffer = suche();
  if (treffer.length === 0) {
    trefferZaehler.textContent = "Kein Cocktail passt. Entferne eine Zutat oder lockere die Filter.";
    return;
  }
  trefferZaehler.textContent =
    treffer.length > MAX_TREFFER
      ? `${treffer.length} Cocktails passen, hier die ersten ${MAX_TREFFER}. Mit einer weiteren Zutat wird die Liste kürzer.`
      : `${treffer.length} von ${zustand.cocktails.length} Cocktails passen`;
  trefferListe.append(...treffer.slice(0, MAX_TREFFER).map(cocktailEintrag));
}

function zutatEintrag(zutat) {
  const li = document.createElement("li");
  li.textContent = zutat;

  const entfernen = document.createElement("button");
  entfernen.type = "button";
  entfernen.textContent = "×";
  entfernen.setAttribute("aria-label", `${zutat} entfernen`);
  entfernen.addEventListener("click", () =>
    setze({ zutaten: zustand.zutaten.filter((z) => z !== zutat), meldung: "" })
  );

  li.append(entfernen);
  return li;
}

function cocktailEintrag(cocktail) {
  const li = document.createElement("li");

  const bild = document.createElement("img");
  // /preview ist die kleine Version des Bildes (100 px), reicht für die Liste
  bild.src = `${cocktail.bild}/preview`;
  bild.alt = "";
  bild.width = 64;
  bild.height = 64;
  bild.loading = "lazy";

  const name = document.createElement("h3");
  name.textContent = cocktail.name;

  const info = document.createElement("p");
  info.textContent = `${cocktail.alkoholisch ? "mit Alkohol" : "alkoholfrei"} · ${cocktail.kategorie} · ${cocktail.zutaten.length} Zutaten`;

  // details/summary klappt das Rezept ohne eigenes JavaScript auf und zu, auch per Tastatur
  const rezept = document.createElement("details");
  const titel = document.createElement("summary");
  titel.textContent = "Rezept";
  const zutaten = document.createElement("ul");
  for (const z of cocktail.zutaten) {
    const eintrag = document.createElement("li");
    eintrag.textContent = z.menge ? `${z.menge} ${z.name}` : z.name;
    zutaten.append(eintrag);
  }
  const anleitung = document.createElement("p");
  anleitung.textContent = `${cocktail.anleitung} (Glas: ${cocktail.glas})`;
  rezept.append(titel, zutaten, anleitung);

  const text = document.createElement("div");
  text.append(name, info, rezept);
  li.append(bild, text);
  return li;
}

// ---- Suche ----

function suche() {
  return zustand.cocktails.filter((c) => {
    if (zustand.alkohol === "alkoholisch" && !c.alkoholisch) return false;
    if (zustand.alkohol === "alkoholfrei" && c.alkoholisch) return false;
    if (c.zutaten.length > zustand.maxZutaten) return false;
    // Jede gesuchte Zutat muss als ganzes Wort vorkommen: "lime" findet "Lime Juice",
    // aber "gin" nicht "Ginger Ale". Die Leerzeichen außen sorgen für die Wortgrenzen.
    return zustand.zutaten.every((gesucht) =>
      c.zutaten.some((z) => ` ${z.name.toLowerCase()} `.includes(` ${gesucht.toLowerCase()} `))
    );
  }).sort((a, b) =>
    zustand.sortierung === "zutaten"
      ? a.zutaten.length - b.zutaten.length || a.name.localeCompare(b.name)
      : a.name.localeCompare(b.name)
  );
}

// ---- Eingaben prüfen ----

// Gibt die bereinigten Zutaten zurück oder einen Text, was nicht stimmt
function pruefeZutaten(text) {
  const roh = text.trim();
  if (roh === "") return { fehler: "Bitte gib mindestens eine Zutat ein." };
  if (roh.length > MAX_ZEICHEN) return { fehler: `Höchstens ${MAX_ZEICHEN} Zeichen, gerade sind es ${roh.length}.` };
  if (!ERLAUBT.test(roh)) return { fehler: "Erlaubt sind nur Buchstaben, Leerzeichen, Komma und Bindestrich." };

  const zutaten = roh.split(",").map((z) => z.trim()).filter((z) => z !== "");
  if (zutaten.some((z) => z.length < 3)) return { fehler: "Jede Zutat braucht mindestens 3 Buchstaben." };
  return { zutaten };
}

// Gibt true zurück, wenn die Zutaten übernommen wurden
function fuegeHinzu(text) {
  const ergebnis = pruefeZutaten(text);
  if (ergebnis.fehler) {
    setze({ meldung: ergebnis.fehler });
    return false;
  }

  // Doppelte ohne Rücksicht auf Groß-/Kleinschreibung weglassen
  const neu = [...zustand.zutaten];
  for (const zutat of ergebnis.zutaten) {
    if (!neu.some((z) => z.toLowerCase() === zutat.toLowerCase())) neu.push(zutat);
  }
  if (neu.length > MAX_ZUTATEN_LISTE) {
    setze({ meldung: `Höchstens ${MAX_ZUTATEN_LISTE} Zutaten auf einmal.` });
    return false;
  }

  setze({ zutaten: neu, meldung: "" });
  return true;
}

// ---- Merken über den Reload (Bonus) ----

function speichere() {
  // Nur die Eingaben merken, die Cocktails selbst speichert daten.js
  const { meldung, status, cocktails, ...daten } = zustand;
  try {
    localStorage.setItem(SPEICHER_SCHLUESSEL, JSON.stringify({ version: SPEICHER_VERSION, ...daten }));
  } catch {
    // Privates Fenster oder Speicher voll: dann eben ohne Merken
  }
}

// Was im localStorage steht, kann von einer älteren Version stammen oder von Hand
// verändert sein. Deshalb wird jeder Wert geprüft, und was nicht passt, fällt auf den Standard zurück.
function lade() {
  let daten = null;
  try {
    daten = JSON.parse(localStorage.getItem(SPEICHER_SCHLUESSEL));
  } catch {
    // kein gültiges JSON, wird unten wie "nichts gespeichert" behandelt
  }
  if (typeof daten !== "object" || daten === null || daten.version !== SPEICHER_VERSION) {
    return { ...STANDARD };
  }

  const zutaten = Array.isArray(daten.zutaten)
    ? daten.zutaten.filter((z) => typeof z === "string" && !pruefeZutaten(z).fehler).slice(0, MAX_ZUTATEN_LISTE)
    : [];
  const maxOk = Number.isInteger(daten.maxZutaten) && daten.maxZutaten >= 2 && daten.maxZutaten <= 15;

  return {
    zutaten,
    alkohol: ["alle", "alkoholisch", "alkoholfrei"].includes(daten.alkohol) ? daten.alkohol : STANDARD.alkohol,
    maxZutaten: maxOk ? daten.maxZutaten : STANDARD.maxZutaten,
    sortierung: ["name", "zutaten"].includes(daten.sortierung) ? daten.sortierung : STANDARD.sortierung,
  };
}

// ---- Ereignisse ----

formular.addEventListener("submit", (event) => {
  event.preventDefault();
  if (fuegeHinzu(eingabe.value)) eingabe.value = "";
  eingabe.focus();
});

document.querySelectorAll('input[name="alkohol"]').forEach((radio) => {
  radio.addEventListener("change", () => setze({ alkohol: radio.value }));
});

maxFeld.addEventListener("change", () => {
  const zahl = Number(maxFeld.value);
  if (!Number.isInteger(zahl) || zahl < 2 || zahl > 15) {
    setze({ meldung: "Bei „Höchstens so viele Zutaten“ geht nur eine ganze Zahl von 2 bis 15." });
    return;
  }
  setze({ maxZutaten: zahl, meldung: "" });
});

sortierFeld.addEventListener("change", () => setze({ sortierung: sortierFeld.value }));

// ---- Start ----

async function starteLaden() {
  setze({ status: "laedt" });
  try {
    setze({ status: "fertig", cocktails: await ladeCocktails() });
  } catch (fehler) {
    // Details nur für uns in der Konsole, der Nutzer bekommt den Satz aus zeichne()
    console.error("Laden fehlgeschlagen:", fehler);
    setze({ status: "fehler" });
  }
}

zustand = { ...zustand, ...lade() };

// Über einen Link wie finder.html?zutaten=gin (z. B. aus der Google-Suche) wird die Zutat übernommen.
// Danach wird die Adresse aufgeräumt, damit ein Reload sie nicht noch einmal hinzufügt.
const ausUrl = new URLSearchParams(location.search).get("zutaten");
if (ausUrl !== null) {
  history.replaceState(null, "", location.pathname);
  fuegeHinzu(ausUrl);
}
starteLaden();
