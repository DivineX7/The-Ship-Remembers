# Space Crew Tactics - Game Design Document

## Game-Jam-Kontext

Ich will mit diesem Projekt bei einem Game Jam mitmachen. Das Theme ist `Familiar`.

Das Theme soll in der Story erkennbar sein, ohne in Storytexten, Dialogen, Logs oder Eventtexten direkt benannt zu werden.

### Story-Leitmotiv

Alles, was bekannt wirkt, ist eine Entscheidung, keine Sicherheit.

Das Schiff ist nicht nur ein Fahrzeug, sondern der wichtigste wiedererkennbare Ort der Crew. Es ist alt, vererbt, mehrfach repariert und voller Macken. Die Crew kennt jede klemmende Tür, jedes Geräusch in den Wänden und die Stellen, an denen der Reaktor zuerst instabil wird. Dadurch wird das Top-down-Schiff emotional wichtiger: Es ist Arbeitsplatz, Schutzraum, Erinnerung und Risiko zugleich.

Das Schiff soll eine eigene Biografie haben:

- Es war früher ein kleines Accord-Patrouillenschiff.
- Es wurde unter mehreren Namen, Flaggen und Captains geflogen.
- Alte Crew-Markierungen, Warnzettel und Reparaturspuren sind noch sichtbar.
- Die Bordassistenz ist beschädigt, erinnert sich aber an alte Prozeduren, Namen und Routen.
- Manche Systeme haben Spitznamen, weil die Crew ihre Macken kennt.
- Einige Räume erinnern Crewmitglieder an frühere Einsätze oder verlorene Personen.

Story-Kern fuer Intro, Events und Logs:

```text
The ship is older than most of its crew. It has crossed these lanes under different names, different flags, and different captains.

Its doors stick in predictable places. The reactor coughs before it fails. The medical bay still carries labels from a crew that never came back. The onboard assistant remembers procedures, names, and routes that no longer exist on official maps.

Out in the sectors, old codes keep returning. Distress calls use voices the crew recognizes. Wrecks carry markings from past missions. Safe routes are no longer safe. Some signals are survivors. Some are bait. Some are debts finally catching up.
```

### Story-Events Zum Theme

Auf der Sternenkarte sollen Signale auftauchen, die der Crew bekannt vorkommen:

- alte Accord-Codes
- Stimmen ehemaliger Crewmitglieder
- Notrufe mit Familiennamen oder früheren Rufzeichen
- Routen aus alten Missionen
- Wracks mit alter Schiffskennung
- Shop-Kontakte, die das Schiff noch unter einem früheren Namen kennen
- Fraktionskontakte, die eine alte Schuld oder Loyalität einfordern

Diese Wiedererkennung darf nie reine Dekoration sein. Jeder solche Moment soll eine konkrete Entscheidung erzeugen:

- Helfen, obwohl es eine Falle sein könnte.
- Einen alten Kontakt bezahlen, verraten oder um Hilfe bitten.
- Ein Wrack bergen, obwohl es persönliche Bedeutung für ein Crewmitglied hat.
- Einer Route vertrauen, die früher sicher war, aber jetzt überwacht sein könnte.
- Einen Notruf ignorieren, obwohl die Stimme echt klingen könnte.

Die Grundregel: Was die Crew wiedererkennt, gibt ihr Orientierung, macht sie aber auch verletzlich.

## Kurzfassung

Ein kooperatives Top-down-Raumschiffspiel aus der Vogelperspektive. Die Crew bewegt sich direkt durch ein modulares Schiff, bedient Stationen, repariert Systeme, löscht Brände, versorgt Verletzte und trifft taktische Entscheidungen während Weltraumereignissen und Gefechten.

Die Zielmischung liegt zwischen:

- `Space Station 13/14`: Top-down-Schiff, Räume, Systeme, Crewrollen, emergente Probleme.
- `Faster Than Light`: klare Reiseentscheidungen, Sektoren, Ressourcenknappheit, taktische Schiffskämpfe.
- `This Means Warp`: schnelle Crewkoordination und direkte Bedienung von Schiffsmodulen.

Das Spiel soll weniger simulationistisch als `Space Station 13/14` sein, aber mehr Substanz und Konsequenz haben als ein reines Arcade-Crewspiel.

## Zielgefühl

Der Spieler soll sich wie Teil einer kleinen Crew fühlen, die ein beschädigtes, aber vielseitiges Raumschiff durch gefährliche Sektoren bringt. Entscheidungen entstehen aus Druck, knappen Wegen, beschädigten Systemen und unvollständiger Information.

Wichtig ist nicht maximale Simulation, sondern lesbare Komplexität:

- Räume und Systeme sollen logisch wirken.
- Krisen sollen mehrere Lösungswege haben.
- Crewrollen sollen sich unterschiedlich anfühlen.
- Jede Aktion soll schnell verständlich sein.
- Katastrophen dürfen eskalieren, aber nicht durch versteckte Detailregeln.

## Sprache und Text

Die Ingame-Sprache ist Englisch. UI-Texte, Systemnamen, Upgrades, Tooltips, Toasts, Logs und Spielerfeedback sollen im Spiel einheitlich auf Englisch formuliert sein.

## Game-Jam-Content-Rules

- Only submit content you have the legal right to distribute (code, art, audio, etc.).
- Credit third party assets and tools.
- No hateful, harassing, or malicious content.
- We reserve the right to disqualify any game that violates the rules.

## UI-Popups und Tooltips

Alle Popup-Fenster und interaktiven UI-Elemente sollen Hover-Tooltips haben, wenn ihre Funktion, Kosten, Dauer oder ihr Effekt nicht sofort eindeutig ist.

Das gilt besonders fuer:

- Inventory-Items und Item-Slots
- Device-Slots in Maschinen wie `Scrap Processor` und `Crafting Table`
- Upgrade-Rezepte, Research-Buttons und Effektanzeigen
- System-Icons, Status-Icons und Warnsymbole
- Buttons, die Ressourcen verbrauchen oder eine laengere Aktion starten

