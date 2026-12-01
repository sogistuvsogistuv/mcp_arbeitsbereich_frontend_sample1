# MCP-Arbeitsbereich – Variante A: Bühne mit Tab-Leiste & optionalem 2er-Split

> **Dokumentzweck:** Verbindliche Layout-, Interaktions- und Umsetzungs-Spezifikation für den ersten Prototyp des MCP-Arbeitsbereichs (Ziel-Stack: **Vue 3, TypeScript, Vite**).  
> **Zentrale Designfrage:** *Wie lässt sich eine weitere MCP-App (z. B. „Logs“) öffnen, wenn eine große MCP-App (z. B. „Camunda Prozessinstanzen“) bereits fast die gesamte Arbeitsfläche beansprucht und der KI-Chat am unteren Rand dauerhaft sichtbar und lesbar bleiben soll?*

---

## 1. Variantenbeschreibung (Variante A)

**Grundprinzip:** Das starre 3×2-Zellenraster wird durch eine **große, zusammenhängende App-Bühne** oberhalb eines **dauerhaft fixierten Bottom-Chat-Docks** ersetzt. Geöffnete MCP-Apps erscheinen als vollwertige Tabs in einer kompakten Bühnen-Tab-Leiste oben.

- **Volle Breite als Standard:** Die erste geöffnete App (Camunda) erhält sofort `100 %` der Bühnenbreite (`1184 px` bei `1440 × 900`, `800 px` bei `1024 × 768`) — keine festen Leer-Platzhalter, keine gequetschten Spalten.
- **Adaptiver 2er-Split nur bei erfüllten Mindestmaßen:** Reicht die verfügbare Bühnenbreite für zwei Apps nebeneinander aus (`Bühnenbreite ≥ minWidth(App 1) + minWidth(App 2) + 8 px Splitter`), erlaubt Variante A optional eine parallele 2er-Split-Ansicht (`ca. 62 % / 38 %`).
- **Verlustfreier Wechsel bei Platzmangel:** Reicht die Breite nicht aus (Engpass bei `1024 × 768` oder `390 × 844`), wird der Split deterministisch deaktiviert und die konkrete Fehlbreite angezeigt. Die zweite App öffnet sich als aktiver Vollbreiten-Tab; Zustand, Filter, Scrollposition und Auswahl (`DEMO-001`) der ersten App bleiben im Speicher erhalten.
- **Session- vs. Vorlagen-Modell:** Eine benannte Zusammenstellung dient als Vorlage für mehrere eigenständige Sessions. Änderungen an geöffneten Apps, Split-Zustand oder Auswahl gelten zunächst ausschließlich in der aktiven Session und können optional bewusst in die Vorlage zurückgesichert werden.

---

## 2. Testbare Mindestmaße, Scroll-Architektur & Chat-Höhe

### 2.1 Verbindliche App-Mindestmaße

| MCP-App | Größenklasse | Mindestbreite | Mindesthöhe | Typischer Inhalt |
| :--- | :--- | ---: | ---: | :--- |
| **Camunda Prozessinstanzen** | Große MCP-App | `680 px` | `360 px` | Prozessliste, Status-/Suchfilter, Detailbereich & BPMN-Variablen |
| **Logs** | Diagnose-App | `360 px` | `240 px` | Protokollstrom, Level-Filter, Suche, Kontext-Filter (`DEMO-001`) |
| **JSON-Inspektor** | Kompakt-App | `320 px` | `220 px` | Live-JSON-Ansicht des aktiven MCP-Kontexts |

**Split-Schwellenwert für Camunda + Logs:**  
`680 px (Camunda) + 360 px (Logs) + 8 px (Splitter) = 1048 px` benötigte Bühnenbreite.

### 2.2 Vergleichsflächen & Budget-Rechnung

| Vergleichsfläche | Top-Bar | Sidebar (offen / Rail) | Bühnenbreite (offen) | Chat-Dock-Höhe | Paralleler Split (Camunda + Logs)? |
| :--- | ---: | ---: | ---: | ---: | :--- |
| **`1440 × 900`** | `48 px` | `240 px` / `56 px` | `1184 px` | `212 px` (`176–320 px`) | **Ja** (`1184 px ≥ 1048 px`) |
| **`1024 × 768`** | `48 px` | `208 px` / `56 px` | `800 px` (Rail: `952 px`) | `176 px` (`168–260 px`) | **Nein – Fallback** (`−248 px`, auch mit Rail `−96 px`) |
| **`390 × 844`** | `44 px` | `0 px` (Slide-Over Drawer) | `374 px` | `164 px` (aufklappbar `360 px`) | **Nein – Mobil-Fallback** (reine Tab-Umschaltung) |

