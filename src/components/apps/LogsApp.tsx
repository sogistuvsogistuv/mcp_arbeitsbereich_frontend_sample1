import { Search } from 'lucide-react';
import { SYSTEM_LOGS } from '../../data/mockData';
import type { LogEntry, LogsAppState } from '../../types/workspace';

interface LogsAppProps {
  state: LogsAppState;
  onUpdateState: (patch: Partial<LogsAppState>) => void;
  activeInstanceId: string | null;
}

const LEVELS: Array<LogsAppState['levelFilter']> = ['Alle', 'INFO', 'WARN', 'ERROR'];

function levelClass(level: LogEntry['level']): string {
  switch (level) {
    case 'ERROR':
      return 'text-red-700 font-semibold';
    case 'WARN':
      return 'text-amber-700 font-semibold';
    default:
      return 'text-slate-600 font-medium';
  }
}

export function LogsApp({ state, onUpdateState, activeInstanceId }: LogsAppProps) {
  const query = state.searchQuery.trim().toLowerCase();

  const filtered = SYSTEM_LOGS.filter((entry) => {
    const matchesLevel = state.levelFilter === 'Alle' || entry.level === state.levelFilter;
    const matchesContext =
      !state.onlyActiveContext || !activeInstanceId || entry.instanceId === activeInstanceId;
    const matchesQuery =
      !query ||
      entry.message.toLowerCase().includes(query) ||
      entry.source.toLowerCase().includes(query) ||
      entry.instanceId.toLowerCase().includes(query) ||
      entry.traceId.toLowerCase().includes(query);
    return matchesLevel && matchesContext && matchesQuery;
  });

  return (
    <div className="flex h-full min-h-0 flex-col bg-white" data-testid="app-logs">
      {/* Logs Toolbar (2 clean rows so narrow 360px-450px panes never collide) */}
      <div className="flex flex-col gap-1.5 border-b border-slate-200 bg-slate-50/70 px-3 py-2 shrink-0">
        <div className="flex items-center justify-between gap-2">
          <div className="relative min-w-0 flex-1">
            <Search
              className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="search"
              value={state.searchQuery}
              onChange={(e) => onUpdateState({ searchQuery: e.target.value })}
              placeholder="Logs durchsuchen..."
              aria-label="Logs durchsuchen"
              className="w-full rounded-md border border-slate-200 bg-white py-1 pl-8 pr-2.5 text-xs text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/20"
            />
          </div>

          <div className="flex items-center gap-1.5 text-[11px] text-slate-500 tabular-nums shrink-0 whitespace-nowrap">
            <span>{filtered.length} Einträge</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono">min 360×240</span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <div className="flex items-center gap-0.5 rounded-md bg-slate-200/70 p-0.5 shrink-0" role="group" aria-label="Log-Level Filter">
            {LEVELS.map((level) => {
              const active = state.levelFilter === level;
              return (
                <button
                  key={level}
                  type="button"
                  onClick={() => onUpdateState({ levelFilter: level })}
                  aria-pressed={active}
                  className={`rounded px-2 py-0.5 text-[11px] font-medium whitespace-nowrap shrink-0 transition-colors ${
                    active
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {level}
                </button>
              );
            })}
          </div>

          {activeInstanceId && (
            <button
              type="button"
              onClick={() => onUpdateState({ onlyActiveContext: !state.onlyActiveContext })}
              aria-pressed={state.onlyActiveContext}
              className={`rounded-md border px-2 py-0.5 text-[11px] font-medium whitespace-nowrap shrink-0 transition-colors ${
                state.onlyActiveContext
                  ? 'border-blue-600 bg-blue-50 text-blue-800'
                  : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              Nur Kontext {activeInstanceId}
            </button>
          )}
        </div>
      </div>

      {/* Isolated Scrollable Log Stream */}
      <div className="min-h-0 flex-1 overflow-y-auto scroll-pane font-mono text-[11px]" aria-label="Log-Einträge">
        {filtered.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center p-6 text-center font-sans">
            <p className="text-xs font-medium text-slate-700">Keine passenden Log-Einträge.</p>
            <button
              type="button"
              onClick={() =>
                onUpdateState({ searchQuery: '', levelFilter: 'Alle', onlyActiveContext: false })
              }
              className="mt-2 rounded-md border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              Filter zurücksetzen
            </button>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {filtered.map((entry) => {
              const matchesActive = activeInstanceId === entry.instanceId;
              return (
                <div
                  key={entry.id}
                  className={`px-3 py-2 transition-colors ${
                    matchesActive ? 'bg-blue-50/45' : 'hover:bg-slate-50'
                  }`}
                >
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[10px] text-slate-500 tabular-nums">
                    <span>{entry.timestamp}</span>
                    <span aria-hidden="true">·</span>
                    <span className={levelClass(entry.level)}>{entry.level}</span>
                    <span aria-hidden="true">·</span>
                    <span className="text-slate-700">{entry.source}</span>
                    <span aria-hidden="true">·</span>
                    <span className={matchesActive ? 'font-semibold text-blue-700' : 'text-slate-600'}>
                      {entry.instanceId}
                    </span>
                    <span className="ml-auto text-slate-400">{entry.traceId}</span>
                  </div>
                  <p className="mt-0.5 font-sans text-xs leading-snug text-slate-800">
                    {entry.message}
                  </p>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
