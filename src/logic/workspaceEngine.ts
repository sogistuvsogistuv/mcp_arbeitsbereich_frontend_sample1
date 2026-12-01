import {
  CAMUNDA_INSTANCES,
  MCP_APP_CATALOG,
  VIEWPORT_SPECS,
} from '../data/mockData';
import type {
  AppId,
  ComputedLayoutMetrics,
  LayoutVariantId,
  McpAppDefinition,
  PlacementOption,
  PlacementTarget,
  ViewportPresetId,
  WorkspaceSession,
} from '../types/workspace';

export const SPLITTER_WIDTH_PX = 8;
export const GRID_GAP_PX = 12;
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
 * for all 3 layout variants across 1440×900, 1024×768, and 390×844.
 */
export function computeLayoutMetrics(params: {
  variant: LayoutVariantId;
  viewportId: ViewportPresetId;
  sidebarCollapsed: boolean;
  chatHeightOverride?: number;
  openApps: AppId[];
  activeAppId: AppId | null;
  splitAppId: AppId | null;
  primaryAppId: AppId | null;
  secondaryAppId: AppId | null;
  secondaryOpen: boolean;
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

  // Pair to evaluate for side-by-side capacity (defaults to Camunda + Logs bottleneck check)
  const firstAppId: AppId =
    params.variant === 'C'
      ? (params.primaryAppId ?? params.openApps[0] ?? 'camunda')
      : (params.activeAppId ?? params.openApps[0] ?? 'camunda');

  const secondAppId: AppId =
    params.variant === 'C'
      ? (params.secondaryAppId ?? (firstAppId === 'camunda' ? 'logs' : 'camunda'))
      : (params.splitAppId ??
        params.openApps.find((id) => id !== firstAppId) ??
        (firstAppId === 'camunda' ? 'logs' : 'camunda'));

  const firstDef = getAppDefinition(firstAppId);
  const secondDef = getAppDefinition(secondAppId);

  // Variant A split calculation
  const splitRequiredWidth = firstDef.minWidth + secondDef.minWidth + SPLITTER_WIDTH_PX;
  const canSplitSideBySide = !viewport.isMobile && stageWidth >= splitRequiredWidth;
  const splitDeficitPx = Math.max(0, splitRequiredWidth - stageWidth);

  // Variant B 3-column grid calculation
  // Larger app always takes 2 columns, smaller app takes 1 column (regardless of focus order)
  const gridLargeDef = firstDef.minWidth >= secondDef.minWidth ? firstDef : secondDef;
  const gridSmallDef = firstDef.minWidth >= secondDef.minWidth ? secondDef : firstDef;
  const singleColWidth = Math.floor((stageWidth - 2 * GRID_GAP_PX) / 3);
  const twoColWidth = singleColWidth * 2 + GRID_GAP_PX;
  const canGridPlaceBeside =
    !viewport.isMobile &&
    twoColWidth >= gridLargeDef.minWidth &&
    singleColWidth >= gridSmallDef.minWidth;

  const gridColumns: 1 | 3 = !viewport.isMobile && twoColWidth >= gridLargeDef.minWidth ? 3 : 1;

  // Vertical overflow happens in Variant B whenever total stacked minHeight exceeds appBodyHeight
  const totalStackedHeight = params.openApps.reduce(
    (sum, id) => sum + getAppDefinition(id).minHeight + GRID_GAP_PX,
    0
  );
  const gridHasVerticalOverflow =
    params.openApps.length >= 2 && totalStackedHeight > appBodyHeight;

  // Variant C secondary layer calculation
  const secondaryRequiredWidth = firstDef.minWidth + secondDef.minWidth + SPLITTER_WIDTH_PX;
  const secondaryDeficitPx = Math.max(0, secondaryRequiredWidth - stageWidth);
  const secondaryMode: 'docked' | 'overlay-drawer' | 'mobile-sheet' = viewport.isMobile
    ? 'mobile-sheet'
    : stageWidth >= secondaryRequiredWidth
      ? 'docked'
      : 'overlay-drawer';

  // Build deterministic fallback diagnostics
  let fallbackActive = false;
  let fallbackHeadline = 'Mindestmaße erfüllt';
  let fallbackExplanation = `Bühne (${stageWidth} px) erlaubt parallele Darstellung von ${firstDef.shortName} (${firstDef.minWidth} px) und ${secondDef.shortName} (${secondDef.minWidth} px).`;

  if (viewport.isMobile) {
    fallbackActive = true;
    fallbackHeadline = 'Mobil-Fallback aktiv (390 × 844)';
    fallbackExplanation =
      params.variant === 'A'
        ? 'Einzelansicht über kompakte Tab-Leiste; Sidebar als Drawer; Chat unten fixiert und aufklappbar.'
        : params.variant === 'B'
          ? '1-Spalten-Stapel im Scroll-Deck mit App-Sprungleiste; Chat bleibt am unteren Rand erreichbar.'
          : 'Sekundär-App öffnet sich als vollbreites Sheet oberhalb des Chats; Primär-App bleibt im Speicher erhalten.';
  } else if (params.variant === 'A' && !canSplitSideBySide) {
    fallbackActive = true;
    fallbackHeadline = `Split-Fallback aktiv (${splitDeficitPx} px fehlen)`;
    fallbackExplanation = `${firstDef.shortName} (${firstDef.minWidth} px) + ${secondDef.shortName} (${secondDef.minWidth} px) benötigen ${splitRequiredWidth} px, verfügbar sind ${stageWidth} px. Apps wechseln verlustfrei als Vollbreiten-Tabs.`;
  } else if (params.variant === 'B' && !canGridPlaceBeside) {
    fallbackActive = true;
    fallbackHeadline =
      gridColumns === 1
        ? `1-Spalten-Überlauf-Fallback (${stageWidth} px Bühne)`
        : `Vertikaler Überlauf in Reihe 3 (${stageWidth} px Bühne)`;
    fallbackExplanation =
      gridColumns === 1
        ? `2 Rasterspalten (${twoColWidth} px) unterschreiten Camunda-Mindestbreite (${firstDef.minWidth} px). Neue Apps werden vollbreit im vertikalen Überlauf-Deck gestapelt; Sprungleiste oben führt direkt zurück.`
        : `Spalte 3 (${singleColWidth} px) unterschreitet ${secondDef.shortName}-Mindestbreite (${secondDef.minWidth} px). Neue App landet in einer eigenen Zeile darunter; Chat bleibt unten fixiert.`;
  } else if (params.variant === 'C' && secondaryMode === 'overlay-drawer') {
    fallbackActive = true;
    fallbackHeadline = `Overlay-Drawer-Fallback (${secondaryDeficitPx} px fehlen für Dock)`;
    fallbackExplanation = `Bühne (${stageWidth} px) ist schmaler als ${secondaryRequiredWidth} px. ${secondDef.shortName} überlagert rechts als Drawer (380 px) über der Primär-App; Chat darunter bleibt unberührt und lesbar.`;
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
    gridColumns,
    canGridPlaceBeside,
    gridColWidth: singleColWidth,
    gridHasVerticalOverflow,
    secondaryMode,
    secondaryRequiredWidth,
    secondaryDeficitPx,
    fallbackActive,
    fallbackHeadline,
    fallbackExplanation,
  };
}

/**
 * Returns temporary placement options for drag-and-drop and keyboard placement dialog.
 */
export function getPlacementOptions(params: {
  variant: LayoutVariantId;
  appId: AppId;
  session: WorkspaceSession;
  metrics: ComputedLayoutMetrics;
}): PlacementOption[] {
  const { variant, appId, session, metrics } = params;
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

  if (variant === 'A') {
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
          : `Nicht genug Breite für parallele Mindestmaße.`,
        enabled: metrics.canSplitSideBySide,
        disabledReason: metrics.canSplitSideBySide
          ? undefined
          : `${metrics.splitDeficitPx} px fehlen (${metrics.splitRequiredWidth} px benötigt, ${metrics.stageWidth} px verfügbar)`,
        recommended: metrics.canSplitSideBySide,
      },
    ];
  }

  if (variant === 'B') {
    return [
      {
        target: 'grid-below',
        label: 'Als neue Zeile im Überlauf-Deck anhängen',
        description: `Erstellt eine volle Zeile unterhalb im scrollbaren App-Deck. Chat bleibt unten fixiert.`,
        enabled: true,
        recommended: !metrics.canGridPlaceBeside,
      },
      {
        target: 'grid-beside',
        label: 'In Spalte 3 neben großer App einrasten',
        description: metrics.canGridPlaceBeside
          ? `Verkleinert die große App auf 2 Spalten und zeigt ${appDef.shortName} in Spalte 3 (${metrics.gridColWidth} px).`
          : `Rasterspalte unterschreitet Mindestbreite.`,
        enabled: metrics.canGridPlaceBeside,
        disabledReason: metrics.canGridPlaceBeside
          ? undefined
          : `Spalte 3 (${metrics.gridColWidth} px) oder 2-Spalten-Breite unterschreitet Mindestmaße`,
        recommended: metrics.canGridPlaceBeside,
      },
    ];
  }

  // Variant C
  return [
    {
      target: 'secondary-panel',
      label:
        metrics.secondaryMode === 'docked'
          ? 'In rechter Neben-Ebene andocken'
          : metrics.secondaryMode === 'mobile-sheet'
            ? 'Als Sekundär-Sheet öffnen'
            : 'Als Overlay-Drawer rechts öffnen (Fallback)',
      description:
        metrics.secondaryMode === 'docked'
          ? `Dockt ${appDef.shortName} neben der Primär-App an (${metrics.stageWidth} px ≥ ${metrics.secondaryRequiredWidth} px).`
          : `Überlagert rechts über der Primär-App; Chat darunter bleibt frei und lesbar.`,
      enabled: true,
      recommended: true,
    },
    {
      target: 'primary',
      label: 'Auf Primär-Bühne ersetzen (Vorherige in Neben-Ebene)',
      description: `Setzt ${appDef.shortName} in den Hauptfokus und hält die bisherige App in der Neben-Ebene bereit.`,
      enabled: true,
    },
  ];
}

