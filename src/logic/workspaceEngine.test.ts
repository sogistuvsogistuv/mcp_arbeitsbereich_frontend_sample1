import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CAMUNDA_PROMPT_TEXT,
  createInitialSessions,
} from '../data/mockData';
import {
  closeAppInSession,
  computeLayoutMetrics,
  detectChatIntent,
  getPlacementOptions,
  openAppInSession,
  selectCamundaInstanceInSession,
} from './workspaceEngine';

test('detectChatIntent recognizes Camunda process instance request reliably', () => {
  assert.equal(detectChatIntent(CAMUNDA_PROMPT_TEXT), 'open_camunda');
  assert.equal(detectChatIntent('  ich möchte eine camunda-prozessinstanz auswählen  '), 'open_camunda');
  assert.equal(detectChatIntent('Bitte Logs öffnen'), 'open_logs');
  assert.equal(detectChatIntent('Wie ist der Status heute?'), 'general_chat');
});

test('1440x900 desktop allows side-by-side Camunda (680px) + Logs (360px) in all 3 variants', () => {
  const metricsA = computeLayoutMetrics({
    variant: 'A',
    viewportId: '1440x900',
    sidebarCollapsed: false,
    openApps: ['camunda', 'logs'],
    activeAppId: 'camunda',
    splitAppId: 'logs',
    primaryAppId: 'camunda',
    secondaryAppId: 'logs',
    secondaryOpen: true,
  });
  assert.equal(metricsA.stageWidth, 1184);
  assert.equal(metricsA.splitRequiredWidth, 1048);
  assert.equal(metricsA.canSplitSideBySide, true);
  assert.equal(metricsA.fallbackActive, false);

  const metricsB = computeLayoutMetrics({
    variant: 'B',
    viewportId: '1440x900',
    sidebarCollapsed: false,
    openApps: ['camunda', 'logs'],
    activeAppId: 'logs',
    splitAppId: null,
    primaryAppId: 'camunda',
    secondaryAppId: 'logs',
    secondaryOpen: true,
  });
  assert.equal(metricsB.gridColumns, 3);
  assert.equal(metricsB.canGridPlaceBeside, true);
  assert.equal(metricsB.gridHasVerticalOverflow, true);

  const metricsC = computeLayoutMetrics({
    variant: 'C',
    viewportId: '1440x900',
    sidebarCollapsed: false,
    openApps: ['camunda', 'logs'],
    activeAppId: 'logs',
    splitAppId: null,
    primaryAppId: 'camunda',
    secondaryAppId: 'logs',
    secondaryOpen: true,
  });
  assert.equal(metricsC.secondaryMode, 'docked');
  assert.equal(metricsC.fallbackActive, false);
});

test('1024x768 triggers deterministic fallbacks across Variants A, B, and C while preserving chat height', () => {
  const metricsA = computeLayoutMetrics({
    variant: 'A',
    viewportId: '1024x768',
    sidebarCollapsed: false,
    openApps: ['camunda', 'logs'],
    activeAppId: 'logs',
    splitAppId: null,
    primaryAppId: 'camunda',
    secondaryAppId: 'logs',
    secondaryOpen: true,
  });
  assert.equal(metricsA.stageWidth, 800);
  assert.equal(metricsA.canSplitSideBySide, false);
  assert.equal(metricsA.splitDeficitPx, 248);
  assert.equal(metricsA.fallbackActive, true);
  assert.equal(metricsA.chatHeight, 176);

  const metricsB = computeLayoutMetrics({
    variant: 'B',
    viewportId: '1024x768',
    sidebarCollapsed: false,
    openApps: ['camunda', 'logs'],
    activeAppId: 'logs',
    splitAppId: null,
    primaryAppId: 'camunda',
    secondaryAppId: 'logs',
    secondaryOpen: true,
  });
  assert.equal(metricsB.gridColumns, 1);
  assert.equal(metricsB.canGridPlaceBeside, false);
  assert.equal(metricsB.fallbackActive, true);

  const metricsC = computeLayoutMetrics({
    variant: 'C',
    viewportId: '1024x768',
    sidebarCollapsed: false,
    openApps: ['camunda', 'logs'],
    activeAppId: 'logs',
    splitAppId: null,
    primaryAppId: 'camunda',
    secondaryAppId: 'logs',
    secondaryOpen: true,
  });
  assert.equal(metricsC.secondaryMode, 'overlay-drawer');
  assert.equal(metricsC.fallbackActive, true);
});

