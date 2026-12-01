import { ArrowUpRight, FileText } from 'lucide-react';
import { MCP_APP_CATALOG, VARIANT_A_META } from '../../data/mockData';
import type { ViewportPresetId } from '../../types/workspace';

interface WireframesViewProps {
  onOpenInPrototype: (viewport: ViewportPresetId) => void;
}

type WireframeStage = 'desktop-before' | 'desktop-after' | 'compact-after';

function VariantAWireframeDiagram({ stage }: { stage: WireframeStage }) {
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

  return (
    <svg
      viewBox={`0 0 ${viewW} ${viewH}`}
      className="w-full h-auto rounded-md border border-slate-200 bg-white"
      role="img"
      aria-label={`Wireframe Variante A — ${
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
    </svg>
  );
}

export function WireframesView({ onOpenInPrototype }: WireframesViewProps) {
  return (
    <div className="mx-auto max-w-[1408px] px-4 py-6 lg:px-6 space-y-8">
      {/* Section Header + Legend */}
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-200 pb-5">
        <div className="max-w-3xl">
          <h2 className="text-xl font-bold tracking-tight text-slate-900">
            Wireframes, Regeln &amp; Umsetzungs-Blaupause (Variante A)
          </h2>
          <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
            Vollständige Architektur- und Interaktionsspezifikation für <strong>Variante A („Bühne mit Tab-Leiste &amp; optionalem 2er-Split“)</strong>. Dieselbe Spezifikation ist im Git-Repository als Markdown-Dokument unter{' '}
            <span className="font-mono text-slate-900">{VARIANT_A_META.specFilePath}</span> hinterlegt.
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

      {/* Wireframe Triplet + Rules for Variante A */}
      <section
        className="rounded-lg border border-slate-200 bg-white overflow-hidden"
        data-testid="wireframe-section-A"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-slate-50 px-5 py-3.5">
          <div>
            <h3 className="text-base font-bold text-slate-900">{VARIANT_A_META.name}</h3>
            <p className="text-xs text-slate-600">{VARIANT_A_META.pattern}</p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onOpenInPrototype('1440x900')}
              className="inline-flex items-center gap-1 rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-800 hover:border-blue-600 hover:text-blue-700 whitespace-nowrap"
            >
              <span>Live bei 1440×900</span>
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => onOpenInPrototype('1024x768')}
              className="inline-flex items-center gap-1 rounded-md bg-slate-900 px-3 py-1.5 text-xs font-medium text-white hover:bg-slate-800 whitespace-nowrap"
            >
              <span>Engpass 1024×768 testen</span>
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* 3 Named Wireframes */}
        <div className="grid gap-4 border-b border-slate-200 bg-[#FAFBFD] p-5 md:grid-cols-3">
          <figure className="space-y-2">
            <figcaption className="flex items-center justify-between text-xs font-semibold text-slate-800">
              <span>A1 · Desktop vor „Logs“</span>
              <span className="font-mono text-[11px] font-normal text-slate-500">1440 × 900</span>
            </figcaption>
            <VariantAWireframeDiagram stage="desktop-before" />
          </figure>

          <figure className="space-y-2">
            <figcaption className="flex items-center justify-between text-xs font-semibold text-slate-800">
              <span>A2 · Desktop nach „Logs“</span>
              <span className="font-mono text-[11px] font-normal text-slate-500">1440 × 900</span>
            </figcaption>
            <VariantAWireframeDiagram stage="desktop-after" />
          </figure>

          <figure className="space-y-2">
            <figcaption className="flex items-center justify-between text-xs font-semibold text-slate-800">
              <span>A3 · Kleineres Fenster nach „Logs“</span>
              <span className="font-mono text-[11px] font-normal text-slate-500">1024 × 768</span>
            </figcaption>
            <VariantAWireframeDiagram stage="compact-after" />
          </figure>
        </div>

        {/* Structured Rule Breakdown */}
        <div className="grid gap-5 p-5 md:grid-cols-2 lg:grid-cols-5 text-xs">
          <div>
            <h4 className="font-semibold text-slate-900">Platzierungsregel</h4>
            <p className="mt-1 leading-relaxed text-slate-600">
              Die erste App nutzt 100 % der Bühne. Öffnet die Person „Logs“ per Klick, erscheint sie als aktiver Tab (100 % Breite). Per Drag-and-drop an den rechten Rand, „Ziel… → Rechts teilen“ oder <span className="font-mono">Alt+S</span> wird der 2er-Split (ca. 62 % / 38 %) aktiviert, sofern Bühnenbreite ≥ minWidth(App1) + minWidth(App2) + 8 px Splitter.
            </p>
          </div>
          <div>
            <h4 className="font-semibold text-slate-900">Öffnen &amp; Rückkehr</h4>
            <p className="mt-1 leading-relaxed text-slate-600">
              Öffnen von „Logs“: Klick auf „App hinzufügen“ im Katalog (oder Drag → „Rechts teilen“). Rückkehr zu Camunda: 1 Klick auf Tab „1 Camunda“, Tastenkürzel <span className="font-mono">Alt+1</span> oder Klick auf den Kontext-Link „DEMO-001“ im Chat.
            </p>
          </div>
          <div>
            <h4 className="font-semibold text-slate-900">Fallback (Mindestmaß)</h4>
            <p className="mt-1 leading-relaxed text-slate-600">
              Bei 1024 × 768 (Bühne 800 px &lt; 1048 px) wird die Split-Option mit exakter Fehlbreite (−248 px) deaktiviert. „Logs“ öffnet sich verlustfrei als Vollbreiten-Tab; Camunda behält per <span className="font-mono">&lt;KeepAlive&gt;</span> Filter, Scrollposition und Auswahl <span className="font-mono">DEMO-001</span>.
            </p>
          </div>
          <div>
            <h4 className="font-semibold text-slate-900">Schmale Fenster &amp; Mobil</h4>
            <p className="mt-1 leading-relaxed text-slate-600">
              Bei 1024 × 768 reiner Tab-Wechsel ohne gequetschte Spalten. Bei 390 × 844 rutscht der App-Katalog in einen Drawer, die Tab-Leiste bleibt kompakt oben, Camunda schaltet intern zwischen Liste und Detail, und der Chat bleibt unten (164 px, aufklappbar auf 360 px).
            </p>
          </div>
          <div>
            <h4 className="font-semibold text-slate-900">Tastaturbedienung</h4>
            <p className="mt-1 leading-relaxed text-slate-600">
              <span className="font-mono">Alt+A</span> fokussiert App-Katalog → Tab zu „Logs“ → Enter öffnet als Tab (oder „Ziel…“ für Platzierungsdialog). <span className="font-mono">Alt+1 / Alt+2</span> wechselt Tabs, <span className="font-mono">Alt+S</span> schaltet Split um, <span className="font-mono">Alt+C</span> springt in den Chat.
            </p>
          </div>
        </div>
      </section>

      {/* Variantenbeschreibung + Vue 3 / TypeScript / Vite Umsetzungs-Blaupause */}
      <section className="grid gap-6 lg:grid-cols-3" data-testid="blueprint-section">
        <div className="lg:col-span-2 rounded-lg border border-blue-200 bg-white p-6 space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <div className="text-xs font-semibold text-blue-800">Variantenbeschreibung</div>
              <h3 className="mt-0.5 text-lg font-bold text-slate-900">
                Warum Variante A den Platzengpass verlässlich löst
              </h3>
            </div>
            <div className="inline-flex items-center gap-1.5 text-xs text-slate-600 font-mono">
              <FileText className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
              <span>{VARIANT_A_META.specFilePath}</span>
            </div>
          </div>

          <p className="text-sm leading-relaxed text-slate-700">
            Für den ersten Prototyp mit Vue 3, TypeScript und Vite ersetzt <strong>Variante A</strong> das starre 3×2-Raster durch eine <strong>volle App-Bühne über einem fixierten Bottom-Chat</strong> und trennt saubere Basisbedienung (Tabs) von optionaler Parallelansicht (2er-Split):
          </p>

          <div className="grid gap-4 sm:grid-cols-2 text-xs leading-relaxed text-slate-700">
            <div className="rounded-md border border-slate-200 bg-slate-50/60 p-3.5">
              <h4 className="font-semibold text-slate-900">1. Kein toter Engpass bei 1024 × 768</h4>
              <p className="mt-1">
                Sobald die Bühnenbreite unter <span className="font-mono">1048 px</span> fällt (Camunda 680 + Logs 360 + Splitter 8), degradiert Variante A ohne Layout-Sprung oder Doppel-Scrollen auf 1-Klick-Tab-Wechsel. Camunda behält volle <span className="font-mono">800 px</span> und bleibt vollständig bedienbar.
              </p>
            </div>
            <div className="rounded-md border border-slate-200 bg-slate-50/60 p-3.5">
              <h4 className="font-semibold text-slate-900">2. Parallele Sicht bei 1440 × 900 auf Wunsch</h4>
              <p className="mt-1">
                Auf großen Monitoren (<span className="font-mono">1184 px</span> Bühne) stehen Camunda und Logs per <span className="font-mono">Alt+S</span> oder temporärer Drop-Zone „Rechts teilen“ sofort nebeneinander, während der Chat unten stabil bei <span className="font-mono">212 px</span> bleibt.
              </p>
            </div>
            <div className="rounded-md border border-slate-200 bg-slate-50/60 p-3.5">
              <h4 className="font-semibold text-slate-900">3. Skaliert sauber für 3+ MCP-Apps</h4>
              <p className="mt-1">
                Die Tab-Leiste trägt problemlos weitere Diagnose-Apps wie den JSON-Inspektor, ohne vertikale Scroll-Stapel oder verschachtelte Neben-Ebenen-Navigation aufzubauen.
              </p>
            </div>
            <div className="rounded-md border border-slate-200 bg-slate-50/60 p-3.5">
              <h4 className="font-semibold text-slate-900">4. Geringstes Umsetzungsrisiko</h4>
              <p className="mt-1">
                Keine 2D-Raster-Packing-Engine und keine verschachtelten Overlay-Fokusfallen: Ein typisierter Pinia-Session-Store plus Vue <span className="font-mono">&lt;KeepAlive&gt;</span> reicht für einen robusten ersten Prototyp aus.
              </p>
            </div>
          </div>
        </div>

        {/* Vue 3 / TypeScript / Vite Implementation Blueprint */}
        <aside className="rounded-lg border border-slate-200 bg-white p-6 space-y-4">
          <h3 className="text-sm font-bold text-slate-900">
            Umsetzungs-Blaupause (Vue 3 · TypeScript · Vite)
          </h3>
          <div className="space-y-3 text-xs leading-relaxed text-slate-600">
            <div>
              <div className="font-semibold text-slate-900">1. Session- &amp; Vorlagen-Trennung (Pinia)</div>
              <p className="mt-0.5">
                <span className="font-mono text-slate-800">useWorkspaceTemplateStore</span> hält benannte Vorlagen unverändert. Beim Start einer Session klont <span className="font-mono text-slate-800">useSessionStore</span> den Layout-Zustand (<span className="font-mono">openApps, activeAppId, splitAppId, chatContext</span>) in die aktive Session.
              </p>
            </div>
            <div>
              <div className="font-semibold text-slate-900">2. Zustandserhalt mit &lt;KeepAlive&gt;</div>
              <p className="mt-0.5">
                Jede MCP-App wird über <span className="font-mono text-slate-800">&lt;KeepAlive :include="openAppIds"&gt;</span> und session-gebundene Filter-/Auswahl-Refs gerendert. Wechsel zwischen Camunda und Logs zerstört weder Tabelle noch Auswahl <span className="font-mono">DEMO-001</span>.
              </p>
            </div>
            <div>
              <div className="font-semibold text-slate-900">3. Reaktive Mindestmaße (ResizeObserver)</div>
              <p className="mt-0.5">
                Ein Composable <span className="font-mono text-slate-800">useStageMetrics(stageRef)</span> misst die reale Bühnenbreite und berechnet <span className="font-mono">canSplitSideBySide</span> live gegen die typisierten <span className="font-mono">minWidth/minHeight</span>-Definitionen jeder App.
              </p>
            </div>
            <div>
              <div className="font-semibold text-slate-900">4. Optionaler späterer Ausbaupfad</div>
              <p className="mt-0.5">
                Falls Nutzertests später zeigen, dass Diagnose-Apps wie „Logs“ fast immer nur kurz nebenbei geprüft werden, lässt sich der rechte Split-Slot schrittweise um einen einklappbaren Drawer erweitern, ohne das Tab-Grundmodell umzubauen.
              </p>
            </div>
          </div>
        </aside>
      </section>

      {/* Shared Baselines: Minimum Dimensions, Scroll & Chat Height, Placeholders vs. Hints */}
      <section className="grid gap-5 lg:grid-cols-3">
        <div className="rounded-lg border border-slate-200 bg-white p-5">
          <h3 className="text-sm font-semibold text-slate-900">
            1. Testbare Mindestmaße &amp; Zustandserhalt
          </h3>
          <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
            Verbindliche App-Mindestgrößen, live geprüft per <span className="font-mono">ResizeObserver</span>:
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
            <strong>Split-Grenze (Camunda + Logs):</strong> <span className="font-mono">680 + 360 + 8 = 1048 px</span> Bühnenbreite.
          </p>
        </div>

        <div className="rounded-lg border border-slate-200 bg-white p-5">
          <h3 className="text-sm font-semibold text-slate-900">
            2. Scroll-Architektur &amp; Chat-Höhe
          </h3>
          <ul className="mt-2 space-y-2 text-xs leading-relaxed text-slate-600 list-disc pl-4">
            <li>
              <strong>Kein Body-Scroll:</strong> Die Shell nutzt <span className="font-mono">h-dvh overflow-hidden</span>. Der Chat wandert beim Scrollen in langen Prozesslisten oder Log-Streams niemals aus dem Sichtfeld.
            </li>
            <li>
              <strong>Isolierte Scroll-Container:</strong> (1) App-Katalog links, (2) Inhalt innerhalb jeder MCP-App, (3) Nachrichtenverlauf im Chat.
            </li>
            <li>
              <strong>Chat-Höhenberechnung:</strong> Standard <span className="font-mono">clamp(176px, 24vh, 240px)</span> — bei <span className="font-mono">1440×900</span> = <span className="font-mono">212 px</span> (ziehbar <span className="font-mono">176–320 px</span>), bei <span className="font-mono">1024×768</span> = <span className="font-mono">176 px</span>, bei <span className="font-mono">390×844</span> = <span className="font-mono">164 px</span> (aufklappbar <span className="font-mono">360 px</span>).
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
              Dauerhaft sichtbare Leer-Kacheln verschenken im Engpass genau jene Pixel, die Camunda (680 px) für Tabelle + Detailbereich braucht, und erzeugen visuelles Rauschen.
            </div>
            <div>
              <strong className="text-emerald-800">Urteil zu temporären Platzierungshilfen: Empfohlen.</strong>{' '}
              Drop-Zonen erscheinen ausschließlich während des Ziehens aus dem Katalog (oder als Tastatur-Dialog über <span className="font-mono">Ziel…</span>). Sie prüfen live die Mindestmaße und zeigen bei Platzmangel direkt den Ausweichweg.
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