Tooltips sollen kurz bleiben und immer dieselbe Struktur nutzen: Name, relevante Werte und ein kurzer Effekt-/Nutzungssatz. Sie ersetzen keine gute Grafik: Icons und Sprites muessen auch ohne Tooltip lesbar sein, Tooltips erklaeren nur Details.

Rewards sollen nach abgeschlossenen Kaempfen oder Events kurz oben im Spiel als eigenes Popup erscheinen. Das Popup zeigt die konkrete Belohnung, z. B. `+18 Scrap`, ohne dass der Spieler ins Debug-Log schauen muss.

## Intro und Tutorial

Der Spielstart nutzt ein kurzes 3-Slide-Cinematic-Intro:

- The High Sovereign is dead.
- The Accord is breaking apart.
- The lanes are at war, und das alte Lane Warrant wird zur letzten Autoritaet der Crew.

Nach der Charakterauswahl beginnt ein spielbarer Kurs an Bord. Jede Aufgabe verlangt eine echte Aktion: Feuer loeschen, Inventar oeffnen, Medbay mit Strom versorgen, Life Support reparieren, Crew heilen, Reactor/Shields/Engines boosten, Metal und Patch Kit herstellen und entladen, forschen und ein Leck abdichten. Die Forschung verwendet die Uebungsdaten direkt aus dem Lager. Ein Pfeil markiert die naechste Station. Uebungsfeuer und Uebungsleck verursachen keinen laufenden Schaden. Der bestaetigte erste Sprung beendet die Uebung und startet die gewaehlte Begegnung; mit `Skip practice` ist auch ein direkter Start auf der Bruecke moeglich. In beiden Faellen beginnt der Run mit regulaeren Ressourcen und ohne Uebungsschaeden oder -Upgrades.

Das ausfuehrliche Tutorial ist unter `Show Tutorial` im Pause-Menue verfuegbar. Es pausiert den Run und zeigt das echte Schiff mit seinen Maschinen, Panels und Popups. Fire/Breach werden dort nur mit visuellen Ghost-Markern gezeigt. Die Werkstatt-Popups zeigen die Hinweise fuer Crafting und Research direkt an der jeweiligen Maschine.

## Perspektive und Grafikstil

Das Spiel nutzt eine 2D-Top-down-Perspektive wie `Space Station 13/14`.

### Visuelle Richtung

- Pixelart oder pixelnahe 2D-Grafik.
- Klare Draufsicht auf Räume, Wände, Türen, Geräte und Figuren.
- Technische, leicht dreckige Sci-Fi-Station-Ästhetik.
- Grim-dark-Setting: harte Kontraste, abgenutzte Metallflächen, Ruß, Warnmarkierungen, beschädigte Technik und sichtbare Reparaturspuren.
- Lesbarkeit vor Detailfülle.
- Räume bekommen starke Funktionsidentität: Brücke, Maschinenraum, Medbay, Waffenraum, Fracht, Quartiere.

### Asset-Lesbarkeit

Alle Item-, Ressourcen- und UI-Grafiken müssen auf den ersten Blick erkennbar machen, was sie darstellen. Ein Sprite ist erst gut genug, wenn der Spieler ohne Tooltip oder Text sofort versteht, ob es sich zum Beispiel um `Scrap`, `Metal`, ein Upgrade-Teil, einen Container oder ein System-Icon handelt.

Besonders `Scrap` muss klar als roher Schrott lesbar sein:

- unregelmäßiger Haufen statt sauberer Blockform
- mehrere unterschiedliche Teile wie Metallplatten, Rohre, Schrauben, Kabel und kleine Bruchstücke
- rostige/orange Akzente und dunkle gebrauchte Metallfarben
- chaotische Silhouette mit Kanten und Überlappungen
- deutlicher Unterschied zu `Metal`, das sauberer, heller, geordneter und eher wie Barren oder Platte aussehen soll

Für kleine `32x32`-Sprites gilt: starke Silhouette zuerst, Details danach. Farbige Statuslichter oder Akzente dürfen helfen, dürfen aber die Grundform nicht ersetzen. Wenn ein Icon nur wie ein abstrakter Fleck, eine generische Kiste oder ein unklarer grauer Block wirkt, muss es überarbeitet werden.

### Kamera

- Standard: Schiff von oben, leicht herausgezoomt.
- Kamera folgt dem aktiven Charakter oder kann frei über das Schiff bewegt werden.
- Im Kampf optional taktischer Zoom, um das ganze Schiff zu sehen.

### Godot-Ziel

- Godot 4.6.x
- 2D TileMaps für Schiffsräume und Wände.
- Node-basierte Systeme für Schiffsmodule.
- Datengetriebene Definitionen für Räume, Module, Ereignisse und Items.

## Spielmodus und Steuerung

Der erste Entwurf geht von Singleplayer mit direkter Figurensteuerung aus.

Der Spieler kann:

- Ein Crewmitglied direkt steuern.
- Zwischen Crewmitgliedern wechseln.
- Systeme, Türen, Maschinen und Geräte direkt im Schiff bedienen.
- Andere Crewmitglieder später über einfache Prioritäten oder Kontextbefehle unterstützen lassen.

Das Spiel läuft in Echtzeit und ist nicht pausierbar. Es soll dadurch mehr Druck entstehen als bei `FTL`, aber die Aktionen müssen trotzdem klar lesbar und fair ausführbar bleiben.

Multiplayer kann später ergänzt werden, ist aber kein Kernziel für die erste Version.

## Core Loop

1. Der Spieler wählt auf der Sternenkarte ein Ziel.
2. Während des Fluges tritt ein Ereignis, Auftrag oder Kampf auf.
3. Die Crew bewegt sich durch das Schiff und bedient Systeme.
4. Schäden, Ressourcenverbrauch und Verletzungen erzeugen Prioritäten.
5. Nach dem Ereignis wird repariert, geplündert, gehandelt oder aufgerüstet.
6. Das Schiff springt weiter Richtung Endziel.