test('390x844 mobile viewport forces single-pane / mobile-sheet fallback with readable chat dock', () => {
  const metricsC = computeLayoutMetrics({
    variant: 'C',
    viewportId: '390x844',
    sidebarCollapsed: false,
    openApps: ['camunda', 'logs'],
    activeAppId: 'logs',
    splitAppId: null,
    primaryAppId: 'camunda',
    secondaryAppId: 'logs',
    secondaryOpen: true,
  });
  assert.equal(metricsC.secondaryMode, 'mobile-sheet');
  assert.equal(metricsC.chatHeight, 164);
  assert.equal(metricsC.fallbackActive, true);
});

test('Session isolation, DEMO-001 context propagation, and state preservation across app switches', () => {
  const [s1, s2] = createInitialSessions();
  const metrics1440 = computeLayoutMetrics({
    variant: 'A',
    viewportId: '1440x900',
    sidebarCollapsed: false,
    openApps: ['camunda'],
    activeAppId: 'camunda',
    splitAppId: null,
    primaryAppId: 'camunda',
    secondaryAppId: null,
    secondaryOpen: false,
  });

  // Open Camunda, set filter and select DEMO-001 in session 1
  let nextS1 = openAppInSession({
    session: s1,
    appId: 'camunda',
    variant: 'A',
    metrics: metrics1440,
  });
  nextS1 = {
    ...nextS1,
    camundaState: { ...nextS1.camundaState, statusFilter: 'Vorfall', searchQuery: 'DEMO' },
  };
  nextS1 = selectCamundaInstanceInSession(nextS1, 'DEMO-001');

  assert.equal(nextS1.camundaState.selectedInstanceId, 'DEMO-001');
  assert.equal(nextS1.chatContext.length, 1);
  assert.equal(nextS1.chatContext[0].value, 'DEMO-001');

  // Session 2 remains completely untouched (template isolation)
  assert.equal(s2.openApps.length, 0);
  assert.equal(s2.chatContext.length, 0);
  assert.equal(s2.modifiedFromTemplate, false);

  // Open Logs in Variant A -> active becomes Logs, but Camunda selection & filters stay intact
  const withLogs = openAppInSession({
    session: nextS1,
    appId: 'logs',
    variant: 'A',
    metrics: metrics1440,
    target: 'tab',
  });
  assert.equal(withLogs.activeAppId, 'logs');
  assert.equal(withLogs.camundaState.selectedInstanceId, 'DEMO-001');
  assert.equal(withLogs.camundaState.statusFilter, 'Vorfall');
  assert.equal(withLogs.camundaState.searchQuery, 'DEMO');
  assert.equal(withLogs.chatContext[0].value, 'DEMO-001');

  // Placement options reflect disabled split at 1024x768
  const metrics1024 = computeLayoutMetrics({
    variant: 'A',
    viewportId: '1024x768',
    sidebarCollapsed: false,
    openApps: ['camunda'],
    activeAppId: 'camunda',
    splitAppId: null,
    primaryAppId: 'camunda',
    secondaryAppId: null,
    secondaryOpen: false,
  });
  const opts1024 = getPlacementOptions({
    variant: 'A',
    appId: 'logs',
    session: nextS1,
    metrics: metrics1024,
  });
  const splitOpt = opts1024.find((o) => o.target === 'split-right');
  assert.ok(splitOpt);
  assert.equal(splitOpt.enabled, false);
  assert.ok(splitOpt.disabledReason?.includes('248 px'));

  // Closing Logs cleanly returns active focus to Camunda
  const afterClose = closeAppInSession(withLogs, 'logs');
  assert.deepEqual(afterClose.openApps, ['camunda']);
  assert.equal(afterClose.activeAppId, 'camunda');
});
