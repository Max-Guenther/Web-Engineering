// Baustein t6-fehlersuche, alle fünf Fehler behoben (siehe notizen/fehlersuche.md).

const formular = document.querySelector("#formular");
const eingabe = document.querySelector("#halt");
const liste = document.querySelector("#liste");
const zaehler = document.querySelector("#zaehler");

let haltestellen = [];

formular.addEventListener("submit", (event) => {
  event.preventDefault();

  const name = eingabe.value.trim();

  if (name.length === 0) {
    return;
  }

  haltestellen.push(name);

  const li = document.createElement("li");
  li.textContent = name;
  liste.appendChild(li);

  zaehler.textContent = haltestellen.length + " Haltestellen";

  formular.reset();
});
