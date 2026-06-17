# Version History

Diese Datei ist die zentrale Aenderungshistorie fuer Build-Versionen. Neue Eintraege kommen oben dazu.

## Unreleased / naechste Version `0.1031`

Aktueller Arbeitsstand nach `0.1030`, noch nicht als Build-Version gesetzt:

- Galaxy-/Story-/Reward-/Boss-SFX unter `assets/audio/sfx/` erzeugt.
- Zentrale `SFX_PATHS` um Galaxy-Map, Node, Jump, Story, Warning, Reward, Boss, Faction, Anomaly, Shop und Distress Sounds erweitert.
- Galaxy Map Open/Close, Node Hover/Select, Jump Start/Arrive, Enemy Warning, Reward-Popup, Sector-Cleared und Heavy/Boss-Warning Hooks angebunden.
- Sounds fuer Shop, Anomaly und Faction Checkpoint vorbereitet; passende Gameplay-Systeme existieren aktuell noch nicht.
- Smoke-Test um Existenz- und Importpruefung der neuen Galaxy-/Story-SFX erweitert.
- Godot-Build-Version auf `0.1031`.
- Erster Galaxy-Map-Gameplay-Loop eingebaut: `Start Run` im ESC-Menue startet Story -> Warnung -> Intro-Fight.
- Intro-Sieg schaltet die Galaxy Map frei und legt Kampfloot weiterhin in den Tech Storage Crates ab.
- Galaxy Map zeigt aktuelle Position, erledigte Knoten, verfuegbare Knoten und Boss-Ziel.
- Level 1 bietet `3` Optionen, Level 2 bietet `5` Optionen, danach wird `Sector Exit/Boss` erreichbar.
- Erste datengetriebene Knotentypen eingebaut: Small Enemy, Heavy Enemy, Distress Signal, Wreck, Shop, Faction Checkpoint, Anomaly, Upgrade Cache und Sector Exit/Boss.
- Einfache Event-Popups fuer Nicht-Kampf-Knoten mit direkten Rewards, Hazards oder Abschlussaktionen hinzugefuegt.
- Boss-Sieg zeigt `Sector Cleared` und beendet den ersten Prototyp-Sektor.
- Smoke-Test um ESC-Buttons, Story, Warnung, Intro-Fight, Reward, Galaxy Map, Level-Optionen, Boss und Sector-Cleared erweitert.

## `0.1030` - Reward Popups

Commit: noch nicht erstellt
Datum: `2026-06-14`

- Kurze Reward-Popups oben im Spiel hinzugefuegt.
- Besiegte Gegner zeigen ihre Scrap-Belohnung als Popup, waehrend der Loot in den Tech Storage Crates landet.
- Event-/Run-Abschluesse koennen dieselbe Reward-Popup-Funktion nutzen.
- Smoke-Test prueft Reward-Popup-Erzeugung und Ablauf ueber die Feedback-Timer.
- Godot-Build-Version auf `0.1030`.

## `0.1029` - Auto Fire Toggle

Commit: noch nicht erstellt
Datum: `2026-06-14`

- Auto-fire fuer die Weapons ist standardmaessig eingeschaltet.
- Auto-fire kann in der Pilot Console und an der Weapons Station an- oder ausgeschaltet werden.
- Automatisches Feuer wartet nach voller Waffenladung `2` Sekunden, damit manuelles Feuer effizienter bleibt.
- Smoke-Test prueft Default-On, beide Toggle-Orte und den Auto-fire Delay.
- Godot-Build-Version auf `0.1029`.

## `0.1028` - Remove Right HUD Panel

Commit: noch nicht erstellt
Datum: `2026-06-14`

- Leere rechte HUD-Box aus der sichtbaren Spielansicht entfernt.
- Rechte HUD-Flaeche blockiert keine Klicks mehr und wird nicht mehr als Play-View-Grenze reserviert.
- Smoke-Test prueft, dass das alte HUD-Panel unsichtbar und non-blocking bleibt.
- Godot-Build-Version auf `0.1028`.

## `0.1027` - Pause Audio Menu

