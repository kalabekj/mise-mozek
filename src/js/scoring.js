export function scoreAttempt(attempt, usedHint) {
  if (attempt <= 1) return usedHint ? 80 : 100;
  if (attempt === 2) return usedHint ? 40 : 60;
  if (attempt === 3) return usedHint ? 10 : 30;
  return 0;
}

export function scoreQuestion(attempt, usedHint, solved) {
  if (!solved) return 0;
  return scoreAttempt(attempt, usedHint);
}

export function missionScore(questionScores, completedOnce) {
  const base = questionScores.reduce((sum, score) => sum + score, 0);
  return base + (completedOnce ? 100 : 0);
}
