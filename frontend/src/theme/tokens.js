// frontend/src/theme/tokens.js (WAJIB SAMA DENGAN SPESIFIKASI BAB 4 PDF)
export const TIM = {
  A: { nama: 'Komering', bg: '#A5B4FC', fg: '#1E1B4B' },
  B: { nama: 'Ogan',     bg: '#FDBA74', fg: '#431407' },
  C: { nama: 'Lematang', bg: '#5EEAD4', fg: '#042F2E' },
  D: { nama: 'Musi',     bg: '#F9A8D4', fg: '#500724' },
};

export const TIM_KEYS = ['A', 'B', 'C', 'D'];

export const TIM_BY_NAME = Object.entries(TIM).reduce((acc, [key, value]) => {
  acc[value.nama] = { key, ...value };
  return acc;
}, {});

export function resolveTeamToken(teamOrKey) {
  if (!teamOrKey) return TIM.A;
  const upper = String(teamOrKey).toUpperCase();
  if (TIM[upper]) return TIM[upper];
  if (TIM_BY_NAME[teamOrKey]) return TIM_BY_NAME[teamOrKey];
  return TIM.A;
}

export const THEME_COLORS = {
  primary: '#2563EB',
  primaryHover: '#1D4ED8',
  teal: '#22BFA8',
  arenaBg: '#0B1120',
  arenaSurface: '#131C31',
  arenaBorder: '#24324D',
};