Commit: noch nicht erstellt
Datum: `2026-06-14`

- Main-HUD-Pause-Button entfernt; Pause bleibt ueber `Esc` erreichbar.
- Music- und SFX-Regler aus dem normalen HUD ins `Esc`-Pause-Menue verschoben.
- Smoke-Test prueft, dass Audio-Controls im Pause-Menue liegen und kein HUD-Pause-Button gebaut wird.
- Godot-Build-Version auf `0.1027`.

## `0.1026` - Tech Storage Crates

Commit: noch nicht erstellt
Datum: `2026-06-14`

- Drei grosse `Storage Crates` im Tech-Raum hinzugefuegt.
- Jede Storage Crate hat `24` Slots und nutzt dieselbe Inventory-Transferlogik wie Character Inventory und Maschinen-Slots.
- Gewonnene Kaempfe legen Scrap-Loot in die Tech Storage Crates statt direkt in abstrakten Ship Storage.
- Heavy Enemies geben mehr Scrap-Loot als Standard Enemies.
- Character koennen Scrap aus Storage Crates ins Inventory ziehen und von dort in den `Scrap Processor` legen.
- Smoke-Test um Storage-Crate-Datenmodell, Popup, Transfers und Kampfloot erweitert.
- Godot-Build-Version auf `0.1026`.

## `0.1025` - Audio Defaults Muted

Commit: noch nicht erstellt
Datum: `2026-06-14`

- Music startet standardmaessig mit `0%`.
- SFX startet standardmaessig mit `0%`.
- `Unmute` springt weiterhin auf den letzten Nicht-Null-Wert zurueck.
- Smoke-Test prueft die neuen `0%`-Audio-Defaults.
- Godot-Build-Version auf `0.1025`.

## `0.1024` - Inventory Doubleclick Transfers

Commit: noch nicht erstellt
Datum: `2026-06-14`

- Doppelklick auf Items in Device-Inventaren zieht den Stack ins Character Inventory, auch wenn das Character Inventory geschlossen ist.
- Doppelklick auf ein Item im Character Inventory transferiert nur dann, wenn genau ein anderes Device-Inventar offen ist.
- Wenn mehrere Device-Inventare offen sind, wird nichts transferiert und die moeglichen Ziel-Popups blinken kurz gruen.
- Smoke-Test prueft Device-Pull, Character-Push, No-Target-Noop und Multi-Target-Flash.
- Godot-Build-Version auf `0.1024`.

## `0.1023` - Scrap Processor Default On

Commit: noch nicht erstellt
Datum: `2026-06-14`

- `Scrap Processor` ist standardmaessig eingeschaltet.
- Power-Button kann die Maschine auch ohne geladenes Scrap ein- und ausschalten.
- Eingeschaltete Maschine wartet idle auf Scrap oder freien Output, statt sich selbst auszuschalten.
- Geladenes Scrap wird automatisch verarbeitet, solange die Maschine an ist und Output-Platz vorhanden ist.
- Smoke-Test prueft Default-On, leeres Einschalten, Power-Toggle und Auto-Processing.
- Godot-Build-Version auf `0.1023`.

## `0.1022` - Crafting Upgrade Tooltips

Commit: noch nicht erstellt
Datum: `2026-06-13`

- `Fire-Retardant Insulation` zeigt jetzt Hover-Tooltips an Recipe-Zeile, Effektzeile und Research-Button.
- Tooltip erklaert Kosten, Research-Dauer und Effekt wie bei Inventory-Items.
- Smoke-Test prueft die neuen Crafting-Tooltip-Texte.
- Godot-Build-Version auf `0.1022`.

## `0.1021` - First Script Split

Commit: noch nicht erstellt
Datum: `2026-06-13`

- Erste Aufteilung von `scripts/main.gd` in kleinere Godot-Scripte begonnen.
- `BreachRepairRig` liegt jetzt in `scripts/ui/breach_repair_rig.gd`.
- Movable-Popup-Logik liegt jetzt in `scripts/ui/popup_window_manager.gd`.
- `main.gd` nutzt nur noch schlanke Wrapper fuer Popup-Drag/Layout und bleibt kompatibel mit bestehenden Aufrufen.
- Smoke-Test und Server-Tests laufen nach der Extraktion unveraendert weiter.
- Godot-Build-Version auf `0.1021`.

