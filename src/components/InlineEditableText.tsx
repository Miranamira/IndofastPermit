import { useEffect, useRef, type CSSProperties, type KeyboardEvent, type MouseEvent } from 'react';

type TextTag = 'span' | 'p' | 'h1' | 'h2' | 'h3';

interface InlineEditableTextProps {
  value: string;
  onChange: (next: string) => void;
  editMode: boolean;
  as?: TextTag;
  className?: string;
  style?: CSSProperties;
  multiline?: boolean;
  ariaLabel?: string;
}

export function InlineEditableText({
  value,
  onChange,
  editMode,
  as: Tag = 'span',
  className = '',
  style,
  multiline = false,
  ariaLabel,
}: InlineEditableTextProps) {
  const ref = useRef<HTMLElement | null>(null);
  const isFocusedRef = useRef(false);

  // Sync external updates (e.g. from the editor drawer or reset) without disrupting cursor while typing
  useEffect(() => {
    if (!editMode || isFocusedRef.current) return;
    if (ref.current && ref.current.textContent !== value) {
      ref.current.textContent = value;
    }
  }, [value, editMode]);

  if (!editMode) {
    return (
      <Tag className={className} style={style}>
        {value}
      </Tag>
    );
  }

  const handleClick = (e: MouseEvent<HTMLElement>) => {
    e.stopPropagation();
  };

  const handleFocus = () => {
    isFocusedRef.current = true;
  };

  const handleBlur = () => {
    isFocusedRef.current = false;
    const text = (ref.current?.textContent ?? '').replace(/\u00a0/g, ' ');
    const cleaned = multiline ? text.trim() : text.replace(/\s+/g, ' ').trim();
    if (cleaned !== value) {
      onChange(cleaned || value);
    }
    if (ref.current && !cleaned) {
      ref.current.textContent = value;
    }
  };

  const handleInput = () => {
    const text = (ref.current?.textContent ?? '').replace(/\u00a0/g, ' ');
    const next = multiline ? text : text.replace(/\n/g, ' ');
    onChange(next);
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLElement>) => {
    // Prevent hero arrow keys from switching slides while editing text
    e.stopPropagation();
    if (!multiline && e.key === 'Enter') {
      e.preventDefault();
      ref.current?.blur();
    } else if (e.key === 'Escape') {
      e.preventDefault();
      if (ref.current) ref.current.textContent = value;
      ref.current?.blur();
    }
  };

  return (
    <Tag
      ref={(node: HTMLElement | null) => {
        ref.current = node;
      }}
      contentEditable
      suppressContentEditableWarning
      spellCheck={false}
      aria-label={ariaLabel}
      onClick={handleClick}
      onFocus={handleFocus}
      onBlur={handleBlur}
      onInput={handleInput}
      onKeyDown={handleKeyDown}
      onWheel={(e) => e.stopPropagation()}
      onPointerDown={(e) => e.stopPropagation()}
      draggable={false}
      onDragStart={(e) => {
        e.preventDefault();
        e.stopPropagation();
      }}
      className={`${className} editable-field`}
      style={{
        ...style,
        cursor: 'text',
        pointerEvents: 'auto',
      }}
    >
      {value}
    </Tag>
  );
}