## Moment-to-Moment Gameplay

Der Spieler trifft schnelle operative Entscheidungen:

- Wer geht zur Waffenstation?
- Wer repariert den Reaktor?
- Wird Sauerstoff in einen beschädigten Raum geleitet oder abgeschottet?
- Wird Energie von Schilden auf Triebwerke umverteilt?
- Wird ein Brand gelöscht oder der Raum evakuiert?
- Wird ein Gegner geentert oder auf Distanz gehalten?

Die Ausführung ist direkt und taktil, aber nicht hektisch-arcadig. Aktionen haben kurze Dauern, sichtbare Fortschrittsbalken und klare Risiken. Da es keine Pause gibt, müssen Warnungen, Wege und Systemzustände schnell erfassbar sein.

## Simulationstiefe

### Bewusst enthalten

- Raumstruktur mit Türen, Luftschleusen und Wegfindung.
- Schiffssysteme mit Zustand, Energiebedarf und Bedienplätzen.
- Schäden an Modulen und Hüllenbereichen.
- Brände, Lecks und Sauerstoffverlust als größere Krisen.
- Crewzustände wie Gesundheit, Stress und Erschöpfung.
- Ressourcen: Energie, Treibstoff, Ersatzteile, Munition, Nahrung oder Vorräte.
- Boarding als späteres Kernfeature.
- Schiffsbau als späteres Kernfeature.

### Bewusst vereinfacht

- Keine vollständige Atmosphären-Simulation pro Tile.
- Keine extrem tiefen Chemie-, Medizin- oder Inventarsysteme wie in `Space Station 13`.
- Keine hunderten interagierenden Gegenstände.
- Keine komplexen Job-Bürokratien.
- Keine Runden mit Antagonisten-Rollen als Kernmodus.
- Boarding nicht im ersten Prototyp.
- Schiffsbau nicht im ersten Prototyp.

## Schiffssysteme

### Reaktor

Versorgt das Schiff mit Energie. Wird er beschädigt, müssen Systeme priorisiert werden. Überlastung kann zusätzliche Leistung geben, erzeugt aber Hitze und Risiko.

### Brücke

Steuert Navigation, Sprünge, Sensoren und taktische Manöver.

### Waffen

Waffen brauchen Energie, Munition oder Ladezeit. Crew an der Station verbessert Zielerfassung, Feuerrate oder Spezialeffekte.

### Schilde

Absorbieren Treffer und können gezielt verstärkt werden. Beschädigte Schildgeneratoren machen Hüllentreffer wahrscheinlicher.

### Triebwerke

Beeinflussen Ausweichen, Flucht, Sprungaufladung und manche Ereignisoptionen.

### Lebenserhaltung

Verwaltet Sauerstoff und Temperatur abstrahiert. Schäden erzeugen Zeitdruck, aber keine Mikrosimulation.

### Medbay

Heilt Crewmitglieder, stabilisiert schwere Verletzungen und reduziert langfristige Missionsrisiken.

### Werkstatt / Engineering

Erzeugt oder verbessert Reparaturaktionen, Drohnen, Ersatzteile oder temporäre System-Buffs.

### Schrottverarbeiter / Metallpresse

Der Schrottverarbeiter ist eine Maschine, in die Scrap eingelegt wird. Die Maschine verarbeitet Scrap langsam zu Metall.

Interaktion:

- Der Spieler geht zur Maschine und drückt `E`.
- Es öffnet sich ein Popup-Menü direkt zur Maschine.
- Im Popup sieht man:
  - wie viel Scrap im Schiff verfügbar ist
  - ob gerade ein Scrap verarbeitet wird
  - einen Ladebalken für den aktuellen Verarbeitungsvorgang
  - wie viel Metall bereits hergestellt wurde
- Die Maschine verarbeitet immer nur `1` Scrap gleichzeitig.
- Nach Abschluss wird `1` Metall erzeugt und der nächste Scrap kann verarbeitet werden.

Designziel:

- Scrap ist die rohe Beute nach Kämpfen oder Events.
- Metall ist die verarbeitete Bau- und Crafting-Ressource.
- Der Spieler muss entscheiden, ob Crewzeit in Kampf/Reparatur oder Ressourcenverarbeitung investiert wird.
- Der Quartermaster verarbeitet Scrap effizienter, schneller oder mit weniger Verlust.

### Crafting Table / Upgrade-Werkbank

Der Crafting Table ist ein Gerät, an dem mit `Accord Research Data` Upgrades erforscht werden können. Metal bleibt fuer Patch Kits und Reparatur-Crafting relevant.

Interaktion:

- Der Spieler geht zum Crafting Table und drückt `E`.
- Es öffnet sich ein Crafting-Popup.
- Das Popup zeigt:
  - verfügbare Crafting-Rezepte
  - Research-Data-Kosten
  - ob das Upgrade bereits erforscht wurde
  - einen Research-Fortschrittsbalken
  - eine kurze Wirkung des Upgrades
  - Hover-Tooltips auf Rezept, Effekt und Research-Button mit Kosten, Dauer und Effekt

Erstes Crafting-Upgrade:

#### Fire-Retardant Insulation

- Kosten: `3` Accord Research Data
- Forschungsdauer: `3` Sekunden
- Effekt: Die Wahrscheinlichkeit, dass durch Treffer oder Systemschäden ein Feuer entsteht, wird um `50%` reduziert.
- Designzweck: Das Upgrade ist defensiv und macht das Schiff stabiler, ohne Schaden oder Waffen direkt zu erhöhen.

Der Crafting Table soll anfangs nur wenige Upgrades enthalten. Er ist kein großes Inventarsystem, sondern ein klarer Ort, an dem Ressourcen in dauerhafte Schiffsverbesserungen erforscht werden.

