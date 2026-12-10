import {
  CLASS_LIST,
  INITIAL_QUESTIONS,
  INITIAL_QUIZZES,
  INITIAL_SESSIONS,
} from '../data/dashboardData';
import { getFilteredReport } from '../data/reportData';

const BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000';
export const PAKAI_DUMMY = true; // Tahap template UI: true. Setelah semua endpoint API siap: false.

const TOKEN_KEY = 'token';
const TEACHER_KEY = 'dolan_guru_profile';
const PAIRING_KEY = 'dolan_smartboard_pairing';
const DUMMY_DB_KEY = 'dolan_dummy_db_v1';

const DEFAULT_TEACHER = {
  id: 1,
  initials: 'RZ',
  name: '[Nama Guru]',
  subject: 'Matematika · SMA',
  school: '[Nama]',
  email: 'guru@dolan.sch.id',
};

const DEFAULT_SMARTBOARDS = [
  {
    id: 'sb-1',
    name: 'Smartboard ruang XI IPA 2',
    kodePairing: '482190',
    statusText: 'Aktif sekarang · terhubung 07.15',
    connected: true,
  },
  {
    id: 'sb-2',
    name: 'Smartboard laboratorium',
    kodePairing: '930114',
    statusText: 'Terakhir dipakai Jumat, 28 Nov',
    connected: true,
  },
];

function seedDummySessions() {
  const roomCodes = ['482913', '715204', '394812', '602418', '551907'];
  const quizIds = ['quiz-b3', 'quiz-b2', 'quiz-b3', 'quiz-bio', 'quiz-b1'];
  return INITIAL_SESSIONS.map((s, idx) => ({
    ...s,
    kodeRoom: s.kodeRoom || roomCodes[idx] || String(100000 + idx * 11111),
    quizId: s.quizId || quizIds[idx] || 'quiz-b3',
    questionCount: s.questionCount || 10,
  }));
}

function getDummyDb() {
  try {
    const raw = localStorage.getItem(DUMMY_DB_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.quizzes) && Array.isArray(parsed.sessions)) {
        return parsed;
      }
    }
  } catch {
    // Abaikan error parse storage dan gunakan seed awal
  }
  const seeded = {
    quizzes: INITIAL_QUIZZES,
    questions: INITIAL_QUESTIONS,
    sessions: seedDummySessions(),
    classes: CLASS_LIST,
    smartboards: DEFAULT_SMARTBOARDS,
    teacher: DEFAULT_TEACHER,
  };
  saveDummyDb(seeded);
  return seeded;
}

function saveDummyDb(db) {
  try {
    localStorage.setItem(DUMMY_DB_KEY, JSON.stringify(db));
  } catch {
    // Abaikan jika storage penuh/tidak tersedia
  }
}

function generateRoomCode() {
  return String(Math.floor(100000 + Math.random() * 900000));
}

function computeInitials(nama) {
  const words = String(nama || '')
    .replace(/[^a-zA-Z\s]/g, '')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (words.length >= 2) {
    return `${words[0][0]}${words[1][0]}`.toUpperCase();
  }
  if (words.length === 1 && words[0].length >= 2) {
    return words[0].slice(0, 2).toUpperCase();
  }
  return 'RZ';
}

export function getStoredToken() {
  return localStorage.getItem(TOKEN_KEY) || '';
}

