import { ArrowUpRight } from 'lucide-react';
import { MCP_APP_CATALOG } from '../../data/mockData';
import type { LayoutVariantId, ViewportPresetId } from '../../types/workspace';

interface WireframesViewProps {
  onOpenInPrototype: (variant: LayoutVariantId, viewport: ViewportPresetId) => void;
}

type WireframeVariant = 'A' | 'B' | 'C';
type WireframeStage = 'desktop-before' | 'desktop-after' | 'compact-after';

function WireframeDiagram({
  variant,
  stage,
}: {
  variant: WireframeVariant;
  stage: WireframeStage;
}) {
  const isCompact = stage === 'compact-after';
  const viewW = isCompact ? 340 : 400;
  const viewH = 248;
  const sideW = isCompact ? 62 : 76;
  const stageX = sideW + 6;
  const stageW = viewW - stageX - 6;
  const topH = 22;
  const chatH = isCompact ? 56 : 62;
  const chatY = viewH - chatH - 6;
  const stageY = topH + 6;
  const stageH = chatY - stageY - 6;

  // Color tokens matching Legend:
  // App-Katalog: Slate (#F1F5F9 / #64748B)
  // Aktive App: Cobalt (#EFF6FF / #1D4ED8)
  // App-Wechsel: Amber (#FEF3C7 / #B45309)
  // Chat: Emerald-Slate (#ECFDF5 / #047857)
  return (
    <svg
      viewBox={`0 0 ${viewW} ${viewH}`}
      className="w-full h-auto rounded-md border border-slate-200 bg-white"
      role="img"
      aria-label={`Wireframe Variante ${variant} — ${
        stage === 'desktop-before'
          ? 'Desktop 1440×900 vor Logs'
          : stage === 'desktop-after'
            ? 'Desktop 1440×900 nach Logs'
            : '1024×768 nach Logs'
      }`}
    >
      {/* Frame Background */}
      <rect x="0" y="0" width={viewW} height={viewH} fill="#F8FAFC" />

      {/* Top Session Bar */}
      <rect x="6" y="4" width={viewW - 12} height={topH - 2} rx="3" fill="#FFFFFF" stroke="#CBD5E1" />
      <text x="14" y="17" fontSize="8" fontFamily="IBM Plex Mono, monospace" fill="#334155">
        Vorlage / Session #1
      </text>
      <text
        x={viewW - 14}
        y="17"
        textAnchor="end"
        fontSize="8"
        fontFamily="IBM Plex Mono, monospace"
        fill="#64748B"
      >
        {isCompact ? '1024×768' : '1440×900'}
      </text>

      {/* Left Sidebar: App-Katalog */}
      <rect
        x="6"
        y={stageY}
        width={sideW - 4}
        height={viewH - stageY - 6}
        rx="3"
        fill="#F1F5F9"
        stroke="#94A3B8"
      />
      <text x="11" y={stageY + 13} fontSize="7.5" fontWeight="700" fill="#334155">
        App-Katalog
      </text>
      <rect x="11" y={stageY + 20} width={sideW - 14} height="22" rx="2" fill="#FFFFFF" stroke="#2563EB" />
      <text x="15" y={stageY + 33} fontSize="7" fontWeight="600" fill="#1E3A8A">
        Camunda
      </text>
      <rect
        x="11"
        y={stageY + 47}
        width={sideW - 14}
        height="22"
        rx="2"
        fill={stage === 'desktop-before' ? '#FFFFFF' : '#DBEAFE'}
        stroke={stage === 'desktop-before' ? '#94A3B8' : '#2563EB'}
      />
      <text x="15" y={stageY + 60} fontSize="7" fontWeight="600" fill="#0F172A">
        + Logs
      </text>
      <rect x="11" y={stageY + 74} width={sideW - 14} height="18" rx="2" fill="#FFFFFF" stroke="#CBD5E1" />
      <text x="15" y={stageY + 86} fontSize="6.5" fill="#64748B">
        JSON-Insp.
      </text>

      {/* Bottom Fixed Chat Dock */}
      <rect
        x={stageX}
        y={chatY}
        width={stageW}
        height={chatH}
        rx="3"
        fill="#ECFDF5"
        stroke="#047857"
        strokeWidth="1.2"
      />
      <text x={stageX + 8} y={chatY + 13} fontSize="8" fontWeight="700" fill="#065F46">
        CHAT (fixiert, eigener Scrollbereich)
      </text>
      <rect
        x={stageX + 8}
        y={chatY + 18}
        width={stageW - 16}
        height="13"
        rx="2"
        fill="#DBEAFE"
        stroke="#93C5FD"
      />
      <text x={stageX + 12} y={chatY + 27} fontSize="7" fontFamily="IBM Plex Mono, monospace" fill="#1E3A8A">
        Kontext: DEMO-001 (Kundenauftrag · Vorfall)
      </text>
      <rect
        x={stageX + 8}
        y={chatY + 36}
        width={stageW - 16}
        height={chatH - 42}
        rx="2"
        fill="#FFFFFF"
        stroke="#A7F3D0"
      />
      <text x={stageX + 13} y={chatY + 47} fontSize="7" fill="#475569">
        Verlauf (2–3 Zeilen lesbar) + Eingabe · Höhe {isCompact ? '176 px' : '212 px'}
      </text>

      {/* STAGE AREA PER VARIANT */}
      {/* ---------- VARIANTE A ---------- */}
      {variant === 'A' && (
        <>
          {/* App-Wechsel Tab Bar */}
          <rect
            x={stageX}
            y={stageY}
            width={stageW}
            height="20"
            rx="3"
            fill="#FEF3C7"
            stroke="#D97706"
          />
          <text x={stageX + 6} y={stageY + 13} fontSize="7.2" fontWeight="700" fill="#92400E">
            {stage === 'desktop-before'
              ? 'App-Wechsel (Tabs): [1 Camunda]'
              : stage === 'desktop-after'
                ? 'App-Wechsel: [1 Camunda] [2 Logs]   |  Split: Aktiv'
                : 'App-Wechsel: [1 Camunda] [2 Logs*]  |  Split gesperrt'}
          </text>

          {stage === 'desktop-before' && (
            <>
              <rect
                x={stageX}
                y={stageY + 24}
                width={stageW}
                height={stageH - 24}
                rx="3"
                fill="#EFF6FF"
                stroke="#1D4ED8"
                strokeWidth="1.2"
              />
              <text x={stageX + 10} y={stageY + 40} fontSize="8.5" fontWeight="700" fill="#1E3A8A">
                Aktive App: Camunda (100 % · 1184 px)
              </text>
              <text x={stageX + 10} y={stageY + 54} fontSize="7.5" fill="#334155">
                Prozessliste + Filter + Detail (DEMO-001)
              </text>
              {/* Dashed hint on right showing temporary drop zone */}
              <rect
                x={stageX + stageW - 92}
                y={stageY + 30}
                width="84"
                height={stageH - 36}
                rx="2"
                fill="none"
                stroke="#2563EB"
                strokeDasharray="3 2"
              />
              <text x={stageX + stageW - 86} y={stageY + 76} fontSize="6.5" fill="#1D4ED8">
                Nur beim Ziehen:
              </text>
              <text x={stageX + stageW - 86} y={stageY + 86} fontSize="6.5" fill="#1D4ED8">
                Drop „Split rechts“
              </text>
            </>
          )}

          {stage === 'desktop-after' && (
            <>
              <rect
                x={stageX}
                y={stageY + 24}
                width={Math.round(stageW * 0.61)}
                height={stageH - 24}
                rx="3"
                fill="#EFF6FF"
                stroke="#1D4ED8"
                strokeWidth="1.2"
              />
              <text x={stageX + 8} y={stageY + 40} fontSize="8" fontWeight="700" fill="#1E3A8A">
                Camunda (~734 px)
              </text>
              <text x={stageX + 8} y={stageY + 54} fontSize="7" fill="#334155">
                ≥ 680 px · DEMO-001 aktiv
              </text>

              <rect
                x={stageX + Math.round(stageW * 0.61) + 6}
                y={stageY + 24}
                width={stageW - Math.round(stageW * 0.61) - 6}
                height={stageH - 24}
                rx="3"
                fill="#DBEAFE"
                stroke="#1D4ED8"
                strokeWidth="1.2"
              />
              <text
                x={stageX + Math.round(stageW * 0.61) + 12}
                y={stageY + 40}
                fontSize="8"
                fontWeight="700"
                fill="#1E3A8A"
              >
                Aktive App: Logs
              </text>
              <text
                x={stageX + Math.round(stageW * 0.61) + 12}
                y={stageY + 54}
                fontSize="7"
                fill="#1E40AF"
              >
                ~442 px (≥ 360 px)
              </text>
              <text
                x={stageX + Math.round(stageW * 0.61) + 12}
                y={stageY + 68}
                fontSize="6.5"
                fill="#334155"
              >
                Optional als Tab 100 %
              </text>
            </>
          )}

          {stage === 'compact-after' && (
            <>
              <rect
                x={stageX}
                y={stageY + 24}
                width={stageW}
                height={stageH - 24}
                rx="3"
                fill="#DBEAFE"
                stroke="#1D4ED8"
                strokeWidth="1.2"
              />
              <text x={stageX + 10} y={stageY + 42} fontSize="8" fontWeight="700" fill="#1E3A8A">
                Aktive App: Logs (Vollbreite 800 px)
              </text>
              <text x={stageX + 10} y={stageY + 56} fontSize="7" fill="#92400E" fontWeight="600">
                Fallback: 1048 px &gt; 800 px → Split gesperrt
              </text>
              <text x={stageX + 10} y={stageY + 70} fontSize="7" fill="#334155">
                Camunda bleibt via KeepAlive im Tab [1] erhalten
              </text>
              <text x={stageX + 10} y={stageY + 84} fontSize="7" fill="#1D4ED8">
                Zurück: Klick Tab [1] oder Alt+1
              </text>
            </>
          )}
        </>
      )}

      {/* ---------- VARIANTE B ---------- */}
      {variant === 'B' && (
        <>
          <rect
            x={stageX}
            y={stageY}
            width={stageW}
            height="20"
            rx="3"
            fill="#FEF3C7"
            stroke="#D97706"
          />
          <text x={stageX + 6} y={stageY + 13} fontSize="7.2" fontWeight="700" fill="#92400E">
            {stage === 'desktop-before'
              ? 'App-Wechsel (Sprungleiste): [1 Camunda]'
              : stage === 'desktop-after'
                ? 'Sprungleiste: [1 Camunda] [2 Logs] | 2+1 Spalten opt.'
                : 'Sprungleiste: [1 Camunda] [2 Logs*] | 1-Spalten-Fallback'}
          </text>

          {stage === 'desktop-before' && (
            <>
              <rect
                x={stageX}
                y={stageY + 24}
                width={stageW}
                height={stageH - 24}
                rx="3"
                fill="#EFF6FF"
                stroke="#1D4ED8"
                strokeWidth="1.2"
              />
              <text x={stageX + 10} y={stageY + 42} fontSize="8.5" fontWeight="700" fill="#1E3A8A">
                Aktive App: Camunda (3 Spalten × 2 Reihen)
              </text>
              <text x={stageX + 10} y={stageY + 56} fontSize="7.5" fill="#334155">
                Kein leeres Rasterfeld sichtbar · volle 1184 px
              </text>
              <text x={stageX + 10} y={stageY + 70} fontSize="7" fill="#475569">
                Scroll-Container oberhalb des fixierten Chats
              </text>
            </>
          )}

          {stage === 'desktop-after' && (
            <>
              {/* Upper partially scrolled Camunda card */}
              <rect
                x={stageX}
                y={stageY + 24}
                width={stageW - 10}
                height={Math.round((stageH - 28) * 0.45)}
                rx="3"
                fill="#EFF6FF"
                stroke="#60A5FA"
              />
              <text x={stageX + 8} y={stageY + 38} fontSize="7.5" fontWeight="700" fill="#1E3A8A">
                Reihe 1–2: Camunda (bleibt oben im Scroll-Deck)
              </text>
              <text x={stageX + 8} y={stageY + 50} fontSize="6.8" fill="#475569">
                Optional „2+1 Spalten“ → Camunda (784 px) + Logs (386 px)
              </text>

              {/* Lower overflow row Logs */}
              <rect
                x={stageX}
                y={stageY + 28 + Math.round((stageH - 28) * 0.45)}
                width={stageW - 10}
                height={Math.round((stageH - 28) * 0.55)}
                rx="3"
                fill="#DBEAFE"
                stroke="#1D4ED8"
                strokeWidth="1.2"
              />
              <text
                x={stageX + 8}
                y={stageY + 42 + Math.round((stageH - 28) * 0.45)}
                fontSize="8"
                fontWeight="700"
                fill="#1E3A8A"
              >
                Aktive App: Logs (Reihe 3 · Überlauf)
              </text>
              <text
                x={stageX + 8}
                y={stageY + 55 + Math.round((stageH - 28) * 0.45)}
                fontSize="7"
                fill="#1E40AF"
              >
                Autom. hingescrollt · Zurück via Sprungleiste [1]
              </text>

              {/* Vertical scrollbar track indicator */}
              <rect
                x={stageX + stageW - 6}
                y={stageY + 24}
                width="5"
                height={stageH - 24}
                rx="2"
                fill="#E2E8F0"
              />
              <rect
                x={stageX + stageW - 6}
                y={stageY + 58}
                width="5"
                height="42"
                rx="2"
                fill="#64748B"
              />
            </>
          )}

          {stage === 'compact-after' && (
            <>
              <rect
                x={stageX}
                y={stageY + 24}
                width={stageW - 10}
                height="26"
                rx="3"
                fill="#EFF6FF"
                stroke="#93C5FD"
              />
              <text x={stageX + 8} y={stageY + 40} fontSize="7" fill="#1E3A8A">
                ↑ Reihe 1: Camunda (800 px, oben im Deck)
              </text>

              <rect
                x={stageX}
                y={stageY + 54}
                width={stageW - 10}
                height={stageH - 54}
                rx="3"
                fill="#DBEAFE"
                stroke="#1D4ED8"
                strokeWidth="1.2"
              />
              <text x={stageX + 8} y={stageY + 70} fontSize="8" fontWeight="700" fill="#1E3A8A">
                Aktive App: Logs (Reihe 2 · 800 px)
              </text>
              <text x={stageX + 8} y={stageY + 84} fontSize="7" fill="#92400E" fontWeight="600">
                Fallback: 1-Spalten-Stapel (2 Spalten &lt; 680 px)
              </text>
              <text x={stageX + 8} y={stageY + 98} fontSize="7" fill="#1D4ED8">
                Zurück: Sprungleiste [1] oder Alt+1
              </text>

              <rect
                x={stageX + stageW - 6}
                y={stageY + 24}
                width="5"
                height={stageH - 24}
                rx="2"
                fill="#E2E8F0"
              />
              <rect
                x={stageX + stageW - 6}
                y={stageY + 64}
                width="5"
                height="44"
                rx="2"
                fill="#64748B"
              />
            </>
          )}
        </>
      )}

      {/* ---------- VARIANTE C ---------- */}
      {variant === 'C' && (
        <>
          <rect
            x={stageX}
            y={stageY}
            width={stageW}
            height="20"
            rx="3"
            fill="#FEF3C7"
            stroke="#D97706"
          />
          <text x={stageX + 6} y={stageY + 13} fontSize="7.2" fontWeight="700" fill="#92400E">
            {stage === 'desktop-before'
              ? 'App-Wechsel (Ebenen): Primär [Camunda]'
              : stage === 'desktop-after'
                ? 'Ebenen: Primär [Camunda] + Neben [Logs angedockt]'
                : 'Ebenen: Primär [Camunda] + Neben [Logs Overlay]'}
          </text>

          {stage === 'desktop-before' && (
            <>
              <rect
                x={stageX}
                y={stageY + 24}
                width={stageW}
                height={stageH - 24}
                rx="3"
                fill="#EFF6FF"
                stroke="#1D4ED8"
                strokeWidth="1.2"
              />
              <text x={stageX + 10} y={stageY + 42} fontSize="8.5" fontWeight="700" fill="#1E3A8A">
                Primär-Bühne: Camunda (100 % · 1184 px)
              </text>
              <text x={stageX + 10} y={stageY + 56} fontSize="7.5" fill="#334155">
                Keine leere rechte Spalte im Normalbetrieb
              </text>
              <rect
                x={stageX + stageW - 96}
                y={stageY + 30}
                width="88"
                height={stageH - 36}
                rx="2"
                fill="none"
                stroke="#2563EB"
                strokeDasharray="3 2"
              />
              <text x={stageX + stageW - 90} y={stageY + 76} fontSize="6.5" fill="#1D4ED8">
                Bei 2. App:
              </text>
              <text x={stageX + stageW - 90} y={stageY + 86} fontSize="6.5" fill="#1D4ED8">
                Neben-Ebene rechts
              </text>
            </>
          )}

          {stage === 'desktop-after' && (
            <>
              <rect
                x={stageX}
                y={stageY + 24}
                width={Math.round(stageW * 0.65)}
                height={stageH - 24}
                rx="3"
                fill="#EFF6FF"
                stroke="#1D4ED8"
                strokeWidth="1.2"
              />
              <text x={stageX + 8} y={stageY + 40} fontSize="8" fontWeight="700" fill="#1E3A8A">
                Primär: Camunda (~796 px)
              </text>
              <text x={stageX + 8} y={stageY + 54} fontSize="7" fill="#334155">
                Voll interaktiv · DEMO-001
              </text>

              <rect
                x={stageX + Math.round(stageW * 0.65) + 5}
                y={stageY + 24}
                width={stageW - Math.round(stageW * 0.65) - 5}
                height={stageH - 24}
                rx="3"
                fill="#DBEAFE"
                stroke="#1D4ED8"
                strokeWidth="1.4"
              />
              <text
                x={stageX + Math.round(stageW * 0.65) + 11}
                y={stageY + 40}
                fontSize="8"
                fontWeight="700"
                fill="#1E3A8A"
              >
                Neben: Logs
              </text>
              <text
                x={stageX + Math.round(stageW * 0.65) + 11}
                y={stageY + 54}
                fontSize="7"
                fill="#1E40AF"
              >
                Angedockt (380 px)
              </text>
              <text
                x={stageX + Math.round(stageW * 0.65) + 11}
                y={stageY + 68}
                fontSize="6.5"
                fill="#334155"
              >
                Alt+X tauscht Ebenen
              </text>
            </>
          )}

          {stage === 'compact-after' && (
            <>
              {/* Underlying Primary Camunda (dimmed left edge visible) */}
              <rect
                x={stageX}
                y={stageY + 24}
                width={stageW}
                height={stageH - 24}
                rx="3"
                fill="#E2E8F0"
                stroke="#94A3B8"
              />
              <text x={stageX + 7} y={stageY + 44} fontSize="7" fontWeight="600" fill="#475569">
                Camunda
              </text>
              <text x={stageX + 7} y={stageY + 56} fontSize="6.5" fill="#475569">
                (800 px,
              </text>
              <text x={stageX + 7} y={stageY + 66} fontSize="6.5" fill="#475569">
                Scrim-Klick
              </text>
              <text x={stageX + 7} y={stageY + 76} fontSize="6.5" fill="#475569">
                → zurück)
              </text>

              {/* Overlay Drawer covering right side of stage ONLY, never Chat */}
              <rect
                x={stageX + 68}
                y={stageY + 24}
                width={stageW - 68}
                height={stageH - 24}
                rx="3"
                fill="#DBEAFE"
                stroke="#1D4ED8"
                strokeWidth="1.5"
              />
              <text x={stageX + 76} y={stageY + 42} fontSize="8" fontWeight="700" fill="#1E3A8A">
                Aktive App: Logs (Overlay-Drawer)
              </text>
              <text x={stageX + 76} y={stageY + 56} fontSize="7" fill="#92400E" fontWeight="600">
                Fallback: 380 px über App, Chat frei!
              </text>
              <text x={stageX + 76} y={stageY + 70} fontSize="7" fill="#1D4ED8">
                Zurück: Esc, Scrim-Klick oder Primär
              </text>
            </>
          )}
        </>
      )}
    </svg>
  );
}

