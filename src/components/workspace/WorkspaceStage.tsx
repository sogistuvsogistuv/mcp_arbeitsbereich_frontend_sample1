import { ArrowLeftRight, Columns2, Plus, X } from 'lucide-react';
import { CAMUNDA_PROMPT_TEXT } from '../../data/mockData';
import { getAppDefinition, getPlacementOptions } from '../../logic/workspaceEngine';
import type {
  AppId,
  CamundaAppState,
  ComputedLayoutMetrics,
  LogsAppState,
  PlacementTarget,
  WorkspaceSession,
} from '../../types/workspace';
import { CamundaApp } from '../apps/CamundaApp';
import { JsonInspectorApp } from '../apps/JsonInspectorApp';
import { LogsApp } from '../apps/LogsApp';

interface WorkspaceStageProps {
  session: WorkspaceSession;
  metrics: ComputedLayoutMetrics;
  draggingAppId: AppId | null;
  onDropApp: (appId: AppId, target: PlacementTarget) => void;
  onFocusApp: (appId: AppId) => void;
  onCloseApp: (appId: AppId) => void;
  onToggleSplit: () => void;
  onSwapSplit: () => void;
  onUpdateCamunda: (patch: Partial<CamundaAppState>) => void;
  onSelectCamundaInstance: (instanceId: string) => void;
  onUpdateLogs: (patch: Partial<LogsAppState>) => void;
  onTriggerCamundaPrompt: () => void;
  onQuickOpenApp: (appId: AppId) => void;
}

