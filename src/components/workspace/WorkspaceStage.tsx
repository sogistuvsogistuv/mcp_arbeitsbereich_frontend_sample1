import { useRef } from 'react';
import {
  ArrowLeftRight,
  Columns2,
  LayoutGrid,
  PanelRightClose,
  PanelRightOpen,
  Plus,
  X,
} from 'lucide-react';
import { CAMUNDA_PROMPT_TEXT } from '../../data/mockData';
import { getAppDefinition, getPlacementOptions } from '../../logic/workspaceEngine';
import type {
  AppId,
  CamundaAppState,
  ComputedLayoutMetrics,
  LayoutVariantId,
  LogsAppState,
  PlacementTarget,
  WorkspaceSession,
} from '../../types/workspace';
import { CamundaApp } from '../apps/CamundaApp';
import { JsonInspectorApp } from '../apps/JsonInspectorApp';
import { LogsApp } from '../apps/LogsApp';

interface WorkspaceStageProps {
  variant: LayoutVariantId;
  session: WorkspaceSession;
  metrics: ComputedLayoutMetrics;
  draggingAppId: AppId | null;
  onDropApp: (appId: AppId, target: PlacementTarget) => void;
  onFocusApp: (appId: AppId) => void;
  onCloseApp: (appId: AppId) => void;
  onToggleSplitA: () => void;
  onSwapSplitA: () => void;
  onToggleGridCompactB: () => void;
  onToggleSecondaryC: () => void;
  onSwapLayersC: () => void;
  onFocusPrimaryC: () => void;
  onUpdateCamunda: (patch: Partial<CamundaAppState>) => void;
  onSelectCamundaInstance: (instanceId: string) => void;
  onUpdateLogs: (patch: Partial<LogsAppState>) => void;
  onTriggerCamundaPrompt: () => void;
  onQuickOpenApp: (appId: AppId) => void;
}

