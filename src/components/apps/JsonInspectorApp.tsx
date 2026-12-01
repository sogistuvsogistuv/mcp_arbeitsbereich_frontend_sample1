import { useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { CAMUNDA_INSTANCES } from '../../data/mockData';
import type { WorkspaceSession } from '../../types/workspace';

interface JsonInspectorAppProps {
  session: WorkspaceSession;
}

export function JsonInspectorApp({ session }: JsonInspectorAppProps) {
  const [copied, setCopied] = useState(false);

  const selectedInstance =
    CAMUNDA_INSTANCES.find((i) => i.id === session.camundaState.selectedInstanceId) ?? null;

  const payload = {
    sessionId: session.id,
    template: session.templateName,
    openApps: session.openApps,
    activeContext: session.chatContext.map((c) => ({
      source: c.appId,
      key: c.label,
      value: c.value,
    })),
    selectedCamundaInstance: selectedInstance
      ? {
          id: selectedInstance.id,
          processName: selectedInstance.processName,
          status: selectedInstance.status,
          currentActivity: selectedInstance.currentActivity,
          variables: selectedInstance.variables,
        }
      : null,
  };

  const formatted = JSON.stringify(payload, null, 2);

  const handleCopy = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(formatted).catch(() => {});
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  };

  return (
    <div className="flex h-full min-h-0 flex-col bg-white" data-testid="app-inspector">
      <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50/70 px-3 py-2 shrink-0">
        <span className="text-xs font-medium text-slate-700">
          Aktiver MCP-Kontext (Live-Snapshot)
        </span>
        <div className="flex items-center gap-3">
          <span className="font-mono text-[11px] text-slate-500 tabular-nums">min 320 × 220 px</span>
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-medium text-slate-700 hover:bg-slate-50"
          >
            {copied ? <Check className="h-3 w-3 text-emerald-700" /> : <Copy className="h-3 w-3" />}
            <span>{copied ? 'Kopiert' : 'JSON kopieren'}</span>
          </button>
        </div>
      </div>
      <div className="min-h-0 flex-1 overflow-auto scroll-pane bg-slate-50/30 p-3">
        <pre className="font-mono text-[11px] leading-relaxed text-slate-800">{formatted}</pre>
      </div>
    </div>
  );
}
