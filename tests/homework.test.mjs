import assert from "node:assert";
import {
  getPartKind,
  missingInDraft,
  outline,
  parsePastedQuestions,
  partLabel,
  toDraft,
} from "../lib/homework.ts";

// Word: numbered questions, one option per line.
{
  const [first, second] = parsePastedQuestions(
    "1. What are they discussing?\nA. A delivery\nB. A schedule\nC. A contract\nD. A budget\nĐáp án: B\nGiải thích: vì có lịch\n\n2) When?\n(A) Now\n(B) Later\n"
  );
  assert.equal(first.text, "What are they discussing?");
  assert.deepEqual(first.options.map((o) => o.text), ["A delivery", "A schedule", "A contract", "A budget"]);
  assert.equal(first.correct, "B");
  assert.equal(first.explanation, "vì có lịch");
  assert.equal(second.text, "When?");
  assert.equal(second.options.length, 2);
  assert.equal(second.correct, null);
}
// Decomposed accents, options on one line, starred answer, text over two lines.
{
  const [q] = parsePastedQuestions("Câu 7: She ---- the\nreport.\nA. write *B. wrote C. writes D. writing".normalize("NFD"));
  assert.equal(q.text, "She ---- the\nreport.");
  assert.deepEqual(q.options.map((o) => o.text), ["write", "wrote", "writes", "writing"]);
  assert.equal(q.correct, "B");
}
// Without numbers a blank line starts the next question.
{
  const list = parsePastedQuestions("First?\nA. a\nB. b\nAnswer: A\n\nSecond?\nA. c\nB. d");
  assert.deepEqual(list.map((q) => q.text), ["First?", "Second?"]);
}
// Excel rows, with and without a number column; an answer that is not an option is dropped.
{
  const list = parsePastedQuestions("1\tHe is ----\tgo\tgoing\tgone\twent\tb\nShe\tA. x\tB. y\tC. z\tH");
  assert.equal(list[0].text, "He is ----");
  assert.equal(list[0].correct, "B");
  assert.deepEqual(list[1].options.map((o) => o.text), ["x", "y", "z"]);
  assert.equal(list[1].correct, null);
}
assert.deepEqual(parsePastedQuestions("  \n\n"), []);

// Part names, including old data with free titles.
assert.equal(partLabel({ part_no: 3, title: "Part 3: Hội thoại ngắn" }), "Part 3: Hội thoại ngắn");
assert.equal(partLabel({ part_no: 1, title: "Grammar" }), "Part 1: Grammar");
assert.equal(partLabel({ part_no: 8, title: "Từ vựng" }), "Từ vựng");
assert.equal(partLabel({ part_no: 2, title: "" }), "Part 2");
assert.equal(getPartKind({ part_no: 2, title: "Part 2: Hỏi và đáp" }).options, 3);
assert.equal(getPartKind({ part_no: 5, title: "Grammar" }).no, 0);

// Numbering runs through all parts; what is missing is named.
{
  const question = (id, order, options = []) => ({
    question_id: id, question_text: "x", explanation: null, score: "1.00", order_index: order, question_options: options,
  });
  const parts = outline({
    assignment_parts: [
      { part_no: 5, title: "Part 5", order_index: 4, question_groups: [{ order_index: 1, assignment_questions: [question("c", 1)] }] },
      { part_no: 3, title: "Part 3", order_index: 2, question_groups: [{ order_index: 1, assignment_questions: [question("b", 2), question("a", 1)] }] },
    ],
  });
  const flat = parts.flatMap((p) => p.groups.flatMap((g) => g.questions));
  assert.deepEqual(flat.map((e) => [e.no, e.question.question_id]), [[1, "a"], [2, "b"], [3, "c"]]);

  const kind = getPartKind({ part_no: 5, title: "Part 5" });
  const draft = toDraft(question("d", 1), kind);
  assert.equal(draft.score, "1");
  assert.deepEqual(missingInDraft(draft, kind), ["Còn thiếu đáp án A, B, C, D", "Chưa chọn đáp án đúng"]);
  const heard = getPartKind({ part_no: 2, title: "Part 2" });
  assert.deepEqual(missingInDraft({ ...toDraft(question("e", 1), heard), text: "", correct: "A" }, heard), []);
}
console.log("homework: ok");