export function getStoredTeacher() {
  try {
    const raw = localStorage.getItem(TEACHER_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function setStoredAuth(token, guru) {
  if (token) {
    localStorage.setItem(TOKEN_KEY, token);
  }
  if (guru) {
    const normalized = {
      id: guru.id || 1,
      initials: guru.initials || computeInitials(guru.name || guru.nama),
      name: guru.name || guru.nama || '[Nama Guru]',
      subject: guru.subject || (guru.mapel ? `${guru.mapel} · SMA` : 'Matematika · SMA'),
      school: guru.school || guru.sekolah || '[Nama]',
      email: guru.email || 'guru@dolan.sch.id',
    };
    localStorage.setItem(TEACHER_KEY, JSON.stringify(normalized));
    return normalized;
  }
  return null;
}

export function clearStoredAuth() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(TEACHER_KEY);
}

export function getStoredPairing() {
  try {
    const raw = localStorage.getItem(PAIRING_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function setStoredPairing(pairing) {
  localStorage.setItem(PAIRING_KEY, JSON.stringify(pairing));
}

export function clearStoredPairing() {
  localStorage.removeItem(PAIRING_KEY);
}

export async function panggil(url, opsi = {}) {
  const token = getStoredToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(opsi.headers || {}),
  };

  const res = await fetch(`${BASE}/api${url}`, {
    ...opsi,
    headers,
  });

  let json;
  try {
    json = await res.json();
  } catch {
    json = {};
  }

  if (res.status === 401) {
    clearStoredAuth();
  }

  if (!res.ok) {
    throw new Error(json.pesan || `Permintaan gagal (${res.status})`);
  }

  return json.data;
}

// ==================== AUTH & PAIRING ====================
export async function loginGuru({ email, password }) {
  const cleanEmail = String(email || '').trim();
  const cleanPassword = String(password || '');

  if (!cleanEmail || !cleanPassword) {
    throw new Error('Email dan password wajib diisi.');
  }

  if (PAKAI_DUMMY) {
    const db = getDummyDb();
    const nama = cleanEmail === 'guru@dolan.sch.id' ? 'Rizky Pratama' : db.teacher.name;
    const guru = {
      id: 1,
      nama,
      email: cleanEmail,
      mapel: 'Matematika',
      sekolah: 'SMA Nusantara',
      initials: computeInitials(nama),
    };
    const token = `dummy-jwt-${Date.now()}`;
    const stored = setStoredAuth(token, guru);
    return { token, guru: stored };
  }

  const data = await panggil('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email: cleanEmail, password: cleanPassword }),
  });

  const stored = setStoredAuth(data.token, data.guru);
  return { token: data.token, guru: stored };
}

export function logoutGuru() {
  clearStoredAuth();
}

export async function pairingSmartboard({ kodePairing, namaPerangkat = 'Smartboard Kelas' }) {
  const cleanCode = String(kodePairing || '').trim().toUpperCase();
  if (!cleanCode || cleanCode.length < 4) {
    throw new Error('Kode pairing minimal 4 karakter.');
  }

  if (PAKAI_DUMMY) {
    const db = getDummyDb();
    const device = {
      id: `sb-${Date.now()}`,
      name: namaPerangkat.trim() || `Smartboard ${cleanCode}`,
      kodePairing: cleanCode,
      statusText: `Aktif sekarang · kode ${cleanCode}`,
      connected: true,
      pairedAt: new Date().toISOString(),
    };
    db.smartboards = [device, ...db.smartboards];
    saveDummyDb(db);
    setStoredPairing(device);
    return device;
  }

  const data = await panggil('/auth/pairing', {
    method: 'POST',
    body: JSON.stringify({ kodePairing: cleanCode, nama: namaPerangkat }),
  });
  setStoredPairing(data);
  return data;
}

export async function ambilDaftarSmartboard() {
  if (PAKAI_DUMMY) {
    return getDummyDb().smartboards;
  }
  return panggil('/smartboard');
}

export async function simpanSmartboards(smartboards) {
  if (PAKAI_DUMMY) {
    const db = getDummyDb();
    db.smartboards = smartboards;
    saveDummyDb(db);
    return smartboards;
  }
  return smartboards;
}

// ==================== PROFIL GURU ====================
export async function ambilProfilGuru() {
  if (PAKAI_DUMMY) {
    return getStoredTeacher() || getDummyDb().teacher;
  }
  return getStoredTeacher() || DEFAULT_TEACHER;
}

export async function ubahProfilGuru(teacherData) {
  if (PAKAI_DUMMY) {
    const db = getDummyDb();
    db.teacher = teacherData;
    saveDummyDb(db);
    setStoredAuth(getStoredToken() || 'dummy-jwt', teacherData);
    return teacherData;
  }
  setStoredAuth(getStoredToken(), teacherData);
  return teacherData;
}

// ==================== KUIS & SOAL ====================
export async function ambilDaftarKuis() {
  if (PAKAI_DUMMY) {
    return getDummyDb().quizzes;
  }
  return panggil('/kuis');
}

export async function ambilDetailKuis(id) {
  if (PAKAI_DUMMY) {
    const db = getDummyDb();
    const quiz = db.quizzes.find((q) => q.id === id) || null;
    const soal = db.questions.filter((s) => s.quizId === id);
    return { ...quiz, soal };
  }
  return panggil(`/kuis/${id}`);
}

export async function buatKuis(quizData) {
  if (PAKAI_DUMMY) {
    const db = getDummyDb();
    const created = { ...quizData, id: quizData.id || `quiz-${Date.now()}` };
    db.quizzes = [...db.quizzes, created];
    saveDummyDb(db);
    return created;
  }
  return panggil('/kuis', {
    method: 'POST',
    body: JSON.stringify(quizData),
  });
}

export async function ubahKuis(id, quizData) {
  if (PAKAI_DUMMY) {
    const db = getDummyDb();
    const updated = { ...quizData, id };
    db.quizzes = db.quizzes.map((qz) => (qz.id === id ? updated : qz));
    saveDummyDb(db);
    return updated;
  }
  return panggil(`/kuis/${id}`, {
    method: 'PUT',
    body: JSON.stringify(quizData),
  });
}

export async function hapusKuis(id) {
  if (PAKAI_DUMMY) {
    const db = getDummyDb();
    db.quizzes = db.quizzes.filter((qz) => qz.id !== id);
    db.questions = db.questions.filter((q) => q.quizId !== id);
    saveDummyDb(db);
    return { id };
  }
  return panggil(`/kuis/${id}`, { method: 'DELETE' });
}

export async function ambilDaftarSoal(kuisId) {
  if (PAKAI_DUMMY) {
    const all = getDummyDb().questions;
    return kuisId ? all.filter((q) => q.quizId === kuisId) : all;
  }
  if (kuisId) {
    const detail = await panggil(`/kuis/${kuisId}`);
    return detail?.soal || [];
  }
  return panggil('/soal');
}

export async function simpanSoal(soal) {
  if (PAKAI_DUMMY) {
    const db = getDummyDb();
    const created = { ...soal, id: soal.id || `q-${Date.now()}` };
    db.questions = [created, ...db.questions];
    saveDummyDb(db);
    return created;
  }
  return panggil('/soal', {
    method: 'POST',
    body: JSON.stringify(soal),
  });
}

export async function ubahSoal(id, soal) {
  if (PAKAI_DUMMY) {
    const db = getDummyDb();
    const updated = { ...soal, id };
    db.questions = db.questions.map((item) => (item.id === id ? updated : item));
    saveDummyDb(db);
    return updated;
  }
  return panggil(`/soal/${id}`, {
    method: 'PUT',
    body: JSON.stringify(soal),
  });
}

export async function hapusSoal(id) {
  if (PAKAI_DUMMY) {
    const db = getDummyDb();
    db.questions = db.questions.filter((item) => item.id !== id);
    saveDummyDb(db);
    return { id };
  }
  return panggil(`/soal/${id}`, { method: 'DELETE' });
}

// ==================== KELAS & SISWA ====================
export async function ambilDaftarKelas() {
  if (PAKAI_DUMMY) {
    return getDummyDb().classes;
  }
  return panggil('/kelas');
}

export async function buatKelas(kelasData) {
  if (PAKAI_DUMMY) {
    const db = getDummyDb();
    const created = { ...kelasData, id: kelasData.id || `c-${Date.now()}` };
    db.classes = [...db.classes, created];
    saveDummyDb(db);
    return created;
  }
  return panggil('/kelas', {
    method: 'POST',
    body: JSON.stringify(kelasData),
  });
}

export async function ubahKelas(id, kelasData) {
  if (PAKAI_DUMMY) {
    const db = getDummyDb();
    db.classes = db.classes.map((cls) => (cls.id === id ? { ...cls, ...kelasData, id } : cls));
    saveDummyDb(db);
    return db.classes.find((cls) => cls.id === id);
  }
  return panggil(`/kelas/${id}`, {
    method: 'PUT',
    body: JSON.stringify(kelasData),
  });
}

export async function hapusKelas(id) {
  if (PAKAI_DUMMY) {
    const db = getDummyDb();
    db.classes = db.classes.filter((cls) => cls.id !== id);
    saveDummyDb(db);
    return { id };
  }
  return panggil(`/kelas/${id}`, { method: 'DELETE' });
}

export async function ambilDaftarSiswa(kelasId) {
  if (PAKAI_DUMMY) {
    const cls = getDummyDb().classes.find((c) => c.id === kelasId);
    return cls?.roster || [];
  }
  return panggil(`/kelas/${kelasId}/siswa`);
}

export async function tambahSiswa(kelasId, siswaData) {
  if (PAKAI_DUMMY) {
    const db = getDummyDb();
    const created = { ...siswaData, id: siswaData.id || `s-${Date.now()}` };
    db.classes = db.classes.map((cls) => {
      if (cls.id !== kelasId) return cls;
      const roster = [...cls.roster, created];
      return { ...cls, roster, students: Math.max(cls.students + 1, roster.length) };
    });
    saveDummyDb(db);
    return created;
  }
  return panggil(`/kelas/${kelasId}/siswa`, {
    method: 'POST',
    body: JSON.stringify(siswaData),
  });
}

export async function ubahSiswa(id, siswaData) {
  if (PAKAI_DUMMY) {
    const db = getDummyDb();
    db.classes = db.classes.map((cls) => ({
      ...cls,
      roster: cls.roster.map((s) => (s.id === id ? { ...s, ...siswaData, id } : s)),
    }));
    saveDummyDb(db);
    return { ...siswaData, id };
  }
  return panggil(`/siswa/${id}`, {
    method: 'PUT',
    body: JSON.stringify(siswaData),
  });
}

export async function hapusSiswa(id) {
  if (PAKAI_DUMMY) {
    const db = getDummyDb();
    db.classes = db.classes.map((cls) => {
      const nextRoster = cls.roster.filter((s) => s.id !== id);
      const changed = nextRoster.length !== cls.roster.length;
      return changed
        ? { ...cls, roster: nextRoster, students: Math.max(0, cls.students - 1) }
        : cls;
    });
    saveDummyDb(db);
    return { id };
  }
  return panggil(`/siswa/${id}`, { method: 'DELETE' });
}

export async function simpanDaftarKelas(classes) {
  if (PAKAI_DUMMY) {
    const db = getDummyDb();
    db.classes = classes;
    saveDummyDb(db);
    return classes;
  }
  return classes;
}

// ==================== SESI GAME ====================
export async function ambilDaftarSesi(status = '') {
  if (PAKAI_DUMMY) {
    const sessions = getDummyDb().sessions;
    return status ? sessions.filter((s) => s.status === status) : sessions;
  }
  const query = status ? `?status=${encodeURIComponent(status)}` : '';
  return panggil(`/sesi${query}`);
}

export async function ambilDetailSesi(id) {
  if (PAKAI_DUMMY) {
    const db = getDummyDb();
    const session = db.sessions.find((s) => s.id === id) || db.sessions[0] || null;
    if (!session) return null;
    const quizQuestions = db.questions.filter((q) => q.quizId === session.quizId);
    const fallbackQuestions = quizQuestions.length > 0 ? quizQuestions : db.questions.slice(0, 4);
    return { ...session, questions: fallbackQuestions };
  }
  return panggil(`/sesi/${id}`);
}

export async function buatSesi(sesiData) {
  if (PAKAI_DUMMY) {
    const db = getDummyDb();
    const created = {
      ...sesiData,
      id: sesiData.id || `ses-${Date.now()}`,
      kodeRoom: sesiData.kodeRoom || generateRoomCode(),
    };
    db.sessions = [created, ...db.sessions];
    saveDummyDb(db);
    return created;
  }
  return panggil('/sesi', {
    method: 'POST',
    body: JSON.stringify(sesiData),
  });
}

export async function ubahSesi(id, sesiData) {
  if (PAKAI_DUMMY) {
    const db = getDummyDb();
    let updated = null;
    db.sessions = db.sessions.map((s) => {
      if (s.id !== id) return s;
      updated = { ...s, ...sesiData, id };
      return updated;
    });
    saveDummyDb(db);
    return updated;
  }
  return panggil(`/sesi/${id}`, {
    method: 'PUT',
    body: JSON.stringify(sesiData),
  });
}

export async function hapusSesi(id) {
  if (PAKAI_DUMMY) {
    const db = getDummyDb();
    db.sessions = db.sessions.filter((s) => s.id !== id);
    saveDummyDb(db);
    return { id };
  }
  return panggil(`/sesi/${id}`, { method: 'DELETE' });
}

// ==================== LAPORAN ====================
export async function ambilLaporan({ kelasId, selectedClass, selectedQuiz, selectedPeriod }) {
  if (PAKAI_DUMMY) {
    return getFilteredReport({ selectedClass, selectedQuiz, selectedPeriod });
  }
  const targetId = kelasId || 1;
  return panggil(`/laporan/kelas/${targetId}`);
}
