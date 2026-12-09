export function createGameSession(questionIds) {
  return {
    questionIds,
    index: 0,
    attempts: 0,
    usedHint: false,
    scores: [],
    solved: false
  };
}