### Basic Inventory und Ship Storage

Das Basic Inventory ist in zwei Ebenen getrennt:

- Character Inventory: Jeder lokale Charakter hat `12` persönliche Slots für Items wie `Scrap` oder `Metal`.
- Ship Storage: Schiffweite Ressourcen wie `Scrap` und `Metal`, getrennt vom Character Inventory.
- Tech Storage Crates: Im Tech-Raum stehen `3` grosse Storage-Kisten mit je `24` Slots. Sie sind die sichtbare, begehbare Form des Schiffslagers.
- Kampfloot landet nach gewonnenen Kämpfen als Scrap in den Tech Storage Crates. Stärkere Gegner geben mehr Scrap als leichte Gegner.
- Charaktere nehmen Scrap aus den Storage Crates in ihr Character Inventory und legen es danach in den `Scrap Processor`.
- Device Slots: Maschinen wie `Scrap Processor` und `Crafting Table` haben einfache Eingabe-/Ausgabe-Slots.
- Der `Scrap Processor` zeigt sein eigenes kleines Inventar direkt im Processor-Popup. Es hat genau `4` Slots: `Input 1`, `Input 2`, `Output 1` und `Output 2`.
- Der `Scrap Processor` ist standardmaessig eingeschaltet. Sein Button ist ein echter Power-Toggle: Er kann auch ohne geladenes Scrap an bleiben und verarbeitet automatisch, sobald Scrap im Input und Platz im Output vorhanden ist.
- Der `Crafting Table` zeigt eigene Research-Data-Slots direkt im Werkbank-Popup.
- Maschineninventare nutzen denselben Slot-Stil wie das Character Inventory, nur mit weniger Slots.
- Beim Ziehen eines Items mit gedrueckter linker Maustaste folgt eine halbtransparente Item-Vorschau dem Mauszeiger.
- Doppelklick auf ein Item in einem Device-Inventar zieht den Stack ins Character Inventory, auch wenn das Character Inventory geschlossen ist.
- Doppelklick auf ein Item im Character Inventory transferiert nur, wenn genau ein anderes Device-Inventar offen ist.
- Wenn mehrere Device-Inventare offen sind, fuehrt Doppelklick im Character Inventory keinen Transfer aus; stattdessen blinken die moeglichen Ziel-Popups kurz gruen.
- Popup-Fenster sind ueber ihre Titelzeile verschiebbar und merken ihre Position beim naechsten Oeffnen im laufenden Spiel.
- Popup-Inhalte nutzen die globale Tooltip-Regel: Slots, Rezepte, Aktionsbuttons und Statusanzeigen erklaeren sich beim Hover.

Das Inventory wird mit `Tab` geöffnet und pausiert das Spiel nicht. Der erste Charakter startet mit `3 Scrap` im Character Inventory.

Erste Interaktion:

- `Scrap` kann aus dem Character Inventory per Drag-and-drop in den `Scrap Processor` gelegt werden.
- Im `Scrap Processor`-Popup wird die Maschine per Linksklick an- oder ausgeschaltet.
- Wenn der `Scrap Processor` an ist, verarbeitet er automatisch Scrap aus beiden Input-Slots, bis beide leer sind.
- Wenn beide Input-Slots leer sind, bleibt der Processor an und wartet auf neues Scrap.
- Fertiges `Metal` liegt in einem der Output-Slots und kann wieder ins Character Inventory gezogen werden.
- `Accord Research Data` kann per Drag-and-drop in den `Crafting Table` gelegt werden.
- Der `Crafting Table` nutzt Research Data, um Schiff-Upgrades zu rekonstruieren.

Item-Dropping in die Welt, Item-Benutzung, Drag-and-drop zwischen komplexen Containern und Multiplayer-Sync sind bewusst noch nicht Teil dieses Systems.

## Crew

Crewmitglieder haben wenige, aber spürbare Eigenschaften:

- Rolle
- Gesundheit
- Stress
- Bewegungsgeschwindigkeit
- Reparaturfähigkeit
- Bedienfähigkeit bestimmter Systeme
- Persönlicher Perk

Jeder kann grundsätzlich jede Aufgabe ausführen, aber Rollen erledigen ihre Spezialaufgaben schneller, effizienter und vollständiger. Ein Medical Doctor kann zum Beispiel einen Hüllenbruch notdürftig schließen, aber nur bis zu einem provisorischen Zustand. Der Raum verliert dann keinen Sauerstoff mehr, bleibt aber beschädigt und muss später von einem Engineer vollständig repariert werden.

### Beispielrollen

#### Pilot

Kann gegnerischen Schüssen besser ausweichen, das Schiff in eine bessere Position bringen und Flucht- oder Sprungmanöver effizienter ausführen.

#### Security Officer

Ist stark gegen Eindringlinge. Kann Kameras und Sicherheitssysteme besser nutzen, erkennt Brände, Hüllenbrüche oder andere Gefahren über das Schiff hinweg schneller und genauer.

#### Quartermaster

Kann Ressourcen effizienter verwalten, Beute besser sichern und langfristige Schiffsvorteile aus Salvage ziehen.

Für den ersten Ressourcenloop ist der Quartermaster besonders stark an Schrottverarbeiter und Crafting Table:

- verdoppelt Loot aus Kaempfen und Salvage
- kann spaeter Crafting-Rezepte effizienter nutzen
- erkennt in späteren Events bessere Loot-Optionen
- ist die beste Rolle, um aus Beute langfristige Schiffsvorteile zu machen

#### Engineer

Repariert und baut am effizientesten, kann Systeme überbrücken und ist hauptverantwortlich für Reaktor, Energieverteilung und größere strukturelle Schäden.

#### Medical Doctor

Heilt und stabilisiert Crewmitglieder am besten. Kann Verletzte mit medizinischen Maschinen behandeln und später eventuell wiederbeleben.

