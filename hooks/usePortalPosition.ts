"use client";

import {
  useLayoutEffect,
  useState,
  type CSSProperties,
  type RefObject,
} from "react";

export type PortalAlign = "start" | "center" | "end";

type UsePortalPositionOptions<
  T extends HTMLElement = HTMLElement,
  C extends HTMLElement = HTMLElement,
> = {
  open: boolean;
  triggerRef: RefObject<T | null>;
  contentRef: RefObject<C | null>;
  align?: PortalAlign;
  /** Gap between the trigger and the floating panel, in pixels. */
  offset?: number;
  /** Minimum distance from every viewport edge, in pixels. */
  padding?: number;
  zIndex?: number;
};

/**
 * Viewport-aware fixed positioning for portal-rendered menus and popovers.
 * The panel stays inside the viewport, flips above the trigger when there is
 * not enough room below, and scrolls internally when it is taller than the
 * available space. It follows the trigger while the page or a parent scroll
 * container scrolls and repositions on resize.
 */
export function usePortalPosition<
  T extends HTMLElement = HTMLElement,
  C extends HTMLElement = HTMLElement,
>({
  open,
  triggerRef,
  contentRef,
  align = "end",
  offset = 8,
  padding = 8,
  zIndex = 120,
}: UsePortalPositionOptions<T, C>): CSSProperties {
  const [style, setStyle] = useState<CSSProperties>({
    position: "fixed",
    top: 0,
    left: 0,
    visibility: "hidden",
    zIndex,
  });

  useLayoutEffect(() => {
    if (!open) return;

    let frame = 0;

    const update = () => {
      const trigger = triggerRef.current;
      const content = contentRef.current;
      if (!trigger || !content) return;

      const triggerRect = trigger.getBoundingClientRect();
      const contentRect = content.getBoundingClientRect();
      const viewportWidth = window.innerWidth;
      const viewportHeight = window.innerHeight;
      const width = contentRect.width || 0;
      const height = contentRect.height || 0;

      let left =
        align === "end"
          ? triggerRect.right - width
          : align === "start"
            ? triggerRect.left
            : triggerRect.left + triggerRect.width / 2 - width / 2;
      left = Math.max(
        padding,
        Math.min(left, Math.max(padding, viewportWidth - width - padding))
      );

      const spaceBelow = viewportHeight - triggerRect.bottom - offset - padding;
      const spaceAbove = triggerRect.top - offset - padding;
      let top = triggerRect.bottom + offset;
      let maxHeight = Math.max(120, spaceBelow);

      if (height > spaceBelow && spaceAbove > spaceBelow) {
        maxHeight = Math.max(120, spaceAbove);
        top = Math.max(padding, triggerRect.top - offset - height);
      } else if (height > maxHeight) {
        top = Math.max(padding, triggerRect.bottom + offset);
      }

      top = Math.max(
        padding,
        Math.min(
          top,
          Math.max(
            padding,
            viewportHeight - padding - Math.min(height, maxHeight)
          )
        )
      );

      setStyle({
        position: "fixed",
        top: Math.round(top),
        left: Math.round(left),
        maxHeight: Math.round(maxHeight),
        maxWidth: Math.max(120, viewportWidth - padding * 2),
        overflowY: "auto",
        visibility: "visible",
        zIndex,
      });
    };

    update();
    frame = window.requestAnimationFrame(update);

    const resizeObserver =
      typeof ResizeObserver !== "undefined" ? new ResizeObserver(update) : null;
    if (contentRef.current) resizeObserver?.observe(contentRef.current);
    if (triggerRef.current) resizeObserver?.observe(triggerRef.current);

    window.addEventListener("resize", update);
    window.addEventListener("scroll", update, true);

    return () => {
      window.cancelAnimationFrame(frame);
      resizeObserver?.disconnect();
      window.removeEventListener("resize", update);
      window.removeEventListener("scroll", update, true);
    };
  }, [open, align, offset, padding, triggerRef, contentRef, zIndex]);

  return style;
}
