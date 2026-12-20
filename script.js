"use strict";

// Gemeinsame Oberfläche für alle Seiten. Inhalte werden ausschließlich als Text erzeugt.
const $ = (selektor) => document.querySelector(selektor);
const SEITE = document.body.dataset.seite;
const FAECHER = { chemie: "Chemie", physik: "Physik", it: "IT" };
const START = SEITE === "index";
const ZONE = "Europe/Berlin";

function element(tag, klasse = "", text = "") {
  const knoten = document.createElement(tag);
  if (klasse) knoten.className = klasse;
  knoten.textContent = text;
  return knoten;
}

function symbol(name) {
  const ns = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(ns, "svg");
  const use = document.createElementNS(ns, "use");
  use.setAttribute("href", "bilder/symbole.svg#" + name);
  svg.setAttribute("class", "icon");
  svg.setAttribute("aria-hidden", "true");
  svg.append(use);
  return svg;
}

function link(ziel, text, klasse = "") {
  const a = element("a", klasse, text);
  a.href = ziel;
  return a;
}

function knopf(text, klasse, aktion) {
  const b = element("button", klasse, text);
  b.type = "button";
  b.addEventListener("click", aktion);
  return b;
}

function kopfUndFuss() {
  document.title = START ? PORTAL.name + " – " + PORTAL.motto : document.title + " · " + PORTAL.name;
  const kopf = element("div", "rahmen leiste");
  const marke = link("index.html", "", "marke");
  const logo = new Image(50, 48);
  logo.src = "bilder/logo.svg";
  logo.alt = "";
  const name = element("span", "", PORTAL.name);
  name.append(element("small", "", PORTAL.motto));
  marke.append(logo, name);

  const nav = element("nav");
  nav.id = "navigation";
  nav.setAttribute("aria-label", "Hauptnavigation");
  const start = START ? "" : "index.html";
  const ziele = [
    ["index.html", "Startseite"], ["chemie.html", "Chemie"], ["physik.html", "Physik"],
    ["it.html", "IT"], [start + "#aktuelles", "Aktuelles"], [start + "#lernhilfen", "Lernhilfen"],
    ["ueber-mich.html", "Über mich"]
  ];
  for (const [ziel, titel] of ziele) nav.append(link(ziel, titel));

  // Der aktive Abschnitt bleibt auch beim Scrollen erkennbar.
  let aktiv;
  function markieren() {
    let ort = SEITE + ".html";
    if (START) {
      for (const id of ["#aktuelles", "#lernhilfen"]) {
        if ($(id).getBoundingClientRect().top <= 148) ort = id;
      }
      if (window.innerHeight + scrollY >= document.documentElement.scrollHeight - 3) ort = "#lernhilfen";
    }
    if (ort === aktiv) return;
    aktiv = ort;
    for (const a of nav.children) {
      if (a.getAttribute("href") === ort) a.setAttribute("aria-current", ort.startsWith("#") ? "location" : "page");
      else a.removeAttribute("aria-current");
    }
  }

  const design = knopf("", "rund", () => {
    const html = document.documentElement;
    html.dataset.design = html.dataset.design === "dunkel" ? "hell" : "dunkel";
    try { localStorage.setItem("science-code-design", html.dataset.design); } catch { /* Optional */ }
    designSymbol();
  });
  function designSymbol() {
    const dunkel = document.documentElement.dataset.design === "dunkel";
    design.title = dunkel ? "Helles Design einschalten" : "Dunkles Design einschalten";
    design.setAttribute("aria-label", design.title);
    design.replaceChildren(symbol(dunkel ? "sonne" : "mond"));
  }
  designSymbol();

  const menue = knopf("", "rund menue", () => oeffnen(!nav.classList.contains("offen")));
  menue.setAttribute("aria-controls", nav.id);
  function oeffnen(offen) {
    nav.classList.toggle("offen", offen);
    menue.setAttribute("aria-expanded", String(offen));
    menue.setAttribute("aria-label", offen ? "Menü schließen" : "Menü öffnen");
    menue.replaceChildren(symbol(offen ? "x" : "menue"));
  }
  oeffnen(false);
  nav.addEventListener("click", () => oeffnen(false));
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && nav.classList.contains("offen")) {
      oeffnen(false);
      menue.focus();
    }
  });
  for (const typ of ["click", "focusin"]) {
    document.addEventListener(typ, e => {
      if (nav.classList.contains("offen") && !e.composedPath().includes(kopf)) oeffnen(false);
    });
  }
  // DOM-Reihenfolge entspricht auch bei Tastaturbedienung der sichtbaren Anordnung.
  const breit = matchMedia("(min-width: 1001px)");
  function anordnen() {
    oeffnen(false);
    if (breit.matches) kopf.append(marke, nav, design, menue);
    else kopf.append(marke, design, menue, nav);
  }
  breit.addEventListener("change", anordnen);
  anordnen();
  $("#kopf").append(kopf);

  const unten = element("div", "rahmen fussleiste");
  unten.append(element("span", "", "© " + new Date().getFullYear() + " " + PORTAL.lehrkraft));
  const infos = element("nav");
  infos.setAttribute("aria-label", "Weitere Informationen");
  for (const n of ["Impressum", "Datenschutz", "Quellen"]) infos.append(link(n.toLowerCase() + ".html", n));
  const hoch = link("#oben", "", "rund");
  hoch.setAttribute("aria-label", "Zurück nach oben");
  hoch.append(symbol("oben"));
  unten.append(infos, hoch);
  $("#fuss").append(unten);
  if ($("[data-name]")) $("[data-name]").textContent = PORTAL.lehrkraft;
  if ($("#vorstellung")) $("#vorstellung").textContent = PORTAL.vorstellung;
  markieren();
  if (START) {
    window.addEventListener("scroll", markieren, { passive: true });
    window.addEventListener("resize", markieren);
    new ResizeObserver(markieren).observe(document.body);
  }
}

