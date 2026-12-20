import { useRef, useState, type CSSProperties, type PointerEvent, type ReactNode } from 'react';
import { GripVertical, Maximize2 } from 'lucide-react';
import type { OffsetXY } from '../types/content';

interface DraggableBlockProps {
  label: string;
  editMode: boolean;
  offset: OffsetXY;
  onChangeOffset: (next: OffsetXY) => void;
  className?: string;
  style?: CSSProperties;
  handlePosition?: 'top-left' | 'top-right' | 'top-center';
  transformOrigin?: string;
  minScale?: number;
  maxScale?: number;
  extraControls?: ReactNode;
  children: ReactNode;
}

export function DraggableBlock({
  label,
  editMode,
  offset,
  onChangeOffset,
  className = '',
  style,
  handlePosition = 'top-left',
  transformOrigin = 'top left',
  minScale = 0.45,
  maxScale = 2.2,
  extraControls,
  children,
}: DraggableBlockProps) {
  const [dragging, setDragging] = useState(false);
  const [resizing, setResizing] = useState(false);
  const moveStartRef = useRef<{ px: number; py: number; ox: number; oy: number; scale: number } | null>(null);
  const resizeStartRef = useRef<{ px: number; py: number; startScale: number; ox: number; oy: number } | null>(null);

  const currentScale = offset.scale ?? 1;

  // Move handle pointer events
  const handleMoveDown = (e: PointerEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.stopPropagation();
    e.currentTarget.setPointerCapture(e.pointerId);
    moveStartRef.current = {
      px: e.clientX,
      py: e.clientY,
      ox: offset.x,
      oy: offset.y,
      scale: currentScale,
    };
    setDragging(true);
  };

  const handleMoveDrag = (e: PointerEvent<HTMLButtonElement>) => {
    if (!moveStartRef.current) return;
    e.preventDefault();
    e.stopPropagation();
    const dx = e.clientX - moveStartRef.current.px;
    const dy = e.clientY - moveStartRef.current.py;
    onChangeOffset({
      x: Math.round(moveStartRef.current.ox + dx),
      y: Math.round(moveStartRef.current.oy + dy),
      scale: moveStartRef.current.scale,
    });
  };

  const handleMoveUp = (e: PointerEvent<HTMLButtonElement>) => {
    if (!moveStartRef.current) return;
    e.stopPropagation();
    moveStartRef.current = null;
    setDragging(false);
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
  };

  // Resize corner handle pointer events (drag outward/right/down to grow, inward/left/up to shrink)
  const handleResizeDown = (e: PointerEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.stopPropagation();
    e.currentTarget.setPointerCapture(e.pointerId);
    resizeStartRef.current = {
      px: e.clientX,
      py: e.clientY,
      startScale: currentScale,
      ox: offset.x,
      oy: offset.y,
    };
    setResizing(true);
  };

  const handleResizeDrag = (e: PointerEvent<HTMLButtonElement>) => {
    if (!resizeStartRef.current) return;
    e.preventDefault();
    e.stopPropagation();
    const dx = e.clientX - resizeStartRef.current.px;
    const dy = e.clientY - resizeStartRef.current.py;
    // Use combined drag delta so horizontal, vertical, or diagonal dragging all feel natural
    const delta = (dx + dy) / 220;
    const nextScale = Math.min(
      maxScale,
      Math.max(minScale, Number((resizeStartRef.current.startScale + delta).toFixed(2)))
    );
    onChangeOffset({
      x: resizeStartRef.current.ox,
      y: resizeStartRef.current.oy,
      scale: nextScale,
    });
  };

  const handleResizeUp = (e: PointerEvent<HTMLButtonElement>) => {
    if (!resizeStartRef.current) return;
    e.stopPropagation();
    resizeStartRef.current = null;
    setResizing(false);
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
  };

  const hasTransform = offset.x !== 0 || offset.y !== 0 || currentScale !== 1;
  const extraTransform = `translate3d(${offset.x}px, ${offset.y}px, 0) scale(${currentScale})`;
  const combinedTransform = hasTransform
    ? style?.transform
      ? `${style.transform} ${extraTransform}`
      : extraTransform
    : style?.transform;

  const handlePosClass =
    handlePosition === 'top-right'
      ? '-top-7 right-0'
      : handlePosition === 'top-center'
      ? '-top-7 left-1/2 -translate-x-1/2'
      : '-top-7 left-0';

  const percentLabel = `${Math.round(currentScale * 100)}%`;

  return (
    <div
      className={`${className} ${editMode ? 'draggable-block group/drag' : ''} ${
        dragging || resizing ? 'is-dragging' : ''
      }`}
      style={{
        ...style,
        transform: combinedTransform,
        transformOrigin,
        pointerEvents: editMode ? 'auto' : style?.pointerEvents,
      }}
    >
      {editMode && (
        <>
          <div
            className={`absolute ${handlePosClass} z-50 inline-flex items-center gap-1 whitespace-nowrap`}
            style={{ fontFamily: "'Inter', sans-serif", letterSpacing: '0.01em' }}
          >
            <button
              type="button"
              onPointerDown={handleMoveDown}
              onPointerMove={handleMoveDrag}
              onPointerUp={handleMoveUp}
              onPointerCancel={handleMoveUp}
              onClick={(e) => e.stopPropagation()}
              title={`Drag to move ${label}`}
              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#18181B]/90 text-white text-[11px] font-semibold tracking-normal shadow-md border border-white/25 cursor-grab active:cursor-grabbing opacity-90 hover:opacity-100 transition-opacity select-none"
            >
              <GripVertical className="w-3 h-3" />
              <span>{label}</span>
              {(resizing || currentScale !== 1) && (
                <span className="ml-0.5 pl-1 border-l border-white/25 text-amber-300 font-mono text-[10px]">
                  {percentLabel}
                </span>
              )}
            </button>
            {extraControls}
          </div>

          {/* Corner drag-to-resize handle */}
          <button
            type="button"
            onPointerDown={handleResizeDown}
            onPointerMove={handleResizeDrag}
            onPointerUp={handleResizeUp}
            onPointerCancel={handleResizeUp}
            onClick={(e) => e.stopPropagation()}
            title={`Drag corner to resize ${label} (${percentLabel})`}
            aria-label={`Resize ${label}`}
            className="absolute -bottom-3 -right-3 z-50 w-6 h-6 rounded-full bg-white text-[#18181B] shadow-md border border-black/25 flex items-center justify-center cursor-nwse-resize hover:scale-110 active:scale-95 transition-transform"
            style={{ fontFamily: "'Inter', sans-serif" }}
          >
            <Maximize2 className="w-3 h-3 rotate-90" strokeWidth={2.5} />
          </button>
        </>
      )}
      {children}
    </div>
  );
}
