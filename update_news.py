#!/usr/bin/env python3
"""Nachrichten für die statische Seite. Benötigt nur Python ab 3.11."""
from __future__ import annotations

import json
import re
import sys
import unicodedata
import xml.etree.ElementTree as ET
from concurrent.futures import ThreadPoolExecutor
from dataclasses import dataclass
from datetime import datetime, timezone
from email.utils import parsedate_to_datetime
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import parse_qsl, urlencode, urlsplit, urlunsplit
from urllib.request import HTTPRedirectHandler, Request, build_opener

DATEI = Path(__file__).with_name("news.json")
MAX_BYTES = 3_000_000
MAX_PRO_QUELLE = 12


@dataclass(frozen=True)
class Quelle:
    fach: str
    name: str
    feed: str
    hosts: tuple[str, ...]
    anreisser: bool = False


# HIER ÄNDERN – Nachrichtenquellen. Vorher Einbindung und Textrechte prüfen.
# Der Schlüssel muss stabil bleiben, damit bei Ausfällen der richtige Vorrat greift.
# Neue Domains auch in script.js erlauben und in quellen.html dokumentieren.
# idw ist ohne Absprache und bestätigte Adresse bewusst nicht eingetragen.
QUELLEN = {
    "eth": Quelle("chemie", "ETH Zürich",
                  "https://www.ethz.ch/de/news-und-veranstaltungen/eth-news/news/_jcr_content.feed",
                  ("ethz.ch", "www.ethz.ch"), True),
    "wdp": Quelle("physik", "Welt der Physik", "https://www.weltderphysik.de/rss.xml",
                  ("www.weltderphysik.de", "weltderphysik.de")),
    "klicksafe": Quelle("it", "klicksafe", "https://www.klicksafe.de/rss.xml",
                       ("www.klicksafe.de", "klicksafe.de"), True),
    "netz": Quelle("it", "netzpolitik.org", "https://netzpolitik.org/feed/",
                    ("netzpolitik.org",)),
}
WERBUNG = re.compile(
    r"\b(werbeanzeige|anzeige|werbung|sponsored|advertorial|gewinnspiel|rabatt|"
    r"gutschein|veranstaltungshinweis|anmeldung|webinar|newsletter|jetzt kaufen|"
    r"stellenangebot|spendenaufruf|grants?|ernannt|personalien|pressetermin)\b", re.I)
IT_THEMEN = re.compile(
    r"\b(KI|Künstliche Intelligenz|Algorithmen?|Programmierung|Quellcode|"
    r"Rechenzentren|Open Source|Informatik|Verschlüsselung|Passwörter|"
    r"Medienkompetenz|Netzneutralität|Smartphones?|Chatbots?|Gaming|Apps?|"
    r"soziale Netzwerke|Suchmaschinen|Schule|Schulen|Deepfakes?)\b", re.I)


def adresse(url: str, quelle: Quelle) -> str:
    """Nur HTTPS auf den freigegebenen Servern, ohne Anmeldedaten."""
    if re.search(r"[\x00-\x20\\\x7f]", url):
        raise ValueError("Ungültige Adresse")
    teile = urlsplit(url)
    if teile.scheme != "https" or teile.netloc.lower() not in quelle.hosts:
        raise ValueError("Fremde Zieladresse")
    return url


def artikellink(url: str, quelle: Quelle) -> str:
    teile = urlsplit(adresse(url.strip(), quelle))
    if not teile.path.strip("/"):
        raise ValueError("Kein Artikellink")
    parameter = [(k, v) for k, v in parse_qsl(teile.query, max_num_fields=50)
                 if not k.lower().startswith(("utm_", "fbclid", "gclid"))]
    return urlunsplit(("https", teile.netloc.lower(), teile.path, urlencode(parameter), ""))


class SichereUmleitung(HTTPRedirectHandler):
    def __init__(self, quelle):
        self.quelle = quelle

    def redirect_request(self, req, fp, code, msg, headers, newurl):
        return super().redirect_request(req, fp, code, msg, headers,
                                        adresse(newurl, self.quelle))


def abrufen(quelle: Quelle) -> bytes:
    anfrage = Request(adresse(quelle.feed, quelle), headers={
        "User-Agent": "ScienceCode-Schulportal/1.0 (RSS-Reader)",
        "Accept": "application/rss+xml, application/atom+xml, application/xml, text/xml",
    })
    with build_opener(SichereUmleitung(quelle)).open(anfrage, timeout=18) as antwort:
        return antwort.read(MAX_BYTES + 1)


class NurText(HTMLParser):
    """Übernimmt aus HTML-Feldern nur sichtbaren Text, nie Tags oder Attribute."""
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.teile = []
        self.ignorieren = False

    def handle_starttag(self, tag, attrs):
        if tag in ("script", "style", "iframe"):
            self.ignorieren = True
        if tag in ("br", "p", "div", "li"):
            self.teile.append(" ")

    def handle_endtag(self, tag):
        if tag in ("script", "style", "iframe"):
            self.ignorieren = False

    def handle_data(self, data):
        if not self.ignorieren:
            self.teile.append(data)


def text(wert: str) -> str:
    parser = NurText()
    parser.feed(wert)
    parser.close()
    klar = re.sub(r"[\u202a-\u202e\u2066-\u2069]", "", "".join(parser.teile))
    return " ".join(klar.split())


def datum(wert: str) -> str:
    try:
        zeit = datetime.fromisoformat(wert)
    except ValueError:
        zeit = parsedate_to_datetime(wert)
    if not zeit.tzinfo or zeit > datetime.now(timezone.utc):
        raise ValueError("Unklares oder zukünftiges Datum")
    return zeit.astimezone(timezone.utc).isoformat(timespec="seconds")


