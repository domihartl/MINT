"use strict";

// HIER ÄNDERN – Name der Webseite, Untertitel und Lehrername für alle Seiten.
const PORTAL = {
  name: "Science & Code",
  motto: "Entdecken. Verstehen. Anwenden.",
  lehrkraft: "[Vorname Nachname]",
  vorstellung: "Ich unterrichte Chemie, Physik und IT. Auf dieser Seite findest du Materialien für den Unterricht, Nachrichten zum Weiterlesen und kleine Aufgaben zum Ausprobieren."
};

// Die Auswahl lokal merken. Auch mit gesperrtem Speicher bleibt der Schalter bedienbar.
try {
  const gespeichert = localStorage.getItem("science-code-design");
  if (["hell", "dunkel"].includes(gespeichert)) document.documentElement.dataset.design = gespeichert;
} catch { /* Privater Modus oder gesperrter Speicher */ }
if (!document.documentElement.dataset.design) {
  document.documentElement.dataset.design = matchMedia("(prefers-color-scheme: dark)").matches ? "dunkel" : "hell";
}
