# Silent Reef – das Spiel der Handzeichen

Ein kooperatives Unterwasser-Stichspiel für 3–5 Spieler im Browser. Ihr gewinnt genau die Stiche, die eure Aufträge verlangen, und verständigt euch dabei nur mit Handzeichen.

**Spielen:** https://nicolaviolette.github.io/silent-reef/

## So spielt ihr online

1. Name und Figur wählen (Taucher, Rochen, Hai oder Wal), dann **Neue Tauchgruppe gründen**.
2. Den Einladungslink aus der Lobby an deine Freunde schicken.
3. Sie öffnen den Link, wählen Name und Figur und klicken auf **Beitreten**.
4. Wer die Gruppe gründet, ist Gastgeber. Sein Browser-Tab muss während des Spiels offen bleiben.

Die Browser verbinden sich direkt miteinander (WebRTC über [PeerJS](https://peerjs.com/)). Es gibt keinen eigenen Server und kein Konto. In manchen Firmen- oder Uni-Netzen können solche Direktverbindungen blockiert sein. Der **Probetauchgang** spielt alle Plätze auf einem Gerät und läuft immer.

## Inhalt

- 63 Aufträge (als Kartenbilder dargestellt), 30 Tauchgänge in der Expedition und ein freies Spiel mit wählbarer Schwierigkeit
- Sonderregeln: trübes Wasser, knappe Luft, Stille, wechselnde Sicht, Luftvorrat (Zeitlimit), Signalboje
- 3D-Figuren, die im Wasser schweben: acht Taucher mit verschiedenen Gesichtern, Rochen, Hai, Wal, Axolotl, Oktopus, Seepferdchen, Krabbe, Clownfisch und Schildkröte (eigene kleine WebGL-Engine, keine Bibliothek)
- Neben jeder Figur: ihre Aufträge, ihr Handzeichen als Sprechblase und der Stapel gewonnener Stiche
- Funkkanal (Chat) mit Emoji-Reaktionen, Tauchertafel zum Malen – als Flaschenpost schicken oder mit dem Kugelfisch werfen
- Zufällige Perlen und Schatztruhen zum Schnappen, vorbeischwimmende Schildkröte, fliegende Karten, Sounds, Konfetti und Auszeichnungen

## Entwicklung

Der Quelltext liegt in `src/`: Spiellogik in `engine.js`, 3D-Figuren in `r3.js`, Netzwerk in `net.js` und `connect.js`, Oberfläche in `ui.js`, `events.js`, `style.css` und `body.html`, Sounds und Effekte in `fx.js`. Nach Änderungen baust du die Seite mit:

```
python3 build.py
```

Das erzeugt `index.html` – eine einzelne Datei, die GitHub Pages direkt ausliefert.

## Hinweis

Silent Reef ist ein eigenständiges Fan-Projekt für private Spieleabende. Spielidee: kooperatives Stichspiel mit Aufträgen und eingeschränkter Kommunikation. Name, Aufträge, Expedition, Texte und Grafiken sind eigene Entwürfe.
