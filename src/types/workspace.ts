export type LayoutVariantId = 'A' | 'B' | 'C';

export type ViewportPresetId = '1440x900' | '1024x768' | '390x844';

export type AppId = 'camunda' | 'logs' | 'inspector';

export type MainSectionTab = 'prototype' | 'wireframes' | 'comparison';

export type PlacementTarget = 'primary' | 'tab' | 'split-right' | 'grid-beside' | 'grid-below' | 'secondary-panel';

export interface McpAppDefinition {
  id: AppId;
  name: string;
  shortName: string;
  category: string;
  description: string;
  minWidth: number;
  minHeight: number;
  defaultGridCols: 1 | 2 | 3;
  sizeClass: 'Große MCP-App' | 'Diagnose-App' | 'Kompakt-App';
}

export interface CamundaProcessInstance {
  id: string;
  processName: string;
  version: string;
  status: 'Aktiv' | 'Vorfall' | 'Wartend' | 'Abgeschlossen';
  currentActivity: string;
  startedAt: string;
  duration: string;
  tenant: string;
  assignee: string;
  incidentMessage?: string;
  variables: Record<string, string | number | boolean>;
}

export interface LogEntry {
  id: string;
  timestamp: string;
  level: 'INFO' | 'WARN' | 'ERROR';
  source: string;
  instanceId: string;
  message: string;
  traceId: string;
}

export interface ChatContextItem {
  id: string;
  appId: AppId;
  label: string;
  value: string;
  summary: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant' | 'system';
  text: string;
  timestamp: string;
  contextRef?: string;
  actionNote?: string;
}

export interface CamundaAppState {
  searchQuery: string;
  statusFilter: 'Alle' | 'Aktiv' | 'Vorfall' | 'Wartend';
  selectedInstanceId: string | null;
  mobileSubView: 'list' | 'detail';
}

export interface LogsAppState {
  searchQuery: string;
  levelFilter: 'Alle' | 'INFO' | 'WARN' | 'ERROR';
  onlyActiveContext: boolean;
}

export interface WorkspaceSession {
  id: string;
  name: string;
  templateName: string;
  openApps: AppId[];
  activeAppId: AppId | null;
  // Variant A: optional second pane alongside activeAppId
  splitAppId: AppId | null;
  // Variant B: whether Camunda shrinks from 3 cols to 2 cols to allow a neighbor in col 3
  gridCompactSpan: boolean;
  // Variant C: primary stage app + secondary dock/drawer app
  primaryAppId: AppId | null;
  secondaryAppId: AppId | null;
  secondaryOpen: boolean;
  // Persisted app states (equivalent to Vue 3 <KeepAlive> + Pinia session store)
  camundaState: CamundaAppState;
  logsState: LogsAppState;
  // Active Chat context shared from MCP apps
  chatContext: ChatContextItem[];
  messages: ChatMessage[];
  modifiedFromTemplate: boolean;
}

export interface ViewportSpec {
  id: ViewportPresetId;
  label: string;
  shortLabel: string;
  width: number;
  height: number;
  sidebarOpenWidth: number;
  sidebarCollapsedWidth: number;
  topBarHeight: number;
  defaultChatHeight: number;
  minChatHeight: number;
  maxChatHeight: number;
  stageHorizontalPadding: number;
  stageVerticalPadding: number;
  isMobile: boolean;
}

export interface ComputedLayoutMetrics {
  viewport: ViewportSpec;
  stageWidth: number;
  stageHeight: number;
  appBodyHeight: number;
  chatHeight: number;
  /** For A: whether active + split fit side-by-side */
  canSplitSideBySide: boolean;
  splitRequiredWidth: number;
  splitDeficitPx: number;
  /** For B: whether 2-col + 1-col grid row fits Camunda + Logs side-by-side */
  gridColumns: 1 | 3;
  canGridPlaceBeside: boolean;
  gridColWidth: number;
  gridHasVerticalOverflow: boolean;
  /** For C: whether secondary panel docks side-by-side or falls back to overlay drawer */
  secondaryMode: 'docked' | 'overlay-drawer' | 'mobile-sheet';
  secondaryRequiredWidth: number;
  secondaryDeficitPx: number;
  /** Human-readable German summary of current bottleneck/fallback status */
  fallbackActive: boolean;
  fallbackHeadline: string;
  fallbackExplanation: string;
}

export interface PlacementOption {
  target: PlacementTarget;
  label: string;
  description: string;
  enabled: boolean;
  disabledReason?: string;
  recommended?: boolean;
}
