export const REPORT_CLASSES = ['XI IPA 2', 'XI IPA 1', 'XI IPS 1'];
export const REPORT_QUIZZES = ['Semua kuis', 'Speed Clash', 'Territory Grid'];
export const REPORT_PERIODS = ['November 2026', 'Oktober 2026'];

const DEFAULT_REPORT = {
  kpis: [
    {
      id: 'sessions',
      label: 'Sesi dimainkan',
      value: '12',
      subtext: '4 sesi per minggu',
      tone: 'neutral',
    },
    {
      id: 'avg-score',
      label: 'Rata-rata skor',
      value: '71',
      subtext: '+6 dari Oktober',
      tone: 'success',
    },
    {
      id: 'participation',
      label: 'Partisipasi',
      value: '94%',
      subtext: '30 dari 32 siswa aktif',
      tone: 'neutral',
    },
    {
      id: 'hots-accuracy',
      label: 'Akurasi soal HOTS',
      value: '44%',
      subtext: 'Di bawah target 60%',
      tone: 'warning',
    },
  ],
  bloomLevels: [
    { level: 'C1', percent: 88 },
    { level: 'C2', percent: 79 },
    { level: 'C3', percent: 64 },
    { level: 'C4', percent: 46 },
    { level: 'C5', percent: 34 },
  ],
  chartTitle: 'Akurasi turun tajam mulai level C4',
  recommendation:
    'Saran: tambah 2–3 soal C4 per sesi, dan pakai Rebut Sawah supaya soal analisis dikerjakan berdiskusi.',
  studentsAtRisk: [
    {
      id: 's-1',
      initials: 'BP',
      name: 'Bagas Pratama',
      reason: 'Akurasi C3 rendah, sering menjawab di 2 detik pertama',
      score: '48',
      isMissing: false,
    },
    {
      id: 's-2',
      initials: 'IP',
      name: 'Intan Permata',
      reason: 'Tidak ikut 2 sesi terakhir',
      score: '—',
      isMissing: true,
    },
    {
      id: 's-3',
      initials: 'FR',
      name: 'Fajar Ramadhan',
      reason: 'Skor turun 15 poin dalam 2 minggu',
      score: '56',
      isMissing: false,
    },
    {
      id: 's-4',
      initials: 'RM',
      name: 'Rizky Maulana',
      reason: 'Benar di C1–C2, hampir selalu salah di C4',
      score: '58',
      isMissing: false,
    },
  ],
  hardestQuestions: [
    {
      id: 'hq-1',
      prompt: 'Tabungan naik Rp5.000 per minggu dari Rp20.000. Kapan mencapai Rp100.000?',
      bloom: 'C4',
      correctRate: 31,
      topDistractor: 'Jawaban 20 minggu (lupa nilai awal)',
    },
    {
      id: 'hq-2',
      prompt: 'Model mana yang cocok untuk pertumbuhan bakteri: aritmetika atau geometri?',
      bloom: 'C5',
      correctRate: 35,
      topDistractor: 'Aritmetika',
    },
    {
      id: 'hq-3',
      prompt: 'Jumlah 10 suku pertama deret 2 + 4 + 6 + ... adalah?',
      bloom: 'C3',
      correctRate: 52,
      topDistractor: '100 (lupa suku pertama)',
    },
  ],
};

const CLASS_DELTAS = {
  'XI IPA 2': { scoreOffset: 0, hotsOffset: 0, participation: '94%', activeText: '30 dari 32 siswa aktif' },
  'XI IPA 1': { scoreOffset: 5, hotsOffset: 8, participation: '97%', activeText: '33 dari 34 siswa aktif' },
  'XI IPS 1': { scoreOffset: -4, hotsOffset: -5, participation: '90%', activeText: '27 dari 30 siswa aktif' },
};

const QUIZ_DELTAS = {
  'Semua kuis': { sessionCount: 12, sessionSub: '4 sesi per minggu', bloomShift: 0 },
  'Speed Clash': { sessionCount: 7, sessionSub: 'Mode pemanasan cepat', bloomShift: 3 },
  'Territory Grid': { sessionCount: 5, sessionSub: 'Mode strategi tim', bloomShift: -2 },
};

const PERIOD_DELTAS = {
  'November 2026': { scoreShift: 0, subScore: '+6 dari Oktober' },
  'Oktober 2026': { scoreShift: -6, subScore: '+3 dari September' },
};

function clampPercent(val) {
  return Math.max(15, Math.min(98, val));
}

export function getFilteredReport({ selectedClass, selectedQuiz, selectedPeriod }) {
  const isDefault =
    selectedClass === 'XI IPA 2' &&
    selectedQuiz === 'Semua kuis' &&
    selectedPeriod === 'November 2026';

  if (isDefault) {
    return DEFAULT_REPORT;
  }

  const cls = CLASS_DELTAS[selectedClass] || CLASS_DELTAS['XI IPA 2'];
  const quiz = QUIZ_DELTAS[selectedQuiz] || QUIZ_DELTAS['Semua kuis'];
  const period = PERIOD_DELTAS[selectedPeriod] || PERIOD_DELTAS['November 2026'];

  const avgScore = 71 + cls.scoreOffset + period.scoreShift;
  const hotsAccuracy = clampPercent(44 + cls.hotsOffset + quiz.bloomShift);

  return {
    ...DEFAULT_REPORT,
    kpis: [
      {
        id: 'sessions',
        label: 'Sesi dimainkan',
        value: String(quiz.sessionCount),
        subtext: quiz.sessionSub,
        tone: 'neutral',
      },
      {
        id: 'avg-score',
        label: 'Rata-rata skor',
        value: String(avgScore),
        subtext: period.subScore,
        tone: 'success',
      },
      {
        id: 'participation',
        label: 'Partisipasi',
        value: cls.participation,
        subtext: cls.activeText,
        tone: 'neutral',
      },
      {
        id: 'hots-accuracy',
        label: 'Akurasi soal HOTS',
        value: `${hotsAccuracy}%`,
        subtext: hotsAccuracy >= 60 ? 'Memenuhi target 60%' : 'Di bawah target 60%',
        tone: hotsAccuracy >= 60 ? 'success' : 'warning',
      },
    ],
    bloomLevels: DEFAULT_REPORT.bloomLevels.map((item) => ({
      ...item,
      percent: clampPercent(item.percent + cls.scoreOffset + quiz.bloomShift + period.scoreShift / 2),
    })),
  };
}