def beitrag(e, schluessel: str):
    quelle = QUELLEN[schluessel]

    def feld(name):
        return (e.findtext("{*}" + name) or "").strip()

    titel = text(feld("title"))
    if not 4 <= len(titel) <= 265 or WERBUNG.search(titel):
        return None
    rubriken = {k.get("term", k.text or "").strip().lower() for k in e.findall("{*}category")}
    if any(WERBUNG.fullmatch(k) for k in rubriken):
        return None
    autor = text(feld("author/{*}name") or feld("creator") or feld("author"))
    if schluessel == "eth":
        # Nur ausdrücklich als Chemie markierte Beiträge mit verlässlicher Zuordnung.
        if "chemie" not in rubriken or "perspektiven" in rubriken or not autor:
            return None
    if schluessel == "netz" and (not IT_THEMEN.search(titel) or not autor):
        return None
    link = next((k.get("href") or k.text or "" for k in e.findall("{*}link")
                 if k.get("rel", "alternate") == "alternate"), "")
    zeit = datum(feld("published") or feld("pubDate") or feld("date") or feld("updated"))
    artikel = {"sourceId": schluessel, "source": quelle.name, "subject": quelle.fach,
               "title": titel, "url": artikellink(link, quelle), "date": zeit}
    if autor and schluessel in ("netz", "eth"):
        artikel["author"] = autor
    if quelle.anreisser:
        vorschau = text(feld("summary") or feld("description") or feld("content"))
        # ETH-Texte weder kürzen noch umschreiben. Nur vollständige kurze Feedtexte.
        if schluessel == "eth" and 0 < len(vorschau) <= 330:
            artikel["summary"] = vorschau
        if schluessel == "klicksafe" and vorschau:
            satz = re.split(r"(?<=[.!?])\s+(?=[A-ZÄÖÜ„])", vorschau)[0]
            if len(satz) <= 245:
                artikel["summary"] = satz
    return artikel


def lesen(daten: bytes, schluessel: str) -> list:
    # Die ausgewählten Feeds verwenden UTF-8. Keine DTD, Entitäten oder Fremdobjekte.
    if len(daten) > MAX_BYTES or b"\0" in daten:
        raise ValueError("Zu groß oder ungültig kodiert")
    xml = daten.decode("utf-8-sig")
    if re.search(r"<!\s*(DOCTYPE|ENTITY)", xml, re.I):
        raise ValueError("Unsichere XML-Deklaration")
    wurzel = ET.fromstring(xml)
    eintraege = wurzel.findall("{*}channel/{*}item") + wurzel.findall("{*}entry")
    if not eintraege:
        raise ValueError("Keine RSS- oder Atom-Einträge")
    ergebnis = []
    for element in eintraege[:300]:
        try:
            artikel = beitrag(element, schluessel)
            if artikel:
                ergebnis.append(artikel)
        except (ValueError, TypeError, IndexError, OverflowError):
            continue  # Einzelne defekte Beiträge blockieren die übrigen nicht.
    if not ergebnis:
        raise ValueError("Keine geeigneten Einträge")
    return ergebnis


def eindeutig(artikel):
    links, titel = set(), set()
    for a in sorted(artikel, key=lambda x: x["date"], reverse=True):
        url = a["url"].rstrip("/")
        name = re.sub(r"[\W_]", "", unicodedata.normalize("NFKC", a["title"]).casefold())
        if url in links or name in titel:
            continue
        links.add(url)
        titel.add(name)
        yield a


def aktualisieren(datei=DATEI, laden=abrufen) -> bool:
    alt = json.loads(datei.read_text("utf-8")) if datei.exists() else {}
    artikel, staende = [], {}
    erfolgreich = 0
    jetzt = datetime.now(timezone.utc).isoformat(timespec="seconds")
    with ThreadPoolExecutor(max_workers=4) as pool:
        auftraege = {k: pool.submit(laden, q) for k, q in QUELLEN.items()}
        for k, auftrag in auftraege.items():
            bisher = [a for a in alt.get("items", []) if a.get("sourceId") == k]
            try:
                neu = lesen(auftrag.result(), k)
                bestand = list(eindeutig(neu))
                if len(bestand) < 2:
                    bestand = list(eindeutig(bestand + bisher))
                staende[k] = jetzt
                erfolgreich += 1
                print(f"{QUELLEN[k].name} – {len(neu)} passende Beiträge")
            except Exception as fehler:  # Quelle isolieren, auch bei Netzwerkfehlern.
                bestand = bisher
                staende[k] = alt.get("sources", {}).get(k)
                print(f"::warning::{QUELLEN[k].name} – {type(fehler).__name__}. "
                      f"{len(bisher)} bisherige Beiträge bleiben erhalten.")
            artikel.extend(bestand[:MAX_PRO_QUELLE])
    if not erfolgreich:
        print("Keine Quelle aktualisiert. Der letzte Stand bleibt unverändert.")
        return False

    ausgabe = {"updatedAt": jetzt, "sources": staende, "items": list(eindeutig(artikel))}
    # Erst nach dem vollständigen Schreiben den letzten gültigen Stand ersetzen.
    tmp = datei.with_suffix(".tmp")
    tmp.write_text(json.dumps(ausgabe, indent=2, ensure_ascii=False) + "\n", "utf-8")
    tmp.replace(datei)
    return True


if __name__ == "__main__":
    sys.exit(0 if aktualisieren() else 2)
