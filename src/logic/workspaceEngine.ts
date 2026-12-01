import {
  CAMUNDA_INSTANCES,
  MCP_APP_CATALOG,
  VIEWPORT_SPECS,
} from '../data/mockData';
import type {
  AppId,
  ComputedLayoutMetrics,
  McpAppDefinition,
  PlacementOption,
  PlacementTarget,
  ViewportPresetId,
  WorkspaceSession,
} from '../types/workspace';

export const SPLITTER_WIDTH_PX = 8;
export const CHROME_BAR_HEIGHT_PX = 40;

export function getAppDefinition(appId: AppId): McpAppDefinition {
  const found = MCP_APP_CATALOG.find((a) => a.id === appId);
  if (!found) {
    throw new Error(`Unbekannte MCP-App: ${appId}`);
  }
  return found;
}

export type ChatIntent = 'open_camunda' | 'open_logs' | 'open_inspector' | 'general_chat';

/**
 * Deterministic German intent parser for workspace commands.
 */
export function detectChatIntent(input: string): ChatIntent {
  const normalized = input.trim().toLowerCase();
  if (!normalized) return 'general_chat';

  if (
    normalized.includes('camunda') ||
    normalized.includes('prozessinstanz') ||
    normalized.includes('instanz auswählen') ||
    normalized.includes('instanz auswaehlen')
  ) {
    return 'open_camunda';
  }

  if (
    normalized.includes('logs öffnen') ||
    normalized.includes('logs oeffnen') ||
    normalized.includes('protokoll') ||
    normalized === 'logs'
  ) {
    return 'open_logs';
  }

  if (normalized.includes('json') || normalized.includes('inspektor')) {
    return 'open_inspector';
  }

  return 'general_chat';
}

/**
 * Computes exact layout geometry, minimum-dimension checks, and deterministic fallback state
 * for Variante A (Stage + Tabs + Adaptive Split) across 1440×900, 1024×768, and 390×844.
 */
export function computeLayoutMetrics(params: {
  viewportId: ViewportPresetId;
  sidebarCollapsed: boolean;
  chatHeightOverride?: number;
  openApps: AppId[];
  activeAppId: AppId | null;
  splitAppId: AppId | null;
}): ComputedLayoutMetrics {
  const viewport = VIEWPORT_SPECS[params.viewportId];
  const sidebarWidth = viewport.isMobile
    ? 0
    : params.sidebarCollapsed
      ? viewport.sidebarCollapsedWidth
      : viewport.sidebarOpenWidth;

  const chatHeight = Math.max(
    viewport.minChatHeight,
    Math.min(viewport.maxChatHeight, params.chatHeightOverride ?? viewport.defaultChatHeight)
  );

  const stageWidth = Math.max(280, viewport.width - sidebarWidth - viewport.stageHorizontalPadding);
  const stageHeight = Math.max(
    240,
    viewport.height - viewport.topBarHeight - chatHeight - viewport.stageVerticalPadding
  );
  const appBodyHeight = Math.max(180, stageHeight - CHROME_BAR_HEIGHT_PX);

  const firstAppId: AppId = params.activeAppId ?? params.openApps[0] ?? 'camunda';
  const secondAppId: AppId =
    params.splitAppId ??
    params.openApps.find((id) => id !== firstAppId) ??
    (firstAppId === 'camunda' ? 'logs' : 'camunda');

  const firstDef = getAppDefinition(firstAppId);
  const secondDef = getAppDefinition(secondAppId);

  const splitRequiredWidth = firstDef.minWidth + secondDef.minWidth + SPLITTER_WIDTH_PX;
  const canSplitSideBySide = !viewport.isMobile && stageWidth >= splitRequiredWidth;
  const splitDeficitPx = Math.max(0, splitRequiredWidth - stageWidth);

  let fallbackActive = false;
  let fallbackHeadline = 'Mindestmaße erfüllt';
  let fallbackExplanation = `Bühne (${stageWidth} px) erlaubt parallele Split-Ansicht von ${firstDef.shortName} (${firstDef.minWidth} px) und ${secondDef.shortName} (${secondDef.minWidth} px).`;

  if (viewport.isMobile) {
    fallbackActive = true;
    fallbackHeadline = 'Mobil-Fallback aktiv (390 × 844)';
    fallbackExplanation =
      'Einzelansicht über kompakte Tab-Leiste; App-Katalog als Slide-Over-Drawer; Chat unten fixiert und aufklappbar.';
  } else if (!canSplitSideBySide) {
    fallbackActive = true;
    fallbackHeadline = `Split-Fallback aktiv (${splitDeficitPx} px fehlen)`;
    fallbackExplanation = `${firstDef.shortName} (${firstDef.minWidth} px) + ${secondDef.shortName} (${secondDef.minWidth} px) + 8 px Splitter benötigen ${splitRequiredWidth} px, verfügbar sind ${stageWidth} px. Apps wechseln verlustfrei als Vollbreiten-Tabs.`;
  }

  return {
    viewport,
    stageWidth,
    stageHeight,
    appBodyHeight,
    chatHeight,
    canSplitSideBySide,
    splitRequiredWidth,
    splitDeficitPx,
    fallbackActive,
    fallbackHeadline,
    fallbackExplanation,
  };
}

