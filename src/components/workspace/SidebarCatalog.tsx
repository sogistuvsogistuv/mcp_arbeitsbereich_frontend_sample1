import {
  FileJson,
  GripVertical,
  PanelLeftClose,
  PanelLeftOpen,
  Plus,
  ScrollText,
  Workflow,
  X,
} from 'lucide-react';
import { MCP_APP_CATALOG } from '../../data/mockData';
import type { AppId, McpAppDefinition } from '../../types/workspace';

interface SidebarCatalogProps {
  openApps: AppId[];
  activeAppId: AppId | null;
  collapsed: boolean;
  isMobile: boolean;
  mobileOpen: boolean;
  widthPx: number;
  onToggleCollapse: () => void;
  onCloseMobile: () => void;
  onQuickAddOrFocus: (appId: AppId) => void;
  onOpenPlacementChooser: (appId: AppId) => void;
  onDragStartApp: (appId: AppId) => void;
  onDragEndApp: () => void;
  firstCatalogBtnRef: React.RefObject<HTMLButtonElement | null>;
}

function AppIcon({ appId, className }: { appId: AppId; className?: string }) {
  switch (appId) {
    case 'camunda':
      return <Workflow className={className} aria-hidden="true" />;
    case 'logs':
      return <ScrollText className={className} aria-hidden="true" />;
    case 'inspector':
      return <FileJson className={className} aria-hidden="true" />;
  }
}