### 2.3 Scroll-Architektur & Chat-Höhenregel

- **Kein Seiten-/Body-Scroll:** Die Anwendungs-Shell verwendet `height: 100dvh; overflow: hidden`. Der KI-Chat wandert beim Scrollen innerhalb von Prozesslisten oder Log-Streams niemals aus dem Sichtfeld.
- **Drei strikt isolierte Scroll-Container:**
  1. **App-Katalog** in der linken Sidebar (`overflow-y: auto`),
  2. **Inhaltsbereich jeder MCP-App** (z. B. Prozessliste und Detailbereich in Camunda, Protokollstrom in Logs),
  3. **Nachrichtenverlauf im Chat-Dock** (`overflow-y: auto`) zwischen Kontextleiste und fixiertem Eingabefeld.
- **Chat-Höhenberechnung:** Standardformel `clamp(176px, 24vh, 240px)`, per Ziehgriff am oberen Chat-Rand manuell anpassbar (`176–320 px` auf Desktop). Dadurch bleiben die aktive Kontextzeile (`DEMO-001`), mindestens 2–3 Verlaufsmeldungen und das Eingabefeld in jeder Situation lesbar.

---

## 3. Feste Platzhalter vs. Temporäre Platzierungshilfen

| Ansatz | Bewertung | Begründung anhand des Engpasses |
| :--- | :--- | :--- |
| **Feste Platzhalter im normalen Betrieb** | **Ablehnen** | Dauerhaft sichtbare Leer-Kacheln (z. B. reservierte Rasterfelder) entziehen großen MCP-Apps wie Camunda genau jene Breite, die Tabelle + Detailbereich benötigen, erzeugen visuelles Rauschen und suggerieren eine freie Kapazität, die im Engpass nicht existiert. |
| **Temporäre Platzierungshilfen beim Ziehen / Hinzufügen** | **Empfohlen** | Drop-Zonen („Als neuen Tab öffnen“, „Rechts neben aktiver App teilen“) erscheinen ausschließlich während des Drag-and-drop oder als gleichwertiger Tastatur-Dialog über **„Ziel…“**. Sie prüfen live die Mindestmaße und zeigen bei Platzmangel direkt den Ausweichweg statt einer stummen Ablehnung. |

---

## 4. Benannte Wireframes (Variante A)

**Legende der markierten Bereiche:**
- `[APP-KATALOG]` – Linke Sidebar mit verfügbaren MCP-Apps, Mindestmaßen, Drag-and-drop & Tastatur-Einstieg
- `[APP-WECHSEL]` – Tab-Leiste + Split-Steuerung oberhalb der App-Bühne
- `[AKTIVE APP]` – Fokussierte MCP-App auf der Bühne (100 % oder linker/rechter Split-Slot)
- `[CHAT]` – Unten fixierter KI-Chat mit aktiver Kontextzeile (`DEMO-001`), eigenem Verlauf-Scroll und Eingabe

### Wireframe A1 · Desktop vor dem Öffnen von „Logs“ (`1440 × 900`)

```text
+---------------------------------------------------------------------------------------------------+
| Vorlage: Betrieb & Analyse / Session #1 · Störungsanalyse                             1440 × 900  |
+----------------------+----------------------------------------------------------------------------+
| [APP-KATALOG] 240 px | [APP-WECHSEL]  [ 1 Camunda × ]                                             |
|                      +----------------------------------------------------------------------------+
|  Camunda (680×360)   | [AKTIVE APP] Camunda Prozessinstanzen (100 % · 1184 px)                    |
|  [Fokussieren][Ziel] |                                                                            |
|                      |  Suche | [Alle][Aktiv][Vorfall][Wartend]             5/5 Instanzen         |
|  Logs (360×240)      |  ---------------------------------------+--------------------------------  |
|  [+ App hinz.][Ziel] |  > DEMO-001 ✓ Kundenauftrag    Vorfall  | DEMO-001 · Vorfall               |
|                      |    DEMO-002   Kundenauftrag    Aktiv    | Kundenauftrag-Freigabe (v2.4)    |
|  JSON-Insp.(320×220) |    ORD-4821   Lieferanten-Onb. Wartend  | Incident: HTTP 504 Timeout       |
|  [+ App hinz.][Ziel] |    INV-1094   Rechnungsabgl.   Aktiv    |                                  |
|                      |                                         | : : : : : : : : : : : : : : : :  |
|  Keine festen Leer-  |                                         | : Nur beim Ziehen (temporär): :  |
|  Platzhalter sichtbar|                                         | : Drop-Zone „Rechts teilen“   :  |
|                      +----------------------------------------------------------------------------+
|                      | [CHAT] KI-Chat · Höhe 212 px · Eigener Scrollbereich (immer sichtbar)      |
|                      | Aktiver Kontext: Camunda-Instanz: DEMO-001 · Kundenauftrag (Vorfall)  [×]  |
|                      |  Sie: „Ich möchte eine Camunda-Prozessinstanz auswählen“                   |
|                      |  KI:  Camunda geöffnet. DEMO-001 ist als Kontext verknüpft.                |
|                      | [ Nachricht eingeben...                                       ] [ Senden ] |
+----------------------+----------------------------------------------------------------------------+
```

