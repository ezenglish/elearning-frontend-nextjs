import { useEffect, useRef } from "react";

interface RoomShortcuts {
  /** 0 for A, 1 for B, ... */
  onChoose: (optionIndex: number) => void;
  onPrevious?: () => void;
  onNext?: () => void;
}

/** Keys that belong to the control being used: text boxes, lists, the audio slider. */
function isTyping(target: EventTarget | null) {
  if (!(target instanceof HTMLElement)) return false;
  if (target instanceof HTMLInputElement) return target.type !== "radio";
  return target.isContentEditable || ["TEXTAREA", "SELECT"].includes(target.tagName);
}

/** A/B/C/D choose an answer, left and right arrows change question. */
export function useRoomShortcuts(active: boolean, shortcuts: RoomShortcuts) {
  const shortcutsRef = useRef(shortcuts);
  useEffect(() => {
    shortcutsRef.current = shortcuts;
  });

  useEffect(() => {
    if (!active) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.ctrlKey || event.metaKey || event.altKey || event.defaultPrevented) return;
      if (isTyping(event.target)) return;
      if (document.querySelector('[aria-modal="true"]')) return;

      const { onChoose, onPrevious, onNext } = shortcutsRef.current;
      const option = ["a", "b", "c", "d"].indexOf(event.key.toLowerCase());
      if (option >= 0) {
        if (!event.repeat) onChoose(option);
      } else if (event.key === "ArrowLeft" && onPrevious) {
        onPrevious();
      } else if (event.key === "ArrowRight" && onNext) {
        onNext();
      } else {
        return;
      }
      // Without this, an arrow would also change the focused radio button.
      event.preventDefault();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [active]);
}