## Schiffsbau

Schiffsbau ist ein späteres Kernfeature und orientiert sich an `Cosmoteer: Starship Architect & Commander`.

Der Spieler betrachtet das Schiff weiterhin aus der Vogelperspektive und kann:

- Blueprints für Räume, Wände, Türen, Leitungen und Module platzieren.
- Geplante Bauteile später durch Crew, Ressourcen und Bauzeit fertigstellen lassen.
- In späteren Versionen auch direkt anbauen, wenn genug Ressourcen vorhanden sind.
- Bestehende Räume umbauen, erweitern oder spezialisieren.

Der Schiffsbau soll nicht im ersten Prototyp enthalten sein. Das System muss aber früh in der Architektur berücksichtigt werden, damit Räume, Systeme und Hüllenabschnitte später modular bleiben.

## Kampfdesign

Kämpfe sind Schiffsduelle mit interner Crewkoordination.

Der Spieler sieht:

- Eigenes Schiff als begehbaren Raumplan.
- Gegnerisches Schiff nur von außen, ähnlich wie bei `FTL`.
- Systemzustände beider Schiffe, soweit Sensoren sie zeigen.

### Kampfaktionen

- Waffen auf gegnerische Systeme zielen.
- Auto-fire ist standardmaessig aktiv und feuert geladene Waffen automatisch nach `2` Sekunden Verzögerung. Manuelles Feuer bleibt effizienter, weil es sofort bei voller Ladung auslösen kann.
- Auto-fire kann an der `Weapons Station` oder in der `Pilot Console` umgeschaltet werden.
- Energie zwischen Systemen umverteilen.
- Crew an Stationen schicken.
- Schäden reparieren.
- Räume versiegeln.
- Boarding abwehren oder selbst entern.
- Flucht vorbereiten.

### Kampfrhythmus

Kampf soll Druck erzeugen, aber Raum für Entscheidungen lassen. Waffen laden in Sekundenintervallen. Treffer erzeugen interne Probleme, die priorisiert werden müssen.

## Ereignisse und Reise

Die Sternenkarte ist sektorbasiert wie bei `FTL`.

### Sternenkarten-Layout

Die Sternenkarte ist ein verzweigter Knotenplan von links nach rechts. Der aktuelle Standort liegt links oder mittig, das naechste Sektorziel liegt rechts. Ohne besondere Routendaten sieht der Spieler nur den aktuellen Standort und die direkt erreichbaren naechsten Knoten klar. Weiter entfernte Routen bleiben als unbekannte Silhouetten sichtbar, damit die Struktur erkennbar bleibt, aber nicht alle Details vorausplanbar sind.

Designregel:

- Es gibt meistens `2` waehbare Wege vom aktuellen Knoten aus.
- Direkt erreichbare naechste Knoten zeigen Namen und Tooltip-Details.
- Weiter entfernte Knoten bleiben leer, unbekannt oder nur grob als Silhouette sichtbar.
- Verbindungen zeigen klar, welche Knoten nach der aktuellen Wahl noch erreichbar bleiben.
- Ein gewaehlter Weg sperrt alternative Pfade dieser Ebene, damit Entscheidungen Gewicht haben.

Jeder klar gescannte Knoten zeigt einen Typ ueber Icon, Farbe, Name und Tooltip. Die Anzeige soll genug Information fuer die naechste Entscheidung geben, aber nicht jedes Detail verraten. Ein Knoten kann zum Beispiel als `Distress Signal` sichtbar sein, aber erst beim Betreten stellt sich heraus, ob es eine Rettung, ein Wrack, eine Falle oder ein Hinterhalt ist.

Das Upgrade `Familiar Route` erweitert diese Informationslogik: Alte Routendaten der Bordassistenz zeigen Namen und Tooltip-Details auch fuer weiter entfernte Knoten frueher an. Hidden-Danger-Warnungen bleiben ein besonderer Nutzen dieses Upgrades und erscheinen nur bei passenden, aktuell waehlbaren Routen.

Knotentypen fuer die erste Version:

- `Small Enemy`: kurzer Kampf gegen ein leichtes Schiff, niedrigeres Risiko, kleine Belohnung.
- `Heavy Enemy`: staerkerer Gegner mit hoeherem Schaden, hoehere Belohnung.
- `Elite Enemy`: optionaler sehr schwerer Kampf mit klar sichtbarem Risiko und deutlich besserer Beute.
- `Event`: Entscheidungsszene, z. B. helfen, pluendern, handeln, fliehen oder untersuchen.
- `Distress Signal`: Notsignal mit unklarem Ausgang. Es kann echte Hilfe, ein Wrack, eine Falle, ein Hinterhalt oder eine Crew-/Ruf-Chance sein.
- `Ambush`: wird oft als normales Event oder Notsignal getarnt und startet einen Kampf unter schlechteren Bedingungen.
- `Shop & Repair`: sicherer Knoten zum Kaufen und Verkaufen einfacher Items mit Scrap als Waehrung sowie Hull-Reparatur gegen Scrap. Kein Fuel in der ersten Version.
- `Wreck`: Ressourcenfund mit Risiko auf Feuer, Breach, Verletzung oder Hinterhalt.
- `Upgrade Cache`: seltener Belohnungsknoten mit Blueprint, Upgrade Part, Modul-Hinweis oder besonderem Crafting-Material.
- `Accord Inspection`: Accord-Kontrolle mit Lane-Warrant-Pruefung, Reparaturhilfe, Beschlagnahmung oder Kampf.
- `Alternative Contact`: Kontakt zu freien Grenzsektor-Crews mit Schmuggelhilfe, Sabotage, improvisierter Hilfe oder Accord-Risiko.
- `Pirate Toll`: Erpressungsknoten mit Tribut, riskantem Schwarzmarktangebot oder Hinterhalt.
- `Anomaly`: gefaehrlicher Raumsektor mit Systemstoerungen, Sensorrauschen oder ungewoehnlicher Beute.
- `Sector Exit/Boss`: Abschluss eines Sektorabschnitts. Meist ein schwerer Kampf, eine Blockade oder eine harte Entscheidung vor dem naechsten Sektor.