### Wireframe A2 · Desktop nach dem Öffnen von „Logs“ (`1440 × 900`, Split aktiv)

```text
+---------------------------------------------------------------------------------------------------+
| Vorlage: Betrieb & Analyse / Session #1 · Lokal geändert      [In Vorlage sichern]    1440 × 900  |
+----------------------+----------------------------------------------------------------------------+
| [APP-KATALOG] 240 px | [APP-WECHSEL]  [ 1 Camunda × ] [ 2 Logs · Rechts × ]  [Tauschen][Split aus]|
|                      +-----------------------------------------------+----------------------------+
|  Camunda (680×360)   | [AKTIVE APP - LINKS] Camunda (~734 px ≥ 680)  | [AKTIVE APP - RECHTS] Logs |
|  [Fokussieren][Ziel] |                                               | (~442 px ≥ 360 px)         |
|                      |  Instanz   Prozess               Status       | Suche         8 Einträge   |
|  Logs (360×240)      |  DEMO-001✓ Kundenauftrag         Vorfall      | [Alle][INFO][WARN][ERROR]  |
|  [Fokussieren][Ziel] |  DEMO-002  Kundenauftrag         Aktiv        | [Nur Kontext DEMO-001]     |
|                      |  ORD-4821  Lieferanten-Onb.      Wartend      | 10:14 INFO  DEMO-001 ...   |
|  JSON-Insp.(320×220) |  --- Detail: DEMO-001 (Vorfall) ---           | 10:16 ERROR HTTP 504 ...   |
|  [+ App hinz.][Ziel] |  HTTP 504 Timeout (Retry 3/3)                 | 11:55 ERROR Retry wartet   |
|                      +-----------------------------------------------+----------------------------+
|                      | [CHAT] KI-Chat · Höhe 212 px · Eigener Scrollbereich (immer sichtbar)      |
|                      | Aktiver Kontext: Camunda-Instanz: DEMO-001 · Kundenauftrag (Vorfall)  [×]  |
|                      |  KI: „Logs“ neben Camunda geteilt. Rückkehr auf 100 % via Tab [1] / Alt+S. |
|                      | [ Nachricht eingeben...                                       ] [ Senden ] |
+----------------------+----------------------------------------------------------------------------+
```

> **Hinweis:** Öffnet die Person „Logs“ per einfachem Klick auf „App hinzufügen“, startet „Logs“ zunächst als vollbreiter Tab (`1184 px`). Über **„Nebeneinander teilen“ (`Alt+S`)** oder Drag-and-drop auf die rechte Drop-Zone wechselt die Bühne in die gezeigte parallele Ansicht (`A2`).

### Wireframe A3 · Kleineres Fenster nach dem Öffnen von „Logs“ (`1024 × 768`, Fallback aktiv)

```text
+-------------------------------------------------------------------------------+
| Vorlage: Betrieb & Analyse / Session #1                           1024 × 768  |
+------------------+------------------------------------------------------------+
| [APP-KATALOG]    | [APP-WECHSEL] [ 1 Camunda × ] [ 2 Logs* × ] [Split −248px] |
|  208 px          +------------------------------------------------------------+
|                  | Fallback: 1048 px benötigt, 800 px verfügbar → Tab-Modus   |
|  Camunda         +------------------------------------------------------------+
|  [Fokus.][Ziel]  | [AKTIVE APP] Logs (Vollbreite 800 px)                      |
|                  |                                                            |
|  Logs            |  Suche                        8 Einträge · min 360×240     |
|  [Fokus.][Ziel]  |  [Alle][INFO][WARN][ERROR]   [Nur Kontext DEMO-001]        |
|                  |  10:14:22 · INFO  · DEMO-001 · Prozessinstanz gestartet    |
|  JSON-Inspektor  |  10:16:12 · ERROR · DEMO-001 · HTTP 504 Gateway Timeout    |
|  [+ Hinz.][Ziel] |                                                            |
|                  |  (Camunda bleibt per <KeepAlive> im Tab [1] vollständig    |
|                  |   erhalten; Rückkehr per Klick auf Tab [1] oder Alt+1.)    |
|                  +------------------------------------------------------------+
|                  | [CHAT] KI-Chat · Höhe 176 px (fixiert, eigener Scroll)     |
|                  | Aktiver Kontext: Camunda-Instanz: DEMO-001            [×]  |
|                  |  KI: „Logs“ als aktiver Tab geöffnet.                      |
|                  | [ Nachricht eingeben...                       ] [ Senden ] |
+------------------+------------------------------------------------------------+
```

