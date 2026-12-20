"use strict";

// HIER ÄNDERN – Unterrichtsmaterialien. Leere Listen zeigen „In Vorbereitung“.
// Beispiel für eine Datei, nachdem sie im Ordner materialien liegt:
// blatt: [{ titel: "Klasse 8 – Teilchenmodell (PDF)", ziel: "materialien/teilchenmodell.pdf" }],
// Einträge ohne Ziel sind reiner Text. Bei Links sind relative Pfade oder HTTPS erlaubt.
const MATERIAL = {
  chemie: {
    stufen: [],
    buch: [],
    blatt: [],
    aufgabe: [],
    video: [],
    interaktiv: [{ titel: "Übung Redox Reaktionen", ziel: "Übungen Chemie/Redox-Übung_schwer.html" }],
    quiz: [{ titel: "Vier Fragen zur Chemie", ziel: "#fachquiz" }],
    links: [{ titel: "ETH Zürich – Forschung und Wissenschaft", ziel: "https://ethz.ch/de/news-und-veranstaltungen/eth-news/news.html" }]
  },
  physik: {
    stufen: [],
    buch: [],
    blatt: [],
    aufgabe: [],
    video: [],
    interaktiv: [],
    quiz: [{ titel: "Vier Fragen zur Physik", ziel: "#fachquiz" }],
    links: [{ titel: "Welt der Physik", ziel: "https://www.weltderphysik.de/" }]
  },
  it: {
    stufen: [],
    buch: [],
    blatt: [],
    aufgabe: [],
    video: [],
    interaktiv: [{],
    quiz: [{ titel: "Vier Fragen zur IT", ziel: "#fachquiz" }],
    links: [{ titel: "klicksafe – Sicherheit im Netz", ziel: "https://www.klicksafe.de/" }]
  }
};
