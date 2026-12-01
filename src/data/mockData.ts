import type {
  CamundaProcessInstance,
  LayoutVariantId,
  LogEntry,
  McpAppDefinition,
  ViewportPresetId,
  ViewportSpec,
  WorkspaceSession,
} from '../types/workspace';

export const MCP_APP_CATALOG: McpAppDefinition[] = [
  {
    id: 'camunda',
    name: 'Camunda Prozessinstanzen',
    shortName: 'Camunda',
    category: 'Prozesssteuerung',
    description: 'Prozessliste, Statusfilter, BPMN-Variablen und Detailansicht für aktive Instanzen.',
    minWidth: 680,
    minHeight: 360,
    defaultGridCols: 3,
    sizeClass: 'Große MCP-App',
  },
  {
    id: 'logs',
    name: 'Logs',
    shortName: 'Logs',
    category: 'Beobachtbarkeit',
    description: 'Echtzeit-Protokollstrom mit Schweregrad-Filter, Suche und Kontext-Korrelation.',
    minWidth: 360,
    minHeight: 240,
    defaultGridCols: 1,
    sizeClass: 'Diagnose-App',
  },
  {
    id: 'inspector',
    name: 'JSON-Inspektor',
    shortName: 'JSON-Inspektor',
    category: 'Diagnose',
    description: 'Strukturierte Kontext- und Payload-Ansicht für die aktuell verknüpfte MCP-Ressource.',
    minWidth: 320,
    minHeight: 220,
    defaultGridCols: 1,
    sizeClass: 'Kompakt-App',
  },
];

export const VIEWPORT_SPECS: Record<ViewportPresetId, ViewportSpec> = {
  '1440x900': {
    id: '1440x900',
    label: 'Desktop Standard (1440 × 900)',
    shortLabel: '1440 × 900',
    width: 1440,
    height: 900,
    sidebarOpenWidth: 240,
    sidebarCollapsedWidth: 56,
    topBarHeight: 48,
    defaultChatHeight: 212,
    minChatHeight: 176,
    maxChatHeight: 320,
    stageHorizontalPadding: 16,
    stageVerticalPadding: 16,
    isMobile: false,
  },
  '1024x768': {
    id: '1024x768',
    label: 'Kleineres Fenster (1024 × 768)',
    shortLabel: '1024 × 768',
    width: 1024,
    height: 768,
    sidebarOpenWidth: 208,
    sidebarCollapsedWidth: 56,
    topBarHeight: 48,
    defaultChatHeight: 176,
    minChatHeight: 168,
    maxChatHeight: 260,
    stageHorizontalPadding: 16,
    stageVerticalPadding: 12,
    isMobile: false,
  },
  '390x844': {
    id: '390x844',
    label: 'Mobilansicht (390 × 844)',
    shortLabel: '390 × 844',
    width: 390,
    height: 844,
    sidebarOpenWidth: 0,
    sidebarCollapsedWidth: 0,
    topBarHeight: 44,
    defaultChatHeight: 164,
    minChatHeight: 148,
    maxChatHeight: 360,
    stageHorizontalPadding: 8,
    stageVerticalPadding: 8,
    isMobile: true,
  },
};

export const VARIANT_META: Record<
  LayoutVariantId,
  {
    id: LayoutVariantId;
    name: string;
    shortName: string;
    pattern: string;
    tagline: string;
    recommendedForPrototype?: boolean;
  }
