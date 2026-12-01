import { ArrowUpRight, CheckCircle2 } from 'lucide-react';
import type { LayoutVariantId, ViewportPresetId } from '../../types/workspace';

interface ComparisonViewProps {
  onOpenInPrototype: (variant: LayoutVariantId, viewport: ViewportPresetId) => void;
}

const COMPARISON_ROWS = [
  {
    criterion: 'Gleichzeitige Sichtbarkeit',
    a: 'Sehr gut bei 1440 × 900 (optionaler 2er-Split: 734 + 442 px ≥ 1048 px). Bei 1024 × 768 sauberer Wechsel statt gequetschter Spalten.',
    b: 'Eingeschränkt im Standard-Überlauf (vertikal versetzt); parallel erst nach manuellem „2+1 Spalten“-Wechsel bei 1440 px. Bei 1024 px unmöglich.',
    c: 'Hervorragend bei 1440 × 900 (sofort angedockt ohne Zusatzklick). Bei 1024 × 768 nur teilweiser Blick auf Camunda hinter Overlay-Drawer.',
  },
  {
    criterion: 'Bedienbarkeit großer Apps (Camunda)',
    a: 'Bestwert: Camunda erhält standardmäßig 100 % Bühnenbreite (1184 px bzw. 800 px) und unterschreitet nie 680 px Mindestbreite.',
    b: 'Gut in voller Breite, aber Doppel-Scrollen (App-Inhalt + äußeres Überlauf-Deck) erschwert langes Arbeiten in Prozesslisten.',
    c: 'Sehr gut für eine Primär-App; wird eine zweite große App geöffnet, stößt die schmale 380-px-Neben-Ebene rasch an Grenzen.',
  },
  {
    criterion: 'Chat-Lesbarkeit',
    a: 'Sehr hoch & konstant: Chat-Dock bleibt am unteren Rand fest verankert (212 px / 176 px / 164 px) mit eigenem Scrollbereich.',
    b: 'Hoch: Chat bleibt fixiert, jedoch konkurrieren drei vertikale Scroll-Ebenen (Camunda-Tabelle, Überlauf-Deck, Chat) um Aufmerksamkeit.',
    c: 'Sehr hoch: Chat liegt außerhalb des Overlay-Stapels und bleibt selbst bei aktivem 1024-px-Drawer 100 % lesbar und bedienbar.',
  },
  {
    criterion: 'Aufwand für den App-Wechsel',
    a: 'Minimal (1 Klick auf Tab oder Alt+1/2). Skaliert linear auch bei 3–5 geöffneten MCP-Apps ohne Orientierungsverlust.',
    b: 'Niedrig bis mittel: 1 Klick in der Sprungleiste oder Alt+1/2; ohne Sprungleiste mühsames Hoch-/Runterscrollen.',
    c: 'Minimal bei genau 2 Apps (Esc / Klick links / Alt+X). Bei 3+ Apps wird eine zusätzliche Tab- oder Stapel-Logik in der Neben-Ebene nötig.',
  },
  {
    criterion: 'Implementierungsaufwand (Vue 3 / TS / Vite)',
    a: 'Gering: Flex/Grid-Bühne + Tab-Bar + einzelner Split-Zustand + <KeepAlive>. Sehr geringe Fehleranfälligkeit, leicht testbar.',
    b: 'Hoch: Dynamische Raster-Spans, Scroll-Synchronisation, Focus-Scroll-Management und komplexe Drop-Berechnungen je Zeile.',
    c: 'Mittel: Primär/Sekundär-Routing, Responsive Dock↔Overlay-Umschaltung, Scrim-Handling und Focus-Trap-Verwaltung für Tastatur.',
  },
];

