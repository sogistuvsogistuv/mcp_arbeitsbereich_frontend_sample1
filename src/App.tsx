/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { ComparisonView } from './components/comparison/ComparisonView';
import { WireframesView } from './components/wireframes/WireframesView';
import { InteractivePrototypeView } from './components/workspace/InteractivePrototypeView';
import type {
  LayoutVariantId,
  MainSectionTab,
  ViewportPresetId,
} from './types/workspace';

const NAV_ITEMS: Array<{ id: MainSectionTab; label: string }> = [
  { id: 'prototype', label: 'Interaktiver Prototyp' },
  { id: 'wireframes', label: 'Wireframes & Regeln' },
  { id: 'comparison', label: 'Vergleich & Empfehlung' },
];

export default function App() {
  const [activeSection, setActiveSection] = useState<MainSectionTab>('prototype');
  const [variant, setVariant] = useState<LayoutVariantId>('A');
  const [viewportId, setViewportId] = useState<ViewportPresetId>('1440x900');
  const [resetSignal, setResetSignal] = useState<number>(0);

  const handleOpenInPrototype = (nextVariant: LayoutVariantId, nextViewport: ViewportPresetId) => {
    setVariant(nextVariant);
    setViewportId(nextViewport);
    setActiveSection('prototype');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F6F7F9] text-slate-900">
      {/* Strict 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-40 border-b border-slate-200 bg-white">
        <div className="mx-auto flex h-14 max-w-[1440px] items-center justify-between gap-8 px-4 lg:px-6">
          {/* Zone 1: Single-line Brand Wordmark */}
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              setActiveSection('prototype');
            }}
            className="text-sm font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
          >
            MCP-Arbeitsbereich · Prototyp-Studie
          </a>

          {/* Zone 2: Clean Single-Line Navigation Links */}
          <nav className="flex items-center gap-6 overflow-x-auto" aria-label="Hauptnavigation">
            {NAV_ITEMS.map((item) => {
              const active = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveSection(item.id)}
                  aria-current={active ? 'page' : undefined}
                  className={`relative py-4 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                    active
                      ? 'text-blue-700 font-semibold'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {item.label}
                  {active && (
                    <span
                      className="absolute inset-x-0 bottom-0 h-0.5 bg-blue-700"
                      aria-hidden="true"
                    />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Single Primary Action */}
          <div className="shrink-0">
            {activeSection === 'prototype' ? (
              <button
                type="button"
                onClick={() => setResetSignal((n) => n + 1)}
                className="rounded-md bg-slate-900 px-3.5 py-2 text-xs font-medium text-white hover:bg-slate-800 whitespace-nowrap shrink-0 transition-colors"
              >
                Szenario zurücksetzen
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setActiveSection('prototype')}
                className="rounded-md bg-blue-700 px-3.5 py-2 text-xs font-medium text-white hover:bg-blue-800 whitespace-nowrap shrink-0 transition-colors"
              >
                Prototyp öffnen
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main id="top" className="flex-1">
        {activeSection === 'prototype' && (
          <InteractivePrototypeView
            variant={variant}
            onSelectVariant={setVariant}
            viewportId={viewportId}
            onSelectViewport={setViewportId}
            resetSignal={resetSignal}
          />
        )}

        {activeSection === 'wireframes' && (
          <WireframesView onOpenInPrototype={handleOpenInPrototype} />
        )}

        {activeSection === 'comparison' && (
          <ComparisonView onOpenInPrototype={handleOpenInPrototype} />
        )}
      </main>
    </div>
  );
}
