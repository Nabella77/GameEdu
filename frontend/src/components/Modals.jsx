import { useState } from 'react';
import { CLASS_LIST, INITIAL_GAME_MODES } from '../data/dashboardData';

export function SessionModal({ initialModeId, onClose, onLaunch }) {
  const [selectedMode, setSelectedMode] = useState(initialModeId || 'speed-clash');
  const [selectedClass, setSelectedClass] = useState(CLASS_LIST[1].name);
  const [chapter, setChapter] = useState('Bab 3 · Barisan dan deret');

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

export function QuestionModal({ editingQuestion, onClose, onSave }) {
  const [level, setLevel] = useState(editingQuestion?.level || 'C2');
  const [type, setType] = useState(editingQuestion?.type || 'Pilihan ganda');
  const [duration, setDuration] = useState(editingQuestion?.duration || 25);
  const [question, setQuestion] = useState(editingQuestion?.question || '');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!question.trim()) return;
    onSave({
      id: editingQuestion?.id || `q-${Date.now()}`,
      level,
      type,
      duration: Number(duration) || 20,
      question: question.trim(),
      chapter: editingQuestion?.chapter || 'Bab 3',
    });
  };

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="question-modal-title">
      <div className="modal-card">
        <div className="modal-header">
          <h3 id="question-modal-title" className="modal-title">
            {editingQuestion ? 'Edit soal · Bab 3' : 'Tambah soal · Bab 3'}
          </h3>
          <button type="button" className="modal-close" onClick={onClose} aria-label="Tutup">
            ×
          </button>
        </div>

        <form onSubmit={handleSubmit} className="modal-form">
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
