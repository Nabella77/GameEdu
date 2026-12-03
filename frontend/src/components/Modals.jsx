import { useState } from 'react';
import { CLASS_LIST, INITIAL_GAME_MODES } from '../data/dashboardData';

export function SessionModal({ initialModeId, initialChapter, onClose, onLaunch }) {
  const [selectedMode, setSelectedMode] = useState(initialModeId || 'speed-clash');
  const [selectedClass, setSelectedClass] = useState(CLASS_LIST[1].name);
  const [chapter, setChapter] = useState(initialChapter || 'Bab 3 · Barisan dan deret');

  const handleSubmit = (e) => {
    e.preventDefault();
    const modeObj = INITIAL_GAME_MODES.find((m) => m.id === selectedMode);
    onLaunch({
      modeName: modeObj ? modeObj.name : 'Speed Clash',
      className: selectedClass,
      chapter,
    });
  };

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="session-modal-title">
      <div className="modal-card">
        <div className="modal-header">
          <h3 id="session-modal-title" className="modal-title">
            Buat sesi game baru
          </h3>
          <button type="button" className="modal-close" onClick={onClose} aria-label="Tutup">
            ×
          </button>
        </div>

        <form onSubmit={handleSubmit} className="modal-form">
          <label className="form-field">
            <span>Mode permainan</span>
            <select value={selectedMode} onChange={(e) => setSelectedMode(e.target.value)}>
              {INITIAL_GAME_MODES.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name} — {m.description}
                </option>
              ))}
            </select>
          </label>

          <label className="form-field">
            <span>Pilih kelas</span>
            <select value={selectedClass} onChange={(e) => setSelectedClass(e.target.value)}>
              {CLASS_LIST.map((c) => (
                <option key={c.id} value={c.name}>
                  {c.name} ({c.students} siswa)
                </option>
              ))}
            </select>
          </label>

          <label className="form-field">
            <span>Bab materi</span>
            <input
              type="text"
              value={chapter}
              onChange={(e) => setChapter(e.target.value)}
              required
            />
          </label>

          <div className="modal-actions">
            <button type="button" className="btn-secondary" onClick={onClose}>
              Batal
            </button>
            <button type="submit" className="btn-primary">
              Mulai sesi
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export function QuestionModal({
  editingQuestion,
  quizzes = [],
  defaultQuizId,
  onClose,
  onSave,
}) {
  const initialQuizId = editingQuestion?.quizId || defaultQuizId || quizzes[0]?.id || 'quiz-b3';
  const [quizId, setQuizId] = useState(initialQuizId);
  const [level, setLevel] = useState(editingQuestion?.level || 'C2');
  const [type, setType] = useState(editingQuestion?.type || 'Pilihan ganda');
  const [duration, setDuration] = useState(editingQuestion?.duration || 25);
  const [question, setQuestion] = useState(editingQuestion?.question || '');

  const activeQuiz = quizzes.find((q) => q.id === quizId);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!question.trim()) return;
    onSave({
      id: editingQuestion?.id || `q-${Date.now()}`,
      quizId,
      level,
      type,
      duration: Number(duration) || 20,
      question: question.trim(),
      chapter: activeQuiz?.title || editingQuestion?.chapter || 'Bab 3',
    });
  };

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="question-modal-title">
      <div className="modal-card">
        <div className="modal-header">
          <h3 id="question-modal-title" className="modal-title">
            {editingQuestion ? 'Edit soal' : 'Tambah soal'}
            {activeQuiz ? ` · ${activeQuiz.code}` : ''}
          </h3>
          <button type="button" className="modal-close" onClick={onClose} aria-label="Tutup">
            ×
          </button>
        </div>

        <form onSubmit={handleSubmit} className="modal-form">
          {quizzes.length > 0 && (
            <label className="form-field">
              <span>Kuis / Bab</span>
              <select
                value={quizId}
                onChange={(e) => setQuizId(e.target.value)}
                disabled={Boolean(editingQuestion)}
              >
                {quizzes.map((qz) => (
                  <option key={qz.id} value={qz.id}>
                    {qz.title} ({qz.subject})
                  </option>
                ))}
              </select>
            </label>
          )}

          <div className="form-row-3">
            <label className="form-field">
              <span>Level Bloom</span>
              <select value={level} onChange={(e) => setLevel(e.target.value)}>
                <option value="C1">C1</option>
                <option value="C2">C2</option>
                <option value="C3">C3</option>
                <option value="C4">C4</option>
                <option value="C5">C5</option>
                <option value="C6">C6</option>
              </select>
            </label>

            <label className="form-field">
              <span>Tipe soal</span>
              <select value={type} onChange={(e) => setType(e.target.value)}>
                <option value="Pilihan ganda">Pilihan ganda</option>
                <option value="Benar/salah">Benar/salah</option>
                <option value="Isian singkat">Isian singkat</option>
              </select>
            </label>

            <label className="form-field">
              <span>Durasi (detik)</span>
              <input
                type="number"
                min="10"
                max="180"
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
              />
            </label>
          </div>

          <label className="form-field">
            <span>Pertanyaan</span>
            <textarea
              rows={3}
              placeholder="Tuliskan teks soal di sini..."
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              required
            />
          </label>

          <div className="modal-actions">
            <button type="button" className="btn-secondary" onClick={onClose}>
              Batal
            </button>
            <button type="submit" className="btn-primary">
              Simpan soal
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