### Fraktionen

Fuer Fraktionsknoten und Fraktionsereignisse gibt es zunaechst drei Hauptgruppen:

- `Pirates`: immer feindlich. Piraten stehen fuer Ueberfaelle, Erpressung, Hinterhalte, Pluenderung und riskante Schwarzmarktangebote. Ein Piratenknoten soll selten sicher sein; selbst Handel kann in Gewalt kippen.
- `The Accord`: die Hauptfraktion. Sie kaempft ums Ueberleben, seit der High Sovereign gestorben ist. Ein Regent versucht, die zerfallende Ordnung und die offenen Sprungrouten zu retten. The Accord ist ein altes Machtgefuege aus Haeusern, Verwaltungen, Militaergruppen, Handelsprivilegien und konkurrierenden Unterfraktionen. Sie ist nicht rein gut, aber sie ist die groesste organisierte Kraft gegen Chaos und Piraterie.
- `The Alternative`: freie Guerillakaempfer und Grenzsektor-Crews. Sie sind dezentral, arm an Ressourcen und stark auf Improvisation angewiesen. Sie sind an die Belt-Fraktionen aus `The Expanse` angelehnt: unabhaengig, misstrauisch gegenueber grossen Machtbloecken und bereit, fuer Freiheit harte Mittel einzusetzen. Sie koennen Verbündete, Rivalen oder moralisch schwierige Auftraggeber sein.

Ein Faction-Slot auf der Galaxy Map wird pro Run als konkrete Begegnung aufgeloest:

- `Accord Inspection`: The Accord prueft Papiere, gibt begrenzte Reparaturhilfe, beschlagnahmt Cargo oder greift bei verweigerter Kontrolle an.
- `Alternative Contact`: The Alternative bietet Schmuggelhilfe, Sabotageauftraege oder improvisierte Unterstuetzung, kann aber Accord-Patrouillen anziehen.
- `Pirate Toll`: Pirates verlangen Tribut, starten einen Hinterhalt oder bieten riskante Schwarzmarktware an.

### Erster Galaxy-Map-Loop

Der erste spielbare Reise-Loop ist ein kurzer Mini-Sektor:

1. `Start Run` im ESC-Menue.
2. 3-Slide-Cinematic-Intro: High Sovereign dead, Accord breaking apart, Lanes at war / Lane Warrant.
3. Warnung vor einem ankommenden Gegner.
4. Intro-Kampf gegen einen einfachen Gegner.
5. Reward-Popup nach dem Sieg.
6. Galaxy Map wird freigeschaltet.
7. `Level 1`: Der Spieler waehlt aus `3` sichtbaren Optionen.
8. `Level 2`: Danach waehlt der Spieler aus `5` sichtbaren Optionen.
9. `Level 3`: Konsequenzebene mit `3` Knoten, die die Route wieder enger macht.
10. `Level 4`: Letzte Route vor dem Boss mit `2` Knoten.
11. `Sector Exit/Boss`: Abschlusskampf oder harte Sektorentscheidung.
12. Nach Sieg endet der erste Prototyp-Run mit einem `Sector Cleared`-Popup.

Das ESC-Menue dient im Prototyp als schneller Zugriffspunkt:

- `Start Run`: startet den ersten Galaxy-Map-Loop.
- `Galaxy Map`: oeffnet jederzeit die Karte, damit der Spieler aktuelle Position, erledigte Knoten, naechste Optionen und den Boss-Pfad sehen kann.

Langfristig sollte die Galaxy Map ueber Bruecke, Pilotpult oder Navigationskonsole erreichbar sein. Das ESC-Menue bleibt fuer den Prototyp bewusst pragmatisch.

Story-Setup fuer den ersten Run:

Der Start laeuft als 3-Slide-Cinematic mit grossen Story-Bildern:

1. `THE HIGH SOVEREIGN IS DEAD`: Die Kommandosaele verstummen, der alte Mittelpunkt der Ordnung ist verloren.
2. `THE ACCORD IS BREAKING APART`: Haeuser, Patrouillen, Handelsbueros und Grenzstationen beanspruchen dieselben sterbenden Lanes.
3. `THE LANES ARE AT WAR`: The Alternative kaempft gegen The Accord, Piraten raiden die Luecken, und das Schiff traegt ein altes Lane Warrant.

```text
The High Sovereign is dead.

The Accord is breaking apart while the Regent tries to keep the jump lanes open. Noble houses, military governors, trade offices, and frontier militias all claim authority over the same dying routes. Pirate crews raid the outer lanes, and free stations are cutting their old ties one by one.

Your crew holds an old Lane Warrant: a legal charter that lets your ship salvage, trade, negotiate, fight, and make field decisions beyond normal command structure, as long as the lanes stay open.

The ship is small, battered, and officially expendable. But it has served under older captains, older flags, and older promises. Its systems remember routes that no longer exist on public maps. Its crew knows which doors stick, which warnings matter, and which voices from the dark are worth answering.

Out here, an old signal can mean rescue, debt, betrayal, or home.

A hostile contact is closing in.
Keep the reactor alive. Survive the first fight. Choose where the crew jumps next.
```

Warnung nach dem Story-Text:

```text
WARNING: Unidentified raider on intercept vector.
Combat imminent.
```

Map-Struktur fuer den ersten Prototyp:

- `Intro Fight`: einfacher Pirate Scout, startet direkt nach der Warnung.
- `Level 1`: `3` Optionen mit niedrigem bis mittlerem Risiko.
- `Level 2`: `5` Optionen mit hoeherem Risiko und besseren Rewards.
- `Level 3`: `3` Optionen als Konsequenzebene, z. B. Salvage Lane, War Zone oder Dead Signal.
- `Level 4`: `2` Optionen als letzte Route vor dem Boss, z. B. Blockade Runner oder Unstable Lane.
- `Sector Exit/Boss`: Pirate Blockade, Elite Raider oder Fraktionsblockade als Abschluss.

