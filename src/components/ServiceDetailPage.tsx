import { useState, type DragEvent, type FormEvent } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Clock,
  GripVertical,
  Package,
  Plus,
  Sparkles,
  Trash2,
} from 'lucide-react';
import type { ServiceListKey } from '../hooks/useSiteContent';
import type { ServiceDetail, SiteContent } from '../types/content';
import { InlineEditableText } from './InlineEditableText';
import { ResizableImageFrame } from './ResizableImageFrame';

interface ServiceDetailPageProps {
  service: ServiceDetail;
  content: SiteContent;
  editMode: boolean;
  onBack: () => void;
  onSelectService: (slug: string) => void;
  onUpdateService: (slug: string, patch: Partial<ServiceDetail>) => void;
  onUpdateGlobalField: <K extends keyof Omit<SiteContent, 'services' | 'heroOffsets'>>(
    key: K,
    value: SiteContent[K]
  ) => void;
  onReorderList: (slug: string, field: ServiceListKey, from: number, to: number) => void;
  onUpdateListItem: (
    slug: string,
    field: ServiceListKey,
    index: number,
    patch: Record<string, string>
  ) => void;
  onAddListItem: (slug: string, field: ServiceListKey) => void;
  onRemoveListItem: (slug: string, field: ServiceListKey, index: number) => void;
}

interface DragState {
  field: ServiceListKey;
  index: number;
}

