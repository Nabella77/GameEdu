import { useState } from 'react';
import {
  CHAPTER_OPTIONS,
  CLASS_LIST,
  CREATE_SESSION_TEMPLATES,
  GAME_PLAY_MODES,
} from '../data/dashboardData';

function extractChapterFromSubtitle(subtitle = '') {
  const matched = CHAPTER_OPTIONS.find((ch) => subtitle.includes(ch));
  if (matched) return matched;
  const firstPart = subtitle.split('·')[0]?.trim();
  if (firstPart && firstPart.startsWith('Bab')) {
    const secondPart = subtitle.split('·')[1]?.trim();
    return secondPart ? `${firstPart} · ${secondPart}` : firstPart;
  }
  return CHAPTER_OPTIONS[0];
}

function extractModeFromSubtitle(subtitle = '') {
  return subtitle.toLowerCase().includes('arena') ? 'arena' : 'latihan';
}

function getShortChapter(chapter) {
  if (chapter.startsWith('Bab ')) {
    return chapter.split('·')[0].trim();
  }
  return chapter;
}

export default function CreateSessionView({
  initialModeId,
  initialClassName,
  initialChapter,
  editingSession,
  classes = CLASS_LIST,
  backLabel = 'sesi game',
  onBack,
  onSubmitSession,
}) {
  const resolveInitialTemplate = () => {
    if (editingSession?.template) {
      const match = CREATE_SESSION_TEMPLATES.find((t) => t.name === editingSession.template);
      if (match && !match.disabled) return match.id;
    }
    if (initialModeId) {
      const match = CREATE_SESSION_TEMPLATES.find((t) => t.id === initialModeId);
      if (match && !match.disabled) return match.id;
    }
    return 'speed-clash';
  };

  const chapterList =
    initialChapter && !CHAPTER_OPTIONS.includes(initialChapter)
      ? [initialChapter, ...CHAPTER_OPTIONS]
      : CHAPTER_OPTIONS;

  const [selectedClass, setSelectedClass] = useState(
    editingSession?.className || initialClassName || classes[1]?.name || classes[0]?.name || 'XI IPA 2'
  );
  const [selectedChapter, setSelectedChapter] = useState(
    editingSession
      ? extractChapterFromSubtitle(editingSession.subtitle)
      : initialChapter || CHAPTER_OPTIONS[0]
  );
  const [questionCount, setQuestionCount] = useState(editingSession?.questionCount || 10);
  const [selectedTemplateId, setSelectedTemplateId] = useState(resolveInitialTemplate);
  const [selectedModeId, setSelectedModeId] = useState(
    editingSession ? extractModeFromSubtitle(editingSession.subtitle) : 'latihan'
  );

  const selectedTemplate =
    CREATE_SESSION_TEMPLATES.find((t) => t.id === selectedTemplateId) || CREATE_SESSION_TEMPLATES[0];
  const selectedMode =
    GAME_PLAY_MODES.find((m) => m.id === selectedModeId) || GAME_PLAY_MODES[0];

  const safeCount = Math.max(1, Number(questionCount) || 10);
  const shortChapter = getShortChapter(selectedChapter);

  const handleSubmit = (e) => {
    e.preventDefault();
    const resolvedTitle =
      editingSession?.title || `${selectedMode.name} ${shortChapter}`;
    onSubmitSession({
      id: editingSession?.id || `ses-${Date.now()}`,
      title: resolvedTitle,
      subtitle: `${selectedChapter} · mode ${selectedMode.name}`,
      template: selectedTemplate.name,
      modeName: selectedTemplate.name,
      className: selectedClass,
      chapter: selectedChapter,
      questionCount: safeCount,
      schedule: 'Hari ini, sekarang',
      status: 'berlangsung',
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
            1 · Pilih materi
          </h2>
          <div className="create-materi-grid">
            <label className="create-field">
              <span>Kelas</span>
              <select value={selectedClass} onChange={(e) => setSelectedClass(e.target.value)}>
                {classes.map((cls) => (
                  <option key={cls.id} value={cls.name}>
                    {cls.name}
                  </option>
                ))}
              </select>
            </label>

            <label className="create-field">
              <span>Bab</span>
              <select value={selectedChapter} onChange={(e) => setSelectedChapter(e.target.value)}>
                {chapterList.map((ch) => (
                  <option key={ch} value={ch}>
                    {ch}
                  </option>
                ))}
              </select>
            </label>

            <label className="create-field">
              <span>Jumlah soal</span>
              <input
                type="number"
                min="1"
                max="100"
                value={questionCount}
                onChange={(e) => setQuestionCount(e.target.value)}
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
            <strong>
              {safeCount} soal {shortChapter}
            </strong>
          </p>
          <button type="submit" className="btn-smartboard-launch">
            Tampilkan di smartboard
          </button>
        </div>
      </form>
    </div>
  );
}