## `0.1020` - Crafting Table Research Slots

Commit: noch nicht erstellt
Datum: `2026-06-13`

- `Crafting Table` hat jetzt `2` eigene Metal-Input-Slots fuer Upgrade-Research.
- `Fire-Retardant Insulation` wird nicht mehr sofort gebaut, sondern nach `3` Sekunden Research abgeschlossen.
- Research startet nur, wenn insgesamt mindestens `3` Metal in den Werkbank-Slots liegt.
- Beim Start werden die `3` Metal aus beiden Input-Slots bezahlt; ein Progress-Bar zeigt den Research-Fortschritt.
- Tab-Inventory zeigt beide Werkbank-Metal-Slots als eigene Device-Slots.
- Smoke-Test prueft zwei Werkbank-Slots, Kosten aus beiden Slots, Research-Dauer, Progress-Bar und Doppel-Research-Schutz.
- Godot-Build-Version auf `0.1020`.

## `0.1019` - Scrap Processor Four Slots

Commit: noch nicht erstellt
Datum: `2026-06-13`

- `Scrap Processor` hat jetzt `2` Input-Slots fuer Scrap und `2` Output-Slots fuer Metal.
- Jeder Processor-Slot ist ein eigener Inventory-Slot mit eigenem Stack, Icon und Tooltip.
- Die Maschine verarbeitet Scrap automatisch ueber beide Input-Slots und schreibt Metal in den ersten Output-Slot mit Platz.
- Wenn Output 1 voll ist, landet neues Metal in Output 2.
- Tab-Inventory zeigt alle vier Recycler-Slots plus den Upgrade-Metal-Slot in einem Grid.
- Smoke-Test prueft 2 Input-/2 Output-Slots, Verarbeitung ueber Input 2 und Output-Fallback auf Output 2.
- Godot-Build-Version auf `0.1019`.

## `0.1018` - Movable Popup Windows

Commit: noch nicht erstellt
Datum: `2026-06-13`

- Popup-Fenster koennen jetzt ueber ihre Titelzeile verschoben werden.
- Verschobene Positionen werden fuer das naechste Oeffnen im laufenden Spiel gemerkt.
- Pilot Console, Scrap Processor, Crafting Table, Inventory, Pause Menu und Hull Breach Popup nutzen dieselbe Move-Logik.
- Gespeicherte Positionen werden beim Layout-Update an den Viewport geklemmt, damit Fenster nicht ausserhalb des Bildschirms bleiben.
- Smoke-Test prueft Verschieben, gespeicherte Position und Wiederverwenden beim erneuten Oeffnen.
- Godot-Build-Version auf `0.1018`.

## `0.1017` - Inventory Drag Preview

Commit: noch nicht erstellt
Datum: `2026-06-13`

- Inventory-Items zeigen beim Halten mit Linksklick jetzt eine halbtransparente Vorschau direkt an der Maus.
- Die Vorschau nutzt dieselbe Slot-/Icon-/Stack-Zahl-Darstellung wie das Character Inventory.
- Drag-and-drop in Maschineninventare wie den `Scrap Processor` bleibt unveraendert, ist aber visuell klarer.
- Smoke-Test prueft, dass die Drag-Vorschau beim Ziehen von `Scrap` sichtbar wird und nach dem Drop verschwindet.
- Godot-Build-Version auf `0.1017`.

## `0.1016` - Recycler Uses Inventory Slots

Commit: noch nicht erstellt
Datum: `2026-06-13`

- `Scrap Processor`-Inventar nutzt jetzt dieselbe Slot-Komponente wie das Character Inventory.
- Recycler-Popup zeigt weiterhin genau 2 Slots: `Input Scrap` und `Output Metal`.
- Slots haben denselben Frame, Icon-Layout, Stack-Zahl und Tooltip-Stil wie Spieler-Inventory-Slots.
- Smoke-Test prueft, dass die Recycler-Slots echte Inventory-Button-Slots sind und Stack-Zahlen anzeigen.
- Godot-Build-Version auf `0.1016`.

