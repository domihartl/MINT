# Science & Code

**Entdecken. Verstehen. Anwenden.**

Ein Unterrichtsportal für Chemie, Physik und IT. Die Website läuft mit HTML, CSS und JavaScript. GitHub Actions holt die Nachrichten mit Python und stellt die fertigen Dateien auf GitHub Pages bereit. Für den Besuch der Seite brauchen die Lernenden kein Konto.

## Vor dem Veröffentlichen

1. Entpacke die ZIP-Datei. Öffne den Ordner, in dem `index.html` liegt. Das ist der Projektordner.
2. Öffne `einstellungen.js` in einem Texteditor. Ersetze `[Vorname Nachname]` und passe bei Bedarf Name, Motto und Vorstellung an. Lass die Anführungszeichen stehen.
3. Ergänze Schule und Kontakt in `ueber-mich.html`. Ersetze die Platzhalter in `impressum.html` und `datenschutz.html` durch die mit der Schule abgestimmten Angaben. Entferne dort auch „In Vorbereitung“. Die Vorlagen enthalten keine fertigen Rechtstexte.
4. Prüfe, welche Materialien du öffentlich weitergeben darfst. Im unten beschriebenen öffentlichen Repository sind auch Dateien und ältere Versionen einsehbar. Lass Namen von Lernenden, Noten, Klassenlisten, Zugangsdaten und interne Unterlagen weg.

## 1. Ein GitHub-Repository erstellen