export function SidebarCatalog({
  openApps,
  activeAppId,
  collapsed,
  isMobile,
  mobileOpen,
  widthPx,
  onToggleCollapse,
  onCloseMobile,
  onQuickAddOrFocus,
  onOpenPlacementChooser,
  onDragStartApp,
  onDragEndApp,
  firstCatalogBtnRef,
}: SidebarCatalogProps) {
  const renderCatalogCard = (app: McpAppDefinition, index: number) => {
    const isOpen = openApps.includes(app.id);
    const isActive = activeAppId === app.id;

    return (
      <div
        key={app.id}
        draggable={!isMobile}
        onDragStart={(e) => {
          e.dataTransfer.setData('text/plain', app.id);
          e.dataTransfer.effectAllowed = 'copyMove';
          onDragStartApp(app.id);
        }}
        onDragEnd={onDragEndApp}
        className={`rounded-md border p-2.5 transition-colors ${
          isActive
            ? 'border-blue-300 bg-blue-50/50'
            : 'border-slate-200 bg-white hover:border-slate-300'
        }`}
      >
        <div className="flex items-start justify-between gap-1.5">
          <div className="flex min-w-0 items-center gap-2">
            <AppIcon appId={app.id} className="h-4 w-4 shrink-0 text-slate-700" />
            <div className="min-w-0">
              <div className="truncate text-xs font-semibold text-slate-900">{app.name}</div>
              <div className="text-[11px] text-slate-500">
                {app.sizeClass} · <span className="font-mono tabular-nums">{app.minWidth}×{app.minHeight}</span>
              </div>
            </div>
          </div>
          {!isMobile && (
            <span
              className="mt-0.5 text-slate-400 cursor-grab active:cursor-grabbing"
              title="Auf Arbeitsfläche ziehen, um Platzierungsziele einzublenden"
              aria-hidden="true"
            >
              <GripVertical className="h-3.5 w-3.5" />
            </span>
          )}
        </div>

        <p className="mt-1.5 text-[11px] leading-snug text-slate-600">{app.description}</p>

        <div className="mt-2 flex items-center gap-1.5">
          <button
            ref={index === 0 ? firstCatalogBtnRef : undefined}
            type="button"
            onClick={() => {
              onQuickAddOrFocus(app.id);
              if (isMobile) onCloseMobile();
            }}
            className={`inline-flex flex-1 items-center justify-center gap-1 rounded px-2 py-1 text-[11px] font-medium whitespace-nowrap transition-colors ${
              isOpen
                ? 'border border-slate-200 bg-slate-50 text-slate-800 hover:bg-slate-100'
                : 'bg-slate-900 text-white hover:bg-slate-800'
            }`}
          >
            {!isOpen && <Plus className="h-3 w-3" aria-hidden="true" />}
            <span>{isOpen ? 'Fokussieren' : 'App hinzufügen'}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              onOpenPlacementChooser(app.id);
              if (isMobile) onCloseMobile();
            }}
            aria-label={`Platzierung für ${app.name} per Tastatur wählen`}
            title="Platzierung wählen (Tastatur-Äquivalent zu Drag-and-drop)"
            className="rounded border border-slate-200 bg-white px-2 py-1 text-[11px] font-medium text-slate-600 hover:border-blue-400 hover:text-blue-700 whitespace-nowrap"
          >
            Ziel…
          </button>
        </div>
      </div>
    );
  };

  if (isMobile) {
    if (!mobileOpen) return null;
    return (
      <div className="absolute inset-0 z-40 flex bg-slate-900/35" role="dialog" aria-label="App-Katalog">
        <aside className="flex h-full w-[280px] max-w-[85%] flex-col border-r border-slate-200 bg-[#F8F9FB] shadow-lg">
          <div className="flex items-center justify-between border-b border-slate-200 px-3 py-2.5">
            <span className="text-xs font-semibold text-slate-900">App-Katalog</span>
            <button
              type="button"
              onClick={onCloseMobile}
              aria-label="App-Katalog schließen"
              className="rounded p-1 text-slate-500 hover:bg-slate-200/70 hover:text-slate-900"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
          <div className="flex-1 overflow-y-auto scroll-pane p-2.5 space-y-2">
            {MCP_APP_CATALOG.map((app, idx) => renderCatalogCard(app, idx))}
          </div>
        </aside>
        <button
          type="button"
          aria-label="Hintergrund schließen"
          className="flex-1"
          onClick={onCloseMobile}
        />
      </div>
    );
  }

  return (
    <aside
      aria-label="App-Katalog in der Sidebar"
      data-testid="sidebar-catalog"
      style={{ width: `${widthPx}px` }}
      className="flex shrink-0 flex-col border-r border-slate-200 bg-[#F8F9FB]"
    >
      <div className="flex h-10 shrink-0 items-center justify-between border-b border-slate-200 px-2.5">
        {!collapsed && (
          <span className="text-xs font-semibold text-slate-800 whitespace-nowrap">
            App-Katalog
          </span>
        )}
        <button
          type="button"
          onClick={onToggleCollapse}
          aria-label={collapsed ? 'App-Katalog erweitern' : 'App-Katalog einklappen'}
          title={collapsed ? 'Sidebar erweitern' : 'Sidebar auf Schmal-Leiste einklappen'}
          className="ml-auto rounded p-1 text-slate-500 hover:bg-slate-200/70 hover:text-slate-900"
        >
          {collapsed ? (
            <PanelLeftOpen className="h-4 w-4" aria-hidden="true" />
          ) : (
            <PanelLeftClose className="h-4 w-4" aria-hidden="true" />
          )}
        </button>
      </div>

      {collapsed ? (
        <div className="flex flex-1 flex-col items-center gap-2 py-2.5">
          {MCP_APP_CATALOG.map((app) => {
            const isOpen = openApps.includes(app.id);
            return (
              <button
                key={app.id}
                type="button"
                onClick={() => onQuickAddOrFocus(app.id)}
                aria-label={`${app.name} ${isOpen ? 'fokussieren' : 'hinzufügen'}`}
                title={`${app.name} (${app.minWidth}×${app.minHeight} px)`}
                className={`flex h-9 w-9 items-center justify-center rounded-md border transition-colors ${
                  activeAppId === app.id
                    ? 'border-blue-600 bg-blue-50 text-blue-700'
                    : isOpen
                      ? 'border-slate-300 bg-white text-slate-800'
                      : 'border-transparent text-slate-600 hover:border-slate-200 hover:bg-white'
                }`}
              >
                <AppIcon appId={app.id} className="h-4 w-4" />
              </button>
            );
          })}
        </div>
      ) : (
        <>
          <div className="min-h-0 flex-1 overflow-y-auto scroll-pane p-2.5 space-y-2">
            {MCP_APP_CATALOG.map((app, idx) => renderCatalogCard(app, idx))}
          </div>
          <div className="border-t border-slate-200 px-3 py-2 text-[11px] leading-snug text-slate-500">
            Ziehen Sie eine App auf die Bühne oder nutzen Sie <span className="font-mono text-slate-700">Ziel…</span> per Tastatur.
          </div>
        </>
      )}
    </aside>
  );
}
