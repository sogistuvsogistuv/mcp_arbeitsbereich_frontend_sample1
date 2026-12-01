import { useEffect, useRef } from 'react';
import { Keyboard, X } from 'lucide-react';
import { getAppDefinition } from '../../logic/workspaceEngine';
import type { AppId, PlacementOption, PlacementTarget } from '../../types/workspace';

interface PlacementModalProps {
  appId: AppId | null;
  options: PlacementOption[];
  variantLabel: string;
  onSelect: (appId: AppId, target: PlacementTarget) => void;
  onClose: () => void;
}

export function PlacementModal({
  appId,
  options,
  variantLabel,
  onSelect,
  onClose,
}: PlacementModalProps) {
  const firstBtnRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (!appId) return;
    firstBtnRef.current?.focus();
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [appId, onClose]);

  if (!appId) return null;
  const appDef = getAppDefinition(appId);

  return (
    <div
      className="absolute inset-0 z-50 flex items-center justify-center bg-slate-900/35 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="placement-dialog-title"
    >
      <div className="w-full max-w-md rounded-lg border border-slate-200 bg-white shadow-xl">
        <div className="flex items-start justify-between gap-3 border-b border-slate-200 px-4 py-3">
          <div>
            <div className="flex items-center gap-1.5 text-[11px] font-medium text-slate-500">
              <Keyboard className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Tastatur-Platzierung · {variantLabel}</span>
            </div>
            <h3 id="placement-dialog-title" className="mt-0.5 text-sm font-semibold text-slate-900">
              Ziel für „{appDef.name}“ wählen
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Platzierungsdialog schließen"
            className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="p-4 space-y-2.5">
          <div className="text-[11px] text-slate-500 font-mono tabular-nums">
            Mindestmaß der App: {appDef.minWidth} × {appDef.minHeight} px
          </div>

          {options.map((opt, idx) => (
            <button
              key={opt.target}
              ref={idx === 0 ? firstBtnRef : undefined}
              type="button"
              disabled={!opt.enabled}
              onClick={() => onSelect(appId, opt.target)}
              className={`w-full rounded-md border p-3 text-left transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                opt.enabled
                  ? 'border-slate-200 bg-white hover:border-blue-500 hover:bg-blue-50/40'
                  : 'border-slate-200 bg-slate-50 opacity-65'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-slate-900">{opt.label}</span>
                {opt.recommended && opt.enabled && (
                  <span className="text-[11px] font-medium text-blue-700">Empfohlen</span>
                )}
              </div>
              <p className="mt-1 text-[11px] leading-relaxed text-slate-600">{opt.description}</p>
              {!opt.enabled && opt.disabledReason && (
                <p className="mt-1 font-mono text-[11px] text-amber-800">
                  Fallback-Grund: {opt.disabledReason}
                </p>
              )}
            </button>
          ))}
        </div>

        <div className="flex items-center justify-between border-t border-slate-200 bg-slate-50 px-4 py-2.5 text-[11px] text-slate-500">
          <span>Enter bestätigt · Esc bricht ab</span>
          <button
            type="button"
            onClick={onClose}
            className="rounded border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100"
          >
            Abbrechen
          </button>
        </div>
      </div>
    </div>
  );
}