### Mobilverhalten (`390 × 844`)

- **App-Katalog:** Wechselt in einen Slide-Over-Drawer über das Menü-Symbol links oben (`0 px` permanenter Breiteverlust).
- **App-Bühne:** Reiner Tab-Wechsel ohne Split; innerhalb von Camunda schaltet die Ansicht automatisch zwischen Prozessliste und Detailansicht mit „Zurück zur Instanzliste“-Navigation.
- **Chat am unteren Rand:** Bleibt mit `164 px` Höhe (Kontextzeile + Verlauf-Ausschnitt + Eingabe) fixiert und lässt sich per Schaltfläche „Verlauf“ auf `360 px` aufklappen.

---

## 5. Regeln für Platzierung, Fallback & Tastaturbedienung

### 5.1 Platzierungs- und Rückkehrregeln

- **2. App öffnen („Logs“):**
  1. *Manuell per Klick:* „App hinzufügen“ im App-Katalog öffnet „Logs“ als neuen aktiven Tab (`100 %` Bühnenbreite).
  2. *Per Drag-and-drop:* Ziehen auf die Bühne blendet temporär „Als neuen Tab öffnen“ und „Rechts neben aktiver App teilen“ ein.
  3. *Per Tastatur:* `Alt+A` → Tab zu „Logs“ → `Ziel…` öffnet den Tastatur-Platzierungsdialog mit denselben Zielen.
- **Beide Apps gleichzeitig sehen:** Bei `1440 × 900` (`1184 px ≥ 1048 px`) per Klick auf **„Nebeneinander teilen“**, `Alt+S` oder Drag-and-drop auf die rechte Drop-Zone.
- **Zurück zu Camunda:**
  - 1 Klick auf Tab **`1 Camunda`**,
  - Tastenkürzel **`Alt+1`**,
  - Klick auf den verlinkten Kontext **`Camunda-Instanz: DEMO-001`** im Chat, oder
  - erneute Camunda-Anfrage im Chat (Absichtserkennung holt die geöffnete Camunda-Instanz wieder in den Vordergrund).
- **Fallback bei unterschrittener Mindestgröße:** Sobald `stageWidth < minWidth(App1) + minWidth(App2) + 8 px`, wird ein aktiver Split automatisch beendet bzw. das Split-Ziel gesperrt (`−248 px` bei `1024 × 768`). Alle geöffneten Apps bleiben als Vollbreiten-Tabs erreichbar.

### 5.2 Vollständige Tastaturbedienung

| Tastenkürzel | Wirkung |
| :--- | :--- |
| `Alt + A` | App-Katalog in der Sidebar fokussieren (auf Mobil: Katalog-Drawer öffnen) |
| `Tab` / `Enter` auf `Ziel…` | Tastatur-Platzierungsdialog für die gewählte App öffnen (Äquivalent zu Drag-and-drop) |
| `Alt + 1` / `Alt + 2` / `Alt + 3` | Direkt zwischen geöffneten App-Tabs wechseln (z. B. `Alt+1` → Camunda, `Alt+2` → Logs) |
| `Alt + S` | 2er-Split umschalten (sofern Mindestmaße erfüllt sind) |
| `Alt + C` | Eingabefeld im unteren KI-Chat direkt fokussieren |
| `Esc` | Aktiven Platzierungsdialog oder mobilen Katalog-Drawer schließen |

---

## 6. Vergleichsszenario (End-to-End Ablauf)

