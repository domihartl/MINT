"use strict";

// Drei kleine Übungen, die ausschließlich im Browser rechnen.
const feld = id => document.getElementById(id);
function zaehlen() {
  const n = Number(feld("anzahl-wasser").value);
  feld("atome").textContent = n + " × H₂O ergibt " + (2 * n) + " H-Atome und " + n + " O-" +
    (n === 1 ? "Atom." : "Atome.");
}
feld("anzahl-wasser").addEventListener("input", zaehlen);
zaehlen();

function tempo() {
  const weg = feld("strecke").valueAsNumber;
  const minuten = feld("zeit").valueAsNumber;
  const v = weg * 60 / minuten;
  feld("ergebnis").textContent = weg >= 0 && minuten > 0 && Number.isFinite(v)
    ? "Durchschnittsgeschwindigkeit ≈ " + v.toLocaleString("de-DE", { maximumFractionDigits: 2 }) + " km/h"
    : "Gib eine Strecke ab 0 km und eine Zeit größer als 0 ein.";
}
for (const id of ["strecke", "zeit"]) feld(id).addEventListener("input", tempo);
tempo();

const bits = [1, 0, 1, 0];
function binaer() {
  const werte = [];
  bits.forEach((bit, i) => {
    const wert = 2 ** (3 - i);
    const taste = feld("schalter").children[i];
    taste.textContent = bit;
    taste.setAttribute("aria-pressed", String(Boolean(bit)));
    taste.setAttribute("aria-label", "Stellenwert " + wert + ", Bit " + bit);
    if (bit) werte.push(wert);
  });
  feld("summe").textContent = bits.join("") + "₂ = " + (werte.length ? werte.join(" + ") : "0") +
    " = " + werte.reduce((a, b) => a + b, 0);
}
bits.forEach((bit, i) => {
  const taste = document.createElement("button");
  taste.addEventListener("click", () => { bits[i] = 1 - bits[i]; binaer(); });
  feld("schalter").append(taste);
});
binaer();
