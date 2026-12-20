import { useRef, useState, type PointerEvent, type ReactNode } from 'react';
import { Maximize2 } from 'lucide-react';

interface ResizableImageFrameProps {
  editMode: boolean;
  scale: number;
  onChangeScale: (nextScale: number) => void;
  minScale?: number;
  maxScale?: number;
  label?: string;
  className?: string;
  children: ReactNode;
}

export function ResizableImageFrame({
  editMode,
  scale,
  onChangeScale,
  minScale = 0.55,
  maxScale = 1.5,
  label = 'Portrait Size',
  className = '',
  children,
}: ResizableImageFrameProps) {
  const [resizing, setResizing] = useState(false);
  const startRef = useRef<{ py: number; px: number; startScale: number } | null>(null);

  const handlePointerDown = (e: PointerEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.stopPropagation();
    e.currentTarget.setPointerCapture(e.pointerId);
    startRef.current = {
      px: e.clientX,
      py: e.clientY,
      startScale: scale,
    };
    setResizing(true);
  };

  const handlePointerMove = (e: PointerEvent<HTMLButtonElement>) => {
    if (!startRef.current) return;
    e.preventDefault();
    e.stopPropagation();
    // Dragging top-right handle outward (up or right) grows the portrait; inward (down or left) shrinks it
    const dx = e.clientX - startRef.current.px;
    const dy = startRef.current.py - e.clientY;
    const delta = (dx + dy) / 260;
    const next = Math.min(
      maxScale,
      Math.max(minScale, Number((startRef.current.startScale + delta).toFixed(2)))
    );
    onChangeScale(next);
  };

  const handlePointerUp = (e: PointerEvent<HTMLButtonElement>) => {
    if (!startRef.current) return;
    e.stopPropagation();
    startRef.current = null;
    setResizing(false);
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
  };

  const percentLabel = `${Math.round(scale * 100)}%`;

  return (
    <div
      className={`relative w-full h-full ${className} ${
        editMode ? 'outline-1 outline-dashed outline-white/55 rounded-2xl' : ''
      } ${resizing ? 'outline-2 outline-white' : ''}`}
      style={{
        transform: `scale(${scale})`,
        transformOrigin: 'bottom center',
        transition: resizing ? 'none' : 'transform 160ms ease',
      }}
    >
      {children}
      {editMode && (
        <button
          type="button"
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          onClick={(e) => e.stopPropagation()}
          title={`Drag to resize ${label} (${percentLabel})`}
          aria-label={`Resize ${label}`}
          className="absolute top-3 right-3 z-40 inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full bg-white text-[#18181B] shadow-lg border border-black/20 text-[11px] font-bold cursor-nesw-resize hover:scale-105 active:scale-95 transition-transform select-none"
          style={{
            fontFamily: "'Inter', sans-serif",
            // Keep badge crisp and readable regardless of portrait scale
            transform: `scale(${Math.max(0.65, Math.min(1.4, 1 / scale))})`,
            transformOrigin: 'top right',
            pointerEvents: 'auto',
          }}
        >
          <Maximize2 className="w-3.5 h-3.5" strokeWidth={2.5} />
          <span>{percentLabel}</span>
        </button>
      )}
    </div>
  );
}
