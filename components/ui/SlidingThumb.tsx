"use client";

import { useEffect, useRef } from "react";

/**
 * The white pill of a segmented control. It slides to whichever button is
 * selected (`aria-selected` or `aria-pressed`). Render it inside the control,
 * which has to be `relative isolate`.
 */
export function SlidingThumb() {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const thumb = ref.current;
    const track = thumb?.parentElement;
    if (!thumb || !track) return;

    const place = () => {
      const active = track.querySelector<HTMLElement>(
        ':scope > [aria-selected="true"], :scope > [aria-pressed="true"]'
      );
      if (!active?.offsetWidth) {
        delete track.dataset.thumb;
        return;
      }
      thumb.style.width = `${active.offsetWidth}px`;
      thumb.style.height = `${active.offsetHeight}px`;
      thumb.style.transform = `translate(${active.offsetLeft}px, ${active.offsetTop}px)`;
      // Transitions only apply once `data-thumb` is set, so the first position does not slide in.
      void thumb.offsetWidth;
      // On narrow screens the strip scrolls: keep the selected button in the middle.
      track.scrollLeft = active.offsetLeft - (track.clientWidth - active.offsetWidth) / 2;
      track.dataset.thumb = "";
    };

    place();
    const resize = new ResizeObserver(place);
    resize.observe(track);
    const selection = new MutationObserver(place);
    selection.observe(track, {
      subtree: true,
      childList: true,
      attributeFilter: ["aria-selected", "aria-pressed"],
    });
    return () => {
      resize.disconnect();
      selection.disconnect();
    };
  }, []);

  return <span ref={ref} aria-hidden="true" className="segment-thumb" />;
}
