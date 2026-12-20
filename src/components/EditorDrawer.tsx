import { useRef, useState, type ChangeEvent, type DragEvent } from 'react';
import {
  ArrowDown,
  ArrowUp,
  ChevronRight,
  Download,
  ExternalLink,
  GripVertical,
  RotateCcw,
  Upload,
  X,
} from 'lucide-react';
import type { ServiceDetail, SiteContent } from '../types/content';

interface EditorDrawerProps {
  open: boolean;
  onClose: () => void;
  onDoneEditing: () => void;
  content: SiteContent;
  activeIndex: number;
  onSelectSlideIndex: (index: number) => void;
  onOpenServicePage: (slug: string) => void;
  onReorderServices: (fromIndex: number, toIndex: number) => void;
  onUpdateService: (slug: string, patch: Partial<ServiceDetail>) => void;
  onUpdateGlobalField: <K extends keyof Omit<SiteContent, 'services' | 'heroOffsets'>>(
    key: K,
    value: SiteContent[K]
  ) => void;
  autoHeroFontSize: number;
  onResetLayout: () => void;
  onResetAll: () => void;
  onExportJson: () => string;
  onImportJson: (jsonText: string) => { ok: boolean; error?: string };
}

export function EditorDrawer({
  open,
  onClose,
  onDoneEditing,
  content,
  activeIndex,
  onSelectSlideIndex,
  onOpenServicePage,
  onReorderServices,
  onUpdateService,
  onUpdateGlobalField,
  autoHeroFontSize,
  onResetLayout,
  onResetAll,
  onExportJson,
  onImportJson,
}: EditorDrawerProps) {
  const [tab, setTab] = useState<'slides' | 'page'>('slides');
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [overIndex, setOverIndex] = useState<number | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  if (!open) return null;

  const activeService = content.services[activeIndex] ?? content.services[0];

  const showFeedback = (msg: string) => {
    setFeedback(msg);
    window.setTimeout(() => setFeedback(null), 2400);
  };

  const handleDragStart = (index: number, e: DragEvent<HTMLDivElement>) => {
    setDragIndex(index);
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', String(index));
  };

  const handleDragOver = (index: number, e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    if (overIndex !== index) setOverIndex(index);
  };

  const handleDrop = (targetIndex: number, e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    const raw = e.dataTransfer.getData('text/plain');
    const sourceIndex = dragIndex ?? (raw !== '' ? Number(raw) : -1);
    setDragIndex(null);
    setOverIndex(null);
    if (sourceIndex >= 0 && sourceIndex !== targetIndex) {
      onReorderServices(sourceIndex, targetIndex);
      onSelectSlideIndex(targetIndex);
    }
  };

  const handleExport = () => {
    const json = onExportJson();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'toonhub-content.json';
    link.click();
    URL.revokeObjectURL(url);
    showFeedback('Exported toonhub-content.json');
  };

  const handleImportFile = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const result = onImportJson(String(reader.result ?? ''));
      showFeedback(result.ok ? 'Content imported!' : result.error ?? 'Import failed.');
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <aside
      className="fixed top-0 right-0 bottom-0 z-[100] w-full max-w-[360px] bg-white text-[#18181B] shadow-2xl border-l border-black/10 flex flex-col"
      style={{ fontFamily: "'Inter', sans-serif" }}
      onWheel={(e) => e.stopPropagation()}
    >
      {/* Header */}
      <div className="px-5 py-4 border-b border-black/10 flex items-center justify-between">
        <div>
          <h2 className="text-sm font-bold uppercase tracking-wider text-[#18181B]">
            Visual Editor
          </h2>
          <p className="text-xs text-[#71717A] mt-0.5">
            Click any text on the page or drag to reorder. Changes auto-save.
          </p>
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={onDoneEditing}
            className="px-2.5 py-1 rounded-full bg-[#18181B] hover:bg-black text-white text-[11px] font-bold cursor-pointer"
          >
            Done
          </button>
          <button
            type="button"
            onClick={onClose}
            aria-label="Collapse editor drawer"
            title="Collapse panel (keep editing)"
            className="p-1.5 rounded-lg hover:bg-black/5 text-[#52525B] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="px-5 pt-3 pb-0 flex gap-2 border-b border-black/10">
        <button
          type="button"
          onClick={() => setTab('slides')}
          className={`pb-2.5 px-1 text-xs font-bold uppercase tracking-wider border-b-2 transition-colors cursor-pointer ${
            tab === 'slides'
              ? 'border-[#18181B] text-[#18181B]'
              : 'border-transparent text-[#71717A] hover:text-[#18181B]'
          }`}
        >
          Slides &amp; Order
        </button>
        <button
          type="button"
          onClick={() => setTab('page')}
          className={`pb-2.5 px-1 text-xs font-bold uppercase tracking-wider border-b-2 transition-colors cursor-pointer ${
            tab === 'page'
              ? 'border-[#18181B] text-[#18181B]'
              : 'border-transparent text-[#71717A] hover:text-[#18181B]'
          }`}
        >
          Global Text
        </button>
      </div>

      {/* Scrollable body */}
      <div className="flex-1 overflow-y-auto px-5 py-4 space-y-5">
        {tab === 'slides' ? (
          <>
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#71717A] mb-2">
                Drag to Reorder Slides
              </p>
              <div className="space-y-2">
                {content.services.map((svc, idx) => {
                  const isActive = idx === activeIndex;
                  const isOver = overIndex === idx && dragIndex !== idx;
                  return (
                    <div
                      key={svc.slug}
                      draggable
                      onDragStart={(e) => handleDragStart(idx, e)}
                      onDragOver={(e) => handleDragOver(idx, e)}
                      onDragLeave={() => setOverIndex(null)}
                      onDrop={(e) => handleDrop(idx, e)}
                      onDragEnd={() => {
                        setDragIndex(null);
                        setOverIndex(null);
                      }}
                      onClick={() => onSelectSlideIndex(idx)}
                      className={`group flex items-center gap-2.5 p-2 rounded-xl border transition-all cursor-pointer select-none ${
                        isActive
                          ? 'border-[#18181B] bg-[#FAF9F7] shadow-sm'
                          : 'border-black/10 hover:border-black/30 bg-white'
                      } ${isOver ? 'ring-2 ring-blue-500 border-blue-500' : ''} ${
                        dragIndex === idx ? 'opacity-50' : ''
                      }`}
                    >
                      <span
                        className="text-[#A1A1AA] group-hover:text-[#52525B] cursor-grab active:cursor-grabbing shrink-0"
                        title="Drag to reorder"
                      >
                        <GripVertical className="w-4 h-4" />
                      </span>
                      <div
                        className="w-10 h-10 rounded-lg overflow-hidden shrink-0 flex items-end justify-center"
                        style={{ backgroundColor: svc.bg }}
                      >
                        <img
                          src={svc.src}
                          alt={svc.alt}
                          draggable={false}
                          className="w-full h-full object-contain object-bottom"
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-bold text-[#18181B] truncate">
                          {svc.title}
                        </p>
                        <p className="text-[11px] text-[#71717A] truncate">
                          {svc.price}
                        </p>
                      </div>
                      <div className="flex flex-col gap-0.5 shrink-0">
                        <button
                          type="button"
                          disabled={idx === 0}
                          onClick={(e) => {
                            e.stopPropagation();
                            onReorderServices(idx, idx - 1);
                            onSelectSlideIndex(idx - 1);
                          }}
                          aria-label={`Move ${svc.title} up`}
                          className="p-0.5 rounded hover:bg-black/10 disabled:opacity-25 cursor-pointer"
                        >
                          <ArrowUp className="w-3 h-3" />
                        </button>
                        <button
                          type="button"
                          disabled={idx === content.services.length - 1}
                          onClick={(e) => {
                            e.stopPropagation();
                            onReorderServices(idx, idx + 1);
                            onSelectSlideIndex(idx + 1);
                          }}
                          aria-label={`Move ${svc.title} down`}
                          className="p-0.5 rounded hover:bg-black/10 disabled:opacity-25 cursor-pointer"
                        >
                          <ArrowDown className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Active slide quick properties */}
            <div className="border-t border-black/10 pt-4 space-y-3.5">
              <div className="flex items-center justify-between">
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#71717A]">
                  Active Slide Details
                </p>
                <button
                  type="button"
                  onClick={() => onOpenServicePage(activeService.slug)}
                  className="inline-flex items-center gap-1 text-[11px] font-bold text-[#18181B] hover:underline cursor-pointer"
                >
                  <span>Edit Detail Page</span>
                  <ExternalLink className="w-3 h-3" />
                </button>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-[#52525B] mb-1">
                  Title
                </label>
                <input
                  type="text"
                  value={activeService.title}
                  onChange={(e) =>
                    onUpdateService(activeService.slug, { title: e.target.value })
                  }
                  className="w-full px-3 py-1.5 rounded-lg border border-black/15 text-xs bg-[#FAF9F7] focus:outline-none focus:ring-2 focus:ring-black/20"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-[#52525B] mb-1">
                  Carousel Description
                </label>
                <textarea
                  rows={3}
                  value={activeService.description}
                  onChange={(e) =>
                    onUpdateService(activeService.slug, { description: e.target.value })
                  }
                  className="w-full px-3 py-1.5 rounded-lg border border-black/15 text-xs bg-[#FAF9F7] focus:outline-none focus:ring-2 focus:ring-black/20 resize-y"
                />
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-[11px] font-semibold text-[#52525B] mb-1">
                    Price
                  </label>
                  <input
                    type="text"
                    value={activeService.price}
                    onChange={(e) =>
                      onUpdateService(activeService.slug, { price: e.target.value })
                    }
                    className="w-full px-3 py-1.5 rounded-lg border border-black/15 text-xs bg-[#FAF9F7] focus:outline-none focus:ring-2 focus:ring-black/20"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-[#52525B] mb-1">
                    Turnaround
                  </label>
                  <input
                    type="text"
                    value={activeService.turnaround}
                    onChange={(e) =>
                      onUpdateService(activeService.slug, { turnaround: e.target.value })
                    }
                    className="w-full px-3 py-1.5 rounded-lg border border-black/15 text-xs bg-[#FAF9F7] focus:outline-none focus:ring-2 focus:ring-black/20"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-[11px] font-semibold text-[#52525B]">
                    Portrait Size
                  </label>
                  <span className="text-[11px] font-mono text-[#71717A]">
                    {Math.round((activeService.imageScale ?? 1) * 100)}%
                  </span>
                </div>
                <input
                  type="range"
                  min="0.55"
                  max="1.5"
                  step="0.02"
                  value={activeService.imageScale ?? 1}
                  onChange={(e) =>
                    onUpdateService(activeService.slug, {
                      imageScale: Number(e.target.value),
                    })
                  }
                  className="w-full accent-[#18181B] cursor-pointer"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-[#52525B] mb-1">
                  Detail Page Background Word
                </label>
                <input
                  type="text"
                  value={activeService.ghostWord}
                  onChange={(e) =>
                    onUpdateService(activeService.slug, { ghostWord: e.target.value })
                  }
                  className="w-full px-3 py-1.5 rounded-lg border border-black/15 text-xs bg-[#FAF9F7] focus:outline-none focus:ring-2 focus:ring-black/20"
                />
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-[11px] font-semibold text-[#52525B] mb-1">
                    Background Color
                  </label>
                  <div className="flex items-center gap-2 border border-black/15 rounded-lg px-2 py-1 bg-[#FAF9F7]">
                    <input
                      type="color"
                      value={activeService.bg}
                      onChange={(e) =>
                        onUpdateService(activeService.slug, { bg: e.target.value })
                      }
                      className="w-6 h-6 rounded border-0 cursor-pointer bg-transparent p-0"
                    />
                    <span className="text-[11px] font-mono text-[#3F3F46] uppercase">
                      {activeService.bg}
                    </span>
                  </div>
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-[#52525B] mb-1">
                    Studio Glow
                  </label>
                  <div className="flex items-center gap-2 border border-black/15 rounded-lg px-2 py-1 bg-[#FAF9F7]">
                    <input
                      type="color"
                      value={activeService.panel}
                      onChange={(e) =>
                        onUpdateService(activeService.slug, { panel: e.target.value })
                      }
                      className="w-6 h-6 rounded border-0 cursor-pointer bg-transparent p-0"
                    />
                    <span className="text-[11px] font-mono text-[#3F3F46] uppercase">
                      {activeService.panel}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </>
        ) : (
          <div className="space-y-3.5">
            <p className="text-[11px] text-[#71717A]">
              Update shared headings and labels shown across the showcase and service pages.
            </p>
            <div className="p-3 rounded-xl border border-black/10 bg-[#FAF9F7] space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-[11px] font-bold text-[#18181B]">
                  Hero Headline Size
                </label>
                <div className="flex items-center gap-2">
                  <span className="text-[11px] font-mono text-[#52525B]">
                    {Math.round(content.heroGhostFontSize ?? autoHeroFontSize)}px
                  </span>
                  {content.heroGhostFontSize != null && (
                    <button
                      type="button"
                      onClick={() => onUpdateGlobalField('heroGhostFontSize', null)}
                      className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-black/10 hover:bg-black/20 text-[#18181B] cursor-pointer"
                    >
                      Auto
                    </button>
                  )}
                </div>
              </div>
              <input
                type="range"
                min="28"
                max="380"
                step="2"
                value={Math.round(content.heroGhostFontSize ?? autoHeroFontSize)}
                onChange={(e) =>
                  onUpdateGlobalField('heroGhostFontSize', Number(e.target.value))
                }
                className="w-full accent-[#18181B] cursor-pointer"
              />
            </div>
            {(
              [
                ['brandName', 'Brand Label'],
                ['heroGhostText', 'Hero Background Text'],
                ['discoverLabel', 'Discover Button Text'],
                ['backLabel', 'Back Button Text'],
                ['startOrderLabel', 'Order CTA Text'],
                ['includedHeading', "What's Included Heading"],
                ['howItWorksHeading', 'How It Works Heading'],
                ['perfectForHeading', 'Perfect For Heading'],
                ['exploreHeading', 'Explore Heading'],
                ['footerTagline', 'Footer Tagline'],
              ] as const
            ).map(([key, label]) => (
              <div key={key}>
                <label className="block text-[11px] font-semibold text-[#52525B] mb-1">
                  {label}
                </label>
                <input
                  type="text"
                  value={content[key]}
                  onChange={(e) => onUpdateGlobalField(key, e.target.value)}
                  className="w-full px-3 py-1.5 rounded-lg border border-black/15 text-xs bg-[#FAF9F7] focus:outline-none focus:ring-2 focus:ring-black/20"
                />
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Footer actions */}
      <div className="px-5 py-3.5 border-t border-black/10 bg-[#FAF9F7] space-y-2.5">
        {feedback && (
          <div className="text-xs font-semibold text-emerald-700 flex items-center gap-1">
            <ChevronRight className="w-3.5 h-3.5" />
            <span>{feedback}</span>
          </div>
        )}
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => {
              onResetLayout();
              showFeedback('Hero positions reset.');
            }}
            className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg border border-black/15 bg-white hover:bg-black/5 text-xs font-semibold text-[#18181B] cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Layout</span>
          </button>
          <button
            type="button"
            onClick={() => {
              onResetAll();
              showFeedback('Restored default content.');
            }}
            className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg border border-red-200 bg-white hover:bg-red-50 text-xs font-semibold text-red-700 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset All</span>
          </button>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={handleExport}
            className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-[#18181B] hover:bg-black text-xs font-semibold text-white cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export JSON</span>
          </button>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg border border-black/15 bg-white hover:bg-black/5 text-xs font-semibold text-[#18181B] cursor-pointer"
          >
            <Upload className="w-3.5 h-3.5" />
            <span>Import JSON</span>
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json"
            onChange={handleImportFile}
            className="hidden"
          />
        </div>
      </div>
    </aside>
  );
}