/**
 * Pure state transition: opens or focuses an MCP app according to variant + placement target.
 * Preserves all existing app state (filters, selection, scroll) inside the session.
 */
export function openAppInSession(params: {
  session: WorkspaceSession;
  appId: AppId;
  variant: LayoutVariantId;
  metrics: ComputedLayoutMetrics;
  target?: PlacementTarget;
}): WorkspaceSession {
  const { session, appId, variant, metrics } = params;
  const alreadyOpen = session.openApps.includes(appId);
  const openApps = alreadyOpen ? session.openApps : [...session.openApps, appId];

  // Default smart target if none specified
  let target = params.target;
  if (!target) {
    if (openApps.length === 1) {
      target = 'primary';
    } else if (variant === 'A') {
      target = 'tab';
    } else if (variant === 'B') {
      target = 'grid-below';
    } else {
      // Variant C: if Camunda is requested via intent while already primary, focus primary
      if (session.primaryAppId === appId) {
        target = 'primary';
      } else if (session.primaryAppId && session.primaryAppId !== appId) {
        target = 'secondary-panel';
      } else {
        target = 'primary';
      }
    }
  }

  let activeAppId = session.activeAppId;
  let splitAppId = session.splitAppId;
  let gridCompactSpan = session.gridCompactSpan;
  let primaryAppId = session.primaryAppId;
  let secondaryAppId = session.secondaryAppId;
  let secondaryOpen = session.secondaryOpen;

  if (openApps.length === 1) {
    activeAppId = appId;
    splitAppId = null;
    gridCompactSpan = false;
    primaryAppId = appId;
    secondaryAppId = null;
    secondaryOpen = false;
  } else if (variant === 'A') {
    if (target === 'split-right' && metrics.canSplitSideBySide) {
      const primary = session.activeAppId && session.activeAppId !== appId
        ? session.activeAppId
        : openApps.find((id) => id !== appId) ?? null;
      activeAppId = primary;
      splitAppId = appId;
      // Sync C pointers smoothly for seamless variant switching
      primaryAppId = primary;
      secondaryAppId = appId;
      secondaryOpen = true;
    } else {
      activeAppId = appId;
      if (splitAppId === appId) {
        splitAppId = null;
      }
      if (!metrics.canSplitSideBySide) {
        splitAppId = null;
      }
      // Keep C pointers coherent if user switches variant later
      if (!primaryAppId) primaryAppId = openApps[0];
      if (appId !== primaryAppId) {
        secondaryAppId = appId;
        secondaryOpen = true;
      } else {
        secondaryOpen = false;
      }
    }
  } else if (variant === 'B') {
    activeAppId = appId;
    if (target === 'grid-beside' && metrics.canGridPlaceBeside) {
      gridCompactSpan = true;
    } else if (target === 'grid-below') {
      gridCompactSpan = false;
    }
    if (!primaryAppId) primaryAppId = openApps[0];
    if (appId !== primaryAppId) {
      secondaryAppId = appId;
      secondaryOpen = true;
    }
  } else {
    // Variant C
    if (target === 'primary') {
      if (session.primaryAppId && session.primaryAppId !== appId) {
        secondaryAppId = session.primaryAppId;
        secondaryOpen = false;
      } else if (session.primaryAppId === appId) {
        // Returning focus to primary hides overlay drawer if in overlay mode
        if (metrics.secondaryMode !== 'docked') {
          secondaryOpen = false;
        }
      }
      primaryAppId = appId;
      activeAppId = appId;
    } else {
      // Open in secondary panel
      if (!primaryAppId) {
        primaryAppId = openApps.find((id) => id !== appId) ?? appId;
      }
      secondaryAppId = appId;
      secondaryOpen = true;
      activeAppId = appId;
    }
  }

  return {
    ...session,
    openApps,
    activeAppId,
    splitAppId,
    gridCompactSpan,
    primaryAppId,
    secondaryAppId,
    secondaryOpen,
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
 * Pure state transition: closes an app cleanly and updates pointers.
 */
export function closeAppInSession(session: WorkspaceSession, appId: AppId): WorkspaceSession {
  const openApps = session.openApps.filter((id) => id !== appId);
  const nextActive =
    session.activeAppId === appId ? (openApps[0] ?? null) : session.activeAppId;
  const nextSplit =
    session.splitAppId === appId || openApps.length < 2 ? null : session.splitAppId;
  const nextPrimary =
    session.primaryAppId === appId
      ? (session.secondaryAppId && session.secondaryAppId !== appId
          ? session.secondaryAppId
          : (openApps[0] ?? null))
      : session.primaryAppId;
  const nextSecondary =
    session.secondaryAppId === appId || nextPrimary === session.secondaryAppId
      ? (openApps.find((id) => id !== nextPrimary) ?? null)
      : session.secondaryAppId;

  return {
    ...session,
    openApps,
    activeAppId: nextActive,
    splitAppId: nextSplit,
    gridCompactSpan: openApps.length >= 2 ? session.gridCompactSpan : false,
    primaryAppId: nextPrimary,
    secondaryAppId: nextSecondary,
    secondaryOpen: Boolean(nextSecondary && session.secondaryOpen),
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
  variant: LayoutVariantId;
  metrics: ComputedLayoutMetrics;
}): { text: string; actionNote?: string } {
  const { intent, sessionBefore, sessionAfter, variant, metrics } = params;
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
    const modeText =
      variant === 'A'
        ? metrics.canSplitSideBySide
          ? 'als Tab geöffnet (Split-Ansicht per Schaltfläche oder Alt+S möglich)'
          : 'als aktiver Tab geöffnet (Split bei dieser Fensterbreite deaktiviert)'
        : variant === 'B'
          ? 'im Überlauf-Deck unterhalb angehängt'
          : metrics.secondaryMode === 'docked'
            ? 'rechts in der Neben-Ebene angedockt'
            : 'als Overlay-Drawer rechts über der Primär-App geöffnet';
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
