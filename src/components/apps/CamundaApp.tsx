import { ArrowLeft, Check, Search } from 'lucide-react';
import { CAMUNDA_INSTANCES } from '../../data/mockData';
import type { CamundaAppState, CamundaProcessInstance } from '../../types/workspace';

interface CamundaAppProps {
  state: CamundaAppState;
  onUpdateState: (patch: Partial<CamundaAppState>) => void;
  onSelectInstance: (instanceId: string) => void;
  compactLayout: boolean;
  availableWidth: number;
}

const STATUS_FILTERS: Array<CamundaAppState['statusFilter']> = ['Alle', 'Aktiv', 'Vorfall', 'Wartend'];

function statusTextClass(status: CamundaProcessInstance['status']): string {
  switch (status) {
    case 'Vorfall':
      return 'text-red-700 font-semibold';
    case 'Aktiv':
      return 'text-emerald-700 font-medium';
    case 'Wartend':
      return 'text-amber-700 font-medium';
    default:
      return 'text-slate-600';
  }
}

export function CamundaApp({
  state,
  onUpdateState,
  onSelectInstance,
  compactLayout,
  availableWidth,
}: CamundaAppProps) {
  const query = state.searchQuery.trim().toLowerCase();
  const filtered = CAMUNDA_INSTANCES.filter((inst) => {
    const matchesStatus = state.statusFilter === 'Alle' || inst.status === state.statusFilter;
    const matchesQuery =
      !query ||
      inst.id.toLowerCase().includes(query) ||
      inst.processName.toLowerCase().includes(query) ||
      inst.currentActivity.toLowerCase().includes(query) ||
      inst.tenant.toLowerCase().includes(query);
    return matchesStatus && matchesQuery;
  });

  const selected =
    CAMUNDA_INSTANCES.find((i) => i.id === state.selectedInstanceId) ?? null;

  const showSplitDetail = !compactLayout && availableWidth >= 600;
  const showMobileDetail = !showSplitDetail && state.mobileSubView === 'detail' && selected !== null;
  const showDurationCol = !compactLayout && availableWidth >= 880;

  return (
    <div className="flex h-full min-h-0 flex-col bg-white" data-testid="app-camunda">
      {/* Filter Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-slate-50/70 px-3 py-2 shrink-0">
        <div className="flex min-w-0 flex-1 items-center gap-2">
          <div className="relative min-w-[140px] flex-1 max-w-xs">
            <Search
              className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="search"
              value={state.searchQuery}
              onChange={(e) => onUpdateState({ searchQuery: e.target.value })}
              placeholder="Instanz, Prozess oder Aktivität..."
              aria-label="Camunda-Prozessinstanzen filtern"
              className="w-full rounded-md border border-slate-200 bg-white py-1 pl-8 pr-2.5 text-xs text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/20"
            />
          </div>

          <div className="flex items-center gap-0.5 rounded-md bg-slate-200/70 p-0.5 shrink-0" role="group" aria-label="Statusfilter">
            {STATUS_FILTERS.map((status) => {
              const active = state.statusFilter === status;
              return (
                <button
                  key={status}
                  type="button"
                  onClick={() => onUpdateState({ statusFilter: status })}
                  aria-pressed={active}
                  className={`rounded px-2 py-1 text-[11px] font-medium whitespace-nowrap shrink-0 transition-colors ${
                    active
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {status}
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex items-center gap-2 text-[11px] text-slate-500 tabular-nums shrink-0 whitespace-nowrap">
          <span>{filtered.length}/{CAMUNDA_INSTANCES.length} Instanzen</span>
          <span aria-hidden="true">·</span>
          <span className="font-mono">min 680×360</span>
        </div>
      </div>

      {/* Main Content Area (isolated scroll panes) */}
      <div className="flex min-h-0 flex-1 overflow-hidden">
        {/* Process List Pane */}
        {!showMobileDetail && (
          <div
            className={`flex min-h-0 flex-col overflow-y-auto scroll-pane ${
              showSplitDetail ? 'w-[57%] border-r border-slate-200' : 'w-full'
            }`}
            aria-label="Liste der Camunda-Prozessinstanzen"
          >
            {filtered.length === 0 ? (
              <div className="flex flex-1 flex-col items-center justify-center p-6 text-center">
                <p className="text-xs font-medium text-slate-700">
                  Keine Prozessinstanzen für den aktuellen Filter.
                </p>
                <button
                  type="button"
                  onClick={() => onUpdateState({ searchQuery: '', statusFilter: 'Alle' })}
                  className="mt-2 rounded-md border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                >
                  Filter zurücksetzen
                </button>
              </div>
            ) : (
              <table className="w-full table-fixed border-collapse text-left text-xs">
                <thead className="sticky top-0 z-10 border-b border-slate-200 bg-slate-50 text-[11px] font-medium text-slate-500">
                  <tr>
                    <th className="w-[96px] px-2.5 py-2 font-medium">Instanz-ID</th>
                    <th className="px-2.5 py-2 font-medium">Prozess</th>
                    <th className="w-[74px] px-2.5 py-2 font-medium">Status</th>
                    {showDurationCol && <th className="w-[82px] px-2.5 py-2 text-right font-medium">Laufzeit</th>}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filtered.map((inst) => {
                    const isSelected = state.selectedInstanceId === inst.id;
                    return (
                      <tr
                        key={inst.id}
                        className={`transition-colors ${
                          isSelected ? 'bg-blue-50/80' : 'hover:bg-slate-50'
                        }`}
                      >
                        <td className="px-2.5 py-2 font-mono font-medium text-slate-900 whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => onSelectInstance(inst.id)}
                            aria-pressed={isSelected}
                            aria-label={`Prozessinstanz ${inst.id} auswählen (${inst.processName}, Status ${inst.status})`}
                            className="flex w-full items-center gap-1 text-left focus:outline-none focus-visible:underline"
                          >
                            <span className="truncate">{inst.id}</span>
                            {isSelected && (
                              <Check className="h-3.5 w-3.5 text-blue-700 shrink-0" aria-hidden="true" />
                            )}
                          </button>
                        </td>
                        <td className="px-2.5 py-2 text-slate-700 overflow-hidden">
                          <button
                            type="button"
                            onClick={() => onSelectInstance(inst.id)}
                            className="block w-full min-w-0 text-left"
                            tabIndex={-1}
                          >
                            <div className="truncate">
                              <span className="font-medium text-slate-900">{inst.processName}</span>
                              <span className="ml-1 text-[11px] text-slate-500 font-mono">{inst.version}</span>
                            </div>
                            <div className="truncate text-[11px] text-slate-500 font-mono">
                              {inst.currentActivity}
                            </div>
                          </button>
                        </td>
                        <td className={`px-2.5 py-2 whitespace-nowrap ${statusTextClass(inst.status)}`}>
                          {inst.status}
                        </td>
                        {showDurationCol && (
                          <td className="px-2.5 py-2 text-right font-mono text-[11px] text-slate-500 tabular-nums whitespace-nowrap">
                            {inst.duration}
                          </td>
                        )}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>
        )}

        {/* Detail Pane */}
        {(showSplitDetail || showMobileDetail) && (
          <div
            className={`flex min-h-0 flex-col overflow-y-auto scroll-pane bg-slate-50/40 p-3.5 ${
              showSplitDetail ? 'w-[43%]' : 'w-full'
            }`}
            aria-label="Details der ausgewählten Camunda-Instanz"
          >
            {showMobileDetail && (
              <button
                type="button"
                onClick={() => onUpdateState({ mobileSubView: 'list' })}
                className="mb-3 inline-flex w-fit items-center gap-1.5 text-xs font-medium text-blue-700 hover:text-blue-800"
              >
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Zurück zur Instanzliste</span>
              </button>
            )}

            {selected ? (
              <div className="space-y-3.5">
                <div className="flex items-start justify-between gap-2 border-b border-slate-200 pb-3">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 text-xs text-slate-500">
                      <span className="font-mono font-semibold text-slate-900 text-sm">
                        {selected.id}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className={statusTextClass(selected.status)}>{selected.status}</span>
                    </div>
                    <h4 className="mt-0.5 text-sm font-semibold text-slate-900">
                      {selected.processName} ({selected.version})
                    </h4>
                  </div>
                  <span className="text-[11px] font-medium text-blue-700 whitespace-nowrap shrink-0">
                    Aktiv im Chat-Kontext
                  </span>
                </div>

                {selected.incidentMessage && (
                  <div className="rounded-md border border-red-200 bg-red-50/70 p-2.5 text-xs text-red-900">
                    <div className="font-semibold text-red-800">Aktiver Vorfall</div>
                    <p className="mt-0.5 leading-relaxed">{selected.incidentMessage}</p>
                  </div>
                )}

                <dl className="grid grid-cols-2 gap-x-3 gap-y-2 text-xs">
                  <div>
                    <dt className="text-[11px] text-slate-500">Aktivität</dt>
                    <dd className="font-mono text-[11px] text-slate-900 break-all">
                      {selected.currentActivity}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[11px] text-slate-500">Gestartet</dt>
                    <dd className="font-mono text-[11px] text-slate-900 tabular-nums">
                      {selected.startedAt}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[11px] text-slate-500">Mandant</dt>
                    <dd className="text-slate-900">{selected.tenant}</dd>
                  </div>
                  <div>
                    <dt className="text-[11px] text-slate-500">Zuständig</dt>
                    <dd className="text-slate-900">{selected.assignee}</dd>
                  </div>
                </dl>

                <div className="border-t border-slate-200 pt-3">
                  <div className="mb-1.5 text-[11px] font-semibold text-slate-600">
                    Prozessvariablen
                  </div>
                  <div className="divide-y divide-slate-200/70 rounded-md border border-slate-200 bg-white">
                    {Object.entries(selected.variables).map(([key, val]) => (
                      <div
                        key={key}
                        className="flex items-center justify-between gap-2 px-2.5 py-1.5 text-[11px]"
                      >
                        <span className="font-mono text-slate-600 truncate">{key}</span>
                        <span className="font-mono font-medium text-slate-900 tabular-nums">
                          {String(val)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex flex-1 flex-col items-center justify-center text-center p-4">
                <p className="text-xs font-medium text-slate-800">
                  Keine Prozessinstanz ausgewählt
                </p>
                <p className="mt-1 max-w-[240px] text-[11px] leading-relaxed text-slate-500">
                  Wählen Sie links eine Instanz (z. B. DEMO-001), um Details anzuzeigen und sie automatisch als Kontext im Chat bereitzustellen.
                </p>
                <button
                  type="button"
                  onClick={() => onSelectInstance('DEMO-001')}
                  className="mt-3 rounded-md bg-blue-700 px-3 py-1.5 text-xs font-medium text-white hover:bg-blue-800 transition-colors"
                >
                  Beispielinstanz DEMO-001 auswählen
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