export function WorkspaceStage({
  session,
  metrics,
  draggingAppId,
  onDropApp,
  onFocusApp,
  onCloseApp,
  onToggleSplit,
  onSwapSplit,
  onUpdateCamunda,
  onSelectCamundaInstance,
  onUpdateLogs,
  onTriggerCamundaPrompt,
  onQuickOpenApp,
}: WorkspaceStageProps) {
  const activeCamundaInstanceId =
    session.chatContext.find((c) => c.appId === 'camunda')?.value ??
    session.camundaState.selectedInstanceId;

  const renderAppBody = (appId: AppId, containerWidth: number) => {
    switch (appId) {
      case 'camunda':
        return (
          <CamundaApp
            state={session.camundaState}
            onUpdateState={onUpdateCamunda}
            onSelectInstance={onSelectCamundaInstance}
            compactLayout={metrics.viewport.isMobile || containerWidth < 600}
            availableWidth={containerWidth}
          />
        );
      case 'logs':
        return (
          <LogsApp
            state={session.logsState}
            onUpdateState={onUpdateLogs}
            activeInstanceId={activeCamundaInstanceId}
          />
        );
      case 'inspector':
        return <JsonInspectorApp session={session} />;
    }
  };

  // Temporary drag-and-drop placement overlay (appears ONLY during active drag)
  const renderDragOverlay = () => {
    if (!draggingAppId) return null;
    const options = getPlacementOptions({
      appId: draggingAppId,
      session,
      metrics,
    });
    const appDef = getAppDefinition(draggingAppId);

    return (
      <div
        className="absolute inset-0 z-30 flex flex-col bg-slate-900/20 backdrop-blur-[1px] p-3"
        onDragOver={(e) => e.preventDefault()}
        data-testid="temporary-drop-zones"
      >
        <div className="mb-2 flex items-center justify-between rounded-md border border-blue-200 bg-white/95 px-3 py-1.5 text-xs shadow-sm">
          <span className="font-semibold text-slate-900">
            Temporäre Platzierungshilfe für „{appDef.name}“
          </span>
          <span className="font-mono text-[11px] text-slate-500 tabular-nums">
            Mindestmaß: {appDef.minWidth} × {appDef.minHeight} px · Bühne: {metrics.stageWidth} px
          </span>
        </div>

        <div
          className="grid flex-1 gap-3"
          style={{ gridTemplateColumns: options.length > 1 ? '1fr 1fr' : '1fr' }}
        >
          {options.map((opt) => (
            <div
              key={opt.target}
              onDragOver={(e) => {
                if (opt.enabled) e.preventDefault();
              }}
              onDrop={(e) => {
                e.preventDefault();
                if (opt.enabled) {
                  onDropApp(draggingAppId, opt.target);
                }
              }}
              className={`flex flex-col items-center justify-center rounded-lg border-2 border-dashed p-4 text-center transition-colors ${
                opt.enabled
                  ? 'border-blue-500 bg-blue-50/90 text-blue-950 hover:bg-blue-100/90'
                  : 'border-amber-400 bg-amber-50/90 text-amber-950'
              }`}
            >
              <div className="text-sm font-semibold">{opt.label}</div>
              <p className="mt-1 max-w-xs text-xs leading-relaxed opacity-85">{opt.description}</p>
              {!opt.enabled && opt.disabledReason && (
                <div className="mt-2 font-mono text-[11px] font-medium text-amber-900">
                  Nicht verfügbar: {opt.disabledReason}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    );
  };

  // Empty Workspace State — intentionally NO permanent 3x2 placeholder tiles
  if (session.openApps.length === 0) {
    return (
      <div
        className="relative flex min-h-0 flex-1 flex-col items-center justify-center bg-[#F7F8FA] p-6 text-center"
        onDragOver={(e) => e.preventDefault()}
        data-testid="stage-empty"
      >
        {renderDragOverlay()}
        <div className="max-w-lg space-y-3">
          <div className="text-[11px] font-medium text-slate-500 font-mono tabular-nums">
            Freie Bühne: {metrics.stageWidth} × {metrics.stageHeight} px · Keine festen Leer-Platzhalter
          </div>
          <h3 className="text-base font-semibold text-slate-900">
            Arbeitsfläche dieser Session ist noch leer
          </h3>
          <p className="text-xs leading-relaxed text-slate-600">
            Im Normalbetrieb reserviert die Oberfläche bewusst keine leeren Rasterfelder. Sobald Sie eine App per Chat-Absicht, über „App hinzufügen“ oder per Drag-and-drop öffnen, nutzt sie die gesamte verfügbare Fläche. Temporäre Platzierungshilfen erscheinen erst beim Ziehen oder über{' '}
            <span className="font-mono text-slate-800">Ziel…</span>.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
            <button
              type="button"
              onClick={onTriggerCamundaPrompt}
              className="rounded-md bg-blue-700 px-3.5 py-2 text-xs font-medium text-white hover:bg-blue-800 transition-colors"
            >
              „{CAMUNDA_PROMPT_TEXT}“ testen
            </button>
            <button
              type="button"
              onClick={() => onQuickOpenApp('logs')}
              className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Logs manuell öffnen</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  // VARIANTE A: Bühne mit Tab-Leiste & optionalem 2er-Split
  const activeId = session.activeAppId ?? session.openApps[0];
  const effectiveSplitId =
    metrics.canSplitSideBySide &&
    session.splitAppId &&
    session.splitAppId !== activeId &&
    session.openApps.includes(session.splitAppId)
      ? session.splitAppId
      : null;

  const primaryWidth = effectiveSplitId
    ? Math.round(metrics.stageWidth * 0.62)
    : metrics.stageWidth;
  const secondaryWidth = effectiveSplitId
    ? Math.round(metrics.stageWidth * 0.38)
    : 0;

  return (
    <div
      className="relative flex min-h-0 flex-1 flex-col bg-[#F7F8FA]"
      onDragOver={(e) => e.preventDefault()}
      data-testid="stage-variant-A"
    >
      {renderDragOverlay()}

      {/* Stage Tab Bar (App-Wechsel) */}
      <div className="flex h-10 shrink-0 items-center justify-between gap-2 border-b border-slate-200 bg-slate-100/80 px-2">
        <div
          className="flex min-w-0 items-center gap-1 overflow-x-auto"
          role="tablist"
          aria-label="Geöffnete MCP-Apps"
        >
          {session.openApps.map((appId, idx) => {
            const def = getAppDefinition(appId);
            const isSelected = appId === activeId;
            const isSplit = appId === effectiveSplitId;
            return (
              <div
                key={appId}
                className={`flex items-center rounded-md border text-xs transition-colors shrink-0 ${
                  isSelected
                    ? 'border-slate-300 bg-white text-slate-900 shadow-2xs'
                    : isSplit
                      ? 'border-blue-300 bg-blue-50/80 text-blue-900'
                      : 'border-transparent text-slate-600 hover:bg-slate-200/60 hover:text-slate-900'
                }`}
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => onFocusApp(appId)}
                  className="flex items-center gap-1.5 px-2.5 py-1 font-medium whitespace-nowrap"
                >
                  <span className="font-mono text-[10px] text-slate-400">{idx + 1}</span>
                  <span>{def.shortName}</span>
                  {isSplit && (
                    <span className="text-[10px] font-normal text-blue-700">· Rechts</span>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => onCloseApp(appId)}
                  aria-label={`${def.name} schließen`}
                  className="mr-1 rounded p-0.5 text-slate-400 hover:bg-slate-200/70 hover:text-slate-800"
                >
                  <X className="h-3 w-3" aria-hidden="true" />
                </button>
              </div>
            );
          })}
        </div>

        {/* Split Controls or Deterministic Fallback Readout */}
        {session.openApps.length >= 2 && !metrics.viewport.isMobile && (
          <div className="flex items-center gap-1.5 shrink-0">
            {effectiveSplitId && (
              <button
                type="button"
                onClick={onSwapSplit}
                aria-label="Linke und rechte Split-App tauschen"
                title="Split-Seiten tauschen"
                className="inline-flex items-center gap-1 rounded border border-slate-200 bg-white px-2 py-1 text-[11px] font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap"
              >
                <ArrowLeftRight className="h-3 w-3" aria-hidden="true" />
                <span>Tauschen</span>
              </button>
            )}
            <button
              type="button"
              disabled={!metrics.canSplitSideBySide}
              onClick={onToggleSplit}
              aria-pressed={Boolean(effectiveSplitId)}
              title={
                metrics.canSplitSideBySide
                  ? 'Zwei Apps nebeneinander anzeigen (Alt+S)'
                  : `Split nicht möglich: ${metrics.splitRequiredWidth} px benötigt, ${metrics.stageWidth} px verfügbar`
              }
              className={`inline-flex items-center gap-1.5 rounded border px-2.5 py-1 text-[11px] font-medium whitespace-nowrap transition-colors ${
                effectiveSplitId
                  ? 'border-blue-600 bg-blue-50 text-blue-800'
                  : metrics.canSplitSideBySide
                    ? 'border-slate-300 bg-white text-slate-800 hover:border-blue-500 hover:text-blue-700'
                    : 'border-amber-200 bg-amber-50/70 text-amber-800'
              }`}
            >
              <Columns2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>
                {effectiveSplitId
                  ? 'Split beenden'
                  : metrics.canSplitSideBySide
                    ? 'Nebeneinander teilen'
                    : `Split gesperrt (−${metrics.splitDeficitPx} px)`}
              </span>
            </button>
          </div>
        )}
      </div>

      {/* Fallback Info Strip when Split cannot fit at 1024x768 */}
      {session.openApps.length >= 2 && !metrics.canSplitSideBySide && !metrics.viewport.isMobile && (
        <div
          className="flex items-center justify-between border-b border-amber-200/80 bg-amber-50/70 px-3 py-1 text-[11px] text-amber-900 shrink-0"
          data-testid="fallback-banner-A"
        >
          <span>
            <strong>Ausweichweg (Tab-Modus):</strong> {metrics.splitRequiredWidth} px für Split benötigt, Bühne hat {metrics.stageWidth} px. Rückkehr per Tab-Klick oder{' '}
            <span className="font-mono">Alt+1</span>.
          </span>
        </div>
      )}

      {/* Active App Pane(s) */}
      <div className="flex min-h-0 flex-1 overflow-hidden p-2">
        <div
          className={`flex min-h-0 flex-col overflow-hidden rounded-md border border-slate-200 bg-white ${
            effectiveSplitId ? 'w-[62%]' : 'w-full'
          }`}
        >
          <div className="flex h-8 shrink-0 items-center justify-between border-b border-slate-200 bg-slate-50/80 px-3 text-xs">
            <span className="font-semibold text-slate-900">
              {getAppDefinition(activeId).name}
            </span>
            <span className="font-mono text-[11px] text-slate-500 tabular-nums">
              {effectiveSplitId ? `Links · ~${primaryWidth} px` : `Bühne 100 % · ${primaryWidth} px`}
            </span>
          </div>
          <div className="min-h-0 flex-1 overflow-hidden">
            {renderAppBody(activeId, primaryWidth)}
          </div>
        </div>

        {effectiveSplitId && (
          <>
            <div className="w-2 shrink-0" aria-hidden="true" />
            <div className="flex min-h-0 w-[38%] flex-col overflow-hidden rounded-md border border-blue-200 bg-white">
              <div className="flex h-8 shrink-0 items-center justify-between border-b border-blue-100 bg-blue-50/50 px-3 text-xs">
                <span className="font-semibold text-slate-900">
                  {getAppDefinition(effectiveSplitId).name}
                </span>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-[11px] text-slate-500 tabular-nums">
                    Rechts · ~{secondaryWidth} px
                  </span>
                  <button
                    type="button"
                    onClick={onToggleSplit}
                    aria-label="Rechten Split schließen"
                    className="rounded p-0.5 text-slate-500 hover:bg-blue-100 hover:text-slate-900"
                  >
                    <X className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
              <div className="min-h-0 flex-1 overflow-hidden">
                {renderAppBody(effectiveSplitId, secondaryWidth)}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