## `0.1015` - Scrap Processor On/Off Mode

Commit: noch nicht erstellt
Datum: `2026-06-13`

- `Scrap Processor` arbeitet jetzt als On/Off-Maschine statt als Einzelklick pro Scrap.
- Eingeschaltet verarbeitet der Processor automatisch weiter, solange `Input Scrap` vorhanden ist.
- Bei leerem Input schaltet sich der Processor automatisch aus.
- Ausschalten mitten im Fortschritt verbraucht kein Scrap.
- Smoke-Test prueft Toggle-Off, automatisches Weiterverarbeiten und Auto-Stop bei leerem Input.
- Godot-Build-Version auf `0.1015`.

## `0.1014` - Scrap Processor Inventory Slots

Commit: noch nicht erstellt
Datum: `2026-06-13`

- `Scrap Processor`-Popup zeigt jetzt ein eigenes 2-Slot-Inventar.
- Die zwei Slots sind `Input Scrap` und `Output Metal` und nutzen dieselben Device-Daten wie das Tab-Inventory.
- Der Processor zieht Scrap beim Verarbeiten automatisch aus `Input Scrap`.
- Output-Metal kann aus dem Processor-Slot wieder ins Character Inventory gezogen werden.
- Smoke-Test prueft die 2 Slots und den Output-Transfer ins Character Inventory.
- Godot-Build-Version auf `0.1014`.

## `0.1013` - Inventory Item Tooltips

Commit: noch nicht erstellt
Datum: `2026-06-13`

- Inventory-Items haben jetzt kurze Hover-Beschreibungen.
- Character-Inventory-Slots, Ship-Storage-Slots und Device-Slots zeigen passende Tooltips fuer `Scrap` und `Metal`.
- Smoke-Test prueft, dass belegte Inventory-Slots Tooltip-Text anzeigen.
- Godot-Build-Version auf `0.1013`.

## `0.1012` - Inventory Device Transfer and Audio

Commit: noch nicht erstellt
Datum: `2026-06-13`

- Basic-Audio fuer Inventory, Ship Storage, Scrap Processor und Crafting Table erzeugt.
- Neue kurze SFX unter `assets/audio/sfx/` abgelegt, inklusive loopbarem `scrap_processor_loop.ogg`.
- Zentrale `SFX_PATHS` um die neuen Inventory-, Storage-, Processor- und Crafting-Sounds erweitert.
- OGG-SFX-Support und Loop-Steuerung fuer den Scrap-Processor-Loop ergaenzt.
- Audio-Hooks fuer Inventory Open/Close, Slot-Auswahl, ungueltige Inventory-Aktionen, Item-Pickup, sichtbare Ship-Storage-Aenderungen, Scrap-Processor Start/Done/Loop und Crafting-Erfolg angebunden.
- Smoke-Test um Basic-Audio-Datei-, Import- und Loop-Pruefungen erweitert.
- Build startet mit `3 Scrap` im Character Inventory.
- Eingeschraenkter Drag-and-drop-Flow im Tab-Inventory fuer Character Inventory, Ship Storage und einfache Device-Slots.
- `Scrap Processor` nutzt jetzt eigenen Input-Slot fuer Scrap und Output-Slot fuer verarbeitetes Metal.
- `Crafting Table` nutzt jetzt eigenen Metal-Input-Slot fuer `Fire-Retardant Insulation`.
- Smoke-Test um Start-Scrap, Device-Transfers, Recycler-Verarbeitung und Crafting aus Device-Slots erweitert.
- Godot-Build-Version auf `0.1012`.

## `0.1011` - Basic Inventory and Ship Storage

Commit: noch nicht erstellt
Datum: `2026-06-13`