const VARIANT_SPECS: Array<{
  id: WireframeVariant;
  title: string;
  subtitle: string;
  placementRule: string;
  openAndReturn: string;
  fallbackRule: string;
  narrowBehavior: string;
  keyboardControl: string;
}> = [
  {
    id: 'A',
    title: 'Variante A · Bühne mit Tab-Leiste & optionalem Split',
    subtitle: 'Große App-Bühne oberhalb des Chats; zweite App als Tab oder (ab 1048 px Bühne) im 2er-Split',
    placementRule:
      'Die erste App nutzt 100 % der Bühne. Öffnet die Person „Logs“ per Klick, erscheint sie als aktiver Tab (100 % Breite). Per Drag-and-drop an den rechten Rand, „Ziel… → Rechts teilen“ oder Alt+S wird der 2er-Split (ca. 62 % / 38 %) aktiviert, sofern Bühnenbreite ≥ minWidth(App1) + minWidth(App2) + 8 px Splitter.',
    openAndReturn:
      'Öffnen von „Logs“: Klick auf „App hinzufügen“ im Katalog (oder Drag → „Rechts teilen“). Rückkehr zu Camunda: 1 Klick auf Tab „1 Camunda“, Tastenkürzel Alt+1 oder Klick auf den Kontext-Link „DEMO-001“ im Chat.',
    fallbackRule:
      'Bei 1024 × 768 (Bühne 800 px < 1048 px) wird die Split-Option mit exakter Fehlbreite (−248 px) deaktiviert. „Logs“ öffnet sich verlustfrei als Vollbreiten-Tab; Camunda behält per <KeepAlive> Filter, Scrollposition und Auswahl DEMO-001.',
    narrowBehavior:
      'Bei 1024 × 768 reiner Tab-Wechsel ohne gequetschte Spalten. Bei 390 × 844 rutscht der App-Katalog in einen Drawer, die Tab-Leiste bleibt kompakt oben, Camunda schaltet intern zwischen Liste und Detail, und der Chat bleibt unten (164 px, aufklappbar auf 360 px).',
    keyboardControl:
      'Alt+A fokussiert App-Katalog → Tab zu „Logs“ → Enter öffnet als Tab (oder „Ziel…“ für Platzierungsdialog). Alt+1 / Alt+2 wechselt Tabs, Alt+S schaltet Split um, Alt+C springt direkt in die Chat-Eingabe.',
  },
  {
    id: 'B',
    title: 'Variante B · Adaptives Raster mit vertikalem Überlauf-Deck',
    subtitle: '3-Spalten-Raster oberhalb des fixierten Chats, das bei Engpass vertikal in neue Zeilen überläuft',
    placementRule:
      'Camunda startet im 3-Spalten-Raster über die volle Breite (3×2). Beim Öffnen von „Logs“ wird im Engpass nicht blockiert, sondern automatisch Reihe 3 im scrollbaren App-Deck angelegt und angesteuert. Bei 1440 × 900 erlaubt „2+1 Spalten“ das parallele Einrasten (Camunda 2 Spalten = 784 px ≥ 680 px, Logs 1 Spalte = 386 px ≥ 360 px).',
    openAndReturn:
      'Öffnen von „Logs“: „App hinzufügen“ erzeugt neue Zeile unterhalb und scrollt dorthin. Rückkehr zu Camunda: 1 Klick in der Raster-Sprungleiste oben („1 Camunda“), Alt+1 oder Hochscrollen im App-Deck.',
    fallbackRule:
      'Bei 1024 × 768 beträgt eine 2-Spalten-Breite nur 524 px (< 680 px Camunda-Mindestbreite). Das Raster schaltet automatisch auf ein 1-Spalten-Überlauf-Deck um — beide Apps behalten 800 px volle Breite und volle Bedienbarkeit.',
    narrowBehavior:
      'Bei 1024 × 768 und 390 × 844 einspaltiger Stapel im isoliert scrollenden Deck oberhalb des fixierten Chats. Die Sprungleiste oben ersetzt langes Scrollen zwischen geöffneten Apps.',
    keyboardControl:
      'Alt+A → „Logs“ → „Ziel…“ bietet „Neue Zeile anhängen“ oder (falls erlaubt) „In Spalte 3 einrasten“. Alt+1 / Alt+2 springt direkt zur jeweiligen Raster-Kachel und setzt den Fokus.',
  },
  {
    id: 'C',
    title: 'Variante C · Fokus-Bühne mit andockbarer Neben-Ebene',
    subtitle: 'Primär-Bühne für große MCP-App + rechte Sekundär-Ebene (Dock bei 1440 px, Overlay-Drawer bei 1024 px)',
    placementRule:
      'Die erste große App (Camunda) belegt 100 % der Primär-Bühne. Jede zusätzliche App („Logs“) öffnet sich automatisch in der rechten Neben-Ebene (380 px). Reicht die Bühne (≥ 1048 px), dockt die Neben-Ebene direkt neben Camunda an — sofortige parallele Sicht ohne Extra-Klick.',
    openAndReturn:
      'Öffnen von „Logs“: „App hinzufügen“ öffnet sofort die Neben-Ebene rechts. Rückkehr zu Camunda: Im Dock-Modus bleibt Camunda direkt anklickbar; im Overlay-Modus (1024 px) führen Esc, Klick auf den abgedunkelten linken Rand oder „Primär: Camunda“ (Alt+1) sofort zurück.',
    fallbackRule:
      'Unterschreitet die Bühne 1048 px (1024 × 768 → 800 px), wechselt die Neben-Ebene automatisch in den Overlay-Drawer-Modus (380 px rechts über der Primär-App). Kritische Regel: Der Overlay-Container liegt strikt innerhalb der App-Bühne und überdeckt den Chat unten niemals.',
    narrowBehavior:
      'Bei 1024 × 768 bleibt Camunda ungestaucht (800 px) unter dem rechten 380-px-Drawer. Bei 390 × 844 öffnet sich die Neben-Ebene als vollbreites Sheet oberhalb des Chats; „Ebenen tauschen“ (Alt+X) macht Logs bei Bedarf zur Primär-App.',
    keyboardControl:
      'Alt+A → „Logs“ → Enter öffnet Neben-Ebene. Alt+X tauscht Primär- und Sekundär-App, Esc schließt den Overlay-Drawer und gibt den Fokus an Camunda zurück, Alt+C fokussiert den Chat.',
  },
];

