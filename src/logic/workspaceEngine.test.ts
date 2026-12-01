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

test('Variante A at 1440x900 allows side-by-side split for Camunda (680px) + Logs (360px)', () => {
  const metrics = computeLayoutMetrics({
    viewportId: '1440x900',
    sidebarCollapsed: false,
    openApps: ['camunda', 'logs'],
    activeAppId: 'camunda',
    splitAppId: 'logs',
  });
  assert.equal(metrics.stageWidth, 1184);
  assert.equal(metrics.splitRequiredWidth, 1048);
  assert.equal(metrics.canSplitSideBySide, true);
  assert.equal(metrics.splitDeficitPx, 0);
  assert.equal(metrics.fallbackActive, false);
  assert.equal(metrics.chatHeight, 212);
});

test('Variante A at 1024x768 triggers deterministic Tab-fallback while preserving readable chat height', () => {
  const metrics = computeLayoutMetrics({
    viewportId: '1024x768',
    sidebarCollapsed: false,
    openApps: ['camunda', 'logs'],
    activeAppId: 'logs',
    splitAppId: null,
  });
  assert.equal(metrics.stageWidth, 800);
  assert.equal(metrics.canSplitSideBySide, false);
  assert.equal(metrics.splitDeficitPx, 248);
  assert.equal(metrics.fallbackActive, true);
  assert.equal(metrics.chatHeight, 176);
});

test('Variante A at 390x844 forces mobile Tab-fallback with fixed bottom chat dock', () => {
  const metrics = computeLayoutMetrics({
    viewportId: '390x844',
    sidebarCollapsed: false,
    openApps: ['camunda', 'logs'],
    activeAppId: 'logs',
    splitAppId: null,
  });
  assert.equal(metrics.canSplitSideBySide, false);
  assert.equal(metrics.chatHeight, 164);
  assert.equal(metrics.fallbackActive, true);
});

test('Session isolation, DEMO-001 context propagation, placement options, and state preservation across app switches', () => {
  const [s1, s2] = createInitialSessions();
  const metrics1440 = computeLayoutMetrics({
    viewportId: '1440x900',
    sidebarCollapsed: false,
    openApps: ['camunda'],
    activeAppId: 'camunda',
    splitAppId: null,
  });

  // Open Camunda, set filter and select DEMO-001 in session 1
  let nextS1 = openAppInSession({
    session: s1,
    appId: 'camunda',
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

  // Session 2 remains untouched (template isolation)
  assert.equal(s2.openApps.length, 0);
  assert.equal(s2.chatContext.length, 0);
  assert.equal(s2.modifiedFromTemplate, false);

  // Open Logs as tab -> active becomes Logs, Camunda state & DEMO-001 context stay intact
  const withLogs = openAppInSession({
    session: nextS1,
    appId: 'logs',
    metrics: metrics1440,
    target: 'tab',
  });
  assert.equal(withLogs.activeAppId, 'logs');
  assert.equal(withLogs.camundaState.selectedInstanceId, 'DEMO-001');
  assert.equal(withLogs.camundaState.statusFilter, 'Vorfall');
  assert.equal(withLogs.camundaState.searchQuery, 'DEMO');
  assert.equal(withLogs.chatContext[0].value, 'DEMO-001');

  // Open Logs in split at 1440x900
  const withSplit = openAppInSession({
    session: nextS1,
    appId: 'logs',
    metrics: metrics1440,
    target: 'split-right',
  });
  assert.equal(withSplit.activeAppId, 'camunda');
  assert.equal(withSplit.splitAppId, 'logs');

  // Placement options reflect disabled split at 1024x768
  const metrics1024 = computeLayoutMetrics({
    viewportId: '1024x768',
    sidebarCollapsed: false,
    openApps: ['camunda'],
    activeAppId: 'camunda',
    splitAppId: null,
  });
  const opts1024 = getPlacementOptions({
    appId: 'logs',
    session: nextS1,
    metrics: metrics1024,
  });
  const splitOpt = opts1024.find((o) => o.target === 'split-right');
  assert.ok(splitOpt);
  assert.equal(splitOpt.enabled, false);
  assert.ok(splitOpt.disabledReason?.includes('248 px'));

  // Closing Logs returns active focus to Camunda
  const afterClose = closeAppInSession(withLogs, 'logs');
  assert.deepEqual(afterClose.openApps, ['camunda']);
  assert.equal(afterClose.activeAppId, 'camunda');
});
