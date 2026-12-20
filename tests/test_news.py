"""Simuliert RSS, Atom, Werbung und Ausfälle ohne Internetzugang."""
import json
import tempfile
import unittest
from contextlib import redirect_stdout
from io import StringIO
from pathlib import Path
from unittest.mock import patch

import update_news as news

RSS = b"""<rss><channel>
<item><title>Ein Stern am Himmel</title>
<link>https://www.weltderphysik.de/stern?utm_medium=rss</link>
<pubDate>Sat, 03 Jan 2026 10:00:00 +0100</pubDate></item>
<item><title>Anzeige: Sonderangebot</title>
<link>https://www.weltderphysik.de/werbung</link>
<pubDate>Sat, 03 Jan 2026 10:00:00 +0100</pubDate></item></channel></rss>"""
ATOM = b"""<feed xmlns="http://www.w3.org/2005/Atom"><entry>
<title>Warum reagiert Eisen?</title><author><name>Testredaktion</name></author>
<category term="Chemie"/><link href="https://ethz.ch/artikel"/>
<published>2026-01-02T10:00:00Z</published>
<content type="html">&lt;b&gt;Eisen&lt;/b&gt; reagiert.&lt;script&gt;Code&lt;/script&gt;</content>
</entry></feed>"""


class TestNews(unittest.TestCase):
    def test_rss_werbung_tracking_und_zeit(self):
        artikel = news.lesen(RSS, "wdp")
        self.assertEqual(len(artikel), 1)
        self.assertEqual(artikel[0]["url"], "https://www.weltderphysik.de/stern")
        self.assertEqual(artikel[0]["date"], "2026-01-03T09:00:00+00:00")
        self.assertNotIn("summary", artikel[0])

    def test_atom_fachfilter_autor_und_klartext(self):
        artikel = news.lesen(ATOM, "eth")[0]
        self.assertEqual(artikel["subject"], "chemie")
        self.assertEqual(artikel["author"], "Testredaktion")
        self.assertEqual(artikel["summary"], "Eisen reagiert.")
        for daten in [ATOM.replace(b"Chemie", b"Kunst"), ATOM.replace(b"Testredaktion", b"")]:
            with self.assertRaises(ValueError):
                news.lesen(daten, "eth")

    def test_unsichere_daten(self):
        for daten in [b"<!DOCTYPE rss>" + RSS, b"x" * (news.MAX_BYTES + 1), b"\x00", b"<html/>"]:
            with self.assertRaises(ValueError):
                news.lesen(daten, "wdp")
        for url in ["javascript:void(0)", "http://ethz.ch/test", "https://ethz.ch@fremd.invalid/t",
                    "https://ethz.ch.fremd.invalid/x", "https://ethz.ch:8080/x"]:
            with self.assertRaises(ValueError):
                news.artikellink(url, news.QUELLEN["eth"])

    def test_doppelte_titel_und_links(self):
        a = news.lesen(RSS, "wdp")[0]
        gleich = [a, dict(a, title="Anderer Titel"), dict(a, url=a["url"] + "2", title=a["title"].upper() + "!")]
        self.assertEqual(list(news.eindeutig(gleich)), [a])

    def test_ausfall_einer_und_aller_quellen(self):
        quellen = {k: news.QUELLEN[k] for k in ("wdp", "eth")}

        def laden(q):
            return RSS if q.name == "Welt der Physik" else ATOM

        def teilweise(q):
            if q.name == "ETH Zürich":
                raise TimeoutError
            return RSS.replace(b"Ein Stern", b"Ein Planet")

        with tempfile.TemporaryDirectory() as ort, patch.object(news, "QUELLEN", quellen), redirect_stdout(StringIO()):
            pfad = Path(ort, "news.json")
            self.assertTrue(news.aktualisieren(pfad, laden))
            self.assertTrue(news.aktualisieren(pfad, teilweise))
            daten = pfad.read_bytes()
            titel = [a["title"] for a in json.loads(daten)["items"]]
            self.assertIn("Warum reagiert Eisen?", titel)
            self.assertIn("Ein Planet am Himmel", titel)
            self.assertFalse(news.aktualisieren(pfad, lambda q: b"<leer/>"))
            self.assertEqual(pfad.read_bytes(), daten)


if __name__ == "__main__":
    unittest.main()