const BADGE_PRESETS = [
  { bg: '#FDEBD6', color: '#8C5828', label: 'Oranye' },
  { bg: '#EBF0FE', color: '#2B4CB8', label: 'Biru' },
  { bg: '#DCF7F0', color: '#176B58', label: 'Hijau' },
  { bg: '#FCE7F3', color: '#9D174D', label: 'Merah muda' },
  { bg: '#FEF3C7', color: '#92400E', label: 'Kuning' },
];

export function QuizModal({ editingQuiz, onClose, onSave }) {
  const [title, setTitle] = useState(editingQuiz?.title || '');
  const [code, setCode] = useState(editingQuiz?.code || '');
  const [subject, setSubject] = useState(editingQuiz?.subject || 'Matematika');
  const [grade, setGrade] = useState(editingQuiz?.grade || 'Kelas XI');
  const [status, setStatus] = useState(editingQuiz?.status || 'Draf');
  const [presetIndex, setPresetIndex] = useState(() => {
    if (!editingQuiz) return 1;
    const found = BADGE_PRESETS.findIndex((p) => p.bg === editingQuiz.badgeBg);
    return found >= 0 ? found : 1;
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    const preset = BADGE_PRESETS[presetIndex] || BADGE_PRESETS[1];
    const cleanCode = (code.trim() || subject.slice(0, 3)).toUpperCase().slice(0, 4);

    onSave({
      id: editingQuiz?.id || `quiz-${Date.now()}`,
      code: cleanCode,
      badgeBg: preset.bg,
      badgeColor: preset.color,
      title: title.trim(),
      subject: subject.trim() || 'Matematika',
      grade: grade.trim() || 'Kelas XI',
      status,
      extraCount: editingQuiz?.extraCount ?? 0,
      bloomWeights: editingQuiz?.bloomWeights ?? { low: 50, mid: 30, high: 20 },
    });
  };

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="quiz-modal-title">
      <div className="modal-card">
        <div className="modal-header">
          <h3 id="quiz-modal-title" className="modal-title">
            {editingQuiz ? 'Edit kuis' : 'Buat kuis baru'}
          </h3>
          <button type="button" className="modal-close" onClick={onClose} aria-label="Tutup">
            ×
          </button>
        </div>

        <form onSubmit={handleSubmit} className="modal-form">
          <label className="form-field">
            <span>Judul kuis / bab</span>
            <input
              type="text"
              placeholder="Contoh: Bab 4 · Matriks"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
          </label>

          <div className="form-row-3">
            <label className="form-field">
              <span>Kode badge</span>
              <input
                type="text"
                maxLength={4}
                placeholder="B4"
                value={code}
                onChange={(e) => setCode(e.target.value)}
              />
            </label>

            <label className="form-field">
              <span>Mata pelajaran</span>
              <select value={subject} onChange={(e) => setSubject(e.target.value)}>
                <option value="Matematika">Matematika</option>
                <option value="Biologi">Biologi</option>
                <option value="Sejarah">Sejarah</option>
                <option value="Fisika">Fisika</option>
              </select>
            </label>

            <label className="form-field">
              <span>Kelas</span>
              <select value={grade} onChange={(e) => setGrade(e.target.value)}>
                <option value="Kelas X">Kelas X</option>
                <option value="Kelas XI">Kelas XI</option>
                <option value="Kelas XII">Kelas XII</option>
              </select>
            </label>
          </div>

          <div className="form-row-2">
            <label className="form-field">
              <span>Status kuis</span>
              <select value={status} onChange={(e) => setStatus(e.target.value)}>
                <option value="Siap">Siap</option>
                <option value="Draf">Draf</option>
              </select>
            </label>

            <div className="form-field">
              <span>Warna badge</span>
              <div className="badge-color-picker">
                {BADGE_PRESETS.map((preset, idx) => (
                  <button
                    key={preset.label}
                    type="button"
                    className={`badge-swatch ${idx === presetIndex ? 'badge-swatch--active' : ''}`}
                    style={{ backgroundColor: preset.bg, color: preset.color }}
                    onClick={() => setPresetIndex(idx)}
                    aria-label={preset.label}
                    title={preset.label}
                  >
                    {code.trim().slice(0, 2).toUpperCase() || 'K'}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="modal-actions">
            <button type="button" className="btn-secondary" onClick={onClose}>
              Batal
            </button>
            <button type="submit" className="btn-primary">
              {editingQuiz ? 'Simpan perubahan' : 'Simpan kuis'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