/**
 * Returns temporary placement options for drag-and-drop and keyboard placement dialog (Variante A).
 */
export function getPlacementOptions(params: {
  appId: AppId;
  session: WorkspaceSession;
  metrics: ComputedLayoutMetrics;
}): PlacementOption[] {
  const { appId, session, metrics } = params;
  const appDef = getAppDefinition(appId);
  const hasOtherOpenApp = session.openApps.some((id) => id !== appId);

  if (!hasOtherOpenApp) {
    return [
      {
        target: 'primary',
        label: 'Auf Hauptbühne öffnen',
        description: `Nutzt 100 % der verfügbaren Arbeitsfläche (${metrics.stageWidth} px breit).`,
        enabled: true,
        recommended: true,
      },
    ];
  }

  return [
    {
      target: 'tab',
      label: 'Als neuen Tab öffnen',
      description: `Öffnet ${appDef.shortName} in voller Bühnenbreite (${metrics.stageWidth} px). Vorherige App bleibt als Tab erhalten.`,
      enabled: true,
      recommended: !metrics.canSplitSideBySide,
    },
    {
      target: 'split-right',
      label: 'Rechts neben aktiver App teilen',
      description: metrics.canSplitSideBySide
        ? `Zeigt beide Apps gleichzeitig (${metrics.splitRequiredWidth} px benötigt, ${metrics.stageWidth} px verfügbar).`
        : 'Nicht genug Breite für parallele Mindestmaße.',
      enabled: metrics.canSplitSideBySide,
      disabledReason: metrics.canSplitSideBySide
        ? undefined
        : `${metrics.splitDeficitPx} px fehlen (${metrics.splitRequiredWidth} px benötigt, ${metrics.stageWidth} px verfügbar)`,
      recommended: metrics.canSplitSideBySide,
    },
  ];
}

/**
 * Pure state transition: opens or focuses an MCP app in Variante A.
 * Preserves all existing app state (filters, selection, scroll) inside the session.
 */
export function openAppInSession(params: {
  session: WorkspaceSession;
  appId: AppId;
  metrics: ComputedLayoutMetrics;
  target?: PlacementTarget;
}): WorkspaceSession {
  const { session, appId, metrics } = params;
  const alreadyOpen = session.openApps.includes(appId);
  const openApps = alreadyOpen ? session.openApps : [...session.openApps, appId];

  const target = params.target ?? (openApps.length === 1 ? 'primary' : 'tab');

  let activeAppId = session.activeAppId;
  let splitAppId = session.splitAppId;

  if (openApps.length === 1) {
    activeAppId = appId;
    splitAppId = null;
  } else if (target === 'split-right' && metrics.canSplitSideBySide) {
    const primary =
      session.activeAppId && session.activeAppId !== appId
        ? session.activeAppId
        : (openApps.find((id) => id !== appId) ?? null);
    activeAppId = primary;
    splitAppId = appId;
  } else {
    activeAppId = appId;
    if (splitAppId === appId || !metrics.canSplitSideBySide) {
      splitAppId = null;
    }
  }

  return {
    ...session,
    openApps,
    activeAppId,
    splitAppId,
    modifiedFromTemplate: true,
  };
}

/**
 * Pure state transition: selects a Camunda instance and syncs it into Chat context.
 */
