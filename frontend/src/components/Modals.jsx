import { useState } from 'react';
import { CLASS_LIST, SESSION_TEMPLATES } from '../data/dashboardData';

export function SessionModal({ initialModeId, editingSession, onClose, onLaunch }) {
  const defaultTemplate =
    editingSession?.template ||
    SESSION_TEMPLATES.find((t) => t.id === initialModeId)?.name ||
    'Speed Clash';

  const [title, setTitle] = useState(editingSession?.title || '');
  const [selectedTemplate, setSelectedTemplate] = useState(defaultTemplate);
  const [selectedClass, setSelectedClass] = useState(
    editingSession?.className || CLASS_LIST[1].name
  );
  const [chapter, setChapter] = useState(
    editingSession?.subtitle || 'Bab 3 · Barisan dan deret · mode Latihan'
  );
  const [schedule, setSchedule] = useState(editingSession?.schedule || 'Hari ini, 08.00');
  const [status, setStatus] = useState(editingSession?.status || 'terjadwal');

  const handleSubmit = (e) => {
    e.preventDefault();
    const resolvedTitle = title.trim() || `Sesi ${selectedTemplate}`;
    onLaunch({
      id: editingSession?.id || `ses-${Date.now()}`,
      title: resolvedTitle,
      subtitle: chapter.trim() || 'Bab 3 · Barisan dan deret · mode Latihan',
      template: selectedTemplate,
      modeName: selectedTemplate,
      className: selectedClass,
      chapter: chapter.trim() || 'Bab 3 · Barisan dan deret',
      schedule: status === 'draf' && !schedule.trim() ? 'Belum dijadwalkan' : schedule.trim() || 'Belum dijadwalkan',
      status,
      isEdit: Boolean(editingSession),
    });
  };

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="session-modal-title">
      <div className="modal-card">
        <div className="modal-header">
          <h3 id="session-modal-title" className="modal-title">
            {editingSession ? 'Edit sesi game' : 'Buat sesi game baru'}
          </h3>
          <button type="button" className="modal-close" onClick={onClose} aria-label="Tutup">
            ×
          </button>
        </div>

        <form onSubmit={handleSubmit} className="modal-form">
          <label className="form-field">
            <span>Nama sesi</span>
            <input
              type="text"
              placeholder="Contoh: Pemanasan Bab 3"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </label>

          <div className="form-row-2">
            <label className="form-field">
              <span>Template game</span>
              <select
                value={selectedTemplate}
                onChange={(e) => setSelectedTemplate(e.target.value)}
              >
                {SESSION_TEMPLATES.map((t) => (
                  <option key={t.id} value={t.name}>
                    {t.name}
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
          </div>

          <label className="form-field">
            <span>Kuis & mode materi</span>
            <input
              type="text"
              value={chapter}
              onChange={(e) => setChapter(e.target.value)}
              required
            />
          </label>

          <div className="form-row-2">
            <label className="form-field">
              <span>Jadwal</span>
              <input
                type="text"
                placeholder="Contoh: Kamis 3 Des, 09.00"
                value={schedule}
                onChange={(e) => setSchedule(e.target.value)}
              />
            </label>

            <label className="form-field">
              <span>Status sesi</span>
              <select value={status} onChange={(e) => setStatus(e.target.value)}>
                <option value="berlangsung">Berlangsung</option>
                <option value="terjadwal">Terjadwal</option>
                <option value="draf">Draf</option>
                <option value="selesai">Selesai</option>
              </select>
            </label>
          </div>

          <div className="modal-actions">
            <button type="button" className="btn-secondary" onClick={onClose}>
              Batal
            </button>
            <button type="submit" className="btn-primary">
              {editingSession ? 'Simpan perubahan' : 'Simpan sesi'}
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