export function WorkspaceStage({
  variant,
  session,
  metrics,
  draggingAppId,
  onDropApp,
  onFocusApp,
  onCloseApp,
  onToggleSplitA,
  onSwapSplitA,
  onToggleGridCompactB,
  onToggleSecondaryC,
  onSwapLayersC,
  onFocusPrimaryC,
  onUpdateCamunda,
  onSelectCamundaInstance,
  onUpdateLogs,
  onTriggerCamundaPrompt,
  onQuickOpenApp,
}: WorkspaceStageProps) {
  const deckCardRefs = useRef<Partial<Record<AppId, HTMLDivElement | null>>>({});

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
      variant,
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

        <div className="grid flex-1 gap-3" style={{ gridTemplateColumns: options.length > 1 ? '1fr 1fr' : '1fr' }}>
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
            Im Normalbetrieb reserviert die Oberfläche bewusst keine leeren Rasterfelder. Sobald Sie eine App per Chat-Absicht, über „App hinzufügen“ oder per Drag-and-drop öffnen, nutzt sie die gesamte verfügbare Fläche. Temporäre Platzierungshilfen erscheinen erst beim Ziehen oder über <span className="font-mono text-slate-800">Ziel…</span>.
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

  // =========================================================================
  // VARIANTE A: Bühne mit Tab-Leiste & optionalem 2er-Split
  // =========================================================================
  if (variant === 'A') {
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
          <div className="flex min-w-0 items-center gap-1 overflow-x-auto" role="tablist" aria-label="Geöffnete MCP-Apps">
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
                  onClick={onSwapSplitA}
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
                onClick={onToggleSplitA}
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
              <strong>Ausweichweg (Tab-Modus):</strong> {metrics.splitRequiredWidth} px für Split benötigt, Bühne hat {metrics.stageWidth} px. Rückkehr per Tab-Klick oder <span className="font-mono">Alt+1</span>.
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
                      onClick={onToggleSplitA}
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

  // =========================================================================
  // VARIANTE B: Adaptives Raster mit vertikalem Überlauf-Deck
  // =========================================================================
  if (variant === 'B') {
    const useSideBySideGrid =
      metrics.canGridPlaceBeside && session.gridCompactSpan && session.openApps.length >= 2;

    const scrollToDeckCard = (appId: AppId) => {
      onFocusApp(appId);
      const node = deckCardRefs.current[appId];
      if (node && typeof node.scrollIntoView === 'function') {
        node.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    };

    return (
      <div
        className="relative flex min-h-0 flex-1 flex-col bg-[#F7F8FA]"
        onDragOver={(e) => e.preventDefault()}
        data-testid="stage-variant-B"
      >
        {renderDragOverlay()}

        {/* Deck Jump Bar (App-Wechsel) */}
        <div className="flex h-10 shrink-0 items-center justify-between gap-2 border-b border-slate-200 bg-slate-100/80 px-2.5">
          <div className="flex min-w-0 items-center gap-1.5 overflow-x-auto">
            <span className="text-[11px] font-medium text-slate-500 whitespace-nowrap">
              Raster-Sprungleiste:
            </span>
            {session.openApps.map((appId, idx) => {
              const def = getAppDefinition(appId);
              const isActive = session.activeAppId === appId;
              return (
                <button
                  key={appId}
                  type="button"
                  onClick={() => scrollToDeckCard(appId)}
                  aria-current={isActive ? 'true' : undefined}
                  className={`rounded border px-2 py-1 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                    isActive
                      ? 'border-blue-600 bg-white text-blue-800 shadow-2xs'
                      : 'border-slate-200 bg-white/70 text-slate-700 hover:bg-white'
                  }`}
                >
                  <span className="mr-1 font-mono text-[10px] text-slate-400">{idx + 1}</span>
                  {def.shortName}
                </button>
              );
            })}
          </div>

          {session.openApps.length >= 2 && !metrics.viewport.isMobile && (
            <button
              type="button"
              disabled={!metrics.canGridPlaceBeside}
              onClick={onToggleGridCompactB}
              aria-pressed={useSideBySideGrid}
              className={`inline-flex items-center gap-1.5 rounded border px-2.5 py-1 text-[11px] font-medium whitespace-nowrap shrink-0 transition-colors ${
                useSideBySideGrid
                  ? 'border-blue-600 bg-blue-50 text-blue-800'
                  : metrics.canGridPlaceBeside
                    ? 'border-slate-300 bg-white text-slate-800 hover:border-blue-500 hover:text-blue-700'
                    : 'border-amber-200 bg-amber-50/70 text-amber-800'
              }`}
            >
              <LayoutGrid className="h-3.5 w-3.5" aria-hidden="true" />
              <span>
                {useSideBySideGrid
                  ? 'Volle Breite (Überlauf)'
                  : metrics.canGridPlaceBeside
                    ? '2+1 Spalten nebeneinander'
                    : '1-Spalten-Fallback aktiv'}
              </span>
            </button>
          )}
        </div>

        {/* Grid Deck Fallback / Overflow Banner */}
        {session.openApps.length >= 2 && !useSideBySideGrid && !metrics.viewport.isMobile && (
          <div
            className="flex items-center justify-between border-b border-amber-200/80 bg-amber-50/70 px-3 py-1 text-[11px] text-amber-900 shrink-0"
            data-testid="fallback-banner-B"
          >
            <span>
              {metrics.canGridPlaceBeside ? (
                <>
                  <strong>Vertikales Überlauf-Deck:</strong> App-Deck scrollt unabhängig über dem fixierten Chat. Für parallele Sicht „2+1 Spalten“ wählen.
                </>
              ) : (
                <>
                  <strong>1-Spalten-Fallback (1024 px):</strong> 2 Spalten unterschreiten Camunda-Mindestbreite (680 px). Beide Apps behalten volle {metrics.stageWidth} px Breite im scrollbaren Deck.
                </>
              )}
            </span>
          </div>
        )}

        {/* Isolated Scrollable Grid Deck (above fixed Chat) */}
        <div
          className="min-h-0 flex-1 overflow-y-auto scroll-pane p-2.5"
          aria-label="Scrollbares Raster-Überlauf-Deck"
        >
          <div
            className={`grid gap-3 ${
              useSideBySideGrid ? 'grid-cols-3 h-full' : 'grid-cols-1'
            }`}
          >
            {session.openApps.map((appId, idx) => {
              const def = getAppDefinition(appId);
              const isLarge = appId === 'camunda';
              const isActive = session.activeAppId === appId;
              const colSpanClass = useSideBySideGrid
                ? isLarge
                  ? 'col-span-2 h-full'
                  : 'col-span-1 h-full'
                : 'col-span-1';

              const tileHeightPx = useSideBySideGrid
                ? undefined
                : isLarge
                  ? Math.max(380, metrics.appBodyHeight - 24)
                  : Math.max(280, Math.round(metrics.appBodyHeight * 0.72));

              const tileWidth = useSideBySideGrid
                ? isLarge
                  ? Math.round(metrics.stageWidth * 0.66)
                  : Math.round(metrics.stageWidth * 0.33)
                : metrics.stageWidth;

              const gridBadgeText = useSideBySideGrid
                ? isLarge
                  ? 'Spalte 1–2 · Kompakt-Span'
                  : 'Spalte 3 · Nebeneinander'
                : idx === 0
                  ? `${metrics.gridColumns === 3 ? '3 Spalten · Reihe 1–2' : '1 Spalte · Reihe 1'}`
                  : `${metrics.gridColumns === 3 ? '3 Spalten · Reihe 3 (Überlauf)' : `1 Spalte · Reihe ${idx + 1} (Überlauf)`}`;

              return (
                <div
                  key={appId}
                  ref={(el) => {
                    deckCardRefs.current[appId] = el;
                  }}
                  style={tileHeightPx ? { height: `${tileHeightPx}px` } : undefined}
                  onClick={() => onFocusApp(appId)}
                  className={`flex min-h-0 flex-col overflow-hidden rounded-md border bg-white transition-colors ${colSpanClass} ${
                    isActive ? 'border-blue-400' : 'border-slate-200'
                  }`}
                >
                  <div
                    className={`flex h-8 shrink-0 items-center justify-between border-b px-3 text-xs ${
                      isActive
                        ? 'border-blue-100 bg-blue-50/60'
                        : 'border-slate-200 bg-slate-50/80'
                    }`}
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="font-semibold text-slate-900 truncate">{def.name}</span>
                      <span className="text-slate-300" aria-hidden="true">·</span>
                      <span className="font-mono text-[11px] text-slate-500 whitespace-nowrap">
                        {gridBadgeText}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onCloseApp(appId);
                      }}
                      aria-label={`${def.name} schließen`}
                      className="rounded p-0.5 text-slate-400 hover:bg-slate-200/70 hover:text-slate-800"
                    >
                      <X className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                  <div className="min-h-0 flex-1 overflow-hidden">
                    {renderAppBody(appId, tileWidth)}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  // =========================================================================
  // VARIANTE C: Fokus-Bühne mit andockbarer Neben-Ebene (Dock / Overlay-Drawer)
  // =========================================================================
  const primaryId = session.primaryAppId ?? session.openApps[0];
  const secondaryId =
    session.secondaryAppId && session.secondaryAppId !== primaryId && session.openApps.includes(session.secondaryAppId)
      ? session.secondaryAppId
      : (session.openApps.find((id) => id !== primaryId) ?? null);

  const showSecondary = Boolean(secondaryId && session.secondaryOpen);
  const isDocked = showSecondary && metrics.secondaryMode === 'docked';
  const isOverlayDrawer = showSecondary && metrics.secondaryMode === 'overlay-drawer';
  const isMobileSheet = showSecondary && metrics.secondaryMode === 'mobile-sheet';

  const primaryWidth = isDocked ? Math.max(680, metrics.stageWidth - 388) : metrics.stageWidth;
  const secondaryWidth = isMobileSheet ? metrics.stageWidth : 380;

  return (
    <div
      className="relative flex min-h-0 flex-1 flex-col bg-[#F7F8FA]"
      onDragOver={(e) => e.preventDefault()}
      data-testid="stage-variant-C"
    >
      {renderDragOverlay()}

      {/* Layer Focus Bar (App-Wechsel) */}
      <div className="flex h-10 shrink-0 items-center justify-between gap-2 border-b border-slate-200 bg-slate-100/80 px-2.5">
        <div className="flex min-w-0 items-center gap-1.5 overflow-x-auto">
          <button
            type="button"
            onClick={onFocusPrimaryC}
            className={`rounded border px-2.5 py-1 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
              !showSecondary || isDocked
                ? 'border-blue-600 bg-white text-blue-800 shadow-2xs'
                : 'border-slate-200 bg-white/80 text-slate-700 hover:bg-white'
            }`}
          >
            Primär: {getAppDefinition(primaryId).shortName}
          </button>

          {secondaryId && (
            <button
              type="button"
              onClick={onToggleSecondaryC}
              aria-expanded={showSecondary}
              className={`inline-flex items-center gap-1.5 rounded border px-2.5 py-1 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                showSecondary
                  ? 'border-blue-600 bg-blue-50 text-blue-900'
                  : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              {showSecondary ? (
                <PanelRightClose className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <PanelRightOpen className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              <span>
                Neben-Ebene: {getAppDefinition(secondaryId).shortName}
                {showSecondary
                  ? isDocked
                    ? ' (Angedockt)'
                    : isMobileSheet
                      ? ' (Sheet)'
                      : ' (Overlay)'
                  : ' (Ausgeblendet)'}
              </span>
            </button>
          )}
        </div>

        {secondaryId && (
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={onSwapLayersC}
              title="Primär- und Sekundär-App tauschen (Alt+X)"
              className="inline-flex items-center gap-1 rounded border border-slate-300 bg-white px-2 py-1 text-[11px] font-medium text-slate-700 hover:border-blue-500 hover:text-blue-700 whitespace-nowrap"
            >
              <ArrowLeftRight className="h-3 w-3" aria-hidden="true" />
              <span>Ebenen tauschen</span>
            </button>
          </div>
        )}
      </div>

      {/* Fallback Notice for Overlay-Drawer at 1024x768 */}
      {isOverlayDrawer && (
        <div
          className="flex items-center justify-between border-b border-amber-200/80 bg-amber-50/70 px-3 py-1 text-[11px] text-amber-900 shrink-0"
          data-testid="fallback-banner-C"
        >
          <span>
            <strong>Overlay-Drawer-Fallback (1024 px):</strong> {metrics.secondaryRequiredWidth} px für Dock benötigt ({metrics.stageWidth} px verfügbar). Drawer liegt nur über der App — Chat unten bleibt frei. <span className="font-mono">Esc</span> führt sofort zurück zu {getAppDefinition(primaryId).shortName}.
          </span>
        </div>
      )}

      {/* Primary Stage + Docked OR Overlay Secondary Layer */}
      <div className="relative flex min-h-0 flex-1 overflow-hidden p-2">
        {/* Primary App Container (always preserves full minWidth!) */}
        <div
          className={`flex min-h-0 flex-col overflow-hidden rounded-md border border-slate-200 bg-white ${
            isDocked ? 'flex-1 min-w-0' : 'w-full'
          }`}
        >
          <div className="flex h-8 shrink-0 items-center justify-between border-b border-slate-200 bg-slate-50/80 px-3 text-xs">
            <span className="font-semibold text-slate-900">
              {getAppDefinition(primaryId).name}
            </span>
            <div className="flex items-center gap-2">
              <span className="font-mono text-[11px] text-slate-500 tabular-nums">
                Primär-Bühne · ~{primaryWidth} px
              </span>
              <button
                type="button"
                onClick={() => onCloseApp(primaryId)}
                aria-label={`${getAppDefinition(primaryId).name} schließen`}
                className="rounded p-0.5 text-slate-400 hover:bg-slate-200/70 hover:text-slate-800"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>
          <div className="min-h-0 flex-1 overflow-hidden">
            {renderAppBody(primaryId, primaryWidth)}
          </div>
        </div>

        {/* Docked Side-by-Side Secondary Panel (1440x900) */}
        {isDocked && secondaryId && (
          <>
            <div className="w-2 shrink-0" aria-hidden="true" />
            <div
              className="flex min-h-0 w-[380px] shrink-0 flex-col overflow-hidden rounded-md border border-blue-300 bg-white"
              data-testid="secondary-panel-docked"
            >
              <div className="flex h-8 shrink-0 items-center justify-between border-b border-blue-100 bg-blue-50/60 px-3 text-xs">
                <span className="font-semibold text-slate-900">
                  {getAppDefinition(secondaryId).name}
                </span>
                <div className="flex items-center gap-1.5">
                  <span className="font-mono text-[11px] text-blue-700 tabular-nums">
                    Angedockt · 380 px
                  </span>
                  <button
                    type="button"
                    onClick={onToggleSecondaryC}
                    aria-label="Neben-Ebene ausblenden"
                    className="rounded p-0.5 text-slate-500 hover:bg-blue-100 hover:text-slate-900"
                  >
                    <X className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
              <div className="min-h-0 flex-1 overflow-hidden">
                {renderAppBody(secondaryId, secondaryWidth)}
              </div>
            </div>
          </>
        )}

        {/* Overlay Drawer Fallback (1024x768) or Full-Width Sheet (390x844) — STRICTLY inside stage, NEVER covering Chat! */}
        {(isOverlayDrawer || isMobileSheet) && secondaryId && (
          <div
            className="absolute inset-2 z-20 flex justify-end overflow-hidden rounded-md"
            data-testid="secondary-panel-overlay"
          >
            {isOverlayDrawer && (
              <button
                type="button"
                aria-label={`Zurück zur Primär-App ${getAppDefinition(primaryId).name}`}
                onClick={onFocusPrimaryC}
                className="flex-1 bg-slate-900/20 text-left transition-colors hover:bg-slate-900/25"
                title={`Klicken oder Esc drücken, um zurück zu ${getAppDefinition(primaryId).shortName} zu wechseln`}
              />
            )}
            <div
              className={`flex h-full flex-col overflow-hidden border border-blue-300 bg-white shadow-xl ${
                isMobileSheet ? 'w-full rounded-md' : 'w-[380px] max-w-[82%] rounded-r-md'
              }`}
            >
              <div className="flex h-9 shrink-0 items-center justify-between border-b border-blue-200 bg-blue-50/75 px-3 text-xs">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="font-semibold text-slate-900 truncate">
                    {getAppDefinition(secondaryId).name}
                  </span>
                  <span className="font-mono text-[10px] text-blue-800 whitespace-nowrap">
                    {isMobileSheet ? 'Sekundär-Sheet' : 'Overlay · 380 px'}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={onFocusPrimaryC}
                  className="rounded border border-blue-200 bg-white px-2 py-0.5 text-[11px] font-medium text-blue-800 hover:bg-blue-50 whitespace-nowrap"
                >
                  Zurück zu {getAppDefinition(primaryId).shortName} (Esc)
                </button>
              </div>
              <div className="min-h-0 flex-1 overflow-hidden">
                {renderAppBody(secondaryId, secondaryWidth)}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