// HIER ÄNDERN – nur Domains bestätigter Nachrichtenquellen zulassen.
const HOSTS = new Set(["ethz.ch", "www.ethz.ch", "www.weltderphysik.de", "weltderphysik.de",
  "www.klicksafe.de", "klicksafe.de", "netzpolitik.org"]);

function gueltig(a) {
  try {
    const u = new URL(a.url);
    return u.protocol === "https:" && !u.username && !u.password && !u.port && HOSTS.has(u.hostname) &&
      Object.hasOwn(FAECHER, a.subject) && typeof a.title === "string" && a.title.trim() &&
      typeof a.source === "string" && Number.isFinite(Date.parse(a.date));
  } catch { return false; }
}

function zeitpunkt(wert, mitZeit = false) {
  const zeit = element("time");
  zeit.dateTime = wert;
  zeit.textContent = new Date(wert).toLocaleString("de-DE", {
    timeZone: ZONE, day: "2-digit", month: mitZeit ? "2-digit" : "short", year: "numeric",
    ...(mitZeit ? { hour: "2-digit", minute: "2-digit" } : {})
  });
  return zeit;
}

function etikett(fach) {
  const label = element("span", "etikett " + fach, FAECHER[fach]);
  label.prepend(symbol(fach));
  return label;
}

function nachricht(a) {
  const karte = element("article", "box meldung " + a.subject);
  const meta = element("div", "meta");
  meta.append(etikett(a.subject), zeitpunkt(a.date));
  const titel = element("h3");
  const original = link(a.url, a.title);
  original.rel = "noopener noreferrer";
  original.target = "_blank";
  original.append(element("span", "nur-leser", " – Originalartikel in neuem Tab"));
  titel.append(original);
  karte.append(meta, titel);
  if (a.summary) karte.append(element("p", "anreisser", a.summary));
  else if (a.subject !== "chemie") {
    const linien = element("div", "linien");
    linien.setAttribute("aria-hidden", "true");
    karte.append(linien);
  }
  const quelle = element("div", "quelle");
  const angabe = element("span");
  if (a.author) angabe.append(a.author + " · ");
  if (a.sourceId === "eth") angabe.append(link("https://www.ethz.ch/news", "ETH Zürich (ETH-News)"));
  else angabe.append(a.source);
  quelle.append(angabe, symbol("extern"));
  karte.append(quelle);
  return karte;
}