> = {
  A: {
    id: 'A',
    name: 'Variante A · Bühne mit Tab-Leiste & optionalem Split',
    shortName: 'Variante A · Bühne & Tabs',
    pattern: 'Große App-Bühne + Tabs + adaptiver 2er-Split',
    tagline: 'Volle Breite als Standard, nebeneinander nur bei erfüllten Mindestmaßen (≥ 1048 px).',
    recommendedForPrototype: true,
  },
  B: {
    id: 'B',
    name: 'Variante B · Adaptives Raster mit Überlauf-Deck',
    shortName: 'Variante B · Raster-Überlauf',
    pattern: '3-Spalten-Raster mit vertikalem Scroll-Deck + Sprungleiste',
    tagline: 'Erweitert das 3×2-Raster vertikal statt zu blockieren; schrumpft bei 1024 px auf 1 Spalte.',
  },
  C: {
    id: 'C',
    name: 'Variante C · Fokus-Bühne mit Neben-Ebene',
    shortName: 'Variante C · Fokus & Neben-Ebene',
    pattern: 'Primär-Bühne + andockbare Neben-Ebene (Dock / Overlay-Drawer)',
    tagline: 'Zweite App dockt rechts an (1440 px) oder überlagert als Drawer über der App (1024 px), Chat bleibt frei.',
  },
};

export const CAMUNDA_INSTANCES: CamundaProcessInstance[] = [
  {
    id: 'DEMO-001',
    processName: 'Kundenauftrag-Freigabe',
    version: 'v2.4',
    status: 'Vorfall',
    currentActivity: 'ServiceTask_Bonitaetspruefung',
    startedAt: '01.12.2026, 10:14:22',
    duration: '1 h 42 min',
    tenant: 'DE-Vertrieb',
    assignee: 'System-Worker #04',
    incidentMessage: 'HTTP 504 Timeout beim Aufruf des externen Scoring-Dienstes (Retry 3/3 fehlgeschlagen).',
    variables: {
      auftragswertEur: 48500,
      kundenklasse: 'Enterprise',
      kostenstelle: 'CC-4012',
      eskalationAktiv: true,
      retryCount: 3,
    },
  },
  {
    id: 'DEMO-002',
    processName: 'Kundenauftrag-Freigabe',
    version: 'v2.4',
    status: 'Aktiv',
    currentActivity: 'UserTask_ManuellePruefung',
    startedAt: '01.12.2026, 11:05:09',
    duration: '51 min',
    tenant: 'DE-Vertrieb',
    assignee: 'M. Lindner',
    variables: {
      auftragswertEur: 12900,
      kundenklasse: 'Mittelstand',
      kostenstelle: 'CC-4012',
      eskalationAktiv: false,
      retryCount: 0,
    },
  },
  {
    id: 'ORD-4821',
    processName: 'Lieferanten-Onboarding',
    version: 'v1.9',
    status: 'Wartend',
    currentActivity: 'MessageCatch_ComplianceBestaetigung',
    startedAt: '01.12.2026, 08:40:15',
    duration: '3 h 16 min',
    tenant: 'AT-Einkauf',
    assignee: 'Compliance-Queue',
    variables: {
      lieferantNr: 'SUP-90814',
      iso9001Geprueft: true,
      laendercode: 'AT',
      eskalationAktiv: false,
    },
  },
  {
    id: 'INV-1094',
    processName: 'Rechnungsabgleich-ERP',
    version: 'v3.1',
    status: 'Aktiv',
    currentActivity: 'ServiceTask_SapBuchung',
    startedAt: '01.12.2026, 11:48:03',
    duration: '8 min',
    tenant: 'DE-Finanzen',
    assignee: 'ERP-Connector',
    variables: {
      rechnungsbetragEur: 7420,
      belegkreis: 'KR',
      automatischFreigegeben: true,
    },
  },
  {
    id: 'CLAIM-772',
    processName: 'Schadensmeldung-Pruefung',
    version: 'v1.3',
    status: 'Vorfall',
    currentActivity: 'ScriptTask_DokumentExtraktion',
    startedAt: '01.12.2026, 09:22:47',
    duration: '2 h 34 min',
    tenant: 'CH-Service',
    assignee: 'OCR-Worker #02',
    incidentMessage: 'Ungültiges PDF-Format in Anhang "gutachten_scan.pdf".',
    variables: {
      schadenhoeheChf: 6200,
      dokumenteAnzahl: 4,
      eskalationAktiv: true,
    },
  },
];

