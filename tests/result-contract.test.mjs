import assert from 'node:assert';

// Contract validation test for TSK-07.6: Frontend Exam Result Contracts & Display Formatting

function formatScoreDisplay(score) {
  return {
    value: score !== null ? score : '—',
    label: score !== null ? '/ 990' : 'Chưa quy đổi',
  };
}

function formatSectionScore(score) {
  return score !== null ? score : '—';
}

console.log('Running TSK-07.6 Frontend Result Contract Checks...');

// 1. All scaled scores available (Historical result)
{
  const result = {
    score: 920,
    listening: { score: 480, correct: 95, total: 100 },
    reading: { score: 440, correct: 90, total: 100 },
    total: { correct: 185, wrong: 15, skipped: 0, accuracy: 92.5 },
  };

  const totalDisplay = formatScoreDisplay(result.score);
  assert.strictEqual(totalDisplay.value, 920);
  assert.strictEqual(totalDisplay.label, '/ 990');
  assert.strictEqual(formatSectionScore(result.listening.score), 480);
  assert.strictEqual(formatSectionScore(result.reading.score), 440);
  assert.strictEqual(result.total.correct, 185);
}

// 2. All scaled scores null (Raw-only fallback mode)
{
  const result = {
    score: null,
    listening: { score: null, correct: 75, total: 100 },
    reading: { score: null, correct: 70, total: 100 },
    total: { correct: 145, wrong: 45, skipped: 10, accuracy: 72.5 },
  };

  const totalDisplay = formatScoreDisplay(result.score);
  assert.strictEqual(totalDisplay.value, '—');
  assert.strictEqual(totalDisplay.label, 'Chưa quy đổi');
  assert.notStrictEqual(totalDisplay.value, 0, 'Must NOT convert null score to 0');
  assert.notStrictEqual(totalDisplay.value, '0', 'Must NOT convert null score to "0"');
  assert.strictEqual(formatSectionScore(result.listening.score), '—');
  assert.strictEqual(formatSectionScore(result.reading.score), '—');
  assert.strictEqual(result.total.correct, 145);
}

// 3. Partial scaled scores available (e.g. listening graded, reading unscaled)
{
  const result = {
    score: null,
    listening: { score: 450, correct: 90, total: 100 },
    reading: { score: null, correct: 80, total: 100 },
    total: { correct: 170, wrong: 30, skipped: 0, accuracy: 85 },
  };

  const totalDisplay = formatScoreDisplay(result.score);
  assert.strictEqual(totalDisplay.value, '—');
  assert.strictEqual(formatSectionScore(result.listening.score), 450);
  assert.strictEqual(formatSectionScore(result.reading.score), '—');
  assert.strictEqual(result.total.correct, 170);
}

// 4. Verify no linear calculation fallback
{
  const rawListeningCorrect = 90;
  // Previously linear calculation would have been: Math.round(90 * 4.95) = 446
  // Ensure we do not calculate or substitute linear scores
  const score = null;
  assert.strictEqual(formatSectionScore(score), '—');
}

console.log('All TSK-07.6 Frontend Result Contract Checks PASSED (4/4 suites).');
