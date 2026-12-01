import { useEffect, useRef, useState } from 'react';
import { ChevronDown, ChevronUp, CornerDownLeft, GripHorizontal, X } from 'lucide-react';
import { CAMUNDA_PROMPT_TEXT } from '../../data/mockData';
import type { AppId, ChatContextItem, ChatMessage } from '../../types/workspace';

interface ChatDockProps {
  messages: ChatMessage[];
  contextItems: ChatContextItem[];
  heightPx: number;
  minHeightPx: number;
  maxHeightPx: number;
  isMobile: boolean;
  onResizeHeight: (nextHeight: number) => void;
  onSendMessage: (text: string) => void;
  onRemoveContext: (contextId: string) => void;
  onFocusContextApp: (appId: AppId) => void;
  inputRef: React.RefObject<HTMLInputElement | null>;
}

export function ChatDock({
  messages,
  contextItems,
  heightPx,
  minHeightPx,
  maxHeightPx,
  isMobile,
  onResizeHeight,
  onSendMessage,
  onRemoveContext,
  onFocusContextApp,
  inputRef,
}: ChatDockProps) {
  const [draft, setDraft] = useState('');
  const [draggingResize, setDraggingResize] = useState(false);
  const listRef = useRef<HTMLDivElement | null>(null);
  const startYRef = useRef(0);
  const startHRef = useRef(heightPx);

  useEffect(() => {
    const el = listRef.current;
    if (el) {
      el.scrollTop = el.scrollHeight;
    }
  }, [messages.length]);

  useEffect(() => {
    if (!draggingResize) return;
    const handleMove = (e: MouseEvent) => {
      const delta = startYRef.current - e.clientY;
      const next = Math.max(minHeightPx, Math.min(maxHeightPx, startHRef.current + delta));
      onResizeHeight(Math.round(next));
    };
    const handleUp = () => setDraggingResize(false);
    window.addEventListener('mousemove', handleMove);
    window.addEventListener('mouseup', handleUp);
    return () => {
      window.removeEventListener('mousemove', handleMove);
      window.removeEventListener('mouseup', handleUp);
    };
  }, [draggingResize, minHeightPx, maxHeightPx, onResizeHeight]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = draft.trim();
    if (!cleaned) return;
    onSendMessage(cleaned);
    setDraft('');
  };

  const hasCamundaContext = contextItems.some((c) => c.appId === 'camunda');
  const isExpanded = heightPx > minHeightPx + 40;

  return (
    <section
      aria-label="KI-Chat (unten fixiert)"
      data-testid="chat-dock"
      style={{ height: `${heightPx}px` }}
      className="relative flex shrink-0 flex-col border-t border-slate-300 bg-white"
    >
      {/* Top Resize Bar & Header Metadata */}
      <div className="flex h-6 shrink-0 items-center justify-between border-b border-slate-200 bg-slate-50 px-3">
        <div className="flex items-center gap-2 text-[11px]">
          <span className="font-semibold text-slate-800">KI-Chat</span>
          <span className="text-slate-300" aria-hidden="true">·</span>
          <span className="font-mono text-slate-500 tabular-nums">
            Höhe {heightPx} px
          </span>
          {!isMobile && (
            <>
              <span className="text-slate-300" aria-hidden="true">·</span>
              <span className="text-slate-500">Eigener Scrollbereich (immer sichtbar)</span>
            </>
          )}
        </div>

        <div className="flex items-center gap-1.5">
          {!isMobile && (
            <button
              type="button"
              aria-label="Chat-Höhe per Ziehen anpassen"
              title="Ziehen, um Chat-Höhe anzupassen"
              onMouseDown={(e) => {
                startYRef.current = e.clientY;
                startHRef.current = heightPx;
                setDraggingResize(true);
              }}
              className="inline-flex h-5 items-center rounded px-1.5 text-slate-400 hover:bg-slate-200/70 hover:text-slate-700 cursor-ns-resize"
            >
              <GripHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          )}
          <button
            type="button"
            onClick={() => onResizeHeight(isExpanded ? minHeightPx : Math.min(maxHeightPx, minHeightPx + 110))}
            aria-label={isExpanded ? 'Chat kompakt darstellen' : 'Chat-Verlauf vergrößern'}
            className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[11px] font-medium text-slate-600 hover:bg-slate-200/70 hover:text-slate-900"
          >
            {isExpanded ? (
              <>
                <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Kompakt</span>
              </>
            ) : (
              <>
                <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Verlauf</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Active Shared Context Strip (e.g. Camunda DEMO-001) */}
      {contextItems.length > 0 && (
        <div
          className="flex flex-wrap items-center gap-x-3 gap-y-0.5 border-b border-blue-200/80 bg-blue-50/75 px-3 py-1 text-[11px] shrink-0"
          data-testid="chat-active-context"
        >
          <span className="font-semibold text-blue-900">Aktiver Kontext:</span>
          {contextItems.map((item) => (
            <div key={item.id} className="inline-flex items-center gap-2 text-blue-900">
              <button
                type="button"
                onClick={() => onFocusContextApp(item.appId)}
                className="font-mono font-semibold text-blue-700 underline decoration-blue-400 underline-offset-2 hover:text-blue-900"
                title="Zugehörige MCP-App in den Vordergrund holen"
              >
                {item.label}: {item.value}
              </button>
              {!isMobile && (
                <span className="text-[11px] text-slate-600 truncate max-w-[340px]">
                  {item.summary}
                </span>
              )}
              <button
                type="button"
                onClick={() => onRemoveContext(item.id)}
                aria-label={`Kontext ${item.value} entfernen`}
                className="rounded p-0.5 text-slate-500 hover:bg-blue-100 hover:text-slate-900"
              >
                <X className="h-3 w-3" aria-hidden="true" />
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Isolated Scrollable Chat History */}
      <div
        ref={listRef}
        className="min-h-0 flex-1 overflow-y-auto scroll-pane px-3 py-1.5 space-y-1.5"
        aria-live="polite"
      >
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex gap-2 text-xs leading-snug ${
              msg.role === 'user' ? 'justify-end' : 'justify-start'
            }`}
          >
            <div
              className={`max-w-[88%] rounded-md px-2.5 py-1 ${
                msg.role === 'user'
                  ? 'bg-slate-900 text-white'
                  : 'border border-slate-200 bg-slate-50 text-slate-800'
              }`}
            >
              <div className="flex items-center gap-2 text-[10px] opacity-75">
                <span className="font-medium">
                  {msg.role === 'user' ? 'Sie' : 'KI-Assistent'}
                </span>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums">{msg.timestamp}</span>
                {msg.actionNote && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="font-medium text-blue-700">{msg.actionNote}</span>
                  </>
                )}
              </div>
              <p>{msg.text}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Prompt Input & Quick Suggestion */}
      <form
        onSubmit={handleSubmit}
        className="flex shrink-0 items-center gap-2 border-t border-slate-200 bg-slate-50/70 px-3 py-1.5"
      >
        <input
          ref={inputRef}
          type="text"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder="Nachricht eingeben oder „Ich möchte eine Camunda-Prozessinstanz auswählen“..."
          aria-label="Nachricht an den KI-Chat"
          className="min-w-0 flex-1 rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/20"
        />

        {!isMobile && (
          <button
            type="button"
            onClick={() =>
              onSendMessage(
                hasCamundaContext
                  ? 'Analysiere den aktuellen Vorfall für DEMO-001'
                  : CAMUNDA_PROMPT_TEXT
              )
            }
            className="rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] font-medium text-slate-700 hover:border-blue-400 hover:text-blue-700 whitespace-nowrap shrink-0 transition-colors"
            title="Beispielanfrage direkt senden"
          >
            {hasCamundaContext ? 'Vorfall zu DEMO-001 fragen' : 'Camunda-Anfrage senden'}
          </button>
        )}

        <button
          type="submit"
          disabled={!draft.trim()}
          className="inline-flex items-center gap-1.5 rounded-md bg-blue-700 px-3 py-1.5 text-xs font-medium text-white hover:bg-blue-800 disabled:opacity-45 whitespace-nowrap shrink-0 transition-colors"
        >
          <span>Senden</span>
          <CornerDownLeft className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </form>
    </section>
  );
}