export const SYSTEM_LOGS: LogEntry[] = [
  {
    id: 'log-101',
    timestamp: '10:14:22.104',
    level: 'INFO',
    source: 'camunda-engine',
    instanceId: 'DEMO-001',
    message: 'Prozessinstanz DEMO-001 (Kundenauftrag-Freigabe v2.4) gestartet.',
    traceId: 'tr-88a41e',
  },
  {
    id: 'log-102',
    timestamp: '10:14:24.889',
    level: 'INFO',
    source: 'scoring-connector',
    instanceId: 'DEMO-001',
    message: 'POST /v2/credit-score gestartet (Auftragswert: 48.500 EUR, Kunde: Enterprise).',
    traceId: 'tr-88a41e',
  },
  {
    id: 'log-103',
    timestamp: '10:14:54.901',
    level: 'WARN',
    source: 'scoring-connector',
    instanceId: 'DEMO-001',
    message: 'Zeitüberschreitung nach 30.000 ms (Versuch 1/3). Erneuter Versuch in 15 s.',
    traceId: 'tr-88a41e',
  },
  {
    id: 'log-104',
    timestamp: '10:16:12.412',
    level: 'ERROR',
    source: 'scoring-connector',
    instanceId: 'DEMO-001',
    message: 'HTTP 504 Gateway Timeout nach Versuch 3/3. Incident an ServiceTask_Bonitaetspruefung erzeugt.',
    traceId: 'tr-88a41e',
  },
  {
    id: 'log-105',
    timestamp: '11:05:10.032',
    level: 'INFO',
    source: 'camunda-engine',
    instanceId: 'DEMO-002',
    message: 'UserTask_ManuellePruefung zugewiesen an M. Lindner.',
    traceId: 'tr-91c07b',
  },
  {
    id: 'log-106',
    timestamp: '11:18:45.220',
    level: 'WARN',
    source: 'ocr-worker',
    instanceId: 'CLAIM-772',
    message: 'PDF-Header beschädigt in gutachten_scan.pdf — manuelle Prüfung erforderlich.',
    traceId: 'tr-77d02f',
  },
  {
    id: 'log-107',
    timestamp: '11:48:04.519',
    level: 'INFO',
    source: 'erp-connector',
    instanceId: 'INV-1094',
    message: 'SAP-Buchungsvorlage vorbereitet (Belegkreis KR, 7.420 EUR).',
    traceId: 'tr-54f91a',
  },
  {
    id: 'log-108',
    timestamp: '11:55:19.008',
    level: 'ERROR',
    source: 'mcp-bridge',
    instanceId: 'DEMO-001',
    message: 'Retry-Job für DEMO-001 wartet auf manuelle Freigabe oder Anpassung des Timeouts.',
    traceId: 'tr-88a41e',
  },
];

export const CAMUNDA_PROMPT_TEXT = 'Ich möchte eine Camunda-Prozessinstanz auswählen';

export function createInitialSession(id: string, name: string, templateName: string): WorkspaceSession {
  return {
    id,
    name,
    templateName,
    openApps: [],
    activeAppId: null,
    splitAppId: null,
    gridCompactSpan: false,
    primaryAppId: null,
    secondaryAppId: null,
    secondaryOpen: false,
    camundaState: {
      searchQuery: '',
      statusFilter: 'Alle',
      selectedInstanceId: null,
      mobileSubView: 'list',
    },
    logsState: {
      searchQuery: '',
      levelFilter: 'Alle',
      onlyActiveContext: false,
    },
    chatContext: [],
    messages: [
      {
        id: 'm-welcome',
        role: 'assistant',
        text: 'Session bereit. Öffnen Sie eine MCP-App über den Katalog links (Ziehen, „App hinzufügen“ oder Tastatur) oder formulieren Sie Ihr Ziel direkt im Chat.',
        timestamp: '12:00',
      },
    ],
    modifiedFromTemplate: false,
  };
}

export function createInitialSessions(): WorkspaceSession[] {
  return [
    createInitialSession('session-1', 'Session #1 · Störungsanalyse', 'Betrieb & Analyse'),
    createInitialSession('session-2', 'Session #2 · Freigabe-Check', 'Betrieb & Analyse'),
  ];
}
