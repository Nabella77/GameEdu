import { useMemo, useState } from 'react';
import { SUBJECT_FILTERS } from '../data/dashboardData';
import { TrashIcon } from './Icons';

export default function BankSoalView({
  quizzes,
  questions,
  levelStyles,
  selectedQuizId,
  onSelectQuiz,
  onOpenAddQuestion,
  onOpenEditQuestion,
  onDeleteQuestion,
  onOpenAddQuiz,
  onOpenEditQuiz,
  onDeleteQuiz,
  onUseQuizInSession,
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeSubject, setActiveSubject] = useState('Semua');

  const subjectTabs = useMemo(() => {
    const extraSubjects = quizzes
      .map((q) => q.subject)
      .filter((s) => !SUBJECT_FILTERS.includes(s));
    return [...SUBJECT_FILTERS, ...Array.from(new Set(extraSubjects))];
  }, [quizzes]);

  const filteredQuizzes = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return quizzes.filter((quiz) => {
      const matchesSubject = activeSubject === 'Semua' || quiz.subject === activeSubject;
      const matchesQuery =
        !query ||
        quiz.title.toLowerCase().includes(query) ||
        quiz.subject.toLowerCase().includes(query) ||
        quiz.grade.toLowerCase().includes(query) ||
        quiz.code.toLowerCase().includes(query);
      return matchesSubject && matchesQuery;
    });
  }, [quizzes, searchQuery, activeSubject]);

  const selectedQuiz =
    filteredQuizzes.find((q) => q.id === selectedQuizId) || filteredQuizzes[0] || null;

  const selectedQuestions = useMemo(() => {
    if (!selectedQuiz) return [];
    return questions.filter((q) => q.quizId === selectedQuiz.id);
  }, [questions, selectedQuiz]);

  const getQuizStats = (quiz) => {
    const quizQuestions = questions.filter((q) => q.quizId === quiz.id);
    const totalCount = quizQuestions.length + (quiz.extraCount || 0);

    if (quizQuestions.length > 0 && quiz.extraCount === 0) {
      const low = quizQuestions.filter((q) => ['C1', 'C2'].includes(q.level)).length;
      const mid = quizQuestions.filter((q) => q.level === 'C3').length;
      const high = quizQuestions.filter((q) => ['C4', 'C5', 'C6'].includes(q.level)).length;
      const sum = quizQuestions.length;
      return {
        totalCount,
        lowPct: Math.round((low / sum) * 100),
        midPct: Math.round((mid / sum) * 100),
        highPct: Math.round((high / sum) * 100),
      };
    }

    const weights = quiz.bloomWeights || { low: 45, mid: 30, high: 25 };
    return {
      totalCount,
      lowPct: weights.low,
      midPct: weights.mid,
      highPct: weights.high,
    };
  };

  const selectedStats = selectedQuiz ? getQuizStats(selectedQuiz) : null;

  return (
    <div className="bank-soal-page">
      {/* Header */}
      <header className="bank-header">
        <div>
          <h1 className="bank-header__title">Bank soal</h1>
          <p className="bank-header__sub">
            Kuis adalah kumpulan soal per bab. Satu kuis bisa dipakai di banyak sesi game.
          </p>
        </div>

        <div className="bank-header__actions">
          <button
            type="button"
            className="btn-outline-blue"
            onClick={() => onOpenAddQuestion(selectedQuiz?.id)}
          >
            + Tambah soal
          </button>
          <button type="button" className="btn-solid-blue" onClick={onOpenAddQuiz}>
            + Kuis baru
          </button>
        </div>
      </header>

      {/* Search & Subject Filters */}
      <div className="bank-toolbar">
        <input
          type="search"
          className="bank-search-input"
          placeholder="Cari kuis atau bab..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          aria-label="Cari kuis atau bab"
        />

        <div className="bank-filter-pills" role="tablist" aria-label="Filter mata pelajaran">
          {subjectTabs.map((subject) => {
            const isActive = activeSubject === subject;
            return (
              <button
                key={subject}
                type="button"
                role="tab"
                aria-selected={isActive}
                className={`filter-pill ${isActive ? 'filter-pill--active' : ''}`}
                onClick={() => setActiveSubject(subject)}
              >
                {subject}
              </button>
            );
          })}
        </div>
      </div>

      {/* Quiz Cards Grid */}
      {filteredQuizzes.length > 0 ? (
        <section className="quiz-grid" aria-label="Daftar kuis">
          {filteredQuizzes.map((quiz) => {
            const isSelected = selectedQuiz?.id === quiz.id;
            const { totalCount, lowPct, midPct, highPct } = getQuizStats(quiz);
            const isReady = quiz.status === 'Siap';

            return (
              <article
                key={quiz.id}
                className={`quiz-card ${isSelected ? 'quiz-card--selected' : ''}`}
                onClick={() => onSelectQuiz(quiz.id)}
              >
                <div className="quiz-card__top">
                  <div
                    className="quiz-card__badge"
                    style={{ backgroundColor: quiz.badgeBg, color: quiz.badgeColor }}
                    aria-hidden="true"
                  >
                    {quiz.code}
                  </div>
                  <div className="quiz-card__heading">
                    <h2 className="quiz-card__title">{quiz.title}</h2>
                    <p className="quiz-card__meta">
                      {quiz.subject} · {quiz.grade}
                    </p>
                  </div>
                </div>

                <div className="quiz-card__stats">
                  <span className="quiz-card__count">{totalCount} soal</span>
                  <span
                    className={`quiz-status-pill ${
                      isReady ? 'quiz-status-pill--ready' : 'quiz-status-pill--draft'
                    }`}
                  >
                    {quiz.status}
                  </span>
                </div>

                <div className="bloom-bar" aria-label="Distribusi level Bloom">
                  {lowPct > 0 && (
                    <span
                      className="bloom-bar__seg bloom-bar__seg--low"
                      style={{ flexGrow: lowPct }}
                    />
                  )}
                  {midPct > 0 && (
                    <span
                      className="bloom-bar__seg bloom-bar__seg--mid"
                      style={{ flexGrow: midPct }}
                    />
                  )}
                  {highPct > 0 && (
                    <span
                      className="bloom-bar__seg bloom-bar__seg--high"
                      style={{ flexGrow: highPct }}
                    />
                  )}
                </div>

                <div className="quiz-card__actions" onClick={(e) => e.stopPropagation()}>
                  <button
                    type="button"
                    className="btn-quiz-view"
                    onClick={() => onSelectQuiz(quiz.id)}
                  >
                    Lihat soal
                  </button>
                  <button
                    type="button"
                    className="btn-quiz-edit"
                    onClick={() => onOpenEditQuiz(quiz)}
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    className="btn-quiz-delete"
                    onClick={() => onDeleteQuiz(quiz.id)}
                    aria-label={`Hapus ${quiz.title}`}
                    title={`Hapus ${quiz.title}`}
                  >
                    <TrashIcon size={15} />
                  </button>
                </div>
              </article>
            );
          })}
        </section>
      ) : (
        <div className="quiz-empty-state">
          <p>Tidak ada kuis yang cocok dengan pencarian atau filter mata pelajaran.</p>
          <button
            type="button"
            className="btn-quiz-edit"
            onClick={() => {
              setSearchQuery('');
              setActiveSubject('Semua');
            }}
          >
            Reset filter
          </button>
        </div>
      )}

      {/* Bloom Legend */}
      <div className="bloom-legend" aria-label="Legenda level Bloom">
        <span className="bloom-legend__item">
          <span className="bloom-legend__dot bloom-legend__dot--low" />
          C1–C2
        </span>
        <span className="bloom-legend__item">
          <span className="bloom-legend__dot bloom-legend__dot--mid" />
          C3
        </span>
        <span className="bloom-legend__item">
          <span className="bloom-legend__dot bloom-legend__dot--high" />
          C4–C6 (HOTS)
        </span>
      </div>

      {/* Selected Quiz Questions Table Card */}
      {selectedQuiz && (
        <section className="quiz-detail-card" aria-label={`Soal dalam kuis ${selectedQuiz.title}`}>
          <div className="quiz-detail-card__header">
            <div>
              <h2 className="quiz-detail-card__title">Soal dalam kuis: {selectedQuiz.title}</h2>
              <p className="quiz-detail-card__sub">
                {selectedQuiz.subject} · {selectedQuiz.grade} · {selectedStats.totalCount} soal
                {selectedQuiz.extraCount > 0 ? ' (contoh ditampilkan sebagian)' : ''}
              </p>
            </div>

            <div className="quiz-detail-card__actions">
              <button
                type="button"
                className="btn-use-mode"
                onClick={() => onUseQuizInSession(selectedQuiz)}
              >
                Pakai di sesi
              </button>
              <button
                type="button"
                className="btn-solid-blue"
                onClick={() => onOpenAddQuestion(selectedQuiz.id)}
              >
                + Tambah soal ke kuis
              </button>
            </div>
          </div>

          {selectedQuestions.length > 0 ? (
            <div className="quiz-table-wrap">
              <table className="quiz-table">
                <thead>
                  <tr>
                    <th className="col-no">No</th>
                    <th className="col-soal">Soal</th>
                    <th className="col-bloom">Bloom</th>
                    <th className="col-tipe">Tipe</th>
                    <th className="col-durasi">Durasi</th>
                    <th className="col-aksi" aria-label="Aksi" />
                  </tr>
                </thead>
                <tbody>
                  {selectedQuestions.map((item, idx) => {
                    const levelStyle = levelStyles[item.level] || levelStyles.C2;
                    return (
                      <tr key={item.id}>
                        <td className="col-no">{idx + 1}</td>
                        <td className="col-soal">{item.question}</td>
                        <td className="col-bloom">
                          <span
                            className="bloom-pill"
                            style={{ backgroundColor: levelStyle.bg, color: levelStyle.color }}
                          >
                            {item.level}
                          </span>
                        </td>
                        <td className="col-tipe">{item.type}</td>
                        <td className="col-durasi">{item.duration} dtk</td>
                        <td className="col-aksi">
                          <div className="table-row-actions">
                            <button
                              type="button"
                              className="table-link-edit"
                              onClick={() => onOpenEditQuestion(item)}
                            >
                              Edit
                            </button>
                            <button
                              type="button"
                              className="table-link-delete"
                              onClick={() => onDeleteQuestion(item.id)}
                            >
                              Hapus
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="quiz-detail-empty">
              Belum ada soal pada kuis ini. Klik <strong>+ Tambah soal ke kuis</strong> untuk mulai menambahkan.
            </div>
          )}
        </section>
      )}
    </div>
  );
}