export function WireframesView({ onOpenInPrototype }: WireframesViewProps) {
  return (
    <div className="mx-auto max-w-[1408px] px-4 py-6 lg:px-6 space-y-8">
      {/* Section Header + Legend */}
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-200 pb-5">
        <div className="max-w-3xl">
          <h2 className="text-xl font-bold tracking-tight text-slate-900">
            Benannte Wireframes &amp; Layoutregeln (ANZAHL = 3)
          </h2>
          <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
            Jede Variante nutzt identische Inhalte (Camunda Prozessinstanzen mit <span className="font-mono text-slate-800">DEMO-001</span>, Logs, persistenter Bottom-Chat) und löst denselben Platzengpass über eine eigenständige Raummechanik.
          </p>
        </div>

        {/* Color Legend for Wireframe Callouts */}
        <div className="flex flex-wrap items-center gap-4 text-xs text-slate-700" aria-label="Wireframe-Legende">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-3 w-3 rounded-xs border border-slate-400 bg-slate-100" aria-hidden="true" />
            <span>App-Katalog</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-3 w-3 rounded-xs border border-blue-700 bg-blue-100" aria-hidden="true" />
            <span>Aktive App</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-3 w-3 rounded-xs border border-amber-600 bg-amber-100" aria-hidden="true" />
            <span>App-Wechsel</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-3 w-3 rounded-xs border border-emerald-700 bg-emerald-50" aria-hidden="true" />
            <span>Chat (fixiert)</span>
          </span>
        </div>
      </div>

      {/* Shared Baselines: Minimum Dimensions, Scroll & Chat Height, Placeholders vs. Hints */}
      <section className="grid gap-5 lg:grid-cols-3">
        <div className="rounded-lg border border-slate-200 bg-white p-5">
          <h3 className="text-sm font-semibold text-slate-900">
            1. Testbare Mindestmaße &amp; Zustandserhalt
          </h3>
          <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
            Alle drei Varianten prüfen dieselben verbindlichen App-Mindestgrößen per <span className="font-mono">ResizeObserver</span>:
          </p>
          <div className="mt-3 divide-y divide-slate-100 border-t border-slate-100 text-xs">
            {MCP_APP_CATALOG.map((app) => (
              <div key={app.id} className="flex items-center justify-between py-2">
                <div>
                  <div className="font-medium text-slate-900">{app.name}</div>
                  <div className="text-[11px] text-slate-500">{app.sizeClass}</div>
                </div>
                <span className="font-mono text-[11px] font-medium text-slate-800 tabular-nums">
                  {app.minWidth} × {app.minHeight} px
                </span>
              </div>
            ))}
          </div>
          <p className="mt-3 text-[11px] leading-relaxed text-slate-600">
            <strong>Zustandserhalt:</strong> Geöffnete Apps bleiben im Pinia-Session-Store und Vue-3-<span className="font-mono">&lt;KeepAlive&gt;</span> gemountet. Filter, Scrollposition und Auswahl (<span className="font-mono">DEMO-001</span>) gehen beim App-Wechsel nicht verloren.
          </p>
        </div>

        <div className="rounded-lg border border-slate-200 bg-white p-5">
          <h3 className="text-sm font-semibold text-slate-900">
            2. Scroll-Architektur &amp; Chat-Höhe
          </h3>
          <ul className="mt-2 space-y-2 text-xs leading-relaxed text-slate-600 list-disc pl-4">
            <li>
              <strong>Kein Body-Scroll:</strong> Die Shell nutzt <span className="font-mono">h-dvh overflow-hidden</span>. Dadurch wandert der Chat beim Scrollen in langen Prozesslisten oder Log-Streams niemals aus dem Sichtfeld.
            </li>
            <li>
              <strong>Isolierte Scroll-Container:</strong> (1) App-Katalog links, (2) Inhalt innerhalb jeder MCP-App (bzw. das Überlauf-Deck in Variante B), (3) Nachrichtenverlauf im Chat.
            </li>
            <li>
              <strong>Chat-Höhenberechnung:</strong> Standard <span className="font-mono">clamp(176px, 24vh, 240px)</span> — bei <span className="font-mono">1440×900</span> = <span className="font-mono">212 px</span> (stufenlos ziehbar <span className="font-mono">176–320 px</span>), bei <span className="font-mono">1024×768</span> = <span className="font-mono">176 px</span> (garantiert Kontextzeile + 2–3 Verlaufsmeldungen + Eingabe), bei <span className="font-mono">390×844</span> = <span className="font-mono">164 px</span> (aufklappbar auf <span className="font-mono">360 px</span>).
            </li>
          </ul>
        </div>

        <div className="rounded-lg border border-slate-200 bg-white p-5">
          <h3 className="text-sm font-semibold text-slate-900">
            3. Feste Platzhalter vs. Temporäre Platzierungshilfen
          </h3>
          <div className="mt-2 space-y-2.5 text-xs leading-relaxed text-slate-600">
            <div>
              <strong className="text-red-800">Urteil zu festen Platzhaltern im Normalbetrieb: Ablehnen.</strong>{' '}
              Dauerhaft sichtbare Leer-Kacheln (z. B. 2 freie Rasterfelder) verschenken im Engpass genau jene Pixel, die Camunda (680 px) für Tabelle + Detailbereich braucht, und erzeugen visuelles Rauschen.
            </div>
            <div>
              <strong className="text-emerald-800">Urteil zu temporären Platzierungshilfen: Empfohlen.</strong>{' '}
              Drop-Zonen erscheinen ausschließlich während des Ziehens aus dem Katalog (oder als Tastatur-Dialog über <span className="font-mono">Ziel…</span>). Sie prüfen live die Mindestmaße und zeigen bei Platzmangel sofort den konkreten Ausweichweg statt einer stummen Ablehnung.
            </div>
          </div>
        </div>
      </section>

      {/* Per-Variant Wireframe Triplets + Detailed Rules */}
      <div className="space-y-8">
        {VARIANT_SPECS.map((spec) => (
          <section
            key={spec.id}
            className="rounded-lg border border-slate-200 bg-white overflow-hidden"
            data-testid={`wireframe-section-${spec.id}`}
          >
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-slate-50 px-5 py-3.5">
              <div>
                <h3 className="text-base font-bold text-slate-900">{spec.title}</h3>
                <p className="text-xs text-slate-600">{spec.subtitle}</p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onOpenInPrototype(spec.id, '1440x900')}
                  className="inline-flex items-center gap-1 rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-800 hover:border-blue-600 hover:text-blue-700 whitespace-nowrap"
                >
                  <span>Live bei 1440×900</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => onOpenInPrototype(spec.id, '1024x768')}
                  className="inline-flex items-center gap-1 rounded-md bg-slate-900 px-3 py-1.5 text-xs font-medium text-white hover:bg-slate-800 whitespace-nowrap"
                >
                  <span>Engpass 1024×768 testen</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>

            {/* 3 Named Wireframes per Variant */}
            <div className="grid gap-4 border-b border-slate-200 bg-[#FAFBFD] p-5 md:grid-cols-3">
              <figure className="space-y-2">
                <figcaption className="flex items-center justify-between text-xs font-semibold text-slate-800">
                  <span>{spec.id}1 · Desktop vor „Logs“</span>
                  <span className="font-mono text-[11px] font-normal text-slate-500">1440 × 900</span>
                </figcaption>
                <WireframeDiagram variant={spec.id} stage="desktop-before" />
              </figure>

              <figure className="space-y-2">
                <figcaption className="flex items-center justify-between text-xs font-semibold text-slate-800">
                  <span>{spec.id}2 · Desktop nach „Logs“</span>
                  <span className="font-mono text-[11px] font-normal text-slate-500">1440 × 900</span>
                </figcaption>
                <WireframeDiagram variant={spec.id} stage="desktop-after" />
              </figure>

              <figure className="space-y-2">
                <figcaption className="flex items-center justify-between text-xs font-semibold text-slate-800">
                  <span>{spec.id}3 · Kleineres Fenster nach „Logs“</span>
                  <span className="font-mono text-[11px] font-normal text-slate-500">1024 × 768</span>
                </figcaption>
                <WireframeDiagram variant={spec.id} stage="compact-after" />
              </figure>
            </div>

            {/* Structured Rule Breakdown */}
            <div className="grid gap-5 p-5 md:grid-cols-2 lg:grid-cols-5 text-xs">
              <div>
                <h4 className="font-semibold text-slate-900">Platzierungsregel</h4>
                <p className="mt-1 leading-relaxed text-slate-600">{spec.placementRule}</p>
              </div>
              <div>
                <h4 className="font-semibold text-slate-900">Öffnen &amp; Rückkehr</h4>
                <p className="mt-1 leading-relaxed text-slate-600">{spec.openAndReturn}</p>
              </div>
              <div>
                <h4 className="font-semibold text-slate-900">Fallback (Mindestmaß)</h4>
                <p className="mt-1 leading-relaxed text-slate-600">{spec.fallbackRule}</p>
              </div>
              <div>
                <h4 className="font-semibold text-slate-900">Schmale Fenster &amp; Mobil</h4>
                <p className="mt-1 leading-relaxed text-slate-600">{spec.narrowBehavior}</p>
              </div>
              <div>
                <h4 className="font-semibold text-slate-900">Tastaturbedienung</h4>
                <p className="mt-1 leading-relaxed text-slate-600">{spec.keyboardControl}</p>
              </div>
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
