"use strict";

// HIER ÄNDERN – Unterrichtsmaterialien. Leere Listen zeigen „In Vorbereitung“.
// Beispiel für eine Datei, nachdem sie im Ordner materialien liegt:
// blatt: [{ titel: "Klasse 8 – Teilchenmodell (PDF)", ziel: "materialien/teilchenmodell.pdf" }],
// Einträge ohne Ziel sind reiner Text. Bei Links sind relative Pfade oder HTTPS erlaubt.
const MATERIAL = {
  chemie: {
    stufen: [],
    buch: [{ titel: "Grundwissen – Teilchen und Stoffe", ziel: "Übungen Chemie/Redox-Übungen_schwer.html" }],
    blatt: [],
    aufgabe: [{ titel: "Wasser im Teilchenmodell", ziel: "Übungen Chemie/Redox-Übungen_schwer.html" }],
    video: [],
    interaktiv: [{ titel: "Übung Redox Resktionen", ziel: "Übungen Chemie/Redox-Übungen_schwer.html" }],
    quiz: [{ titel: "Vier Fragen zur Chemie", ziel: "#fachquiz" }],
    links: [{ titel: "ETH Zürich – Forschung und Wissenschaft", ziel: "https://ethz.ch/de/news-und-veranstaltungen/eth-news/news.html" }]
  },
  physik: {
    stufen: [],
    buch: [{ titel: "Grundwissen – Geschwindigkeit", ziel: "lernzettel.html#physik" }],
    blatt: [],
    aufgabe: [{ titel: "Mit dem Fahrrad zur Schule", ziel: "lernzettel.html#schulweg" }],
    video: [],
    interaktiv: [{ titel: "Geschwindigkeit berechnen", ziel: "lernzettel.html#tempo" }],
    quiz: [{ titel: "Vier Fragen zur Physik", ziel: "#fachquiz" }],
    links: [{ titel: "Welt der Physik", ziel: "https://www.weltderphysik.de/" }]
  },
  it: {
    stufen: [],
    buch: [{ titel: "Grundwissen – Binärzahlen", ziel: "lernzettel.html#it" }],
    blatt: [],
    aufgabe: [{ titel: "Eine Nachricht aus vier Bits", ziel: "lernzettel.html#bits" }],
    video: [],
    interaktiv: [{ titel: "Binärzahlen ausprobieren", ziel: "lernzettel.html#binaer" }],
    quiz: [{ titel: "Vier Fragen zur IT", ziel: "#fachquiz" }],
    links: [{ titel: "klicksafe – Sicherheit im Netz", ziel: "https://www.klicksafe.de/" }]
  }
};
