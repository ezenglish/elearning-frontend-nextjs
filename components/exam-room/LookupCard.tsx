"use client";

import {
  useEffect,
  useEffectEvent,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from "react";
import { GripVertical, Languages, LocateFixed, X } from "lucide-react";
import { useLocalState } from "@/hooks/useLocalState";
import type { PickedWord } from "@/lib/picked-word";

const CARD = { width: 384, height: 460, gap: 8, margin: 8 };
const MIN = { width: 270, height: 240 };
const ARROWS: Record<string, [number, number]> = {
  ArrowLeft: [-20, 0],
  ArrowRight: [20, 0],
  ArrowUp: [0, -20],
  ArrowDown: [0, 20],
};

interface Spot {
  left: number;
  top: number;
}
interface Size {
  width: number;
  height: number;
}
/** What the learner chose by dragging, kept for the next words; a missing part is worked out. */
interface Layout {
  spot?: Spot;
  size?: Size;
}
type Grip = "move" | "resize";

const AUTO: Layout = {};
const clamp = (value: number, low: number, high: number) => Math.max(low, Math.min(value, high));

const cardRect = (inside: Element) => inside.closest("[role=dialog]")!.getBoundingClientRect();

/** Keeps the whole card on the screen, also on a smaller one than it was placed on. */
function fit(spot: Spot, size: Size) {
  const width = Math.min(size.width, window.innerWidth - 2 * CARD.margin);
  const height = Math.min(size.height, window.innerHeight - 2 * CARD.margin);
  return {
    width,
    height,
    left: clamp(spot.left, CARD.margin, window.innerWidth - CARD.margin - width),
    top: clamp(spot.top, CARD.margin, window.innerHeight - CARD.margin - height),
  };
}

/** Beside the word; on a phone in the half of the screen the word is not in. */
function besideWord(box: PickedWord["box"], size: Size | undefined, typing: boolean): React.CSSProperties {
  const { innerWidth, innerHeight } = window;
  const { gap, margin } = CARD;
  const width = Math.min(size?.width ?? CARD.width, innerWidth - 2 * margin);
  const wanted = size?.height ?? CARD.height;
  if (innerWidth < 640) {
    // The keyboard comes up from below, so a field being typed in stays at the top.
    const top = typing || (box.top + box.bottom) / 2 > innerHeight / 2;
    return {
      left: margin,
      ...(size ? { width, height: Math.min(wanted, innerHeight - 2 * margin) } : { right: margin, maxHeight: "55dvh" }),
      ...(top ? { top: margin } : { bottom: margin }),
    };
  }
  const roomBelow = innerHeight - box.bottom - gap - margin;
  const roomAbove = box.top - gap - margin;
  const below = roomBelow >= wanted || roomBelow >= roomAbove;
  // Little room on both sides: over the text rather than too small to read.
  const height = Math.min(wanted, Math.max(below ? roomBelow : roomAbove, 280));
  return {
    width,
    left: clamp((box.left + box.right - width) / 2, margin, innerWidth - width - margin),
    ...(size ? { height } : { maxHeight: height }),
    ...(below
      ? { top: clamp(box.bottom + gap, margin, innerHeight - margin - height) }
      : { bottom: clamp(innerHeight - box.top + gap, margin, innerHeight - margin - height) }),
  };
}

/**
 * Stands beside the word and leaves the page usable, so the text can be read on. Its head moves it
 * and its corner sizes it, with a finger, the mouse or the arrow keys; both are kept for the next
 * word. A press outside or Escape closes it.
 */
export function LookupCard({
  box,
  title,
  footer,
  onClose,
  children,
}: {
  box: PickedWord["box"];
  title: string;
  /** Stays in sight while the rest scrolls. */
  footer?: ReactNode;
  onClose: () => void;
  children: ReactNode;
}) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [typing, setTyping] = useState(false);
  const [layout, setLayout] = useLocalState<Layout>("lookup-card", AUTO);
  /** Where this card is while it is dragged, and after it was sized. */
  const [live, setLive] = useState<{ spot: Spot; size?: Size } | null>(null);
  const [drag, setDrag] = useState<{ grip: Grip; x: number; y: number; rect: DOMRect } | null>(null);

  useEffect(() => {
    const before = document.activeElement;
    const card = cardRef.current;
    card?.focus({ preventScroll: true });
    return () => {
      if (
        before instanceof HTMLElement &&
        (document.activeElement === document.body || card?.contains(document.activeElement))
      ) {
        before.focus({ preventScroll: true });
      }
    };
  }, []);

  useEffect(() => {
    const handlePointerDown = (event: PointerEvent) => {
      if (!cardRef.current?.contains(event.target as Node)) onClose();
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || event.defaultPrevented) return;
      event.preventDefault();
      onClose();
    };
    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [onClose]);

  /** The card after a drag of this far from where it was. */
  const moved = (grip: Grip, rect: DOMRect, dx: number, dy: number) => {
    if (grip === "move") {
      const { left, top } = fit({ left: rect.left + dx, top: rect.top + dy }, rect);
      return { spot: { left, top }, size: layout.size };
    }
    return {
      spot: { left: rect.left, top: rect.top },
      size: {
        width: clamp(rect.width + dx, MIN.width, window.innerWidth - CARD.margin - rect.left),
        height: clamp(rect.height + dy, MIN.height, window.innerHeight - CARD.margin - rect.top),
      },
    };
  };
  const show = (next: { spot: Spot; size?: Size }) => {
    setLive(next);
    // From here on it stands where it is put, also while the keyboard is open.
    setTyping(false);
  };
  const keep = (grip: Grip, next: { spot: Spot; size?: Size }) => {
    show(next);
    // Sizing alone does not pin the card: the next one still comes up beside its word.
    setLayout({ spot: grip === "move" || layout.spot ? next.spot : undefined, size: next.size });
  };

  // On the window: the pointer runs ahead of the small corner it took hold of.
  const handleDrag = useEffectEvent((event: PointerEvent) => {
    if (!drag) return;
    const [dx, dy] = [event.clientX - drag.x, event.clientY - drag.y];
    if (event.type === "pointermove") show(moved(drag.grip, drag.rect, dx, dy));
    else if (dx || dy) keep(drag.grip, moved(drag.grip, drag.rect, dx, dy));
  });
  const dragging = Boolean(drag);
  useEffect(() => {
    if (!dragging) return;
    const handleEnd = (event: PointerEvent) => {
      if (event.type === "pointerup") handleDrag(event);
      setDrag(null);
    };
    const handleMove = (event: PointerEvent) => handleDrag(event);
    window.addEventListener("pointermove", handleMove);
    window.addEventListener("pointerup", handleEnd);
    window.addEventListener("pointercancel", handleEnd);
    return () => {
      window.removeEventListener("pointermove", handleMove);
      window.removeEventListener("pointerup", handleEnd);
      window.removeEventListener("pointercancel", handleEnd);
    };
  }, [dragging]);

  const gripProps = (grip: Grip) => ({
    onPointerDown: (event: ReactPointerEvent<HTMLElement>) => {
      if (event.button !== 0 || (event.target as Element).closest("[data-no-drag]")) return;
      setDrag({ grip, x: event.clientX, y: event.clientY, rect: cardRect(event.currentTarget) });
    },
    onKeyDown: (event: ReactKeyboardEvent<HTMLElement>) => {
      const step = ARROWS[event.key];
      if (!step) return;
      event.preventDefault();
      keep(grip, moved(grip, cardRect(event.currentTarget), ...step));
    },
  });

  const spot = live?.spot ?? layout.spot;
  const size = live ? live.size : layout.size;
  let place: React.CSSProperties;
  if (spot) {
    const fitted = fit(spot, size ?? { width: CARD.width, height: MIN.height });
    const top = typing && window.innerWidth < 640 ? CARD.margin : fitted.top;
    place = {
      left: fitted.left,
      top,
      width: fitted.width,
      ...(size
        ? { height: fitted.height }
        : { maxHeight: Math.min(CARD.height, window.innerHeight - CARD.margin - top) }),
    };
  } else {
    place = besideWord(box, size, typing);
  }
  const arranged = Boolean(live || layout.spot || layout.size);

  const iconButton =
    "inline-flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900";
  return (
    <div
      ref={cardRef}
      role="dialog"
      aria-label={title}
      tabIndex={-1}
      // Never back again: a card that moves under the finger loses the press on its buttons.
      onFocus={(event) => event.target instanceof HTMLInputElement && setTyping(true)}
      className="fixed z-[95] flex flex-col rounded-2xl border border-border bg-white shadow-2xl outline-none"
      style={place}
    >
      <div
        {...gripProps("move")}
        className="flex shrink-0 cursor-move touch-none select-none items-center gap-1.5 py-0.5 pl-1.5 pr-1.5"
      >
        <button
          type="button"
          aria-label="Di chuyển bảng, dùng phím mũi tên"
          title="Kéo để di chuyển"
          className="inline-flex h-9 w-6 cursor-move items-center justify-center rounded-lg text-slate-400"
        >
          <GripVertical className="h-4 w-4" aria-hidden="true" />
        </button>
        <Languages className="h-4 w-4 shrink-0 text-primary-hover" aria-hidden="true" />
        <h2 className="min-w-0 flex-1 truncate text-sm font-bold text-slate-900">{title}</h2>
        {arranged && (
          <button
            type="button"
            data-no-drag
            aria-label="Đặt lại vị trí và kích thước"
            title="Đặt lại vị trí và kích thước"
            onClick={() => {
              setLive(null);
              setLayout(AUTO);
            }}
            className={iconButton}
          >
            <LocateFixed className="h-4 w-4" aria-hidden="true" />
          </button>
        )}
        <button type="button" data-no-drag aria-label="Đóng" onClick={onClose} className={iconButton}>
          <X className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 pb-4">{children}</div>
      {footer && <div className="shrink-0 border-t border-border px-4 py-2.5">{footer}</div>}
      <button
        type="button"
        {...gripProps("resize")}
        aria-label="Chỉnh kích thước bảng, dùng phím mũi tên"
        title="Kéo để chỉnh to nhỏ"
        className="absolute -bottom-2 -right-2 flex h-7 w-7 cursor-nwse-resize touch-none select-none items-start justify-start rounded-lg p-1 text-slate-500 hover:text-primary-hover"
      >
        <svg viewBox="0 0 12 12" className="h-3 w-3" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
          <path d="M11 1 1 11M11 6l-5 5" />
        </svg>
      </button>
    </div>
  );
}
