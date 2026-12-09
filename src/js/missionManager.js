export function unlockMissions(state, missionId) {
  if (!state.progress.completedMissions.includes(missionId)) {
    state.progress.completedMissions.push(missionId);
  }
  const next = {
    "phishing-detection": "password-security",
    "password-security": "network-defense",
    "network-defense": "data-recovery",
    "data-recovery": "incident-response",
    "incident-response": "final-challenge"
  }[missionId];
  if (next && !state.progress.unlockedMissions.includes(next)) {
    state.progress.unlockedMissions.push(next);
  }
  return state;
}

export function updateBestScore(state, missionId, score) {
  const previous = state.progress.bestScores[missionId] || 0;
  state.progress.bestScores[missionId] = Math.max(previous, score);
  return state.progress.bestScores[missionId];
}
