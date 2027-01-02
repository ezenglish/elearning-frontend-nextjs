import { useState } from "react";

/**
 * The question whose proof the student asked to see. Asking again hides it, except while
 * the proof of every question is shown: then it brings the text back into view.
 */
export function useProof(showAll: boolean) {
  const [proof, setProof] = useState<{ id: string | null; asked: number }>({ id: null, asked: 0 });
  const isShown = (id: string) => !showAll && proof.id === id;
  return {
    ...proof,
    isShown,
    toggle: (id: string) => setProof({ id: isShown(id) ? null : id, asked: proof.asked + 1 }),
  };
}