Moegliche `Level 1`-Knoten:

- `Small Enemy`: Pirate Scout.
- `Distress Signal`: beschaedigtes Accord-Schiff, echte Rettung oder versteckte Gefahr.
- `Wreck`: verlassenes Wrack mit Scrap, aber Chance auf Breach, Feuer oder Verletzung.
- `Shop & Repair`: Markt fuer einfache Items, Research Data, Scrap-Handel und Hull-Reparatur gegen Scrap.
- `Faction Encounter`: kleine konkrete Begegnung wie Accord Inspection, Alternative Contact oder Pirate Toll.

Pro Run werden daraus `3` Optionen gezeigt.

Moegliche `Level 2`-Knoten:

- `Heavy Enemy`: Pirate Raider.
- `Anomaly`: Systemstoerung mit Chance auf Upgrade Part.
- `Upgrade Cache`: Blueprint, Upgrade Part oder besonderes Crafting-Material.
- `Faction Encounter`: pro Run eine konkrete Variante: Accord Inspection, Alternative Contact oder Pirate Toll.
- `Distress Signal`: echte Rettung, Ambush oder moralische Entscheidung.
- `Shop & Repair`: bessere Waren, Research Data, Hull-Reparatur gegen Scrap und eventuell seltene Upgrade-Hinweise.
- `Wreck`: bessere Salvage, aber hoeheres Hazard-Risiko.

Pro Run werden daraus `5` Optionen gezeigt.

Moegliche `Level 3`-Knoten:

- `Salvage Lane`: alter Wrackstrom mit Scrap/Data-Rewards und Dormant-Hulk-Risiko.
- `War Zone`: Accord-/Alternative-Kreuzfeuer oder schwerer Kontakt.
- `Dead Signal`: vertrautes Signal aus einer Route, die nicht mehr existieren sollte.

Wer bei `Old Wreck` die alten Wartungscodes geborgen hat, kann bei `Dead Signal` mit dem gespeicherten Code antworten und einen sicheren Service Cache bergen. Der Code gilt nur fuer den laufenden Run und ist kein Inventargegenstand. Ohne Code kann die Crew das Signal sicher aus der Distanz aufzeichnen oder mit Hinterhaltrisiko den Koordinaten folgen.

Pro Run werden daraus `3` Optionen gezeigt.

Moegliche `Level 4`-Knoten:

- `Blockade Runner`: schwerer Cutter auf der letzten Route zur Blockade.
- `Unstable Lane`: kollabierende Route mit Anomaly-Risiko und System-Surge-Gefahr.

Pro Run werden daraus `2` Optionen gezeigt.

Reward-Regeln fuer den ersten Prototyp:

- `Intro Fight`: kleine sichere Belohnung, hauptsaechlich Scrap.
- `Level 1`: kleine Belohnungen, wenig Risiko, gute Einstiegsauswahl.
- `Level 2`: bessere Belohnungen, mehr Risiko, mehr Hazards oder staerkere Gegner.
- `Level 3`: Konsequenzen aus der bisherigen Route, mittlere bis hohe Gefahr und bessere Rewards.
- `Level 4`: letzte Engstelle vor dem Boss, hohe Gefahr und wenig Ausweichmoeglichkeit.
- `Boss`: grosse Belohnung oder Run-Abschluss.

Reward-Arten:

- `Scrap`
- `Metal`
- `Accord Research Data`
- `Med Supplies`
- `Upgrade Part`
- `Blueprint`
- Crew- oder Faction-Hinweis

Der Spass des ersten Loops entsteht aus sichtbaren Tradeoffs:

- sicherer Shop & Repair oder riskanter Kampf fuer bessere Beute
- Wrack-Salvage trotz Breach-/Feuergefahr
- Distress Signal als Chance auf Ruf, Crew oder Falle
- Faction Encounter als konkrete Accord-, Alternative- oder Pirate-Entscheidung
- Upgrade Cache als Lockmittel fuer riskantere Routen

Sinnvolle Zusatzinformationen fuer klar gescannte Knoten und Tooltips:

- Grobe Risikostufe oder erwartete Belohnungsart, wenn Sensoren genug Informationen liefern.
- Fraktions- oder Gefahrensymbol, wenn Sensoren genug Informationen liefern.
- Warnung, wenn der Schiffszustand eine Option gefaehrlicher macht, z. B. niedriger Sauerstoff bei Rettungsmissionen.
- Ohne `Familiar Route` bleiben spaetere Knoten als `Unknown` oder `Sector Exit` sichtbar, aber ohne Details.
- Mit `Familiar Route` werden Node-Namen und Details frueher sichtbar; Hidden-Danger-Badges bleiben auf aktuell waehlbaren Routen.

Die Karte soll keine reine Menue-Auswahl sein. Sie ist Teil des Ressourcenloops: Der Spieler entscheidet, ob er sicher spielt, einen schweren Kampf fuer bessere Beute riskiert, einen Shop ansteuert oder ein Event nimmt, das je nach Crewrolle besser geloest werden kann.

Jeder Knoten kann enthalten:

- Kampf
- Notsignal
- Handelsposten
- Wrack
- Anomalie
- Crew-Begegnung
- Fraktionsereignis
- Ressourcenfund
- Story-Entscheidung
- Sektorabschluss oder Boss

Entscheidungen sollen häufiger auf Schiffszustand und Crewrollen reagieren:

- Ein Engineer kann ein Wrack sicherer bergen.
- Gute Sensoren zeigen versteckte Risiken.
- Niedriger Sauerstoff macht Rettungsmissionen gefährlicher.
- Beschädigte Triebwerke erschweren Fluchtoptionen.

