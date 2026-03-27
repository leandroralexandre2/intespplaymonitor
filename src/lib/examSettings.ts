const SETTINGS_KEY = 'confenplay_exam_settings';

export interface ExamSettings {
  durationSeconds: number;
  maxInfractions: number;
}

const DEFAULTS: ExamSettings = {
  durationSeconds: 600,
  maxInfractions: 3,
};

export function getExamSettings(): ExamSettings {
  const raw = localStorage.getItem(SETTINGS_KEY);
  if (!raw) return DEFAULTS;
  try { return { ...DEFAULTS, ...JSON.parse(raw) }; } catch { return DEFAULTS; }
}

export function saveExamSettings(s: ExamSettings) {
  localStorage.setItem(SETTINGS_KEY, JSON.stringify(s));
}