- Basic Character Inventory mit 12 Slots pro lokalem Crewmitglied hinzugefuegt.
- Tab-Menue fuer Inventory gebaut, inklusive Character-Slots, Ship-Storage-Bereich und sichtbarer Slot-Selektion.
- Neue Grafiken `inventory_items_32.png` und `inventory_ui_32.png` fuer Item-Icons und Slot-Rahmen angebunden.
- Item-Definitionen fuer `Scrap` und `Metal` eingefuehrt.
- Ship Storage als getrennte Ressourcenschicht fuer `Scrap` und `Metal` eingefuehrt.
- Scrap Processor und Crafting Table nutzen jetzt Ship Storage statt separater globaler Scrap-/Metal-Werte.
- Smoke-Test fuer Inventory-Helfer, Ship Storage, Tab-Menue, Slot-Selektion und Storage-basierte Maschinen erweitert.
- Godot-Build-Version auf `0.1011`.

## `0.1010` - English Ingame Text

Commit: noch nicht erstellt
Datum: `2026-06-13`

- Crafting-Upgrade im Spiel auf `Fire-Retardant Insulation` umbenannt.
- Crafting-Popup, Button, Toast und Log-Texte fuer das Upgrade auf Englisch vereinheitlicht.
- `GAME_DESIGN.md` um Sprachregel ergaenzt: Ingame-Texte sollen Englisch sein.
- Godot-Build-Version auf `0.1010`.

## `0.1009` - Crafting Table Fire Insulation

Commit: noch nicht erstellt
Datum: `2026-06-13`

- Crafting Table im Tech-Raum als nutzbares Schiffssystem hinzugefuegt.
- Crafting-Popup fuer `Feuerhemmende Isolierung` mit Metal-Kosten, Status und Effektanzeige gebaut.
- `Feuerhemmende Isolierung` kostet `3 Metal`, kann nur einmal gebaut werden und reduziert Feuer-Spawn-Chancen um `50%`.
- Feuer-Spawn-Chance ueber Helper-Funktion zentralisiert.
- Smoke-Test fuer Crafting Table, Crafting-Kosten, Doppelcrafting-Schutz und reduzierte Feuerchance erweitert.
- Godot-Build-Version auf `0.1009`.

## `0.1008` - Scrap Processor Slice

Commit: noch nicht erstellt
Datum: `2026-06-13`

- Scrap Processor im Tech-Raum als nutzbares Schiffssystem hinzugefuegt.
- Scrap kann im Processor zu Metal verarbeitet werden.
- Processing laeuft einzeln und weiter, wenn das Popup geschlossen wird.
- Quartermaster verarbeitet Scrap schneller und das Popup zeigt den Bonus an.
- Workshop-/Ressourcen-Grafiken werden geladen und fuer Maschine/UI genutzt.
- Smoke-Test fuer Scrap Processor, Scrap -> Metal und Quartermaster-Bonus erweitert.
- Godot-Build-Version auf `0.1008`.

## `0.1007` - Fire Adjacent System Damage

Commit: noch nicht erstellt
Datum: `2026-06-13`

- Feuer beschaedigt Systeme nur noch, wenn es maximal 1 Tile neben dem System liegt.
- Entferntes Feuer entzieht weiterhin Raum-Sauerstoff, verursacht aber keinen pauschalen Systemschaden im ganzen Raum.
- Smoke-Test fuer nahes und entferntes Feuer ergaenzt.
- Godot-Build-Version auf `0.1007`.

## `0.1006` - Engine Failure Hit Chance

Commit: noch nicht erstellt
Datum: `2026-06-13`

- Engines mit `0 HP` erzwingen jetzt `0%` Dodge und `100%` Enemy-Hit-Chance.
- Evasive Manoeuvres sind bei kaputten Engines deaktiviert.
- Smoke-Test fuer kaputte Engines mit zugewiesener Energie ergaenzt.
- Godot-Build-Version auf `0.1006`.

## `0.1005` - Gameplay SFX Hooks

Commit: noch nicht erstellt
Datum: `2026-06-12`

