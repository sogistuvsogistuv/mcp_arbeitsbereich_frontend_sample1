import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  Keyboard,
  Menu,
  Monitor,
  RotateCcw,
  Save,
  Smartphone,
  Tablet,
} from 'lucide-react';
import {
  CAMUNDA_PROMPT_TEXT,
  VARIANT_A_META,
  VIEWPORT_SPECS,
  createInitialSession,
  createInitialSessions,
} from '../../data/mockData';
import {
  buildAssistantReply,
  closeAppInSession,
  computeLayoutMetrics,
  detectChatIntent,
  getPlacementOptions,
  openAppInSession,
  selectCamundaInstanceInSession,
} from '../../logic/workspaceEngine';
import type {
  AppId,
  CamundaAppState,
  LogsAppState,
  PlacementTarget,
  ViewportPresetId,
  WorkspaceSession,
} from '../../types/workspace';
import { ChatDock } from './ChatDock';
import { PlacementModal } from './PlacementModal';
import { SidebarCatalog } from './SidebarCatalog';
import { WorkspaceStage } from './WorkspaceStage';

interface InteractivePrototypeViewProps {
  viewportId: ViewportPresetId;
  onSelectViewport: (vp: ViewportPresetId) => void;
  resetSignal: number;
}

function nowTimeString(): string {
  const d = new Date();
  return d.toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' });
}