export function ComparisonView({ onOpenInPrototype }: ComparisonViewProps) {
  return (
    <div className="mx-auto max-w-[1408px] px-4 py-6 lg:px-6 space-y-8">
      {/* Header */}
      <div className="border-b border-slate-200 pb-5">
        <h2 className="text-xl font-bold tracking-tight text-slate-900">
          Vergleichstabelle &amp; Prototyp-Empfehlung
        </h2>
        <p className="mt-1.5 max-w-3xl text-sm leading-relaxed text-slate-600">
          Direkter Vergleich aller drei Varianten anhand des zentralen Engpasses (Camunda <span className="font-mono">680×360 px</span> + Logs <span className="font-mono">360×240 px</span> + persistenter Bottom-Chat auf <span className="font-mono">1440×900</span>, <span className="font-mono">1024×768</span> und <span className="font-mono">390×844</span>).
        </p>
      </div>

      {/* Comparison Matrix Table */}
      <section className="overflow-hidden rounded-lg border border-slate-200 bg-white">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[820px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-slate-700">
                <th className="w-[18%] px-4 py-3 font-semibold text-slate-900">Kriterium</th>
                <th className="w-[28%] border-l border-slate-200 bg-blue-50/50 px-4 py-3 font-semibold text-blue-950">
                  Variante A · Bühne &amp; Tabs (+ Split)
                  <span className="mt-0.5 block font-normal text-[11px] text-blue-700">
                    Empfehlung für ersten Prototyp
                  </span>
                </th>
                <th className="w-[27%] border-l border-slate-200 px-4 py-3 font-semibold text-slate-900">
                  Variante B · Raster-Überlauf-Deck
                  <span className="mt-0.5 block font-normal text-[11px] text-slate-500">
                    3-Spalten-Grid + Scroll-Deck
                  </span>
                </th>
                <th className="w-[27%] border-l border-slate-200 px-4 py-3 font-semibold text-slate-900">
                  Variante C · Fokus &amp; Neben-Ebene
                  <span className="mt-0.5 block font-normal text-[11px] text-slate-500">
                    Primär-Bühne + Dock / Overlay
                  </span>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {COMPARISON_ROWS.map((row) => (
                <tr key={row.criterion} className="align-top">
                  <th className="px-4 py-3.5 font-semibold text-slate-900 bg-slate-50/40">
                    {row.criterion}
                  </th>
                  <td className="border-l border-slate-200 bg-blue-50/20 px-4 py-3.5 leading-relaxed text-slate-800">
                    {row.a}
                  </td>
                  <td className="border-l border-slate-200 px-4 py-3.5 leading-relaxed text-slate-700">
                    {row.b}
                  </td>
                  <td className="border-l border-slate-200 px-4 py-3.5 leading-relaxed text-slate-700">
                    {row.c}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Prototype Recommendation grounded in the Bottleneck */}
      <section className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 rounded-lg border border-blue-200 bg-white p-6 space-y-4">
          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-800">
                <CheckCircle2 className="h-4 w-4 text-blue-700" aria-hidden="true" />
                <span>Empfehlung für den ersten Prototyp</span>
              </div>
              <h3 className="mt-1 text-lg font-bold text-slate-900">
                Variante A · Bühne mit Tab-Leiste &amp; optionalem 2er-Split
              </h3>
            </div>
            <button
              type="button"
              onClick={() => onOpenInPrototype('A', '1440x900')}
              className="inline-flex items-center gap-1 rounded-md bg-blue-700 px-3.5 py-2 text-xs font-medium text-white hover:bg-blue-800 whitespace-nowrap shrink-0 transition-colors"
            >
              <span>Variante A testen</span>
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>

          <p className="text-sm leading-relaxed text-slate-700">
            Für den ersten Prototyp mit Vue 3, TypeScript und Vite löst <strong>Variante A</strong> den beschriebenen Engpass am verlässlichsten, weil sie das starre 3×2-Raster vollständig durch eine <strong>volle App-Bühne über einem fixierten Bottom-Chat</strong> ersetzt:
          </p>

          <div className="grid gap-4 sm:grid-cols-2 text-xs leading-relaxed text-slate-700">
            <div className="rounded-md border border-slate-200 bg-slate-50/60 p-3.5">
              <h4 className="font-semibold text-slate-900">1. Kein toter Engpass bei 1024 × 768</h4>
              <p className="mt-1">
                Sobald die Bühnenbreite unter <span className="font-mono">1048 px</span> fällt (Camunda 680 + Logs 360 + Splitter 8), degradiert Variante A ohne Layout-Sprung oder Doppel-Scrollen auf 1-Klick-Tab-Wechsel. Camunda behält volle <span className="font-mono">800 px</span> und bleibt bedienbar.
              </p>
            </div>
            <div className="rounded-md border border-slate-200 bg-slate-50/60 p-3.5">
              <h4 className="font-semibold text-slate-900">2. Parallele Sicht bei 1440 × 900 auf Wunsch</h4>
              <p className="mt-1">
                Auf großen Monitoren (<span className="font-mono">1184 px</span> Bühne) stehen Camunda und Logs per <span className="font-mono">Alt+S</span> oder Drag-Zone „Rechts teilen“ sofort nebeneinander, während der Chat unten stabil bei <span className="font-mono">212 px</span> bleibt.
              </p>
            </div>
            <div className="rounded-md border border-slate-200 bg-slate-50/60 p-3.5">
              <h4 className="font-semibold text-slate-900">3. Zukunftssicher für 3+ MCP-Apps</h4>
              <p className="mt-1">
                Während Variante C ab der dritten App eine zusätzliche Navigation innerhalb der Neben-Ebene bräuchte und Variante B lange vertikale Scroll-Stapel erzeugt, skaliert die Tab-Leiste sauber für beliebige Sessions.
              </p>
            </div>
            <div className="rounded-md border border-slate-200 bg-slate-50/60 p-3.5">
              <h4 className="font-semibold text-slate-900">4. Geringstes Umsetzungsrisiko</h4>
              <p className="mt-1">
                Keine 2D-Packing-Engine (wie in B) und keine verschachtelte Overlay-Fokusfalle (wie in C). Ein sauberer Pinia-Store plus Vue <span className="font-mono">&lt;KeepAlive&gt;</span> reicht für einen robusten ersten Prototyp aus.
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
              <div className="font-semibold text-slate-900">4. Ausbaupfad zu Variante C</div>
              <p className="mt-0.5">
                Falls Nutzertests später zeigen, dass Diagnose-Apps wie „Logs“ fast immer nur kurz nebenbei geprüft werden, lässt sich der rechte Split-Slot von Variante A schrittweise um einen optionalen Drawer-Modus aus Variante C erweitern.
              </p>
            </div>
          </div>
        </aside>
      </section>
    </div>
  );
}