- Power-Click-Sound bei erfolgreicher Energieaenderung angebunden.
- Error-Buzz-Sound bei direkt sichtbaren Fehleraktionen angebunden.
- Crew-Healed-Sound nach Medbay-Behandlung angebunden.
- Crew-Injury-Sound bei Health-Schwellen und Down-State angebunden.
- Jump-Select- und Jump-Execute-Sounds fuer Jump-Auswahl und Sprungabschluss angebunden.
- Weapon-Charged- und Weapon-Ready-Sounds bei vollem Waffencharge angebunden.
- Shield-Recharge-Complete-Sound bei vollstaendig regenerierten Schilden angebunden.
- Godot-Build-Version auf `0.1005`.

## `0.1004` - Pilot Console Power Controls

Commit: `854bb3e`
Datum: `2026-06-12`

- Power Controls aus dem allgemeinen HUD in die Pilot Console verschoben.
- Webexport aktualisiert.
- Godot-Build-Version auf `0.1004`.

## `0.1003` - Breach Warning, Repair UI und Audio Fixes

Commits:

- `77394de` - Add fire hazard sound effects
- `d6d244f` - Add breach warning and severity-aware repair UI
- `6fc8596` - Fix WAV loop handling and bump build version

Datum: `2026-06-12`

- Fire-Hazard-Soundeffekte angebunden.
- Hullenbruch-Warnung erweitert.
- Reparatur-UI fuer unterschiedliche Breach-Schweregrade ausgebaut.
- WAV-Loop-Handling korrigiert.
- Webexport aktualisiert.
- Godot-Build-Version auf `0.1003`.

## `0.1002` - Build Version Increment

Commit: `a73a086`
Datum: `2026-06-12`

- Godot-Build-Version von `0.1001` auf `0.1002` erhoeht.
- Webexport-Paket aktualisiert.

## `0.1001` - Multiplayer Breach Sync

Commits:

- `c354133` - multiplayer-music and sync
- `478b791` - multiplayer-Breach-Sync and much more

Datum: `2026-06-12`

- Multiplayer-Protokoll um serverseitigen World-State erweitert.
- `server/src/world_state.js` hinzugefuegt.
- Hullenbruch-Spawn ueber `request_spawn_breach`.
- Hullenbruch-Reparatur ueber `request_breach_action`.
- Server-Broadcasts fuer:
  - `world_state`
  - `hazard_spawned`
  - `hazard_updated`
  - `hazard_removed`
  - `room_state_updated`
  - `bulkhead_updated`
- Server-Tests fuer World-State und Protokoll ergaenzt.
- Musik-/Sync-Verbesserungen im Client.
- Webexport aktualisiert.
- Godot-Build-Version auf `0.1001`.

## Vor `0.1001` - Browser Deploy, UI, Remote Sync und Prototypbasis

Commits:

- `986f3d2` - Enable pilot power menu on web
- `46cf065` - Refresh web export
- `be80e08` - small fix
- `428ebec` - Publish web build
- `de71784` - small stuff
- `dcf2bb2` - Clamp HUD layout and add room prop visuals
- `019117e` - Move debug actions into pause overlay
- `660f19a` - Add pause return to mode menu
- `19a783e` - Add character selection for game modes
- `4086d24` - Add singleplayer multiplayer start menu
- `1a61df9` - Improve multiplayer remote sync
- `8f1c6b4` - Reduce multiplayer latency with remote interpolation
- `8d97077` - Initial commit

Datum: `2026-06-12`

Grobe Zusammenfassung:

- Godot-Prototypbasis erstellt.
- Startmenue fuer Singleplayer/Multiplayer aufgebaut.
- Charakterauswahl hinzugefuegt.
- Remote-Spieler-Sync verbessert und interpoliert.
- Pause-/Debugmenue aufgebaut.
- HUD-Layout geklemmt und Webansicht verbessert.
- Raumprops und visuelle Deko ergaenzt.
- Webexport erzeugt und `deploy/web` eingerichtet.
- Caddy/Docker-Deployment vorbereitet.
- `tools/publish_web.ps1` fuer Smoke-Test + Webexport + Deploy-Sync hinzugefuegt.
