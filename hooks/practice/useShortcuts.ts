import { useEffect, useRef } from "react";

export type ShortcutKey = "space" | "r" | "a" | "d" | "left" | "right" | "up" | "down" | "plus" | "minus";

const NAMED: Record<string, ShortcutKey> = {
  " ": "space",
  ArrowLeft: "left",
  ArrowRight: "right",
  ArrowUp: "up",
  ArrowDown: "down",
  "+": "plus",
  "=": "plus",
  "-": "minus",
  _: "minus",
  đ: "d",
};
/** Holding these down does nothing more: they switch something on and off. */
const ONCE: ShortcutKey[] = ["space", "r"];

function readKey(key: string): ShortcutKey | undefined {
  const lower = key.toLowerCase();
  // A Vietnamese keyboard turns "aa" into "â" and "dd" into "đ".
  const letter = lower.normalize("NFD")[0];
  return NAMED[key] ?? NAMED[lower] ?? (letter === "r" || letter === "a" || letter === "d" ? letter : undefined);
}

/** Text boxes and lists need the keys themselves. Sliders do not: the shortcuts do the same work. */
function isTyping(target: EventTarget | null) {
  if (!(target instanceof HTMLElement)) return false;
  if (target instanceof HTMLInputElement) return !["radio", "range"].includes(target.type);
  return target.isContentEditable || ["TEXTAREA", "SELECT"].includes(target.tagName);
}

/**
 * Keys for the whole page. A key without a handler keeps its normal use. One with a handler
 * never also presses the button that has the focus, so Space right after clicking "Sau" plays
 * the audio; Enter still presses buttons and chooses answers.
 */
export function useShortcuts(active: boolean, handlers: Partial<Record<ShortcutKey, () => void>>) {
  const handlersRef = useRef(handlers);
  useEffect(() => {
    handlersRef.current = handlers;
  });

  useEffect(() => {
    if (!active) return;
    const find = (event: KeyboardEvent) => {
      if (event.ctrlKey || event.metaKey || event.altKey || event.defaultPrevented) return null;
      if (isTyping(event.target) || document.querySelector('[aria-modal="true"]')) return null;
      const key = readKey(event.key);
      const run = key && handlersRef.current[key];
      return run ? { key, run } : null;
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      const found = find(event);
      if (!found) return;
      event.preventDefault();
      if (!event.repeat || !ONCE.includes(found.key)) found.run();
    };
    // Some browsers press the focused button when Space comes up again.
    const handleKeyUp = (event: KeyboardEvent) => {
      if (event.key === " " && find(event)) event.preventDefault();
    };
    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("keyup", handleKeyUp);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("keyup", handleKeyUp);
    };
  }, [active]);
}
