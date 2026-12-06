// Each line contains a sentence. Parenthesized verbs are kept as printed.
const title = "Un atleta olímpico";
const directions = "Completa la biografía del atleta olímpico Leonel Manzano con el pretérito o el imperfecto del verbo en paréntesis.";
const sentences = [
  "Leonel (nacer) en México y (mudarse) a Texas con su familia cuando (tener) cuatro años.",
  "(Comenzar) a correr a una edad temprana.",
  "(Ganar) nueve campeonatos del estado de Texas para Marble Falls High School.",
  "Luego, (competir) para la Universidad de Texas y (ser) el primer estudiante en la historia de la escuela de conseguir una posición en el equipo olímpico de los Estados Unidos para la carrera de 1,500m.",
  "En 2012, (lograr) su sueño y (conseguir) una medalla de plata en los Juegos Olímpicos.",
  "Después, Leonel (enviar) un tweet “¡La medalla de plata!",
  "Siento como gané representando dos países, Estados Unidos y México”.",
  "En 2014, (ser) campeón de la carrera USTAF al aire libre de 1,500m en un tiempo de 3:38.63."
];

const glossary = {
  un: "a / an", atleta: "athlete", olímpico: "Olympic",
  completa: "complete", la: "the", biografía: "biography", del: "of the",
  leonel: "Leonel", manzano: "Manzano", con: "with", el: "the",
  pretérito: "preterite (a past tense)", o: "or", imperfecto: "imperfect (a past tense)",
  verbo: "verb", en: "in", paréntesis: "parentheses",
  nacer: "to be born", méxico: "Mexico", y: "and", mudarse: "to move",
  a: "to", texas: "Texas", su: "his", familia: "family", cuando: "when",
  tener: "to have / to be (an age)", cuatro: "four", años: "years",
  comenzar: "to begin", correr: "to run", una: "a / an", edad: "age",
  temprana: "early", ganar: "to win", nueve: "nine", campeonatos: "championships",
  estado: "state", de: "of / from", para: "for", marble: "Marble Falls High School",
  falls: "Marble Falls High School", high: "Marble Falls High School",
  school: "Marble Falls High School", luego: "then", competir: "to compete",
  universidad: "university", ser: "to be", primer: "first", estudiante: "student",
  historia: "history", escuela: "school", conseguir: "to get / to earn",
  posición: "spot / position", equipo: "team", los: "the", estados: "States",
  unidos: "United", carrera: "race", "1,500m": "1,500 meters",
  "2012": "2012", lograr: "to achieve", sueño: "dream", medalla: "medal",
  plata: "silver", juegos: "Games", olímpicos: "Olympic", después: "afterward",
  enviar: "to send", tweet: "tweet", siento: "I feel", como: "as if", gané: "I won",
  representando: "representing", dos: "two", países: "countries",
  "2014": "2014", campeón: "champion", ustaf: "U.S. track and field",
  al: "to the (al aire libre = outdoors)", aire: "air (al aire libre = outdoors)",
  libre: "free (al aire libre = outdoors)", tiempo: "time",
  "3:38.63": "3 minutes, 38.63 seconds"
};

const words = /\p{L}+|\d+(?:[,:.]\d+)*m?/gu;
const tooltip = document.querySelector("#translation");
let activeWord;
let pinned = false;

function hideTranslation() {
  activeWord?.classList.remove("active");
  activeWord = undefined;
  pinned = false;
  tooltip.hidden = true;
}

function showTranslation(button, pin = false) {
  hideTranslation();
  activeWord = button;
  pinned = pin;
  button.classList.add("active");
  tooltip.textContent = button.dataset.translation;
  tooltip.hidden = false;

  const word = button.getBoundingClientRect();
  const { width, height } = tooltip.getBoundingClientRect();
  const center = word.left + (word.width - width) / 2;
  tooltip.style.left = Math.max(8, Math.min(center, innerWidth - width - 8)) + "px";
  const above = word.top - height - 6;
  const below = word.bottom + 6;
  const top = above >= 8 ? above : below;
  tooltip.style.top = Math.max(8, Math.min(top, innerHeight - height - 8)) + "px";
}

function renderWords(container, sentence) {
  let offset = 0;
  for (const match of sentence.matchAll(words)) {
    const [word] = match;
    const translation = glossary[word.toLowerCase()];
    container.append(sentence.slice(offset, match.index));
    const button = document.createElement("button");
    button.type = "button";
    button.className = "word";
    button.textContent = word;
    button.dataset.translation = translation;

    const description = document.createElement("span");
    description.hidden = true;
    description.lang = "en";
    description.id = "gloss-" + container.id + "-" + match.index;
    description.textContent = translation;
    button.setAttribute("aria-describedby", description.id);

    button.addEventListener("pointerenter", event => {
      if (event.pointerType === "mouse") showTranslation(button);
    });
    button.addEventListener("pointerleave", () => {
      if (activeWord === button && !pinned && !button.matches(":focus-visible")) hideTranslation();
    });
    button.addEventListener("focus", () => {
      if (button.matches(":focus-visible")) showTranslation(button);
    });
    button.addEventListener("blur", () => {
      if (activeWord === button) hideTranslation();
    });
    button.addEventListener("click", () => {
      if (activeWord === button && pinned) hideTranslation();
      else showTranslation(button, true);
    });

    container.append(button, description);
    offset = match.index + word.length;
  }
  container.append(sentence.slice(offset));
}

renderWords(document.querySelector("#title"), title);
const passage = document.querySelector("#passage");
[directions, ...sentences].forEach((sentence, index) => {
  const paragraph = document.createElement("p");
  paragraph.id = "sentence-" + index;
  paragraph.className = "sentence";
  renderWords(paragraph, sentence);
  passage.append(paragraph);
});

document.addEventListener("click", event => {
  if (!event.target.closest(".word")) hideTranslation();
});
document.addEventListener("keydown", event => {
  if (event.key === "Escape") hideTranslation();
});
window.addEventListener("resize", hideTranslation);
window.addEventListener("scroll", hideTranslation, { passive: true });
