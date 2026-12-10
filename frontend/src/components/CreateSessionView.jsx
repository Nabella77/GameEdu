import { useState } from 'react';
import {
  CREATE_SESSION_TEMPLATES,
  GAME_PLAY_MODES,
} from '../data/dashboardData';

export default function CreateSessionView({
  initialModeId,
  initialClassName,
  initialChapter,
  initialQuizId,
  editingSession,
  classes = [],
  quizzes = [],
  backLabel = 'sesi game',
  onBack,
  onSubmitSession,
}) {
  const resolveInitialTemplate = () => {
    if (editingSession?.templateKey) {
      return editingSession.templateKey === 'rebut_sawah' ? 'territory-grid' : 'speed-clash';
    }
    if (editingSession?.template) {
      const t = editingSession.template.toLowerCase();
      if (t.includes('sawah') || t.includes('territory')) return 'territory-grid';
      return 'speed-clash';
    }
    if (initialModeId) {
      const match = CREATE_SESSION_TEMPLATES.find((t) => t.id === initialModeId);
      if (match && !match.disabled) return match.id;
    }
    return 'speed-clash';
  };

  const resolveInitialClassId = () => {
    if (editingSession?.kelasId) return String(editingSession.kelasId);
    if (initialClassName) {
      const found = classes.find((c) => c.name === initialClassName);
      if (found) return String(found.id);
    }
    return classes[0]?.id ? String(classes[0].id) : '';
  };

  const resolveInitialQuizId = () => {
    if (editingSession?.kuisId) return String(editingSession.kuisId);
    if (initialQuizId) return String(initialQuizId);
    if (initialChapter) {
      const found = quizzes.find((q) => q.title === initialChapter);
      if (found) return String(found.id);
    }
    return quizzes[0]?.id ? String(quizzes[0].id) : '';
  };

  const [selectedClassId, setSelectedClassId] = useState(resolveInitialClassId);
  const [selectedQuizId, setSelectedQuizId] = useState(resolveInitialQuizId);
  const [sessionTitle, setSessionTitle] = useState(editingSession?.title || '');
  const [selectedTemplateId, setSelectedTemplateId] = useState(resolveInitialTemplate);
  const [selectedModeId, setSelectedModeId] = useState(
    editingSession?.mode || 'arena'
  );

  const activeClass =
    classes.find((c) => String(c.id) === String(selectedClassId)) || classes[0] || null;
  const activeQuiz =
    quizzes.find((q) => String(q.id) === String(selectedQuizId)) || quizzes[0] || null;

  const selectedTemplate =
    CREATE_SESSION_TEMPLATES.find((t) => t.id === selectedTemplateId) || CREATE_SESSION_TEMPLATES[0];
  const selectedMode =
    GAME_PLAY_MODES.find((m) => m.id === selectedModeId) || GAME_PLAY_MODES[0];

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!activeClass || !activeQuiz) return;

    const resolvedTitle =
      sessionTitle.trim() || `${selectedTemplate.name} · ${activeQuiz.title}`;

    onSubmitSession({
      id: editingSession?.id,
      title: resolvedTitle,
      nama: resolvedTitle,
      templateKey: selectedTemplateId === 'territory-grid' ? 'rebut_sawah' : 'speed_clash',
      template: selectedTemplateId === 'territory-grid' ? 'Rebut Sawah' : 'Speed Clash',
      modeName: selectedTemplate.name,
      mode: selectedModeId,
      kelasId: Number(activeClass.id),
      kuisId: Number(activeQuiz.id),
      className: activeClass.name,
      chapter: activeQuiz.title,
      status: editingSession?.status || 'berlangsung',
      isEdit: Boolean(editingSession),
    });
  };

  return (
    <div className="create-session-page">
      <form className="create-session-container" onSubmit={handleSubmit}>
        <button type="button" className="create-session-back" onClick={onBack}>
          ← Kembali ke {backLabel}
        </button>

        <h1 className="create-session-title">
          {editingSession ? 'Edit sesi game' : 'Buat sesi game'}
        </h1>

        {/* 1 · Pilih materi */}
        <section className="create-card" aria-labelledby="section-materi">
          <h2 id="section-materi" className="create-card__heading">
            1 · Pilih materi & kelas
          </h2>
          <div className="create-materi-grid">
            <label className="create-field">
              <span>Kelas</span>
              <select
                value={activeClass ? String(activeClass.id) : ''}
                onChange={(e) => setSelectedClassId(e.target.value)}
                required
              >
                {classes.length === 0 ? (
                  <option value="">Belum ada kelas</option>
                ) : (
                  classes.map((cls) => (
                    <option key={cls.id} value={String(cls.id)}>
                      {cls.name}
                    </option>
                  ))
                )}
              </select>
            </label>

            <label className="create-field">
              <span>Kuis / Bab</span>
              <select
                value={activeQuiz ? String(activeQuiz.id) : ''}
                onChange={(e) => setSelectedQuizId(e.target.value)}
                required
              >
                {quizzes.length === 0 ? (
                  <option value="">Belum ada kuis</option>
                ) : (
                  quizzes.map((qz) => (
                    <option key={qz.id} value={String(qz.id)}>
                      {qz.title}
                    </option>
                  ))
                )}
              </select>
            </label>

            <label className="create-field">
              <span>Nama sesi (opsional)</span>
              <input
                type="text"
                placeholder="Contoh: Pemanasan Bab 3"
                value={sessionTitle}
                onChange={(e) => setSessionTitle(e.target.value)}
              />
            </label>
          </div>
        </section>

        {/* 2 · Pilih template game */}
        <section className="create-card" aria-labelledby="section-template">
          <h2 id="section-template" className="create-card__heading">
            2 · Pilih template game
          </h2>
          <div className="create-template-grid">
            {CREATE_SESSION_TEMPLATES.map((tpl) => {
              const isSelected = selectedTemplateId === tpl.id;
              return (
                <button
                  key={tpl.id}
                  type="button"
                  disabled={tpl.disabled}
                  className={`template-choice-card ${
                    isSelected ? 'template-choice-card--selected' : ''
                  } ${tpl.disabled ? 'template-choice-card--disabled' : ''}`}
                  onClick={() => !tpl.disabled && setSelectedTemplateId(tpl.id)}
                >
                  <div className="template-choice-card__top">
                    <span className="template-choice-card__title">{tpl.name}</span>
                    <span className="template-choice-card__badge">{tpl.badge}</span>
                  </div>
                  <p className="template-choice-card__desc">{tpl.description}</p>
                  <span className="template-choice-card__meta">{tpl.meta}</span>
                </button>
              );
            })}
          </div>
        </section>

        {/* 3 · Mode permainan */}
        <section className="create-card" aria-labelledby="section-mode">
          <h2 id="section-mode" className="create-card__heading">
            3 · Mode permainan
          </h2>
          <div className="create-mode-row">
            {GAME_PLAY_MODES.map((mode) => {
              const isSelected = selectedModeId === mode.id;
              return (
                <button
                  key={mode.id}
                  type="button"
                  className={`mode-pill-btn ${isSelected ? 'mode-pill-btn--selected' : ''}`}
                  onClick={() => setSelectedModeId(mode.id)}
                >
                  {mode.label}
                </button>
              );
            })}
          </div>
        </section>

        {/* Bottom dark ready bar */}
        <div className="create-summary-bar">
          <p className="create-summary-bar__text">
            Siap: <strong>{selectedTemplate.name}</strong> · <strong>mode {selectedMode.name}</strong> ·{' '}
            <strong>{activeQuiz?.title || 'Pilih kuis'}</strong> ({activeClass?.name || 'Pilih kelas'})
          </p>
          <button
            type="submit"
            className="btn-smartboard-launch"
            disabled={!activeClass || !activeQuiz}
          >
            Simpan & tampilkan di smartboard
          </button>
        </div>
      </form>
    </div>
  );
}