async function nachrichten() {
  const liste = $("#meldungen");
  const mehr = $("#mehr");
  const stand = $("#stand");
  const filter = document.querySelectorAll("[data-filter]");
  let daten = {};
  try {
    const antwort = await fetch("news.json", { cache: "no-cache", credentials: "omit" });
    if (!antwort.ok) throw new Error("Nachrichten fehlen");
    daten = await antwort.json();
  } catch { /* Die übrigen Teile der Startseite bleiben unabhängig nutzbar. */ }
  const alle = (Array.isArray(daten?.items) ? daten.items : []).filter(gueltig)
    .sort((a, b) => Date.parse(b.date) - Date.parse(a.date));
  if (Number.isFinite(Date.parse(daten?.updatedAt))) {
    stand.append(symbol("uhr"), "Zuletzt aktualisiert ", zeitpunkt(daten.updatedAt, true), " Uhr");
    if (Object.values(daten.sources || {}).some(zeit => zeit !== daten.updatedAt)) {
      stand.append(" · Einzelne Quellen mit älterem Stand");
    }
  }
  let auswahl = "alle";
  let anzahl = 2;

  function anzeigen(erweitert = false) {
    const faecher = auswahl === "alle" ? Object.keys(FAECHER) : [auswahl];
    const gruppen = faecher.map(f => alle.filter(a => a.subject === f));
    const sichtbar = [];
    // Zeilenweise je eine Meldung pro Fach. Bei einem Filter bleiben die neuesten oben.
    for (let i = 0; i < anzahl; i++) {
      for (const gruppe of gruppen) if (gruppe[i]) sichtbar.push(gruppe[i]);
    }
    const vorher = erweitert ? liste.childElementCount : 0;
    if (!erweitert) liste.replaceChildren();
    for (const a of sichtbar.slice(vorher)) liste.append(nachricht(a));
    if (!sichtbar.length) liste.append(element("p", "leer",
      "Hier gibt es gerade keine passenden Nachrichten. Schau später wieder vorbei oder probiere das Quiz aus!"));
    $("#anzahl").textContent = sichtbar.length + " Nachrichten angezeigt";
    mehr.hidden = !gruppen.some(g => g.length > anzahl);
    if (erweitert) liste.children[vorher]?.querySelector("h3 a")?.focus({ preventScroll: true });
  }
  filter.forEach(b => b.addEventListener("click", () => {
    auswahl = b.dataset.filter;
    anzahl = 2;
    filter.forEach(x => x.setAttribute("aria-pressed", String(x === b)));
    anzeigen();
  }));
  mehr.addEventListener("click", () => { anzahl += auswahl === "alle" ? 2 : 6; anzeigen(true); });
  anzeigen();
  // Ein direkter Sprung zur Lernhilfe soll auch nach dem Laden am Ziel bleiben.
  if (location.hash === "#lernhilfen") $("#lernhilfen").scrollIntoView({ behavior: "instant" });
}

