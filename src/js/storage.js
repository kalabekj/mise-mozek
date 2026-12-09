const KEY = "miseMozekProgress";
const QUESTIONS_KEY = "miseMozekQuestions";
const normalizeSettings = settings => ({
  ...settings,
  theme: "scifi"
});

const defaultState = () => ({
  schemaVersion: 1,
  player: { grade: null, mode: "single" },
  progress: {
    completedMissions: [],
    unlockedMissions: ["phishing-detection"],
    bestScores: {},
    securityKeys: [],
    activeMissionSession: null
  },
  settings: { theme: "scifi", sound: true }
});

export function loadState() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return defaultState();
    const parsed = JSON.parse(raw);
    if (!parsed || parsed.schemaVersion !== 1 || !parsed.player || !parsed.progress || !parsed.settings) {
      return defaultState();
    }
    const normalizedState = {
      ...defaultState(),
      ...parsed,
      player: { ...defaultState().player, ...parsed.player },
      progress: {
        ...defaultState().progress,
        ...parsed.progress,
        securityKeys: Array.isArray(parsed.progress.securityKeys) ? parsed.progress.securityKeys : []
      },
      settings: normalizeSettings({ ...defaultState().settings, ...parsed.settings })
    };
    localStorage.setItem(KEY, JSON.stringify(normalizedState));
    return normalizedState;
  } catch {
    return defaultState();
  }
}

export function saveState(state) {
  try {
    const normalized = {
      ...state,
      settings: normalizeSettings(state.settings || {})
    };
    localStorage.setItem(KEY, JSON.stringify(normalized));
    return true;
  } catch {
    return false;
  }
}

export function loadQuestionSet() {
  try {
    const raw = localStorage.getItem(QUESTIONS_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

export function saveQuestionSet(questions) {
  try {
    localStorage.setItem(QUESTIONS_KEY, JSON.stringify(questions));
    return true;
  } catch {
    return false;
  }
}

export function exportState(state) {
  return JSON.stringify(state, null, 2);
}

export function importState(json) {
  const parsed = JSON.parse(json);
  if (!parsed || parsed.schemaVersion !== 1 || !parsed.player || !parsed.progress || !parsed.settings) {
    throw new Error("Neplatná struktura uloženého postupu.");
  }
  return parsed;
}