export function ServiceDetailPage({
  service,
  content,
  editMode,
  onBack,
  onSelectService,
  onUpdateService,
  onUpdateGlobalField,
  onReorderList,
  onUpdateListItem,
  onAddListItem,
  onRemoveListItem,
}: ServiceDetailPageProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [format, setFormat] = useState<'digital' | 'figurine'>('figurine');
  const [notes, setNotes] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [dragState, setDragState] = useState<DragState | null>(null);
  const [overState, setOverState] = useState<DragState | null>(null);

  const otherServices = content.services.filter((item) => item.slug !== service.slug);

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) return;
    setSubmitted(true);
  };

  const resetForm = () => {
    setSubmitted(false);
    setName('');
    setEmail('');
    setNotes('');
  };

  const makeDragHandlers = (field: ServiceListKey, index: number) => ({
    draggable: editMode,
    onDragStart: (e: DragEvent<HTMLElement>) => {
      if (!editMode) return;
      setDragState({ field, index });
      e.dataTransfer.effectAllowed = 'move';
      e.dataTransfer.setData('text/plain', `${field}:${index}`);
    },
    onDragOver: (e: DragEvent<HTMLElement>) => {
      if (!editMode || !dragState || dragState.field !== field) return;
      e.preventDefault();
      e.dataTransfer.dropEffect = 'move';
      if (overState?.field !== field || overState?.index !== index) {
        setOverState({ field, index });
      }
    },
    onDragLeave: () => {
      setOverState((prev) => (prev?.field === field && prev?.index === index ? null : prev));
    },
    onDrop: (e: DragEvent<HTMLElement>) => {
      if (!editMode) return;
      e.preventDefault();
      let source = dragState;
      if (!source) {
        const raw = e.dataTransfer.getData('text/plain');
        const [f, idxStr] = raw.split(':');
        if (f === field) source = { field, index: Number(idxStr) };
      }
      setDragState(null);
      setOverState(null);
      if (source && source.field === field && source.index !== index) {
        onReorderList(service.slug, field, source.index, index);
      }
    },
    onDragEnd: () => {
      setDragState(null);
      setOverState(null);
    },
  });

  const isOver = (field: ServiceListKey, index: number) =>
    overState?.field === field &&
    overState?.index === index &&
    (dragState?.field !== field || dragState?.index !== index);

  return (
    <div
      className="min-h-screen w-full bg-[#FAF9F7] text-[#18181B]"
      style={{ fontFamily: "'Inter', sans-serif" }}
    >
      {/* Colored Hero Section — matches the clicked carousel slide seamlessly */}
      <section
        className="relative w-full overflow-hidden"
        style={{ backgroundColor: service.bg }}
      >
        {/* Subtle studio glow */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background: `radial-gradient(circle at 72% 55%, ${service.panel} 0%, transparent 60%)`,
            opacity: 0.72,
          }}
          aria-hidden="true"
        />

        {/* Film grain */}
        <div
          className="grain-overlay absolute inset-0 pointer-events-none opacity-35"
          aria-hidden="true"
        />

        {/* Contrast wash at bottom */}
        <div
          className="absolute inset-x-0 bottom-0 h-[38%] pointer-events-none"
          style={{
            background:
              'linear-gradient(to top, rgba(0, 0, 0, 0.28) 0%, rgba(0, 0, 0, 0.08) 55%, transparent 100%)',
          }}
          aria-hidden="true"
        />

        {/* Top navigation */}
        <header className="relative z-20 max-w-7xl mx-auto px-5 sm:px-10 lg:px-16 pt-6 pb-4 flex items-center justify-between pr-36 sm:pr-44">
          <button
            type="button"
            onClick={onBack}
            className="hero-text-shadow inline-flex items-center gap-2.5 text-sm font-semibold text-white cursor-pointer bg-black/15 hover:bg-black/25 border border-white/50 rounded-full px-4 py-2 transition-colors backdrop-blur-[2px]"
          >
            <ArrowLeft className="w-4 h-4 shrink-0" strokeWidth={2.5} />
            <InlineEditableText
              value={content.backLabel}
              onChange={(val) => onUpdateGlobalField('backLabel', val)}
              editMode={editMode}
              ariaLabel="Back button label"
            />
          </button>

          <InlineEditableText
            value={content.brandName}
            onChange={(val) => onUpdateGlobalField('brandName', val)}
            editMode={editMode}
            className="hero-text-shadow text-xs sm:text-sm font-bold uppercase text-white"
            style={{ letterSpacing: '0.18em' }}
            ariaLabel="Brand name"
          />
        </header>

        {/* Hero grid */}
        <div className="relative z-10 max-w-7xl mx-auto px-5 sm:px-10 lg:px-16 pt-8 pb-0 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-end min-h-[540px] lg:min-h-[600px]">
          {/* Giant ghost word behind the cutout */}
          <div
            className="absolute inset-x-0 flex items-center justify-center lg:justify-end lg:pr-8 pointer-events-none select-none overflow-hidden"
            style={{ top: '12%', zIndex: 0 }}
            aria-hidden="true"
          >
            <InlineEditableText
              value={service.ghostWord}
              onChange={(val) => onUpdateService(service.slug, { ghostWord: val })}
              editMode={editMode}
              className="font-display uppercase text-white whitespace-nowrap"
              style={{
                fontSize: 'clamp(100px, 22vw, 290px)',
                lineHeight: 0.9,
                letterSpacing: '-0.02em',
                opacity: 0.22,
              }}
              ariaLabel="Service background word"
            />
          </div>

          {/* Left copy column */}
          <div className="relative z-10 lg:col-span-6 pb-8 lg:pb-16 copy-animate">
            <InlineEditableText
              as="h1"
              value={service.title}
              onChange={(val) => onUpdateService(service.slug, { title: val })}
              editMode={editMode}
              className="hero-text-shadow-lg font-display uppercase text-white mb-4"
              style={{
                fontSize: 'clamp(44px, 7vw, 88px)',
                lineHeight: 0.95,
                letterSpacing: '-0.01em',
              }}
              ariaLabel="Service title"
            />

            <InlineEditableText
              as="p"
              multiline
              value={service.tagline}
              onChange={(val) => onUpdateService(service.slug, { tagline: val })}
              editMode={editMode}
              className="hero-text-shadow text-lg sm:text-xl font-semibold text-white mb-4 leading-snug max-w-xl"
              ariaLabel="Service tagline"
            />

            <InlineEditableText
              as="p"
              multiline
              value={service.heroSummary}
              onChange={(val) => onUpdateService(service.slug, { heroSummary: val })}
              editMode={editMode}
              className="hero-text-shadow text-[15px] sm:text-base font-medium text-white/95 leading-relaxed mb-8 max-w-lg"
              ariaLabel="Service summary"
            />

            <div className="flex flex-wrap items-center gap-6 mb-8 text-white hero-text-shadow">
              <div className="flex items-center gap-2 text-sm sm:text-base font-semibold">
                <Sparkles className="w-4 h-4 shrink-0" strokeWidth={2.25} />
                <InlineEditableText
                  value={service.price}
                  onChange={(val) => onUpdateService(service.slug, { price: val })}
                  editMode={editMode}
                  ariaLabel="Service price"
                />
              </div>
              <div className="flex items-center gap-2 text-sm sm:text-base font-semibold">
                <Clock className="w-4 h-4 shrink-0" strokeWidth={2.25} />
                <InlineEditableText
                  value={service.turnaround}
                  onChange={(val) => onUpdateService(service.slug, { turnaround: val })}
                  editMode={editMode}
                  ariaLabel="Service turnaround"
                />
              </div>
            </div>

            <button
              type="button"
              onClick={() =>
                !editMode &&
                document.getElementById('inquire')?.scrollIntoView({ behavior: 'smooth' })
              }
              className="inline-flex items-center gap-2.5 px-7 py-3.5 rounded-full bg-white text-[#18181B] font-bold text-sm sm:text-base shadow-lg hover:scale-[1.02] active:scale-[0.98] transition-transform cursor-pointer"
            >
              <InlineEditableText
                value={content.startOrderLabel}
                onChange={(val) => onUpdateGlobalField('startOrderLabel', val)}
                editMode={editMode}
                className="editable-dark"
                ariaLabel="Order button text"
              />
              <ArrowRight className="w-4 h-4 shrink-0" strokeWidth={2.5} />
            </button>
          </div>

          {/* Right cutout portrait column */}
          <div className="relative z-10 lg:col-span-6 flex items-end justify-center lg:justify-end">
            <div className="w-full max-w-[440px] lg:max-w-[540px] aspect-square">
              <ResizableImageFrame
                editMode={editMode}
                scale={service.imageScale ?? 1}
                onChangeScale={(nextScale) =>
                  onUpdateService(service.slug, { imageScale: nextScale })
                }
                label={service.title}
              >
                <img
                  src={service.src}
                  alt={service.alt}
                  draggable={false}
                  className="cutout-fade-center w-full h-full object-contain object-bottom block select-none"
                />
              </ResizableImageFrame>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-5 sm:px-10 lg:px-16">
        {/* What's Included (Drag-and-drop reorderable in Edit Mode) */}
        <section className="py-16 sm:py-24 border-b border-black/10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12">
            <div className="lg:col-span-4">
              <InlineEditableText
                as="h2"
                value={content.includedHeading}
                onChange={(val) => onUpdateGlobalField('includedHeading', val)}
                editMode={editMode}
                className="font-display uppercase text-[#18181B] mb-3 editable-dark"
                style={{ fontSize: 'clamp(32px, 4vw, 48px)', lineHeight: 1 }}
                ariaLabel="Included heading"
              />
              <InlineEditableText
                as="p"
                multiline
                value={content.includedIntro}
                onChange={(val) => onUpdateGlobalField('includedIntro', val)}
                editMode={editMode}
                className="text-base text-[#52525B] leading-relaxed max-w-sm editable-dark"
                ariaLabel="Included intro"
              />
              {editMode && (
                <button
                  type="button"
                  onClick={() => onAddListItem(service.slug, 'deliverables')}
                  className="mt-5 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-black/20 bg-white hover:bg-black/5 text-xs font-bold text-[#18181B] cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Feature</span>
                </button>
              )}
            </div>

            <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-x-10 gap-y-8">
              {service.deliverables.map((item, idx) => (
                <div
                  key={`${idx}-${item.label}`}
                  {...makeDragHandlers('deliverables', idx)}
                  className={`flex gap-3.5 rounded-xl transition-all ${
                    editMode
                      ? 'p-3 -m-3 bg-white/80 border border-dashed border-black/20 cursor-grab active:cursor-grabbing'
                      : ''
                  } ${isOver('deliverables', idx) ? 'ring-2 ring-blue-500 border-blue-500' : ''}`}
                >
                  {editMode && (
                    <span className="text-[#A1A1AA] mt-1 shrink-0" title="Drag to reorder">
                      <GripVertical className="w-4 h-4" />
                    </span>
                  )}
                  <div
                    className="w-7 h-7 rounded-full flex items-center justify-center shrink-0 mt-0.5 text-white"
                    style={{ backgroundColor: service.accentDark }}
                  >
                    <Check className="w-4 h-4" strokeWidth={2.75} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <InlineEditableText
                        as="h3"
                        value={item.label}
                        onChange={(val) =>
                          onUpdateListItem(service.slug, 'deliverables', idx, { label: val })
                        }
                        editMode={editMode}
                        className="text-base font-bold text-[#18181B] mb-1 editable-dark"
                        ariaLabel="Feature title"
                      />
                      {editMode && service.deliverables.length > 1 && (
                        <button
                          type="button"
                          onClick={() => onRemoveListItem(service.slug, 'deliverables', idx)}
                          aria-label="Remove feature"
                          className="p-1 text-red-500 hover:bg-red-50 rounded cursor-pointer shrink-0"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                    <InlineEditableText
                      as="p"
                      multiline
                      value={item.detail}
                      onChange={(val) =>
                        onUpdateListItem(service.slug, 'deliverables', idx, { detail: val })
                      }
                      editMode={editMode}
                      className="text-sm sm:text-[15px] text-[#52525B] leading-relaxed editable-dark"
                      ariaLabel="Feature detail"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* How It Works (Drag-and-drop reorderable in Edit Mode; numbers auto-renumber!) */}
        <section className="py-16 sm:py-24 border-b border-black/10">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-10 sm:mb-14">
            <InlineEditableText
              as="h2"
              value={content.howItWorksHeading}
              onChange={(val) => onUpdateGlobalField('howItWorksHeading', val)}
              editMode={editMode}
              className="font-display uppercase text-[#18181B] editable-dark"
              style={{ fontSize: 'clamp(32px, 4vw, 48px)', lineHeight: 1 }}
              ariaLabel="How it works heading"
            />
            {editMode && (
              <button
                type="button"
                onClick={() => onAddListItem(service.slug, 'steps')}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-black/20 bg-white hover:bg-black/5 text-xs font-bold text-[#18181B] cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Step</span>
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-10 md:gap-12">
            {service.steps.map((step, idx) => (
              <div
                key={`${step.number}-${idx}`}
                {...makeDragHandlers('steps', idx)}
                className={`border-t-2 border-black/15 pt-5 transition-all ${
                  editMode
                    ? 'p-4 rounded-xl bg-white/80 border border-dashed border-black/20 border-t-2 cursor-grab active:cursor-grabbing'
                    : ''
                } ${isOver('steps', idx) ? 'ring-2 ring-blue-500 border-blue-500' : ''}`}
              >
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    {editMode && (
                      <GripVertical className="w-4 h-4 text-[#A1A1AA]" />
                    )}
                    <span
                      className="font-display block"
                      style={{
                        fontSize: '42px',
                        lineHeight: 1,
                        color: service.accentDark,
                      }}
                    >
                      {step.number}
                    </span>
                  </div>
                  {editMode && service.steps.length > 1 && (
                    <button
                      type="button"
                      onClick={() => onRemoveListItem(service.slug, 'steps', idx)}
                      aria-label="Remove step"
                      className="p-1 text-red-500 hover:bg-red-50 rounded cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
                <InlineEditableText
                  as="h3"
                  value={step.title}
                  onChange={(val) =>
                    onUpdateListItem(service.slug, 'steps', idx, { title: val })
                  }
                  editMode={editMode}
                  className="text-lg font-bold text-[#18181B] mb-2 editable-dark"
                  ariaLabel="Step title"
                />
                <InlineEditableText
                  as="p"
                  multiline
                  value={step.detail}
                  onChange={(val) =>
                    onUpdateListItem(service.slug, 'steps', idx, { detail: val })
                  }
                  editMode={editMode}
                  className="text-sm sm:text-[15px] text-[#52525B] leading-relaxed editable-dark"
                  ariaLabel="Step detail"
                />
              </div>
            ))}
          </div>
        </section>

        {/* Ideal For (Drag-and-drop reorderable in Edit Mode) */}
        <section className="py-16 sm:py-24 border-b border-black/10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12">
            <div className="lg:col-span-4">
              <InlineEditableText
                as="h2"
                value={content.perfectForHeading}
                onChange={(val) => onUpdateGlobalField('perfectForHeading', val)}
                editMode={editMode}
                className="font-display uppercase text-[#18181B] mb-3 editable-dark"
                style={{ fontSize: 'clamp(32px, 4vw, 48px)', lineHeight: 1 }}
                ariaLabel="Perfect for heading"
              />
              <InlineEditableText
                as="p"
                multiline
                value={content.perfectForIntro}
                onChange={(val) => onUpdateGlobalField('perfectForIntro', val)}
                editMode={editMode}
                className="text-base text-[#52525B] leading-relaxed max-w-sm editable-dark"
                ariaLabel="Perfect for intro"
              />
              {editMode && (
                <button
                  type="button"
                  onClick={() => onAddListItem(service.slug, 'idealFor')}
                  className="mt-5 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-black/20 bg-white hover:bg-black/5 text-xs font-bold text-[#18181B] cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Occasion</span>
                </button>
              )}
            </div>

            <div className="lg:col-span-8 divide-y divide-black/10">
              {service.idealFor.map((item, idx) => (
                <div
                  key={`${idx}-${item.title}`}
                  {...makeDragHandlers('idealFor', idx)}
                  className={`py-5 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-baseline gap-2 sm:gap-8 transition-all ${
                    editMode
                      ? 'px-3 py-4 my-2 rounded-xl bg-white/80 border border-dashed border-black/20 cursor-grab active:cursor-grabbing'
                      : ''
                  } ${isOver('idealFor', idx) ? 'ring-2 ring-blue-500 border-blue-500' : ''}`}
                >
                  <div className="flex items-center gap-2 sm:w-56 shrink-0">
                    {editMode && <GripVertical className="w-4 h-4 text-[#A1A1AA]" />}
                    <InlineEditableText
                      as="h3"
                      value={item.title}
                      onChange={(val) =>
                        onUpdateListItem(service.slug, 'idealFor', idx, { title: val })
                      }
                      editMode={editMode}
                      className="text-base sm:text-lg font-bold text-[#18181B] editable-dark"
                      ariaLabel="Occasion title"
                    />
                  </div>
                  <div className="flex-1 flex items-start justify-between gap-3">
                    <InlineEditableText
                      as="p"
                      multiline
                      value={item.detail}
                      onChange={(val) =>
                        onUpdateListItem(service.slug, 'idealFor', idx, { detail: val })
                      }
                      editMode={editMode}
                      className="text-sm sm:text-[15px] text-[#52525B] leading-relaxed editable-dark"
                      ariaLabel="Occasion detail"
                    />
                    {editMode && service.idealFor.length > 1 && (
                      <button
                        type="button"
                        onClick={() => onRemoveListItem(service.slug, 'idealFor', idx)}
                        aria-label="Remove occasion"
                        className="p-1 text-red-500 hover:bg-red-50 rounded cursor-pointer shrink-0"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Inline Inquiry Section */}
        <section id="inquire" className="py-16 sm:py-24 border-b border-black/10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
            <div className="lg:col-span-5">
              <h2
                className="font-display uppercase text-[#18181B] mb-3"
                style={{ fontSize: 'clamp(32px, 4vw, 48px)', lineHeight: 1 }}
              >
                Start Your {service.title}
              </h2>
              <p className="text-base text-[#52525B] leading-relaxed mb-6">
                Tell us a bit about your portrait or figurine idea. We&apos;ll follow up with photo guidelines, exact pricing, and estimated delivery dates.
              </p>
              <div className="space-y-3 text-sm text-[#3F3F46]">
                <div className="flex items-center gap-2.5">
                  <Package className="w-4 h-4 shrink-0" style={{ color: service.accentDark }} />
                  <span>Worldwide gift-ready packaging available</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <Clock className="w-4 h-4 shrink-0" style={{ color: service.accentDark }} />
                  <span>Typical turnaround: {service.turnaround}</span>
                </div>
              </div>
            </div>

            <div className="lg:col-span-7">
              {submitted ? (
                <div
                  className="rounded-2xl p-8 sm:p-10 text-white"
                  style={{ backgroundColor: service.accentDark }}
                >
                  <div className="w-11 h-11 rounded-full bg-white/20 flex items-center justify-center mb-4">
                    <Check className="w-6 h-6" strokeWidth={2.5} />
                  </div>
                  <h3 className="font-display uppercase text-2xl sm:text-3xl mb-2">
                    Request Received
                  </h3>
                  <p className="text-white/90 text-sm sm:text-base leading-relaxed mb-6">
                    Thanks, {name}. Your {service.title.toLowerCase()} inquiry (
                    {format === 'figurine'
                      ? '3D Printed Figurine + Digital Pack'
                      : 'Digital Portrait Pack'}
                    ) has been recorded for {email}. Our studio will be in touch with next steps.
                  </p>
                  <button
                    type="button"
                    onClick={resetForm}
                    className="px-5 py-2.5 rounded-full bg-white text-[#18181B] font-semibold text-sm cursor-pointer hover:bg-white/90 transition-colors"
                  >
                    Send Another Request
                  </button>
                </div>
              ) : (
                <form
                  onSubmit={handleSubmit}
                  className="bg-white rounded-2xl p-6 sm:p-8 border border-black/10 space-y-5"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="inq-name" className="block text-sm font-semibold text-[#18181B] mb-1.5">
                        Your Name
                      </label>
                      <input
                        id="inq-name"
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Alex Rivera"
                        className="w-full px-3.5 py-2.5 rounded-lg border border-black/15 text-sm text-[#18181B] bg-[#FAF9F7] focus:outline-none focus:ring-2 focus:ring-black/20"
                      />
                    </div>
                    <div>
                      <label htmlFor="inq-email" className="block text-sm font-semibold text-[#18181B] mb-1.5">
                        Email Address
                      </label>
                      <input
                        id="inq-email"
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="alex@example.com"
                        className="w-full px-3.5 py-2.5 rounded-lg border border-black/15 text-sm text-[#18181B] bg-[#FAF9F7] focus:outline-none focus:ring-2 focus:ring-black/20"
                      />
                    </div>
                  </div>

                  <div>
                    <span className="block text-sm font-semibold text-[#18181B] mb-2">
                      Preferred Format
                    </span>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <button
                        type="button"
                        onClick={() => setFormat('figurine')}
                        className="text-left px-4 py-3 rounded-lg border-2 text-sm font-semibold transition-colors cursor-pointer"
                        style={{
                          borderColor:
                            format === 'figurine' ? service.accentDark : 'rgba(0,0,0,0.12)',
                          backgroundColor:
                            format === 'figurine' ? `${service.bg}1F` : '#FFFFFF',
                          color: '#18181B',
                        }}
                      >
                        3D Printed Figurine + Digital
                      </button>
                      <button
                        type="button"
                        onClick={() => setFormat('digital')}
                        className="text-left px-4 py-3 rounded-lg border-2 text-sm font-semibold transition-colors cursor-pointer"
                        style={{
                          borderColor:
                            format === 'digital' ? service.accentDark : 'rgba(0,0,0,0.12)',
                          backgroundColor:
                            format === 'digital' ? `${service.bg}1F` : '#FFFFFF',
                          color: '#18181B',
                        }}
                      >
                        Digital Portrait Pack Only
                      </button>
                    </div>
                  </div>

                  <div>
                    <label htmlFor="inq-notes" className="block text-sm font-semibold text-[#18181B] mb-1.5">
                      Special Details (optional)
                    </label>
                    <textarea
                      id="inq-notes"
                      rows={3}
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="Number of people, target occasion, preferred outfit colors, or deadline..."
                      className="w-full px-3.5 py-2.5 rounded-lg border border-black/15 text-sm text-[#18181B] bg-[#FAF9F7] focus:outline-none focus:ring-2 focus:ring-black/20 resize-y"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3 rounded-full text-white font-bold text-sm cursor-pointer transition-opacity hover:opacity-90"
                    style={{ backgroundColor: service.accentDark }}
                  >
                    <span>Request Quote</span>
                    <ArrowRight className="w-4 h-4" strokeWidth={2.5} />
                  </button>
                </form>
              )}
            </div>
          </div>
        </section>

        {/* Explore Other Services */}
        <section className="py-16 sm:py-24">
          <div className="flex items-end justify-between gap-4 mb-10">
            <InlineEditableText
              as="h2"
              value={content.exploreHeading}
              onChange={(val) => onUpdateGlobalField('exploreHeading', val)}
              editMode={editMode}
              className="font-display uppercase text-[#18181B] editable-dark"
              style={{ fontSize: 'clamp(28px, 3.5vw, 42px)', lineHeight: 1 }}
              ariaLabel="Explore heading"
            />
            <button
              type="button"
              onClick={onBack}
              className="text-sm font-semibold text-[#3F3F46] hover:text-[#18181B] cursor-pointer whitespace-nowrap"
            >
              View Carousel
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {otherServices.map((item) => (
              <button
                key={item.slug}
                type="button"
                onClick={() => onSelectService(item.slug)}
                className="group relative rounded-2xl overflow-hidden text-left cursor-pointer flex flex-col justify-between min-h-[300px] p-6 transition-transform duration-300 hover:-translate-y-1"
                style={{ backgroundColor: item.bg }}
              >
                <div
                  className="grain-overlay absolute inset-0 pointer-events-none opacity-30"
                  aria-hidden="true"
                />
                <div
                  className="absolute inset-x-0 bottom-0 h-[55%] pointer-events-none"
                  style={{
                    background:
                      'linear-gradient(to top, rgba(0, 0, 0, 0.34) 0%, transparent 100%)',
                  }}
                  aria-hidden="true"
                />

                <img
                  src={item.src}
                  alt={item.alt}
                  draggable={false}
                  className="cutout-fade-center absolute right-0 bottom-0 w-[68%] h-[82%] object-contain object-bottom pointer-events-none select-none transition-transform duration-500 group-hover:scale-105"
                />

                <div className="relative z-10 flex items-center justify-between text-white hero-text-shadow">
                  <span className="text-xs font-bold uppercase tracking-wider">
                    {item.price}
                  </span>
                  <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" strokeWidth={2.5} />
                </div>

                <div className="relative z-10 max-w-[68%]">
                  <h3 className="hero-text-shadow font-display uppercase text-white text-2xl sm:text-3xl leading-none mb-1.5">
                    {item.title}
                  </h3>
                  <p className="hero-text-shadow text-xs sm:text-sm font-medium text-white/95 line-clamp-2">
                    {item.tagline}
                  </p>
                </div>
              </button>
            ))}
          </div>
        </section>
      </main>

      <footer className="border-t border-black/10 py-8">
        <div className="max-w-7xl mx-auto px-5 sm:px-10 lg:px-16 flex flex-col sm:flex-row items-center justify-between gap-3 text-sm text-[#52525B]">
          <InlineEditableText
            value={content.brandName}
            onChange={(val) => onUpdateGlobalField('brandName', val)}
            editMode={editMode}
            className="font-display uppercase tracking-wider text-[#18181B] text-base editable-dark"
            ariaLabel="Footer brand name"
          />
          <InlineEditableText
            value={content.footerTagline}
            onChange={(val) => onUpdateGlobalField('footerTagline', val)}
            editMode={editMode}
            className="editable-dark"
            ariaLabel="Footer tagline"
          />
        </div>
      </footer>
    </div>
  );
}
