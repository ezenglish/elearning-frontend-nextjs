import assert from "node:assert/strict";
import test from "node:test";
import { isWeakSkill, sortByWeakness } from "../lib/skill-progress.ts";

test("a kind is weak only with enough answers and under 60% right", () => {
  assert.equal(isWeakSkill({ answered: 2, correct: 0 }), false);
  assert.equal(isWeakSkill({ answered: 3, correct: 1 }), true);
  assert.equal(isWeakSkill({ answered: 5, correct: 3 }), false);
});

test("weak kinds come first, worst on top, others keep their order", () => {
  const skills = [
    { name: "new", answered: 0, correct: 0 },
    { name: "weak", answered: 10, correct: 5 },
    { name: "good", answered: 10, correct: 9 },
    { name: "worst", answered: 4, correct: 0 },
  ];
  assert.deepEqual(sortByWeakness(skills).map((s) => s.name), ["worst", "weak", "new", "good"]);
});