export function InteractivePrototypeView({
  viewportId,
  onSelectViewport,
  resetSignal,
}: InteractivePrototypeViewProps) {
  const [sessions, setSessions] = useState<WorkspaceSession[]>(() => createInitialSessions());
  const [activeSessionId, setActiveSessionId] = useState<string>('session-1');
  const [sidebarCollapsed, setSidebarCollapsed] = useState<boolean>(false);
  const [mobileCatalogOpen, setMobileCatalogOpen] = useState<boolean>(false);
  const [chatHeightOverride, setChatHeightOverride] = useState<number | undefined>(undefined);
  const [draggingAppId, setDraggingAppId] = useState<AppId | null>(null);
  const [placementModalAppId, setPlacementModalAppId] = useState<AppId | null>(null);
  const [templateSavedFlash, setTemplateSavedFlash] = useState<boolean>(false);
  const [showShortcuts, setShowShortcuts] = useState<boolean>(false);

  const chatInputRef = useRef<HTMLInputElement | null>(null);
  const firstCatalogBtnRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (resetSignal === 0) return;
    setSessions(createInitialSessions());
    setActiveSessionId('session-1');
    setSidebarCollapsed(false);
    setMobileCatalogOpen(false);
    setChatHeightOverride(undefined);
    setPlacementModalAppId(null);
  }, [resetSignal]);

  useEffect(() => {
    setChatHeightOverride(undefined);
    setMobileCatalogOpen(false);
  }, [viewportId]);

  const activeSession = useMemo(
    () => sessions.find((s) => s.id === activeSessionId) ?? sessions[0],
    [sessions, activeSessionId]
  );

  const metrics = useMemo(
    () =>
      computeLayoutMetrics({
        viewportId,
        sidebarCollapsed,
        chatHeightOverride,
        openApps: activeSession.openApps,
        activeAppId: activeSession.activeAppId,
        splitAppId: activeSession.splitAppId,
      }),
    [viewportId, sidebarCollapsed, chatHeightOverride, activeSession]
  );

  const updateActiveSession = useCallback(
    (updater: (prev: WorkspaceSession) => WorkspaceSession) => {
      setSessions((prev) =>
        prev.map((s) => (s.id === activeSessionId ? updater(s) : s))
      );
    },
    [activeSessionId]
  );

  const handleOpenApp = useCallback(
    (appId: AppId, target?: PlacementTarget) => {
      updateActiveSession((prev) =>
        openAppInSession({
          session: prev,
          appId,
          metrics,
          target,
        })
      );
      setDraggingAppId(null);
      setPlacementModalAppId(null);
    },
    [updateActiveSession, metrics]
  );

  const handleSendMessage = useCallback(
    (text: string) => {
      const intent = detectChatIntent(text);
      const userMsgId = `u-${Date.now()}`;
      const botMsgId = `a-${Date.now() + 1}`;
      const ts = nowTimeString();

      updateActiveSession((prev) => {
        let next = prev;
        if (intent === 'open_camunda') {
          next = openAppInSession({
            session: prev,
            appId: 'camunda',
            metrics,
          });
        } else if (intent === 'open_logs') {
          next = openAppInSession({
            session: prev,
            appId: 'logs',
            metrics,
          });
        } else if (intent === 'open_inspector') {
          next = openAppInSession({
            session: prev,
            appId: 'inspector',
            metrics,
          });
        }

        const reply = buildAssistantReply({
          userText: text,
          intent,
          sessionBefore: prev,
          sessionAfter: next,
          metrics,
        });

        return {
          ...next,
          messages: [
            ...next.messages,
            { id: userMsgId, role: 'user', text, timestamp: ts },
            {
              id: botMsgId,
              role: 'assistant',
              text: reply.text,
              timestamp: ts,
              actionNote: reply.actionNote,
            },
          ],
        };
      });
    },
    [updateActiveSession, metrics]
  );

  const handleSelectCamundaInstance = useCallback(
    (instanceId: string) => {
      updateActiveSession((prev) => selectCamundaInstanceInSession(prev, instanceId));
    },
    [updateActiveSession]
  );

  const handleFocusApp = useCallback(
    (appId: AppId) => {
      updateActiveSession((prev) => ({
        ...prev,
        activeAppId: appId,
        splitAppId: prev.splitAppId === appId ? null : prev.splitAppId,
      }));
    },
    [updateActiveSession]
  );

  const handleCloseApp = useCallback(
    (appId: AppId) => {
      updateActiveSession((prev) => closeAppInSession(prev, appId));
    },
    [updateActiveSession]
  );

  const handleToggleSplit = useCallback(() => {
    if (!metrics.canSplitSideBySide) return;
    updateActiveSession((prev) => {
      if (prev.splitAppId) {
        return { ...prev, splitAppId: null };
      }
      const other = prev.openApps.find((id) => id !== prev.activeAppId) ?? null;
      return { ...prev, splitAppId: other };
    });
  }, [metrics.canSplitSideBySide, updateActiveSession]);

  const handleSwapSplit = useCallback(() => {
    updateActiveSession((prev) => {
      if (!prev.splitAppId || !prev.activeAppId) return prev;
      return {
        ...prev,
        activeAppId: prev.splitAppId,
        splitAppId: prev.activeAppId,
      };
    });
  }, [updateActiveSession]);

  // Global keyboard shortcuts for Variante A
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.altKey && e.key.toLowerCase() === 'c') {
        e.preventDefault();
        chatInputRef.current?.focus();
      } else if (e.altKey && e.key.toLowerCase() === 'a') {
        e.preventDefault();
        if (metrics.viewport.isMobile) {
          setMobileCatalogOpen(true);
        } else {
          setSidebarCollapsed(false);
          window.setTimeout(() => firstCatalogBtnRef.current?.focus(), 0);
        }
      } else if (e.altKey && e.key.toLowerCase() === 's') {
        e.preventDefault();
        handleToggleSplit();
      } else if (e.altKey && ['1', '2', '3'].includes(e.key)) {
        const idx = Number(e.key) - 1;
        const targetApp = activeSession.openApps[idx];
        if (targetApp) {
          e.preventDefault();
          handleFocusApp(targetApp);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeSession.openApps, handleFocusApp, handleToggleSplit, metrics.viewport.isMobile]);

  // Guided 4-step scenario jumpers
  const runScenarioStep = (step: 1 | 2 | 3 | 4) => {
    if (step === 1) {
      onSelectViewport('1440x900');
      setSidebarCollapsed(false);
      updateActiveSession((prev) =>
        createInitialSession(prev.id, prev.name, prev.templateName)
      );
      return;
    }

    const targetViewport: ViewportPresetId = step === 4 ? '1024x768' : '1440x900';
    onSelectViewport(targetViewport);
    setSidebarCollapsed(false);

    const stepMetrics = computeLayoutMetrics({
      viewportId: targetViewport,
      sidebarCollapsed: false,
      openApps: step >= 3 ? ['camunda', 'logs'] : ['camunda'],
      activeAppId: step >= 3 ? 'logs' : 'camunda',
      splitAppId: null,
    });

    updateActiveSession((prev) => {
      let base = createInitialSession(prev.id, prev.name, prev.templateName);
      base = openAppInSession({
        session: base,
        appId: 'camunda',
        metrics: stepMetrics,
        target: 'primary',
      });
      base = selectCamundaInstanceInSession(base, 'DEMO-001');
      base = {
        ...base,
        messages: [
          ...base.messages,
          {
            id: 'sc-u1',
            role: 'user',
            text: CAMUNDA_PROMPT_TEXT,
            timestamp: '12:02',
          },
          {
            id: 'sc-a1',
            role: 'assistant',
            text: 'Ich habe „Camunda Prozessinstanzen“ geöffnet. Instanz DEMO-001 (Kundenauftrag-Freigabe · Vorfall) ist jetzt als aktiver Kontext im Chat verknüpft.',
            timestamp: '12:02',
            actionNote: 'Camunda geöffnet · Kontext DEMO-001 aktiv',
          },
        ],
      };

      if (step >= 3) {
        base = openAppInSession({
          session: base,
          appId: 'logs',
          metrics: stepMetrics,
          target: step === 3 ? 'split-right' : 'tab',
        });
        base = {
          ...base,
          messages: [
            ...base.messages,
            {
              id: 'sc-a2',
              role: 'assistant',
              text:
                step === 4
                  ? 'Engpass bei 1024 × 768 px: Split ist gesperrt (−248 px), „Logs“ öffnet als aktiver Tab in voller Breite. Chat und Kontext DEMO-001 bleiben sichtbar.'
                  : '„Logs“ wurde per 2er-Split rechts neben Camunda geöffnet. Rückkehr auf 100 % Camunda über Tab „1 Camunda“ oder Alt+S.',
              timestamp: '12:04',
              actionNote: step === 4 ? 'Logs als Tab (Fallback)' : 'Logs im 2er-Split geöffnet',
            },
          ],
        };
      }
      return base;
    });
  };

  const currentStep =
    activeSession.openApps.length === 0
      ? 1
      : activeSession.openApps.includes('logs') && viewportId === '1024x768'
        ? 4
        : activeSession.openApps.includes('logs')
          ? 3
          : 2;

  const frameStyle =
    viewportId === '1440x900'
      ? { width: '100%', maxWidth: '1408px', height: '656px' }
      : viewportId === '1024x768'
        ? { width: '100%', maxWidth: '1024px', height: '636px' }
        : { width: '390px', maxWidth: '100%', height: '656px' };

  const placementOptions = placementModalAppId
    ? getPlacementOptions({
        appId: placementModalAppId,
        session: activeSession,
        metrics,
      })
    : [];

  return (
    <div className="flex flex-col">
      {/* Workbench Control Strip (Variant A focused, single crisp row) */}
      <div className="border-b border-slate-200 bg-white px-4 py-2 lg:px-6">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-3">
          {/* Active Layout Identity */}
          <div className="flex items-center gap-2 text-xs">
            <span className="font-semibold text-slate-900">{VARIANT_A_META.name}</span>
            <span className="text-slate-300 hidden sm:inline" aria-hidden="true">·</span>
            <span
              className={`font-medium ${
                metrics.fallbackActive ? 'text-amber-800' : 'text-emerald-800'
              }`}
              data-testid="live-fallback-status"
            >
              {metrics.fallbackHeadline}
            </span>
          </div>

          {/* Scenario Quick Stepper */}
          <div className="flex items-center gap-1" role="group" aria-label="Szenario Schritte">
            <span className="mr-1 text-[11px] font-medium text-slate-500 hidden xl:inline">
              Szenario:
            </span>
            {(
              [
                { step: 1, label: '1. Start' },
                { step: 2, label: '2. Camunda + DEMO-001' },
                { step: 3, label: '3. + Logs (Split)' },
                { step: 4, label: '4. 1024×768 Fallback' },
              ] as const
            ).map((item) => (
              <button
                key={item.step}
                type="button"
                onClick={() => runScenarioStep(item.step)}
                className={`rounded border px-2 py-1 text-[11px] font-medium whitespace-nowrap shrink-0 transition-colors ${
                  currentStep === item.step
                    ? 'border-blue-600 bg-blue-50 text-blue-800'
                    : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:text-slate-900'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          {/* Viewport Preset Selector */}
          <div className="flex items-center gap-0.5 rounded-md bg-slate-100 p-0.5" role="group" aria-label="Vergleichsfläche wählen">
            {(
              [
                { id: '1440x900', icon: Monitor, label: '1440 × 900' },
                { id: '1024x768', icon: Tablet, label: '1024 × 768' },
                { id: '390x844', icon: Smartphone, label: '390 × 844' },
              ] as const
            ).map((vp) => {
              const Icon = vp.icon;
              const active = viewportId === vp.id;
              return (
                <button
                  key={vp.id}
                  type="button"
                  onClick={() => onSelectViewport(vp.id)}
                  aria-pressed={active}
                  className={`inline-flex items-center gap-1 rounded px-2 py-1 font-mono text-[11px] font-medium whitespace-nowrap shrink-0 transition-colors ${
                    active
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{vp.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Diagnostic Metric Strip */}
      <div className="border-b border-slate-200 bg-slate-50 px-4 py-1.5 lg:px-6">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-2 text-xs">
          <span className="text-slate-600">{metrics.fallbackExplanation}</span>

          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-slate-600 font-mono tabular-nums shrink-0">
            <span>Bühne: {metrics.stageWidth} × {metrics.stageHeight} px</span>
            <span aria-hidden="true">·</span>
            <span>Chat-Dock: {metrics.chatHeight} px</span>
            <span aria-hidden="true">·</span>
            <button
              type="button"
              onClick={() => setShowShortcuts((s) => !s)}
              aria-expanded={showShortcuts}
              className="inline-flex items-center gap-1 font-sans text-xs font-medium text-blue-700 hover:text-blue-900"
            >
              <Keyboard className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Tastaturkürzel</span>
            </button>
          </div>
        </div>

        {showShortcuts && (
          <div className="mx-auto mt-1.5 flex max-w-[1440px] flex-wrap gap-x-5 gap-y-1 border-t border-slate-200 pt-1.5 text-[11px] text-slate-600">
            <span><strong className="font-mono text-slate-900">Alt+A</strong> App-Katalog fokussieren</span>
            <span><strong className="font-mono text-slate-900">Alt+C</strong> Chat-Eingabe fokussieren</span>
            <span><strong className="font-mono text-slate-900">Alt+1 / 2 / 3</strong> Zwischen geöffneten Tabs wechseln</span>
            <span><strong className="font-mono text-slate-900">Alt+S</strong> 2er-Split umschalten</span>
            <span><strong className="font-mono text-slate-900">Esc</strong> Platzierungsdialog schließen</span>
          </div>
        )}
      </div>

      {/* Simulated Workspace Canvas */}
      <div className="workbench-grid-bg px-4 py-4 lg:px-6">
        <div
          className={`mx-auto flex items-start justify-center gap-6 ${
            viewportId === '390x844' ? 'flex-col lg:flex-row' : 'flex-col items-center'
          }`}
        >
          {/* Simulated Viewport Frame */}
          <div
            style={frameStyle}
            data-testid="viewport-frame"
            data-viewport={viewportId}
            data-variant="A"
            className="relative flex flex-col overflow-hidden rounded-lg border border-slate-300 bg-white shadow-md transition-[max-width] duration-200"
          >
            {/* Workspace Top Session Bar */}
            <div
              style={{ height: `${VIEWPORT_SPECS[viewportId].topBarHeight}px` }}
              className="flex shrink-0 items-center justify-between gap-2 border-b border-slate-200 bg-white px-3"
            >
              <div className="flex min-w-0 items-center gap-2">
                {metrics.viewport.isMobile && (
                  <button
                    type="button"
                    onClick={() => setMobileCatalogOpen(true)}
                    aria-label="App-Katalog öffnen"
                    className="rounded p-1.5 text-slate-700 hover:bg-slate-100"
                  >
                    <Menu className="h-4 w-4" aria-hidden="true" />
                  </button>
                )}

                <span className="text-xs font-semibold text-slate-900 whitespace-nowrap">
                  Vorlage: {activeSession.templateName}
                </span>

                {!metrics.viewport.isMobile && (
                  <>
                    <span className="text-slate-300" aria-hidden="true">/</span>
                    <select
                      aria-label="Aktive Session wählen"
                      value={activeSession.id}
                      onChange={(e) => setActiveSessionId(e.target.value)}
                      className="rounded border border-slate-200 bg-slate-50 px-2 py-1 text-xs font-medium text-slate-800 focus:border-blue-600 focus:outline-none"
                    >
                      {sessions.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.name}
                        </option>
                      ))}
                    </select>
                  </>
                )}

                {activeSession.modifiedFromTemplate && !metrics.viewport.isMobile && (
                  <span className="text-[11px] text-amber-700 whitespace-nowrap">
                    · Lokal in Session geändert
                  </span>
                )}
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                {!metrics.viewport.isMobile && activeSession.modifiedFromTemplate && (
                  <>
                    <button
                      type="button"
                      onClick={() => {
                        updateActiveSession((prev) => ({ ...prev, modifiedFromTemplate: false }));
                        setTemplateSavedFlash(true);
                        window.setTimeout(() => setTemplateSavedFlash(false), 1800);
                      }}
                      className="inline-flex items-center gap-1 rounded border border-slate-200 bg-white px-2 py-1 text-[11px] font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap"
                    >
                      {templateSavedFlash ? (
                        <Check className="h-3 w-3 text-emerald-700" aria-hidden="true" />
                      ) : (
                        <Save className="h-3 w-3" aria-hidden="true" />
                      )}
                      <span>{templateSavedFlash ? 'Vorlage aktualisiert' : 'In Vorlage sichern'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        updateActiveSession((prev) =>
                          createInitialSession(prev.id, prev.name, prev.templateName)
                        )
                      }
                      aria-label="Aktive Session auf Vorlage zurücksetzen"
                      title="Session zurücksetzen"
                      className="rounded border border-slate-200 bg-white p-1 text-slate-500 hover:bg-slate-50 hover:text-slate-900"
                    >
                      <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </>
                )}
                <span className="font-mono text-[11px] text-slate-400 tabular-nums whitespace-nowrap">
                  {VIEWPORT_SPECS[viewportId].shortLabel}
                </span>
              </div>
            </div>

            {/* Workspace Body: Sidebar Catalog + Right Column (App Stage + Fixed Bottom Chat) */}
            <div className="relative flex min-h-0 flex-1 overflow-hidden">
              <SidebarCatalog
                openApps={activeSession.openApps}
                activeAppId={activeSession.activeAppId}
                collapsed={sidebarCollapsed}
                isMobile={metrics.viewport.isMobile}
                mobileOpen={mobileCatalogOpen}
                widthPx={
                  sidebarCollapsed
                    ? metrics.viewport.sidebarCollapsedWidth
                    : metrics.viewport.sidebarOpenWidth
                }
                onToggleCollapse={() => setSidebarCollapsed((c) => !c)}
                onCloseMobile={() => setMobileCatalogOpen(false)}
                onQuickAddOrFocus={(appId) => handleOpenApp(appId)}
                onOpenPlacementChooser={(appId) => setPlacementModalAppId(appId)}
                onDragStartApp={(appId) => setDraggingAppId(appId)}
                onDragEndApp={() => setDraggingAppId(null)}
                firstCatalogBtnRef={firstCatalogBtnRef}
              />

              {/* Main Right Column: App Stage + Fixed Bottom ChatDock */}
              <div className="relative flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
                <WorkspaceStage
                  session={activeSession}
                  metrics={metrics}
                  draggingAppId={draggingAppId}
                  onDropApp={handleOpenApp}
                  onFocusApp={handleFocusApp}
                  onCloseApp={handleCloseApp}
                  onToggleSplit={handleToggleSplit}
                  onSwapSplit={handleSwapSplit}
                  onUpdateCamunda={(patch: Partial<CamundaAppState>) =>
                    updateActiveSession((prev) => ({
                      ...prev,
                      camundaState: { ...prev.camundaState, ...patch },
                    }))
                  }
                  onSelectCamundaInstance={handleSelectCamundaInstance}
                  onUpdateLogs={(patch: Partial<LogsAppState>) =>
                    updateActiveSession((prev) => ({
                      ...prev,
                      logsState: { ...prev.logsState, ...patch },
                    }))
                  }
                  onTriggerCamundaPrompt={() => handleSendMessage(CAMUNDA_PROMPT_TEXT)}
                  onQuickOpenApp={(appId) => handleOpenApp(appId)}
                />

                <ChatDock
                  messages={activeSession.messages}
                  contextItems={activeSession.chatContext}
                  heightPx={metrics.chatHeight}
                  minHeightPx={metrics.viewport.minChatHeight}
                  maxHeightPx={metrics.viewport.maxChatHeight}
                  isMobile={metrics.viewport.isMobile}
                  onResizeHeight={(h) => setChatHeightOverride(h)}
                  onSendMessage={handleSendMessage}
                  onRemoveContext={(contextId) =>
                    updateActiveSession((prev) => ({
                      ...prev,
                      chatContext: prev.chatContext.filter((c) => c.id !== contextId),
                    }))
                  }
                  onFocusContextApp={(appId) => handleOpenApp(appId)}
                  inputRef={chatInputRef}
                />
              </div>
            </div>

            {/* Keyboard Placement Dialog */}
            <PlacementModal
              appId={placementModalAppId}
              options={placementOptions}
              variantLabel={VARIANT_A_META.shortName}
              onSelect={(appId, target) => handleOpenApp(appId, target)}
              onClose={() => setPlacementModalAppId(null)}
            />
          </div>

          {/* Mobile 390x844 Behavioral Callout beside phone frame */}
          {viewportId === '390x844' && (
            <aside className="w-full max-w-sm rounded-lg border border-slate-200 bg-white p-5 space-y-3">
              <h3 className="text-sm font-semibold text-slate-900">
                Verhalten bei 390 × 844 CSS-Pixeln
              </h3>
              <p className="text-xs leading-relaxed text-slate-600">
                Auf schmalen Mobilbildschirmen wechselt Variante A deterministisch in die einspaltige Tab-Bedienung, ohne den Chat zu verdrängen:
              </p>
              <ul className="space-y-2 text-xs text-slate-700 leading-relaxed list-disc pl-4">
                <li>
                  <strong>App-Katalog:</strong> Wechselt in einen Slide-Over-Drawer über das Menü-Symbol links oben (<span className="font-mono text-slate-900">0 px</span> permanenter Breiteverlust).
                </li>
                <li>
                  <strong>Große App (Camunda):</strong> Schaltet intern auf Liste/Detail-Umschaltung mit Zurück-Navigation, statt Tabelle und Detailbereich zu quetschen.
                </li>
                <li>
                  <strong>App-Wechsel:</strong> Kompakte Tab-Leiste oben ohne Split; Filter und Auswahl (<span className="font-mono text-slate-900">DEMO-001</span>) bleiben beim Wechsel erhalten.
                </li>
                <li>
                  <strong>Chat am unteren Rand:</strong> Bleibt mit <span className="font-mono text-slate-900">164 px</span> Höhe (Kontextzeile + Verlauf-Ausschnitt + Eingabe) fixiert und lässt sich per „Verlauf“ auf <span className="font-mono text-slate-900">360 px</span> aufklappen.
                </li>
              </ul>
            </aside>
          )}
        </div>

        {/* Bottom Specification Reference Strip */}
        <div className="mx-auto mt-4 max-w-[1408px] rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-xs text-slate-600 flex flex-wrap items-center justify-between gap-3">
          <div>
            <strong className="text-slate-900">Git-Spezifikation:</strong>{' '}
            <span className="font-mono text-slate-800">{VARIANT_A_META.specFilePath}</span>{' '}
            (Wireframes, Layoutregeln, Variantenbeschreibung &amp; Vue-3-Umsetzungs-Blaupause)
          </div>
          <div className="font-mono text-[11px] text-slate-500 whitespace-nowrap">
            State-Erhalt: &lt;KeepAlive&gt; + Pinia Session-Store
          </div>
        </div>
      </div>
    </div>
  );
}