1. **Start einer Session (`1440 × 900`):** Leere Bühne ohne feste Leer-Platzhalter, Chat am unteren Rand sichtbar (`212 px`), App-Katalog links (`240 px`). Temporäre Platzierungshilfen erscheinen erst beim Ziehen oder über `Ziel…`.
2. **Camunda per Chat-Absicht & Kontext `DEMO-001`:** Eingabe von *„Ich möchte eine Camunda-Prozessinstanz auswählen“* erkennt die Absicht, öffnet Camunda auf `100 %` Bühnenbreite (`1184 px`). Auswahl von `DEMO-001` zeigt Details + Vorfall und verankert `Camunda-Instanz: DEMO-001` sichtbar in der Kontextleiste des Chats.
3. **Zusätzliches Öffnen von „Logs“ (`1440 × 900`):** „Logs“ öffnet als Tab oder per `Alt+S` / Drag rechts neben Camunda (`~734 px` + `~442 px`). Rückkehr auf 100 % Camunda erfolgt in 1 Schritt über Tab `1 Camunda` oder `Alt+1`; Filter und Auswahl `DEMO-001` bleiben erhalten.
4. **Engpass bei `1024 × 768` (und `390 × 844`):** Bei `1024 × 768` (`800 px` Bühne < `1048 px`) greift der Tab-Fallback ohne gestauchte Tabellen; Chat bleibt mit `176 px` lesbar. Bei `390 × 844` weicht die Sidebar in einen Drawer, Camunda nutzt Liste/Detail-Umschaltung und der Chat bleibt unten (`164 px`, aufklappbar).

---

## 7. Umsetzungs-Blaupause (Vue 3 · TypeScript · Vite)

### 7.1 Trennung von Vorlagen und aktiven Sessions (Pinia)

- **`useWorkspaceTemplateStore`**: Verwaltet benannte Vorlagen (z. B. *„Betrieb & Analyse“*) unverändert als Ausgangskonfiguration.
- **`useSessionStore`**: Klont beim Start einer neuen Session das Layout (`openApps`, `activeAppId`, `splitAppId`, `chatContext`, app-spezifische Filter/Auswahl). Alle Änderungen wirken zuerst nur in der aktiven Session; ein explizites *„In Vorlage sichern“* schreibt optional zurück.

### 7.2 Zustandserhalt beim App-Wechsel (`<KeepAlive>`)

- Geöffnete MCP-Apps werden über `<KeepAlive :include="openAppComponentNames">` gerendert und halten ihre Filter-, Such- und Auswahldaten zusätzlich im `useSessionStore`.
- Vorteil: Beim Wechsel von Camunda zu Logs und zurück bleiben die aktive Suche, der Statusfilter, die Scrollposition sowie `DEMO-001` ohne Neuladen erhalten.

### 7.3 Reaktive Mindestmaß-Prüfung (`ResizeObserver` Composable)

- Ein typisiertes Composable `useStageMetrics(stageRef, openApps, activeAppId, splitAppId)` beobachtet die reale Breite/Höhe der Bühne über `ResizeObserver`.
- Es berechnet reaktiv `canSplitSideBySide`, `splitRequiredWidth` und `splitDeficitPx` gegen eine zentrale Registry `APP_MIN_DIMENSIONS: Record<AppId, { minWidth: number; minHeight: number }>`.
- Fällt `canSplitSideBySide` beim Verkleinern des Fensters auf `false`, setzt ein Watcher `splitAppId` sauber zurück auf `null`, sodass keine App jemals unter ihr Mindestmaß gestaucht wird.

### 7.4 Isolierte Layout-Shell (CSS)

- Äußere Shell: `grid-template-rows: 48px 1fr` mit `height: 100dvh; overflow: hidden`.
- Arbeitsbereich: `grid-template-columns: auto 1fr` (Sidebar + rechte Hauptspalte).
- Rechte Hauptspalte: `display: flex; flex-direction: column; min-height: 0`:
  - **App-Bühne:** `flex: 1 1 0; min-height: 0; overflow: hidden` (Scrollen erfolgt ausschließlich in den inneren App-Containern).
  - **Chat-Dock:** `flex: 0 0 auto; height: var(--chat-height)` mit `min-height: 176px` und eigenem Verlauf-Scrollbereich.

### 7.5 Optionaler späterer Ausbaupfad

Sollten Nutzertests im produktiven Betrieb zeigen, dass kleine Diagnose-Apps wie „Logs“ fast ausschließlich kurzfristig nebenbei geprüft werden, lässt sich der rechte Split-Slot von Variante A später gezielt um einen einklappbaren Drawer-Modus erweitern — ohne die stabile Tab-Grundarchitektur, den Pinia-Session-Store oder das `<KeepAlive>`-Modell umbauen zu müssen.