## Progression

Progression entsteht über:

- Neue Crewmitglieder
- Schiffsmodule
- Waffen
- System-Upgrades
- Perks
- Ruf bei Fraktionen
- Blaupausen
- Ressourcenentscheidungen

Upgrades sollen die Spielweise verändern, nicht nur Zahlen erhöhen.

Die Kampagne ist roguelike-orientiert: Runs bestehen aus einer Folge von Sektoren, Ereignissen, Kämpfen und Ressourcenentscheidungen. Scheitern ist Teil des Spiels. Freischaltungen können neue Schiffe, Start-Crew, Module, Waffen oder Blueprint-Optionen betreffen.

## Ton und Welt

Der Ton ist ernsthaft, aber nicht trocken. Das Schiff ist ein Arbeitsplatz unter Druck. Humor kann aus Situationen entstehen, aber das Spiel ist keine Slapstick-Parodie.

Das Setting soll grim dark wirken: Die Welt ist hart, gefährlich, politisch zerfallen und moralisch schmutzig. Hoffnung entsteht nicht aus großen Heldengesten, sondern daraus, dass eine kleine Crew in einer kaputten Ordnung weiterarbeitet, repariert, rettet, plündert, verhandelt und überlebt.

Die Welt wirkt gebraucht:

- Alte Schiffe
- Improvisierte Reparaturen
- Fraktionskonflikte
- Gefährliche Nebel und Grenzsektoren
- Kleine moralische Entscheidungen statt epischer Heldenpathos

## Musik und Soundrichtung

Die Musik soll grim dark, sakral-industriell und maschinell wirken. Interne Referenz fuer die Richtung ist die Musik von `Warhammer 40,000: Mechanicus` / `Adeptus Mechanicus`, z. B. diese Hoerreferenz: https://youtu.be/ztzq05IzYds?si=Bon4W8LEYdQjQhnD

Die Musik muss selbst komponiert sein. Keine Samples, Melodiezitate, Chants, Namen, Logos oder direkten musikalischen Wiedererkennungsmerkmale aus `Warhammer 40,000`, `Mechanicus` oder anderen fremden Soundtracks verwenden.

Gewuenschte Klangbausteine:

- tiefe Drones und dunkle Flaechen
- langsame, schwere Maschinenrhythmen
- Kirchenorgel- oder Orgel-aehnliche Synths
- chorartige, verfremdete Stimmen ohne erkennbare Sprache
- metallische Percussion, Clanks, Rumpeln und Servo-Geraeusche
- verrauschte Funkfragmente, kaputte Lautsprecher und alte Schiffsalarme
- kurze Stinger fuer Gefahr, Systemausfall, Sprung und Reward

Die Musik soll nicht heroisch oder orchestral sauber wirken. Sie soll klingen, als wuerde ein altes Schiff beten, arbeiten und auseinanderfallen. Ruhige Phasen bleiben angespannt und mechanisch; Kampfmusik wird dichter, schneller und bedrohlicher, aber nicht bombastisch.

## Erste spielbare Version

Der erste Prototyp sollte nur einen kleinen, aber vollständigen Loop enthalten.

### Umfang

- Ein kleines Schiff mit 5 Räumen:
  - Reaktorraum
  - Medizin
  - Pilotenraum
  - Waffenraum
  - Schildraum oder kombinierter Technikraum für Subsysteme
- Drei Crewmitglieder.
- Systeme:
  - Reaktor
  - Waffen
  - Schilde
  - Lebenserhaltung
  - Triebwerke
  - medizinisches Gerät zum Heilen
  - Pilotenpult
- Ein einfacher Gegner, dessen Innenräume nicht sichtbar sind. Der Gegner wird nur von außen dargestellt, ähnlich wie bei `FTL`.
- Ein Kampfereignis.
- Reparatur, Feuer, Schaden und Energieverteilung.
- Nach dem Kampf: Belohnung und Sprung zum nächsten Knoten.
- Zwei mögliche Folgeknoten, danach endet der Prototyp.

### Ziel des Prototyps

Prüfen, ob das Kerngefühl funktioniert:

- Ist es interessant, Crew durch das Schiff zu schicken?
- Entstehen klare Prioritäten?
- Sind Schäden lesbar?
- Ist der Kampf taktisch, ohne chaotisch zu werden?
- Fühlt sich das Schiff wie ein Ort an?

## Designentscheidungen für die nächste Runde

Bereits entschieden:

- Direkte Figurensteuerung statt primärer Klickbefehle.
- Echtzeit ohne Pause.
- Boarding soll es geben, aber erst später.
- Schiffsbau soll später kommen, orientiert an `Cosmoteer: Starship Architect & Commander`.
- Kampagne wird roguelike-orientiert.
- Multiplayer ist ein späteres Ziel, nicht Teil der ersten Version.

Noch offen:

1. Welche drei Crewrollen sind im ersten Prototyp spielbar?
2. Wie genau funktioniert Rollen-Effizienz numerisch?
3. Wie viele aktive Warnungen darf das Spiel gleichzeitig zeigen, ohne unübersichtlich zu werden?
4. Wie wird Energieverteilung bedient: direkt am Reaktor, über ein UI, oder beides?
5. Wie sehen die ersten zwei Folgeknoten nach dem Prototyp-Kampf aus?

## Aktuelle Leitplanken

- Top-down-Schiff zuerst, Sternenkarte zweitens.
- Weniger Mikrosimulation als `Space Station 13/14`.
- Mehr taktische Tiefe und Konsequenz als `This Means Warp`.
- Jede Krise braucht sichtbare Ursache, sichtbaren Zustand und klare Gegenmaßnahmen.
- Godot-Implementierung soll modular und datengetrieben aufgebaut werden.
- Große UI-/Systembausteine sollen schrittweise aus `scripts/main.gd` in eigene Scripts wandern, z. B. Popup-Window-Handling und spezialisierte UI-Controls.
