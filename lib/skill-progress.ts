interface Counts {
  answered: number;
  correct: number;
}

/** Fewer answers than this say nothing about the student. */
const MIN_ANSWERS = 3;
const WEAK_BELOW = 0.6;

export const isWeakSkill = ({ answered, correct }: Counts) =>
  answered >= MIN_ANSWERS && correct / answered < WEAK_BELOW;

/** Weak kinds first, the worst on top; the rest keep their order. */
export function sortByWeakness<T extends Counts>(skills: T[]): T[] {
  const weak = skills.filter(isWeakSkill).sort((a, b) => a.correct / a.answered - b.correct / b.answered);
  return [...weak, ...skills.filter((skill) => !isWeakSkill(skill))];
}
