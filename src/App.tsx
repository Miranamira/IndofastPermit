/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { type CSSProperties, useCallback, useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Check, Minus, Pencil, Plus, SlidersHorizontal } from 'lucide-react';
import { useSiteContent } from './hooks/useSiteContent';
import { ServiceDetailPage } from './components/ServiceDetailPage';
import { InlineEditableText } from './components/InlineEditableText';
import { DraggableBlock } from './components/DraggableBlock';
import { EditorDrawer } from './components/EditorDrawer';
import { ResizableImageFrame } from './components/ResizableImageFrame';

type CarouselRole = 'center' | 'left' | 'right' | 'back';

const TRANSITION_MS = 650;
const EASING = 'cubic-bezier(0.4, 0, 0.2, 1)';
const ITEM_TRANSITION = [
  `transform ${TRANSITION_MS}ms ${EASING}`,
  `filter ${TRANSITION_MS}ms ${EASING}`,
  `opacity ${TRANSITION_MS}ms ${EASING}`,
  `left ${TRANSITION_MS}ms ${EASING}`,
  `height ${TRANSITION_MS}ms ${EASING}`,
  `bottom ${TRANSITION_MS}ms ${EASING}`,
].join(', ');

function getSlugFromHash(validSlugs: string[]): string | null {
  if (typeof window === 'undefined') return null;
  const match = window.location.hash.match(/^#\/service\/([a-z0-9-]+)$/);
  if (!match) return null;
  const slug = match[1];
  return validSlugs.includes(slug) ? slug : null;
}

function getRole(index: number, activeIndex: number, total: number): CarouselRole {
  const offset = (index - activeIndex + total) % total;
  if (offset === 0) return 'center';
  if (offset === 1) return 'right';
  if (offset === 2) return 'back';
  return 'left';
}

function getRoleStyle(role: CarouselRole, isMobile: boolean): CSSProperties {
  const base: CSSProperties = {
    position: 'absolute',
    aspectRatio: '1 / 1',
    transition: ITEM_TRANSITION,
    willChange: 'transform, filter, opacity',
    pointerEvents: 'none',
  };

  switch (role) {
    case 'center':
      return {
        ...base,
        transform: 'translateX(-50%) scale(1)',
        filter: 'blur(0px) saturate(1)',
        opacity: 1,
        zIndex: 20,
        left: '50%',
        height: isMobile ? 'min(38%, 76vw)' : 'min(62%, 44vw)',
        bottom: isMobile ? '22%' : '0',
      };
    case 'left':
      return {
        ...base,
        transform: 'translateX(-50%) scale(1)',
        filter: 'blur(3px) saturate(0.9)',
        opacity: 0.65,
        zIndex: 10,
        left: isMobile ? '10%' : '20%',
        height: isMobile ? '22%' : '32%',
        bottom: isMobile ? '28%' : '4%',
      };
    case 'right':
      return {
        ...base,
        transform: 'translateX(-50%) scale(1)',
        filter: 'blur(3px) saturate(0.9)',
        opacity: 0.65,
        zIndex: 10,
        left: isMobile ? '90%' : '80%',
        height: isMobile ? '22%' : '32%',
        bottom: isMobile ? '28%' : '4%',
      };
    case 'back':
      return {
        ...base,
        transform: 'translateX(-50%) scale(1)',
        filter: 'blur(6px) saturate(0.8)',
        opacity: 0.4,
        zIndex: 5,
        left: '50%',
        height: isMobile ? '18%' : '26%',
        bottom: isMobile ? '34%' : '18%',
      };
  }
}

export default function App() {
  const {
    content,
    updateGlobalField,
    updateHeroOffset,
    resetHeroOffsets,
    updateService,
    reorderServices,
    reorderServiceList,
    updateServiceListItem,
    addServiceListItem,
    removeServiceListItem,
    resetToDefaults,
    exportContent,
    importContent,
  } = useSiteContent();

  const services = content.services;
  const serviceSlugs = services.map((s) => s.slug);

  const [activeIndex, setActiveIndex] = useState(() => {
    const initialSlug = getSlugFromHash(serviceSlugs);
    const idx = services.findIndex((s) => s.slug === initialSlug);
    return idx >= 0 ? idx : 0;
  });
  const [selectedSlug, setSelectedSlug] = useState<string | null>(() =>
    getSlugFromHash(serviceSlugs)
  );
  const [editMode, setEditMode] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [isAnimating, setIsAnimating] = useState(false);
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth < 640 : false
  );
  const [viewportWidth, setViewportWidth] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth : 1280
  );
  const timerRef = useRef<number | null>(null);
  const touchStartXRef = useRef<number | null>(null);

  const safeActiveIndex = Math.min(activeIndex, services.length - 1);

  // Dynamically fit any headline word/phrase cleanly inside the viewport width
  const ghostLen = Math.max(content.heroGhostText.trim().length, 4);
  const autoHeroFontSize = Math.max(
    28,
    Math.min(360, Math.floor((viewportWidth * 0.88) / (ghostLen * 0.52)))
  );
  const activeHeroFontSize = content.heroGhostFontSize ?? autoHeroFontSize;

  // Preload all transparent cutout images on mount
  useEffect(() => {
    services.forEach(({ src }) => {
      const img = new Image();
      img.src = src;
    });
  }, [services]);

  // Sync browser back/forward navigation with hash routes
  useEffect(() => {
    const handleHashChange = () => {
      const slug = getSlugFromHash(serviceSlugs);
      setSelectedSlug(slug);
      if (slug) {
        const idx = services.findIndex((s) => s.slug === slug);
        if (idx >= 0) setActiveIndex(idx);
      }
      window.scrollTo({ top: 0, behavior: 'auto' });
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, [serviceSlugs, services]);

  // Track responsive breakpoint (< 640px) and live viewport width for auto-fit headline
  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 640);
      setViewportWidth(window.innerWidth);
    };
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Clear animation lock timeout on unmount
  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const navigate = useCallback(
    (direction: 'next' | 'prev') => {
      if (isAnimating) return;
      setIsAnimating(true);
      setActiveIndex((prev) =>
        direction === 'next'
          ? (prev + 1) % services.length
          : (prev - 1 + services.length) % services.length
      );
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
      timerRef.current = window.setTimeout(() => {
        setIsAnimating(false);
        timerRef.current = null;
      }, TRANSITION_MS);
    },
    [isAnimating, services.length]
  );

  // Keyboard arrow navigation when on the carousel (disabled during inline editing)
  useEffect(() => {
    if (selectedSlug || editMode) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') {
        navigate('prev');
      } else if (e.key === 'ArrowRight') {
        navigate('next');
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [navigate, selectedSlug, editMode]);

  // Smooth mouse-wheel / trackpad scroll navigation on the hero (disabled in Edit Mode)
  const handleWheel = useCallback(
    (e: React.WheelEvent<HTMLDivElement>) => {
      if (editMode) return;
      const primaryDelta = Math.abs(e.deltaY) >= Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
      if (Math.abs(primaryDelta) < 20) return;
      navigate(primaryDelta > 0 ? 'next' : 'prev');
    },
    [navigate, editMode]
  );

  // Touch swipe navigation on mobile/tablets (disabled in Edit Mode)
  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    if (editMode) return;
    touchStartXRef.current = e.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    if (editMode || touchStartXRef.current === null) return;
    const endX = e.changedTouches[0]?.clientX ?? touchStartXRef.current;
    const deltaX = touchStartXRef.current - endX;
    touchStartXRef.current = null;
    if (Math.abs(deltaX) > 40) {
      navigate(deltaX > 0 ? 'next' : 'prev');
    }
  };

  const openServicePage = (slug: string) => {
    const idx = services.findIndex((s) => s.slug === slug);
    if (idx >= 0) setActiveIndex(idx);
    setSelectedSlug(slug);
    window.location.hash = `#/service/${slug}`;
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const returnToCarousel = () => {
    setSelectedSlug(null);
    if (window.location.hash) {
      window.history.pushState(null, '', window.location.pathname + window.location.search);
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const toggleEditMode = () => {
    setEditMode((prev) => {
      const next = !prev;
      setDrawerOpen(next);
      return next;
    });
  };

  const floatingToolbar = (
    <div
      className="fixed top-5 right-4 sm:right-6 z-[95] flex items-center gap-2"
      style={{ fontFamily: "'Inter', sans-serif" }}
    >
      {editMode && !drawerOpen && (
        <button
          type="button"
          onClick={() => setDrawerOpen(true)}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#18181B]/90 hover:bg-[#18181B] text-white text-xs font-bold shadow-lg border border-white/20 cursor-pointer backdrop-blur-sm"
        >
          <SlidersHorizontal className="w-3.5 h-3.5" />
          <span>Panel</span>
        </button>
      )}
      <button
        type="button"
        onClick={toggleEditMode}
        className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold shadow-lg cursor-pointer transition-all backdrop-blur-sm ${
          editMode
            ? 'bg-white text-[#18181B] border border-black/15 hover:bg-[#FAF9F7]'
            : 'bg-black/25 hover:bg-black/40 text-white border border-white/45'
        }`}
      >
        {editMode ? (
          <>
            <Check className="w-3.5 h-3.5" strokeWidth={2.75} />
            <span>Done Editing</span>
          </>
        ) : (
          <>
            <Pencil className="w-3.5 h-3.5" strokeWidth={2.25} />
            <span>Edit Page</span>
          </>
        )}
      </button>
    </div>
  );

  const drawer = (
    <EditorDrawer
      open={editMode && drawerOpen}
      onClose={() => setDrawerOpen(false)}
      onDoneEditing={() => {
        setDrawerOpen(false);
        setEditMode(false);
      }}
      content={content}
      activeIndex={safeActiveIndex}
      onSelectSlideIndex={(idx) => setActiveIndex(idx)}
      onOpenServicePage={openServicePage}
      onReorderServices={reorderServices}
      onUpdateService={updateService}
      onUpdateGlobalField={updateGlobalField}
      autoHeroFontSize={autoHeroFontSize}
      onResetLayout={resetHeroOffsets}
      onResetAll={() => {
        resetToDefaults();
        setActiveIndex(0);
      }}
      onExportJson={exportContent}
      onImportJson={importContent}
    />
  );

  if (selectedSlug) {
    const selectedService =
      services.find((s) => s.slug === selectedSlug) ?? services[0];
    return (
      <>
        {!drawerOpen && floatingToolbar}
        <ServiceDetailPage
          key={selectedService.slug}
          service={selectedService}
          content={content}
          editMode={editMode}
          onBack={returnToCarousel}
          onSelectService={openServicePage}
          onUpdateService={updateService}
          onUpdateGlobalField={updateGlobalField}
          onReorderList={reorderServiceList}
          onUpdateListItem={updateServiceListItem}
          onAddListItem={addServiceListItem}
          onRemoveListItem={removeServiceListItem}
        />
        {drawer}
      </>
    );
  }

  const activeSlide = services[safeActiveIndex];

  return (
    <div
      className="relative w-full overflow-hidden"
      onWheel={handleWheel}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      style={{
        backgroundColor: activeSlide.bg,
        transition: `background-color ${TRANSITION_MS}ms ${EASING}`,
        fontFamily: "'Inter', sans-serif",
      }}
    >
      {!drawerOpen && floatingToolbar}

      <div className="relative w-full h-screen overflow-hidden">
        {/* Soft studio radial glow behind subjects */}
        <div className="absolute inset-0 pointer-events-none" style={{ zIndex: 1 }} aria-hidden="true">
          {services.map((item, index) => (
            <div
              key={`glow-${item.slug}`}
              className="absolute inset-0"
              style={{
                background: `radial-gradient(circle at 50% 62%, ${item.panel} 0%, transparent 62%)`,
                opacity: index === safeActiveIndex ? 0.65 : 0,
                transition: `opacity ${TRANSITION_MS}ms ${EASING}`,
              }}
            />
          ))}
        </div>

        {/* 1. Grain overlay */}
        <div
          className="grain-overlay absolute inset-0 pointer-events-none opacity-35"
          style={{ zIndex: 50 }}
          aria-hidden="true"
        />

        {/* 2. Giant ghost text (auto-fits viewport width; directly editable, draggable & resizable on screen) */}
        <DraggableBlock
          label="Headline"
          editMode={editMode}
          offset={content.heroOffsets.ghost}
          onChangeOffset={(next) => updateHeroOffset('ghost', next)}
          handlePosition="top-center"
          transformOrigin="center center"
          className="absolute flex items-center justify-center select-none w-fit"
          style={{
            zIndex: editMode ? 65 : 2,
            top: '18%',
            left: '50%',
            transform: 'translateX(-50%)',
            pointerEvents: 'none',
          }}
          extraControls={
            <div
              className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full bg-[#18181B]/90 text-white shadow-md border border-white/25"
              onClick={(e) => e.stopPropagation()}
              onPointerDown={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                aria-label="Decrease headline font size"
                title="Smaller font"
                onClick={() =>
                  updateGlobalField(
                    'heroGhostFontSize',
                    Math.max(24, Math.round(activeHeroFontSize - 10))
                  )
                }
                className="p-0.5 rounded-full hover:bg-white/20 cursor-pointer"
              >
                <Minus className="w-3 h-3" strokeWidth={2.5} />
              </button>
              <span className="px-1 text-[11px] font-mono tabular-nums">
                {Math.round(activeHeroFontSize)}px
              </span>
              <button
                type="button"
                aria-label="Increase headline font size"
                title="Larger font"
                onClick={() =>
                  updateGlobalField(
                    'heroGhostFontSize',
                    Math.min(380, Math.round(activeHeroFontSize + 10))
                  )
                }
                className="p-0.5 rounded-full hover:bg-white/20 cursor-pointer"
              >
                <Plus className="w-3 h-3" strokeWidth={2.5} />
              </button>
              {content.heroGhostFontSize != null && (
                <button
                  type="button"
                  onClick={() => updateGlobalField('heroGhostFontSize', null)}
                  title="Auto-fit headline to screen width"
                  className="ml-0.5 px-1.5 py-0.5 rounded-full bg-white/15 hover:bg-white/30 text-[10px] font-bold cursor-pointer"
                >
                  Auto
                </button>
              )}
            </div>
          }
        >
          <InlineEditableText
            value={content.heroGhostText}
            onChange={(val) => updateGlobalField('heroGhostText', val)}
            editMode={editMode}
            className="font-display uppercase text-white whitespace-nowrap text-center"
            style={{
              fontSize: `${activeHeroFontSize}px`,
              fontWeight: 900,
              opacity: 1,
              lineHeight: 1,
              letterSpacing: '-0.02em',
              maxWidth: '94vw',
            }}
            ariaLabel="Hero background headline"
          />
        </DraggableBlock>

        {/* 3. Top-left brand label (draggable, resizable & editable in Edit Mode) */}
        <DraggableBlock
          label="Brand"
          editMode={editMode}
          offset={content.heroOffsets.brand}
          onChangeOffset={(next) => updateHeroOffset('brand', next)}
          handlePosition="top-left"
          transformOrigin="top left"
          className="absolute top-6 left-4 sm:left-8 select-none"
          style={{ zIndex: 60 }}
        >
          <InlineEditableText
            value={content.brandName}
            onChange={(val) => updateGlobalField('brandName', val)}
            editMode={editMode}
            className="hero-text-shadow text-xs sm:text-sm font-bold uppercase text-white"
            style={{ letterSpacing: '0.18em' }}
            ariaLabel="Brand label"
          />
        </DraggableBlock>

        {/* 4. Carousel of seamless background-removed portraits */}
        <div className="absolute inset-0" style={{ zIndex: editMode ? 45 : 3, pointerEvents: 'none' }}>
          {services.map((item, index) => {
            const role = getRole(index, safeActiveIndex, services.length);
            const isCenter = role === 'center';
            const imgScale = item.imageScale ?? 1;
            return (
              <div
                key={item.slug}
                style={getRoleStyle(role, isMobile)}
                aria-hidden={!isCenter}
              >
                {isCenter ? (
                  <ResizableImageFrame
                    editMode={editMode}
                    scale={imgScale}
                    onChangeScale={(nextScale) =>
                      updateService(item.slug, { imageScale: nextScale })
                    }
                    label={item.title}
                  >
                    <img
                      src={item.src}
                      alt={item.alt}
                      draggable={false}
                      className="cutout-fade-center"
                      style={{
                        width: '100%',
                        height: '100%',
                        objectFit: 'contain',
                        objectPosition: 'bottom center',
                        display: 'block',
                        userSelect: 'none',
                      }}
                    />
                  </ResizableImageFrame>
                ) : (
                  <img
                    src={item.src}
                    alt={item.alt}
                    draggable={false}
                    className="cutout-fade-side"
                    style={{
                      width: '100%',
                      height: '100%',
                      objectFit: 'contain',
                      objectPosition: 'bottom center',
                      display: 'block',
                      userSelect: 'none',
                      transform: `scale(${imgScale})`,
                      transformOrigin: 'bottom center',
                    }}
                  />
                )}
              </div>
            );
          })}
        </div>

        {/* Subtle bottom atmospheric wash + soft contrast scrim */}
        <div className="absolute inset-x-0 bottom-0 h-[44%] pointer-events-none" style={{ zIndex: 35 }} aria-hidden="true">
          {services.map((item, index) => (
            <div
              key={`wash-${item.slug}`}
              className="absolute inset-0"
              style={{
                background: `linear-gradient(to top, ${item.bg}CC 0%, ${item.bg}40 44%, transparent 100%)`,
                opacity: index === safeActiveIndex ? 1 : 0,
                transition: `opacity ${TRANSITION_MS}ms ${EASING}`,
              }}
            />
          ))}
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(to top, rgba(0, 0, 0, 0.34) 0%, rgba(0, 0, 0, 0.14) 48%, transparent 100%)',
            }}
          />
        </div>

        {/* 5. Bottom-left dynamic text + nav buttons (draggable, resizable & editable in Edit Mode) */}
        <DraggableBlock
          label="Text Block"
          editMode={editMode}
          offset={content.heroOffsets.copy}
          onChangeOffset={(next) => updateHeroOffset('copy', next)}
          handlePosition="top-left"
          transformOrigin="bottom left"
          className="absolute bottom-6 left-4 right-28 sm:right-auto sm:bottom-14 sm:left-14 lg:left-20"
          style={{ zIndex: 60, maxWidth: '380px' }}
        >
          <div key={activeSlide.slug} className={editMode ? '' : 'copy-animate'}>
            <InlineEditableText
              as="p"
              value={activeSlide.title}
              onChange={(val) => updateService(activeSlide.slug, { title: val })}
              editMode={editMode}
              className="hero-text-shadow font-bold uppercase mb-1.5 sm:mb-2.5 text-lg sm:text-[26px] text-white leading-tight"
              style={{ letterSpacing: '0.04em' }}
              ariaLabel="Slide title"
            />
            <InlineEditableText
              as="p"
              multiline
              value={activeSlide.description}
              onChange={(val) =>
                updateService(activeSlide.slug, { description: val })
              }
              editMode={editMode}
              className="hero-text-shadow text-[13px] sm:text-[15px] font-medium text-white mb-4 sm:mb-5"
              style={{ lineHeight: 1.55 }}
              ariaLabel="Slide description"
            />
          </div>
          <div className="flex items-center gap-3 sm:gap-4">
            <button
              type="button"
              onClick={() => navigate('prev')}
              aria-label="Previous portrait"
              className="nav-circle-btn w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-black/15 border-2 border-white text-white flex items-center justify-center cursor-pointer backdrop-blur-[2px]"
            >
              <ArrowLeft size={24} strokeWidth={2.25} />
            </button>
            <button
              type="button"
              onClick={() => navigate('next')}
              aria-label="Next portrait"
              className="nav-circle-btn w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-black/15 border-2 border-white text-white flex items-center justify-center cursor-pointer backdrop-blur-[2px]"
            >
              <ArrowRight size={24} strokeWidth={2.25} />
            </button>
          </div>
        </DraggableBlock>

        {/* 6. Bottom-right link "DISCOVER IT" (draggable, resizable & editable in Edit Mode) */}
        <DraggableBlock
          label="Discover Link"
          editMode={editMode}
          offset={content.heroOffsets.discover}
          onChangeOffset={(next) => updateHeroOffset('discover', next)}
          handlePosition="top-right"
          transformOrigin="bottom right"
          className="absolute bottom-6 right-4 sm:bottom-14 sm:right-14 lg:right-20"
          style={{ zIndex: 60 }}
        >
          <a
            href={`#/service/${activeSlide.slug}`}
            onClick={(e) => {
              e.preventDefault();
              if (!editMode) {
                openServicePage(activeSlide.slug);
              }
            }}
            className="discover-link hero-text-shadow-lg font-display flex items-center gap-2 sm:gap-3 text-white uppercase no-underline"
            style={{
              fontSize: 'clamp(22px, 4vw, 56px)',
              fontWeight: 400,
              letterSpacing: '-0.01em',
              lineHeight: 1,
            }}
          >
            <InlineEditableText
              value={content.discoverLabel}
              onChange={(val) => updateGlobalField('discoverLabel', val)}
              editMode={editMode}
              ariaLabel="Discover link text"
            />
            <ArrowRight className="w-5 h-5 sm:w-8 sm:h-8 shrink-0" strokeWidth={2.25} />
          </a>
        </DraggableBlock>
      </div>

      {drawer}
    </div>
  );
}