export function selectCamundaInstanceInSession(
  session: WorkspaceSession,
  instanceId: string
): WorkspaceSession {
  const instance = CAMUNDA_INSTANCES.find((i) => i.id === instanceId);
  if (!instance) return session;

  const withoutOldCamunda = session.chatContext.filter((c) => c.appId !== 'camunda');
  const nextContext = [
    ...withoutOldCamunda,
    {
      id: `ctx-camunda-${instance.id}`,
      appId: 'camunda' as const,
      label: 'Camunda-Instanz',
      value: instance.id,
      summary: `${instance.processName} (${instance.status}) · ${instance.currentActivity}`,
    },
  ];

  return {
    ...session,
    camundaState: {
      ...session.camundaState,
      selectedInstanceId: instance.id,
      mobileSubView: 'detail',
    },
    chatContext: nextContext,
    modifiedFromTemplate: true,
  };
}

/**
 * Pure state transition: closes an app cleanly and updates tab/split pointers.
 */
export function closeAppInSession(session: WorkspaceSession, appId: AppId): WorkspaceSession {
  const openApps = session.openApps.filter((id) => id !== appId);
  const nextActive =
    session.activeAppId === appId ? (openApps[0] ?? null) : session.activeAppId;
  const nextSplit =
    session.splitAppId === appId || openApps.length < 2 ? null : session.splitAppId;

  return {
    ...session,
    openApps,
    activeAppId: nextActive,
    splitAppId: nextSplit,
    modifiedFromTemplate: true,
  };
}

/**
 * Generates deterministic assistant reply based on intent and active chat context.
 */
export function buildAssistantReply(params: {
  userText: string;
  intent: ChatIntent;
  sessionBefore: WorkspaceSession;
  sessionAfter: WorkspaceSession;
  metrics: ComputedLayoutMetrics;
}): { text: string; actionNote?: string } {
  const { intent, sessionBefore, sessionAfter, metrics } = params;
  const activeCamundaCtx = sessionAfter.chatContext.find((c) => c.appId === 'camunda');

  if (intent === 'open_camunda') {
    const wasOpen = sessionBefore.openApps.includes('camunda');
    return {
      text: wasOpen
        ? 'Camunda Prozessinstanzen ist bereits geöffnet und wurde wieder in den Vordergrund geholt. Wählen Sie eine Instanz (z. B. DEMO-001), um sie als Chat-Kontext zu verknüpfen.'
        : 'Ich habe die MCP-App „Camunda Prozessinstanzen“ in dieser Session geöffnet. Bitte wählen Sie dort die gewünschte Instanz (z. B. DEMO-001) — die Auswahl erscheint anschließend direkt hier im Chat als Kontext.',
      actionNote: wasOpen ? 'Fokus auf Camunda wiederhergestellt' : 'MCP-App Camunda geöffnet',
    };
  }

  if (intent === 'open_logs') {
    const modeText = metrics.canSplitSideBySide
      ? 'als Tab geöffnet (Split-Ansicht per Schaltfläche oder Alt+S möglich)'
      : 'als aktiver Tab geöffnet (Split bei dieser Fensterbreite deaktiviert)';
    return {
      text: `Ich habe „Logs“ ${modeText}. Ihr Chat-Verlauf bleibt unten lesbar und eine gewählte Camunda-Instanz bleibt im Kontext aktiv.`,
      actionNote: 'MCP-App Logs geöffnet',
    };
  }

  if (intent === 'open_inspector') {
    return {
      text: 'Der JSON-Inspektor wurde geöffnet und zeigt die strukturierten Daten des aktuellen Session-Kontexts.',
      actionNote: 'MCP-App JSON-Inspektor geöffnet',
    };
  }

  if (activeCamundaCtx) {
    const inst = CAMUNDA_INSTANCES.find((i) => i.id === activeCamundaCtx.value);
    if (inst && inst.status === 'Vorfall') {
      return {
        text: `Bezug auf aktive Kontext-Instanz ${inst.id} (${inst.processName}): Aktueller Vorfall an „${inst.currentActivity}“ — ${inst.incidentMessage} Tipp: Öffnen Sie „Logs“ über den Katalog links, um den Trace (tr-88a41e) direkt gegenzuprüfen.`,
      };
    }
    if (inst) {
      return {
        text: `Kontext ${inst.id} (${inst.processName}, Status: ${inst.status}) wurde berücksichtigt. Aktuelle Aktivität: ${inst.currentActivity} (${inst.assignee}).`,
      };
    }
  }

  return {
    text: 'Verstanden. Schreiben Sie z. B. „Ich möchte eine Camunda-Prozessinstanz auswählen“, um die Prozess-App direkt per Absichtserkennung zu starten, oder fügen Sie Apps links über den Katalog hinzu.',
  };
}