1. Melde dich auf [GitHub](https://github.com/) an und öffne [New repository](https://github.com/new).
2. Wähle als Namen zum Beispiel `science-code`. Für die kostenlose Variante mit einem persönlichen GitHub-Free-Konto wähle **Public**.
3. Erstelle das Repository mit **Create repository**. Eine zusätzliche README, Lizenz oder .gitignore brauchst du im Dialog nicht.
4. Diese Anleitung verwendet den Standardzweig **main**. Falls dein Standardzweig anders heißt, benenne ihn in GitHub in `main` um oder ersetze die Zweigangaben im Workflow durch seinen Namen.

## 2. Die Dateien hochladen

Die folgenden Schritte funktionieren im Browser. Am einfachsten ist es, den Workflow erst in Schritt 4 einzurichten. Damit beginnt der erste Lauf, wenn GitHub Pages schon eingeschaltet ist.

1. Klicke im leeren Repository auf **uploading an existing file**. Bei einem bereits vorhandenen Repository heißt der Weg **Add file → Upload files**.
2. Ziehe aus dem entpackten Projektordner alle sichtbaren Dateien und Ordner in die Upload-Fläche. Dazu gehören die HTML-, CSS-, JavaScript-, JSON- und Python-Dateien sowie `bilder`, `schrift` und `tests`. Der Ordner `materialien` ist zunächst leer und kann beim ersten Upload fehlen. Die ausgeblendete `.gitignore` ist für den Browser-Upload optional.
3. Klicke **Commit changes** und speichere in `main`. Kontrolliere im Reiter **Code**, dass `index.html`, `update_news.py` und `news.json` direkt auf der obersten Ebene liegen. Eine ZIP-Datei oder ein zusätzlicher übergeordneter Ordner würde die relativen Pfade verändern.
4. Der Ordner `.github` wird von manchen Dateimanagern ausgeblendet. In Windows schaltest du im Explorer **Ansicht → Anzeigen → Ausgeblendete Elemente** ein. Im Finder auf dem Mac hilft **Umschalt + Befehl + Punkt**. Schritt 4 erklärt, wie du den Workflow separat anlegst.

Wenn du Git oder GitHub Desktop verwendest, kannst du den gesamten Inhalt einschließlich `.github` in einem Schritt hochladen. Falls der automatische erste Lauf vor Aktivierung von Pages fehlschlägt, starte ihn nach Schritt 3 manuell erneut.

## 3. GitHub Pages einschalten

1. Öffne im Repository **Settings → Pages**.
2. Wähle unter **Build and deployment → Source** die Option **GitHub Actions**. Das Projekt bringt seinen eigenen Workflow mit. Du brauchst keine zusätzliche Vorlage.
3. Die Adresse wird nach der ersten erfolgreichen Bereitstellung dort angezeigt. Bei dem Beispielnamen lautet sie üblicherweise `https://DEIN-BENUTZERNAME.github.io/science-code/`.

## 4. Die automatische Aktualisierung einrichten

1. Prüfe im Reiter **Code**, ob es bereits die Datei `.github/workflows/update-news.yml` gibt. Ist sie vorhanden, gehe direkt zu Punkt 4.
2. Klicke **Add file → Create new file** und gib als Dateinamen exakt `.github/workflows/update-news.yml` ein. Die Schrägstriche legen die Verzeichnisse an.
3. Öffne die gleichnamige Datei aus dem entpackten Projekt mit einem Texteditor. Kopiere den vollständigen Inhalt einschließlich der Einrückungen in den GitHub-Editor. Speichere mit **Commit changes** auf `main`.
4. Öffne **Actions → Nachrichten und GitHub Pages**. Erlaube GitHub Actions, falls sie für dieses Repository noch ausgeschaltet sind. Der Workflow verwendet ausschließlich offizielle GitHub-Aktionen und das automatisch bereitgestellte Token. Es sind keine selbst erstellten Schlüssel nötig.
5. Der Zeitplan `17 */6 * * *` startet um 00:17, 06:17, 12:17 und 18:17 UTC. In Deutschland ist das im Winter eine Stunde und im Sommer zwei Stunden später. GitHub kann Läufe verzögern. Jeder eigene Push auf `main` startet ebenfalls einen Lauf.

Der erste Auftrag braucht Schreibzugriff auf die Datei `news.json` im Zweig `main`. Der zweite darf das Pages-Paket veröffentlichen. Die Datei enthält die benötigten Berechtigungen. Regeln der Schule, geschützte Zweige oder Freigaben für die Umgebung `github-pages` können diese einschränken. Kläre solche Einschränkungen mit der Repository-Administration.

## 5. Die Funktion überprüfen

1. Öffne **Actions → Nachrichten und GitHub Pages → Run workflow**. Wähle **main** und bestätige mit **Run workflow**.
2. Öffne den gestarteten Lauf. Der Auftrag **vorbereiten** führt die Tests aus, lädt die Quellen, speichert die Nachrichten und packt die öffentlichen Dateien. Unter **Nachrichten aktualisieren** steht die Zahl der geeigneten Meldungen pro Quelle.
3. Prüfe den Auftrag **veroeffentlichen**. Öffne nach dem grünen Haken die dort oder unter **Settings → Pages** angezeigte Website.
4. Unter **Aktuelles** sollten bei ausreichender Datenlage zwei Meldungen pro Fach erscheinen. Teste die Fachfilter, **Weitere Nachrichten anzeigen** und den externen Link einer Meldung. Die angezeigte Zeit ist die Berliner Ortszeit.
5. Vergleiche unter **Code → news.json** das Feld `updatedAt` mit dem vorherigen Stand. Es wird in UTC gespeichert. Unter `sources` steht die letzte erfolgreiche Aktualisierung je Quelle. Der Bot schreibt nur `news.json` zurück. Die Veröffentlichung erfolgt anschließend im selben Workflow.
6. Bei einer Warnung behält eine ausgefallene Quelle ihren letzten verwertbaren Stand. Fallen alle Quellen aus, bleiben Datei und Zeitstempel unverändert. Andere Änderungen der Website können trotzdem veröffentlicht werden. Ohne Einträge zeigt die Startseite einen Hinweis.

### Häufige Probleme

| Beobachtung | Mögliche Abhilfe |
| --- | --- |
| Der Workflow ist unsichtbar | Prüfe den exakten Pfad einschließlich des Punktes vor `.github`, den Standardzweig und die Freigabe von Actions. |
| Die Website zeigt 404 | Prüfe in Pages die Quelle **GitHub Actions**, den letzten Bereitstellungsauftrag und die Lage von `index.html`. |
| `git push` meldet 403 oder einen geschützten Zweig | Prüfe, ob die Regeln der Organisation das Schreiben mit `GITHUB_TOKEN` zulassen. Hinterlege kein Kennwort im Code. |
| Der Push wird nach einer gleichzeitigen Änderung abgelehnt | Starte den Workflow erneut. Der neue Lauf lädt zuerst den aktuellen Stand. |
| Eine Meldung fehlt | Der Filter kann Werbung, fachfremde Texte oder unvollständige Einträge ausschließen. Prüfe das Laufprotokoll und den Originalfeed. |
| Der Zeitplan ist deaktiviert | GitHub kann geplante Läufe in öffentlichen Repositorys nach 60 Tagen ohne Aktivität deaktivieren. Öffne den Workflow unter **Actions** und wähle **Enable workflow**. |
| Lokal fehlen die Nachrichten | Ein Doppelklick auf `index.html` kann den JSON-Abruf und externe SVG-Symbole blockieren. Verwende den lokalen Test unten. |

## 6. Unterrichtsmaterial ergänzen

Beispiel für ein Arbeitsblatt der Klasse 8 im Fach Chemie.

1. Speichere eine zur Veröffentlichung freigegebene PDF als `teilchenmodell.pdf`.
2. Öffne im Repository den Ordner `materialien` und lade die Datei über **Add file → Upload files** hoch. Fehlt der Ordner, kannst du ihn lokal anlegen, die PDF hineinlegen und den ganzen Ordner ins Hauptverzeichnis ziehen.
3. Öffne `materialien.js` im Hauptverzeichnis und klicke auf den Stift. Suche im Abschnitt `chemie` den Eintrag `blatt: [],`. Ersetze genau diese Zeile durch den folgenden Block.

```js
blatt: [
  { titel: "Klasse 8 – Teilchenmodell (PDF)", ziel: "materialien/teilchenmodell.pdf" }
],
```

4. Speichere mit **Commit changes**. Der Workflow startet selbstständig. Öffne nach der Veröffentlichung **Chemie → Arbeitsblätter** und prüfe den Link.
5. Weitere Einträge trennst du innerhalb der eckigen Klammern durch Kommas. Beim letzten Eintrag ist ein Komma optional. Der Dateiname muss einschließlich Groß- und Kleinschreibung genau stimmen. Verwende keine Schrägstriche am Anfang lokaler Pfade.

Für Jahrgangsstufen sind auch reine Texte möglich, etwa `stufen: [{ titel: "Klassen 8 und 9" }],`. Für Videos kannst du eine freigegebene HTTPS-Adresse als Ziel einsetzen. Externe Videos werden erst beim Anklicken auf ihrer Ursprungsseite geöffnet.

## Was ändere ich wo?

| Aufgabe | Datei und Stelle |
| --- | --- |
| Name, Motto, Lehrkraft, Vorstellung | `einstellungen.js` im Objekt `PORTAL` |
| Schule und Kontakt | `ueber-mich.html` |
| Rechtliche Angaben | `impressum.html` und `datenschutz.html` |
| Grund- und Fachfarben | `style.css` ganz oben. Die dunkleren Knopffarben sorgen für Kontrast mit weißer Schrift. |
| Kategorien und Materialien | `materialien.js` mit den Schlüsseln `stufen`, `buch`, `blatt`, `aufgabe`, `video`, `interaktiv`, `quiz` und `links` |
| Lernzettel und Rechner | `lernzettel.html` und `lernzettel.js` |
| 30 Fakten und 12 Fragen | `wissen.js` in `FAKTEN` und `FRAGEN`. Vier Antworten angeben. Die erste hat die Nummer 1. |
| Navigation, Quizanzeige und Karten | `script.js` |
| Nachrichten und Filter | `update_news.py` in `QUELLEN`, `WERBUNG`, `IT_THEMEN` und `beitrag`. Die erlaubten Domains stehen zusätzlich in `script.js` in `HOSTS`. |
| Zeitplan und Veröffentlichung | `.github/workflows/update-news.yml` |
| Logo, Fachzeichnungen und Symbole | `bilder/` mit eigenständigen SVG-Dateien |
| Schrift und Lizenz | `schrift/inter.woff2` und `schrift/OFL.txt` |

Jede leere Kategorienliste zeigt „In Vorbereitung“. Die Fachquizze verwenden die Fragen aus der gemeinsamen Sammlung. Wenn du die Zahl der Fragen änderst, passe auch die Linktexte in `materialien.js` an. Die Wissensfakten wechseln täglich, die Wochenfrage montags. Beide verwenden die Zeitzone Europe/Berlin. Nur die Designwahl wird im Browser gespeichert.

## Nachrichtenquellen und Bedingungen

Die folgenden Endpunkte lieferten bei der Prüfung am **16. Dezember 2026** verwertbares RSS oder Atom. Die Bedingungen können sich ändern. Prüfe sie vor einer eigenen Veröffentlichung und gelegentlich im laufenden Betrieb. Das Portal übernimmt keine Bilder aus den Feeds.

| Quelle | Auswahl und Darstellung | Hinweise der Redaktion |
| --- | --- | --- |
| [ETH Zürich](https://ethz.ch/de/utils/rss.html) · [Atom](https://www.ethz.ch/de/news-und-veranstaltungen/eth-news/news/_jcr_content.feed) | Kategorie Chemie, mit Autorenschaft, ohne „Perspektiven“. Nur kurze vollständige Feedtexte als Anreißer. Verlinkung zum Original und zur Übersicht der ETH-News. | [Bedingungen für ETH-News](https://ethz.ch/de/news-und-veranstaltungen/eth-news/redaktion.html) |
| [Welt der Physik](https://www.weltderphysik.de/wir/dienste-im-web) · [RSS](https://www.weltderphysik.de/rss.xml) | Titel als Link, Datum und Quelle. Die Freigabe weiterer Inhalte kann je Beitrag unterschiedlich sein. | [FAQ zur Verlinkung](https://www.weltderphysik.de/service/faq) |
| [klicksafe](https://www.klicksafe.de/rss) · [RSS](https://www.klicksafe.de/rss.xml) | Nachrichten zur Medienkompetenz, mit kurzem Einleitungssatz, falls verfügbar. | [Informationen zur Einbindung](https://www.klicksafe.de/rss). Das Team freut sich über eine freiwillige Nachricht. |
| [netzpolitik.org](https://netzpolitik.org/) · [RSS](https://netzpolitik.org/feed/) | Auswahl über IT-Schlagwörter im Titel. Titel als Link, Quelle, Autorenschaft und Datum. Keine übernommenen Artikeltexte. | [Impressum und Lizenzhinweise](https://netzpolitik.org/impressum/) |

**Informationsdienst Wissenschaft (idw)** bleibt deaktiviert. Der idw beschreibt die öffentliche Übernahme als Angebot nach Rücksprache und das individuelle RSS-Abonnement als konfigurierbare Auswahl. Siehe [Content-Übernahme](https://idw-online.de/de/apiconcept) und [FAQ](https://idw-online.de/de/faq). Eine allgemeine freigegebene Adresse für die automatische Weiterveröffentlichung des Fachgebiets Chemie liegt nicht vor. Deshalb ist keine Adresse geraten oder ein persönlicher Feed veröffentlicht worden.

Wenn du vom idw eine ausdrückliche Freigabe und eine geeignete öffentliche HTTPS-Feedadresse ohne Zugangsdaten erhältst, kannst du in `QUELLEN` eine weitere Quelle nach dem Muster von `wdp` mit dem Fach `chemie` eintragen. Prüfe, ob RSS oder Atom und die bereitgestellten Felder zum Parser passen. Ergänze die freigegebenen Domains in `HOSTS`, die Quellenhinweise in `quellen.html` und die vereinbarten Darstellungsregeln in `beitrag`. Trage keine persönlichen Abonnement-Links ein.

### Technische Hinweise

- Die Anwendung verwendet nur eigene Webdateien und die lokal gespeicherte Schrift [Inter](https://rsms.me/inter/) unter der SIL Open Font License. Sie setzt keine Cookies und lädt keine Analyse-, Werbe- oder Schriftanbieter. Die Hosting-Plattform verarbeitet beim Aufruf technische Daten. Berücksichtige das bei den Datenschutzhinweisen.
- Der Aktualisierer akzeptiert ausschließlich die freigegebenen HTTPS-Hosts. Er begrenzt Zeit und Größe, lehnt unsichere XML-Deklarationen ab und speichert lesbaren Text. Das Frontend prüft die Links erneut und setzt Fremdtexte über `textContent`.
- Doppelte URLs und normalisierte Überschriften werden aussortiert. Pro Quelle bleiben höchstens zwölf Beiträge erhalten. Automatische Filter ersetzen keine redaktionelle Prüfung.
- In das Pages-Paket kommen die HTML-, CSS- und JavaScript-Dateien im Hauptordner, `news.json` sowie `bilder`, `schrift` und `materialien`. Für neue öffentliche Ordner musst du den Kopierschritt im Workflow ergänzen.
- Die Links zu [GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site), [eigenen Workflows](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages) und [Zeitplänen](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows#schedule) führen zur offiziellen Dokumentation.

## Lokal ausprobieren und testen

Falls Python ab Version 3.11 installiert ist, öffne ein Terminal im Projektordner. Die Website benötigt keine Paketinstallation.

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

Öffne anschließend [die lokale Startseite](http://127.0.0.1:8000/). Mit **Strg + C** beendest du den Server. Unter Windows kannst du in den Befehlen `python3` durch `py -3` ersetzen.

Für einen Test ohne Internetzugriff führe im Projektordner den folgenden Befehl aus.

```sh
python3 -m unittest discover -s tests -v
```

Für einen echten Abruf aller konfigurierten Feeds verwende den nächsten Befehl. Er aktualisiert die lokale Datei `news.json`. Bei einem Totalausfall bleibt der bisherige Stand bestehen und das Skript endet mit Status 2.

```sh
python3 update_news.py
```

Bei der Erstellung wurden der echte Abruf aller vier Feeds, die Offline-Tests sowie die Workflow-Syntax geprüft. In Chromium wurden alle neun Seiten mit simulierten Breiten von 320 bis 1.920 Pixeln unter einem Projektpfad getestet. Geprüft wurden auch die internen Links, das Mobilmenü, beide Designs, die Lernangebote, das Nachladen, leere Nachrichten und der Kalenderwechsel. Ein echter Lauf in deinem GitHub-Konto und ein Test auf einem physischen Schul-iPad stehen noch aus.