function quiz(frage, weiter = null) {
  const bereich = $("#quiz");
  const titel = element("p", "frage", frage.frage);
  titel.id = "frage";
  titel.tabIndex = -1;
  const gruppe = element("div", "antworten");
  gruppe.setAttribute("role", "group");
  gruppe.setAttribute("aria-labelledby", titel.id);
  const feedback = element("div", "feedback");
  feedback.setAttribute("role", "status");
  const richtig = frage.richtig - 1;
  let fertig = false;
  frage.antworten.forEach((antwort, i) => {
    const taste = knopf(antwort, "antwort", () => {
      if (fertig) return;
      fertig = true;
      for (const t of gruppe.children) t.setAttribute("aria-disabled", "true");
      gruppe.children[richtig].classList.add("richtig");
      if (i !== richtig) taste.classList.add("falsch");
      const urteil = i === richtig ? "Richtig!" : "Richtig ist „" + frage.antworten[richtig] + "“.";
      feedback.append(element("strong", "", urteil), " " + frage.grund);
      if (weiter) bereich.append(knopf(weiter.titel, "sekundaer", weiter.aktion));
    });
    taste.prepend(element("span", "", "ABCD"[i]));
    gruppe.append(taste);
  });
  bereich.replaceChildren(titel, gruppe, feedback);
}

// Kalender in deutscher Ortszeit. Ein fester Montag als Bezug verhindert Sprünge zum Jahreswechsel.
function schultag() {
  const teile = new Intl.DateTimeFormat("en-CA", { timeZone: ZONE, year: "numeric", month: "numeric", day: "numeric" })
    .formatToParts(new Date());
  const wert = typ => Number(teile.find(t => t.type === typ).value);
  return (Date.UTC(wert("year"), wert("month") - 1, wert("day")) - Date.UTC(2024, 0, 1)) / 86400000;
}

function lernhilfen() {
  let tag, woche;
  function wechseln() {
    const heute = schultag();
    if (heute === tag) return;
    tag = heute;
    const [fach, titel, inhalt] = FAKTEN[((tag % FAKTEN.length) + FAKTEN.length) % FAKTEN.length];
    $("#fakt").replaceChildren(etikett(fach), element("h4", "", titel), element("p", "", inhalt));
    if (woche === Math.floor(tag / 7)) return;
    woche = Math.floor(tag / 7);
    quiz(FRAGEN[((woche % FRAGEN.length) + FRAGEN.length) % FRAGEN.length]);
  }
  wechseln();
  setInterval(wechseln, 60000);
  document.addEventListener("visibilitychange", wechseln);
}

function fachseite() {
  const kategorien = { stufen: "Jahrgangsstufen", buch: "Unterrichtsmaterialien", blatt: "Arbeitsblätter",
    aufgabe: "Übungen", video: "Erklärvideos", interaktiv: "Interaktive Lernangebote", quiz: "Quiz", links: "Weiterführende Links" };
  for (const [id, titel] of Object.entries(kategorien)) {
    const box = element("section", "box kategorie");
    const kopf = element("h2", "", titel);
    kopf.prepend(symbol(id));
    box.append(kopf);
    const inhalte = MATERIAL[SEITE][id] || [];
    if (!inhalte.length) box.append(element("p", "leertext", "In Vorbereitung"));
    for (const { titel, ziel } of inhalte) {
      if (!ziel) { box.append(element("p", "", titel)); continue; }
      try {
        const url = new URL(ziel, document.baseURI);
        if (url.protocol === "https:" || (url.origin === location.origin && ["file:", "http:"].includes(url.protocol))) {
          box.append(link(ziel, titel, "textlink"));
        }
      } catch { /* Keine ungültigen Links anzeigen. */ }
    }
    $("#kategorien").append(box);
  }
  const fragen = FRAGEN.filter(f => f.fach === SEITE);
  let index = 0;
  function runde() {
    $("#quiztitel").textContent = "Quiz für " + FAECHER[SEITE] + " · " + (index + 1) + " von " + fragen.length;
    quiz(fragen[index], {
      titel: index === fragen.length - 1 ? "Noch einmal starten" : "Nächste Frage",
      aktion: () => { index = (index + 1) % fragen.length; runde(); $("#frage").focus(); }
    });
  }
  runde();
}

kopfUndFuss();
if (START) { lernhilfen(); nachrichten(); }
if (Object.hasOwn(FAECHER, SEITE)) fachseite();
