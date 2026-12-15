# Klingende Bilder · Code trifft Kunst

**Ein Workshop der Azubi Digital Akademie**

Wie klingt eine gemalte Wolke, wenn ich sie berühre? Und was passiert, wenn ich eine einzige Zahl im Code ändere?

In diesem Workshop bauen die Teilnehmenden aus einer Leinwand ein spielbares Instrument. Sie gestalten drei leitfähige Flächen, nehmen Geräusche auf und programmieren, wie ihr Bild auf Berührungen reagiert.

**Der ESP32 erkennt die Berührung. Der Browser spielt den Klang.** Das ist für die Fehlersuche im Kurs die wichtigste Unterscheidung.

[Workshop öffnen](https://ogy.de/ada-sound) · [Kurs mit Mischpult](https://jnicolay.github.io/code-trifft-kunst/?kurs=kinder) · [Zur technischen Dokumentation](#am-code-arbeiten)

## Wenn ihr den Workshop zum ersten Mal leitet

Probiert zuerst selbst aus, wie sich das Instrument spielt. Dafür braucht ihr noch keine Hardware.

1. Öffnet den Workshop im akademie.azubi.diigtal Bereich unter Kurse -> Workshops und aktiviert den QR-Code für den Check-In der TN. Die Antwort auf die Check-in-Frage ist **Alter und Geschlecht**. Im Kurs scannen die Teilnehmenden den bereitgestellten QR-Code an der Tafel.
2. Zum Testen für euch: Bestätigt den Browser und wählt bei Schritt 02 **Ohne Board ausprobieren**.
3. Tippt auf Beat, Melodie und Bass. Spielt zwei davon gleichzeitig. Welchen Klang würdet ihr einer großen Fläche zuordnen? Welchen einer kleinen?
4. Geht die Aufgaben im Demo-Modus bis Schritt 08 durch. Wählt **Chipmunk**, ändert im ersten Befehl die Zahl von `1.8` auf `0.6` und drückt auf Play.
5. Probiert den Abschluss mit einem eigenen Testfoto aus und speichert das Badge.

Der Demo-Modus eignet sich auch für Gruppen, die während des Workshops auf ein Board warten. **Plant vor dem Kurs zusätzlich einen Durchlauf mit einem echten Board und dem vorgesehenen Handy ein.**

## Vor dem Workshop
Pro TN muss ein ESP32-Board mit BLE bespielt werden. Es sollte einen USB-C Eingang haben. Per Handy, PC, Powerbank oder anderer Stromquelle über USB-C könnt ihr den ESP32 einschalten. Mit dem Handy oder Laptop stellt ihr die Verbindung zwischen Webseite und Board her. Aus dem Handy oder PC kommt dann auch der Sound. 

Größter Stolperstein in Schulen: 
 - TN haben altes iPhone mit Lightning-Kabel - das liefert keinen Strom. Nutzt eine andere Stromquelle, der Rest wird funktionieren. 
 - TN checken Bluefy nicht und öffnen immer wieder alles in Safari - das klappt nicht. iPhone nur Bluefy - Android ist easy.
 - Schule verbietet Handy, hat aber auch keine PCs, die irgendwas erlauben - dann möglichst Tablets mit Bluetooth verwenden, das sollte gehen. Falls auch das nicht geht: Macht den Workshop im Demo Modus, lasst die Bilder malen, verkabelt und demonstriert am eigenen Handy / PC die echte Verbindung. Dann müssen die TN den letzten Schritt allein zuhause machen.

Das dürfte aber alles gewesen sein - andere Hürden gibt es nicht. Und die haben alle eine Lösung. Klärt mit den Schulen vorher, ob sie Geräte haben, Handys (noch besser Tablets mit Bluetooth) erlauben an dem Tag, ob es ein Waschbecken zum Reinigen der Mal-Utensilien gibt, organisiert für jede Person eine Leinwand, einen ESP32 (bereits programmiert), checkt pro Gerät 3 kleine Jumper-Kabel, ausreichend Farben und Kupferband, Pinsel, Küchenrolle, Tisch-Schutz-Decken, Paletten, Kabel, ... und Verpflegung für die Pause. 

### Kurslink auswählen

| Variante | Was die Gruppe in Schritt 08 sieht |
| --- | --- |
| [Code](https://jnicolay.github.io/code-trifft-kunst/?kurs=code) | Code-Bar mit Beispielen, JavaScript-Editor und Programmierhilfe |
| [Kinder](https://jnicolay.github.io/code-trifft-kunst/?kurs=kinder) | Dieselben Werkzeuge und darunter ein aufklappbares Live-FX-Mischpult |

Die Kursleitung entscheidet, welcher Einstieg zur Gruppe passt. Für die Auswahl reicht der jeweilige Link. Der [Kurzlink](https://ogy.de/ada-sound) führt zur Standardvariante. Für den Kinderkurs bitte den vollständigen Link inklusive `?kurs=kinder` teilen, auch beim Wechsel zu Bluefy.

### Material und Technik

- [ ] Aktuellen QR-Code für den **ADA-Check-in** an die Tafel hängen. Den **Workshop-Link** daneben gut lesbar bereitstellen.
- [ ] Pro Bild eine Leinwand, Skizzenpapier, Stift, Malmaterial, leitfähige schwarze Farbe oder Kupferband, drei Anschlusskabel und Klebeband vorbereiten.
- [ ] Nummerierte ESP32-Boards mit passender Firmware, USB-C-Kabel und Stromquellen bereitlegen. Die drei Touch-Pins am verwendeten Board zeigen oder markieren.
- [ ] Auf dem iPhone die Workshop-Seite in [Bluefy](https://apps.apple.com/de/app/bluefy-web-ble-browser/id1492822055) öffnen. Für Android und Computer verwenden wir Chrome. Die Installation auf Schulgeräten vorher klären.
- [ ] Lautstärke, Bluetooth, Mikrofon und Dateidownload auf den Kursgeräten testen. Auf dem iPhone den Stummmodus ausschalten.
- [ ] Ein Board verbinden, alle drei Pins einzeln testen und die Verbindung anschließend wieder trennen. So ist das Board für die nächste Gruppe frei.

### ESP32 vorbereiten · Die `.ino`-Datei aufspielen

Die `.ino` ist das Programm für das Board. Ihr braucht sie bei neuen Boards oder wenn ihr die Firmware aktualisiert. Ist das Board schon eingerichtet und reagieren alle drei Pins, könnt ihr diesen Abschnitt überspringen. Änderungen an GitHub Pages aktualisieren das Board nicht.

1. **Sketch öffnen.** Öffnet die separat bereitgestellte `.ino` in der Arduino IDE. Fehlt die ESP32-Auswahl, installiert über die Boardverwaltung **esp32 von Espressif Systems**.
2. **Board auswählen.** Schließt das Board mit einem USB-Datenkabel an. Wählt unter **Werkzeuge → Board → esp32** das passende Modell. Für ein klassisches ESP32-NodeMCU mit ESP32-WROOM-32 könnt ihr **ESP32 Dev Module** verwenden. Die Nummer auf der Rückseite dient der Bluetooth-Zuordnung.
3. **Port finden.** Schaut unter **Werkzeuge → Port**, zieht das Board kurz ab und steckt es wieder ein. Wählt den Eintrag, der dabei verschwindet und wieder auftaucht. Er kann bei jedem Rechner oder Board anders heißen. Erscheint kein neuer Port, probiert ein anderes Datenkabel.
4. **Platz für das Programm schaffen.** Der Klangbild-Sketch kann für die Standardpartition zu groß sein. Wählt bei einem passenden ESP32 mit 4 MB Flash unter **Werkzeuge → Partition Scheme** die Option **Huge APP (3MB No OTA/1MB SPIFFS)**. Damit stehen dem Programm 3 MB zur Verfügung. Updates laufen dann per USB. Lasst **Flash Size** auf der tatsächlichen Speichergröße des Boards.
5. **Prüfen und hochladen.** Klickt erst auf das Häkchen, dann auf den Pfeil nach rechts. Wartet, bis die IDE den Upload bestätigt. Öffnet anschließend die Workshop-Seite und testet in Schritt 02 und 03 die Bluetooth-Verbindung und alle drei Pins.

> Bei „Sketch too big“ prüfe ich zuerst das Board und danach noch einmal **Partition Scheme**. Wenn ihr das Boardmodell wechselt, kontrolliert die Einstellung erneut. [Zum Werkzeugmenü von Espressif](https://docs.espressif.com/projects/arduino-esp32/en/latest/guides/tools_menu.html)

## Ablauf und Freischaltung

| Schritt | Aufgabe | Worauf ihr achten könnt |
| --- | --- | --- |
| 00 · Check-in | QR-Code scannen und Quiz beantworten | Das Quiz fragt nur ab, welche Angaben beim externen Check-in vorkamen. |
| 01 · Browser | Kursseite im passenden Browser öffnen | Nach einem Browserwechsel kann das Quiz erneut erscheinen. |
| 02 · Board | Nummer ablesen, Strom anschließen und per Bluetooth verbinden | Die Nummer auf der Rückseite mit dem Gerätenamen abgleichen. |
| 03 · Soundcheck | Drei Tasten und drei Pins ausprobieren | Die App zählt Bildschirm und Board getrennt. Im Demo-Modus entfallen die Pins. |
| 04 · Skizze | Drei Flächen mit je einem Weg zum Rand zeichnen | Der Fünf-Minuten-Timer hilft beim Einstieg. Die Gruppe darf früher weitergehen. |
| 05 · Atelier | Skizze zeigen, Material holen und malen | Prüft auch am Rand, ob alle leitfähigen Wege voneinander getrennt sind. |
| 06 · Sounds | Aufnehmen, Dateien laden oder die eingebauten Sounds behalten | Nutzt die Trockenzeit. Lasst die Gruppe vor dem Verkabeln ein Projekt exportieren. |
| 07 · Verkabelung | Das trockene Bild anschließen und testen | Beim Verkabeln Strom trennen. Anschließend wieder verbinden und jede Fläche einzeln spielen. |
| 08 · Code | Einen Wert oder eine Regel verändern und ausführen | Das bloße Abspielen eines vorgegebenen Tricks schaltet den Abschluss nicht frei. |
| 09 · Premiere | Foto oder Mini-Video auswählen und Badge speichern | Videos dürfen höchstens 30 Sekunden lang sein. Das Badge wird als PNG gespeichert. |

### Ein Beispiel für die gemeinsame Coding-Runde

Lasst die Gruppe vor dem Ausprobieren raten, was die beiden Zahlen verändern. In der Code-Bar könnt ihr diese zwei Zeilen direkt ausführen.

```js
samplePitch(1, 0.6);
sampleStart(1);
```

Die erste Zahl wählt die Fläche. Im Code zählen wir ab null. Die zweite Zahl verändert Geschwindigkeit und Tonhöhe zusammen. Probiert denselben Klang mit `0.6`, `1` und `1.8`. Was passiert mit der Länge des Klangs?

| Auf dem Bild | Im Code | Eingebauter Klang |
| --- | --- | --- |
| Fläche 1 | `0` | Beat |
| Fläche 2 | `1` | Melodie |
| Fläche 3 | `2` | Bass |

Für eigene Regeln beim Berühren und Loslassen öffnet ihr den JavaScript-Editor. Startet das Programm und wählt für die betreffende Fläche den Spielmodus **JavaScript-Code**. Im Kinderkurs findet ihr die Auswahl im Mischpult.

## Wenn etwas hakt

| Beobachtung | Erster Test |
| --- | --- |
| Das Board erscheint nicht in der Auswahl. | Bluetooth am vorherigen Gerät trennen, Board neu starten und erneut suchen. Auf die Boardnummer achten. |
| Die Tasten leuchten, aber es bleibt still. | Auf **Ton aktivieren** tippen, Medienlautstärke und Audioausgabe prüfen. Testet auch einen eingebauten Klang. |
| Der Bildschirm spielt, das Bild bleibt stumm. | Den zugehörigen Pin direkt testen. Reagiert er, prüft den Kontakt zwischen Kabel, Kupferband und trockener Farbe. |
| Zwei Flächen lösen gleichzeitig aus. | Leitfähige Linien und Kupferstreifen auf Berührungen prüfen, besonders am Leinwandrand und auf der Rückseite. |
| Die Aufnahme funktioniert nicht. | Mikrofonfreigabe prüfen. Alternativ mit der Sprachmemo-App aufnehmen, in Dateien sichern und als Sound laden. |
| „Weiter“ bleibt gesperrt. | In Schritt 03 beide Testreihen und das Häkchen prüfen. In Schritt 07 alle Bildkontakte testen. In Schritt 08 selbst Code ändern und erfolgreich ausführen. |
| Die Kalibrierung reagiert nicht. | Die Kalibrierung läuft direkt über das ESP-WLAN unter `http://192.168.4.1`. Vor dem Wechsel das Projekt exportieren. |

## Was die Teilnehmenden mitnehmen

- **Projektdatei (.json)** enthält den Code aus dem JavaScript-Editor, die importierten oder aufgenommenen Sounds und die Effekteinstellungen. Wer eine Idee aus der Code-Bar behalten möchte, sollte sie in den Editor übernehmen. Die Datei sichert keinen Lernfortschritt.
- **Code lokal speichern** legt den Editorinhalt im aktuellen Browser ab. Auf gemeinsam genutzten Geräten kann die nächste Gruppe diesen Code vorfinden. Prüft den Editor vor dem nächsten Durchgang.
- **Badge (.png)** wird nach Auswahl einer lesbaren Aufnahme auf dem Gerät erzeugt. Die App überträgt das Foto oder Video nicht an ADA. Es ist weder im Badge noch in der Projektdatei enthalten. Die App prüft das Dateiformat, erkennt aber nicht, was auf dem Bild zu sehen ist.

Bitte fotografiert nur die Kunstwerke und vermeidet Gesichter und Namen. Holt vor Sprachaufnahmen das Einverständnis der Beteiligten ein. Lasst die Gruppe vor dem Schließen des Tabs die gewünschten Dateien speichern.

> **Für das Team:** Projektdateien können ausführbaren JavaScript-Code enthalten. Führt importierten Code nur aus, wenn ihr der Quelle vertraut. Der freie Editor läuft im Kontext der Seite. Legt keine Aufnahmen oder persönlichen Projektdateien der Teilnehmenden im Repository ab.

## Am Code arbeiten

### Lokal starten

Für die Webapp braucht ihr keinen Build-Schritt. Öffnet im Projektordner ein Terminal und startet zum Beispiel mit Python 3 einen lokalen Webserver.

```bash
python3 -m http.server 8000 --bind 127.0.0.1
```

Öffnet [die Standardansicht](http://127.0.0.1:8000/) oder [die Kinderansicht](http://127.0.0.1:8000/?kurs=kinder) auf demselben Rechner. Mit `Ctrl+C` beendet ihr den Server. Für den Test auf dem Handy nutzt die veröffentlichte HTTPS-Seite.

### Wo ändere ich was?

| Datei | Inhalt und Einstiegspunkte |
| --- | --- |
| [index.html](index.html) | Aufgaben unter `#pages`, Checklisten, Beispielzeichnung, Bedienelemente und Footer |
| [style.css](style.css) | ADA-Farben, Karten, mobile Ansicht und kompakte Darstellung über `.compact` |
| [app.js](app.js) | Lernpfad, Audio, Bluetooth, Editor, Projektspeicher und Badge. Die Kommentare gliedern den Code in 22 Abschnitte. |
| [ada.webp](ada.webp) | Logo der Azubi Digital Akademie |
| [maskottchen.js](maskottchen.js) | Eingebettetes PNG für die Seite und den lokalen Badge-Export |

Wenn ihr in `app.js` arbeitet, findet ihr diese Stellen am schnellsten über die Suche.

| Änderung | Suchbegriff |
| --- | --- |
| Standardkurs oder Link für den Browserwechsel | `STANDARDKURS`, `kursURL` |
| Navigation, Überschriften und Unterzeilen | `const lessons` |
| Bedingungen für „Weiter“ und Erfolgstexte | `refresh()`, `const pass` |
| Sichtbare Werkzeuge pro Schritt | `function go(n)` |
| Klangbeispiele und Regler | `groove`, `FX_FIELDS` |
| Startprogramm und Code-Bar | `const starter`, `const tricks` |
| Anerkennung einer Codeänderung | `trackEdit`, `credit` |
| Gestaltung des Badges | `function award` |

**Beim Einfügen eines Schritts** gehören die Abschnitte unter `#pages`, die Einträge in `lessons` und die Bedingungen in `pass` in dieselbe Reihenfolge. Prüft außerdem die Schrittnummern in `go()`, `hit()` und `credit()`. Die gemeinsamen Werkzeuge werden anhand ihrer Reihenfolge unter `main` zugeordnet.

### Schnittstelle zum ESP32

Die App sucht per Web Bluetooth und abonniert die Touch-Ereignisse des ausgewählten Boards. Die UUIDs müssen mit der Firmware übereinstimmen.

| Bezeichnung | UUID |
| --- | --- |
| `BLE_SERVICE` | `1d94a1b0-bac0-4c32-a221-54d4d917f110` |
| `BLE_TOUCH` | `1d94a1b1-bac0-4c32-a221-54d4d917f110` |

Die Firmware sendet Text. `D:0` bedeutet, dass die erste Fläche berührt wird, `U:0` meldet das Loslassen. Für die beiden anderen Flächen gilt dieselbe Schreibweise mit `1` und `2`. Einzelne Ziffern interpretiert die App als kurze Berührung. Die Verarbeitung findet ihr in `onBleTouch()`.

### Vor der Veröffentlichung

- [ ] Beide Kurslinks öffnen und prüfen, ob das Mischpult nur im Kinderkurs angeboten wird.
- [ ] Einen Durchlauf im Demo-Modus und einen mit Board testen, einschließlich Trennen und Wiederverbinden.
- [ ] Einen eigenen Sound aufnehmen, das Projekt exportieren, wieder öffnen und abspielen.
- [ ] Code ändern, Abschluss freischalten und Badge mit einer Testaufnahme herunterladen.
- [ ] Auf dem Handy die kompakte Ansicht und die großen Kopf- und Fußbereiche am Anfang und Ende prüfen.
- [ ] Nach der Veröffentlichung über GitHub Pages die Kurslinks aufrufen und kontrollieren, welche Version tatsächlich geladen wird.
