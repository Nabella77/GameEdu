import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import HeroBanner from '../../components/HeroBanner';
import {
  CheckIcon,
  QuestionBankIcon,
  StarOutlineIcon,
} from '../../components/Icons';
import { useGuruData } from '../../context/GuruDataContext';
import {
  INITIAL_GAME_MODES,
  INITIAL_IMPORT,
} from '../../data/dashboardData';

const LEVEL_STYLES = {
  C1: { bg: '#FDEBD6', color: '#8C5828' },
  C2: { bg: '#FDEBD6', color: '#8C5828' },
  C3: { bg: '#DCF7F0', color: '#176B58' },
  C4: { bg: '#EBF0FE', color: '#2B4CB8' },
  C5: { bg: '#EBF0FE', color: '#2B4CB8' },
  C6: { bg: '#FCE7F3', color: '#9D174D' },
};

export default function BerandaPage() {
  const navigate = useNavigate();
  const {
    quizzes,
    questions,
    importTask,
    setImportTask,
    setQuestionModal,
    showToast,
  } = useGuruData();

  const stats = useMemo(() => {
    const totalSoal = questions.length;
    const readyQuizIds = new Set(
      quizzes.filter((qz) => qz.status === 'Siap').map((qz) => qz.id)
    );
    const reviewed = questions.filter((q) => readyQuizIds.has(q.quizId)).length;
    const hotsCount = questions.filter((q) =>
      ['C4', 'C5', 'C6'].includes(q.level)
    ).length;

    return {
      totalSoal,
      reviewed,
      reviewedPercent: totalSoal > 0 ? Math.round((reviewed / totalSoal) * 100) : 0,
      hotsPercent: totalSoal > 0 ? Math.round((hotsCount / totalSoal) * 100) : 0,
    };
  }, [quizzes, questions]);

  const handleOpenCreateSession = (modeId = 'speed-clash') => {
    navigate('/guru/sesi-game/buat', {
      state: {
        initialModeId: modeId,
        returnTo: '/guru',
        backLabel: 'beranda',
      },
    });
  };

  const handleCancelImport = () => {
    setImportTask(null);
    showToast('Impor CSV dibatalkan');
  };

  return (
    <>
      <HeroBanner onCreateSession={() => handleOpenCreateSession('speed-clash')} />

      {/* 3 Stats Cards */}
      <section className="stats-grid" aria-label="Ringkasan bank soal">
        <article className="stat-card">
          <div className="stat-card__top">
            <div className="stat-icon stat-icon--orange" aria-hidden="true">
              <QuestionBankIcon />
            </div>
            <div>
              <div className="stat-card__title">Total soal</div>
              <div className="stat-card__sub">{quizzes.length} kuis tersimpan</div>
            </div>
          </div>
          <div className="stat-progress">
            <div
              className="stat-progress__fill stat-progress__fill--orange"
              style={{ width: stats.totalSoal > 0 ? '100%' : '0%' }}
            />
          </div>
          <div className="stat-card__value stat-card__value--orange">{stats.totalSoal} soal</div>
        </article>

        <article className="stat-card">
          <div className="stat-card__top">
            <div className="stat-icon stat-icon--green" aria-hidden="true">
              <CheckIcon size={18} />
            </div>
            <div>
              <div className="stat-card__title">Siap dimainkan</div>
              <div className="stat-card__sub">Dari kuis berstatus Siap</div>
            </div>
          </div>
          <div className="stat-progress">
            <div
              className="stat-progress__fill stat-progress__fill--green"
              style={{ width: `${stats.reviewedPercent}%` }}
            />
          </div>
          <div className="stat-card__value stat-card__value--green">
            {stats.reviewed} dari {stats.totalSoal}
          </div>
        </article>

        <article className="stat-card">
          <div className="stat-card__top">
            <div className="stat-icon stat-icon--blue" aria-hidden="true">
              <StarOutlineIcon size={18} />
            </div>
            <div>
              <div className="stat-card__title">Soal HOTS</div>
              <div className="stat-card__sub">Level C4–C6</div>
            </div>
          </div>
          <div className="stat-progress">
            <div
              className="stat-progress__fill stat-progress__fill--blue"
              style={{ width: `${stats.hotsPercent}%` }}
            />
          </div>
          <div className="stat-card__value stat-card__value--blue">{stats.hotsPercent}%</div>
        </article>
      </section>

      {/* Game Modes */}
      <section className="mode-list" aria-label="Mode permainan">
        {INITIAL_GAME_MODES.map((mode) => (
          <article key={mode.id} className="mode-card">
            <div
              className="mode-card__badge"
              style={{ backgroundColor: mode.badgeColor, color: mode.badgeTextColor }}
              aria-hidden="true"
            >
              {mode.code}
            </div>
            <div className="mode-card__body">
              <h2 className="mode-card__title">{mode.name}</h2>
              <p className="mode-card__desc">{mode.description}</p>
              <button
                type="button"
                className="btn-use-mode"
                onClick={() => handleOpenCreateSession(mode.id)}
              >
                Pakai
              </button>
            </div>
          </article>
        ))}
      </section>

      {/* Soal terbaru */}
      <section className="questions-card" aria-label="Soal terbaru">
        <div className="questions-card__header">
          <h2 className="questions-card__title">Soal terbaru</h2>
          <button
            type="button"
            className="btn-add-question"
            onClick={() =>
              setQuestionModal({
                open: true,
                editing: null,
                defaultQuizId: quizzes[0]?.id || null,
              })
            }
          >
            + Tambah soal
          </button>
        </div>

        <div className="question-list">
          {questions.length === 0 ? (
            <div className="question-row">
              <span className="question-row__type">Belum ada soal. Klik + Tambah soal untuk mulai membuat.</span>
            </div>
          ) : (
            questions.slice(0, 3).map((item) => {
              const levelStyle = LEVEL_STYLES[item.level] || LEVEL_STYLES.C2;
              return (
                <div key={item.id} className="question-row">
                  <div className="question-row__left">
                    <span
                      className="level-badge"
                      style={{ backgroundColor: levelStyle.bg, color: levelStyle.color }}
                    >
                      {item.level}
                    </span>
                    <div className="question-row__text">
                      <div className="question-row__prompt">{item.question}</div>
                      <div className="question-row__type">{item.type}</div>
                    </div>
                  </div>

                  <div className="question-row__right">
                    <span className="question-row__time">{item.duration} dtk</span>
                    <button
                      type="button"
                      className="btn-edit-question"
                      onClick={() =>
                        setQuestionModal({
                          open: true,
                          editing: item,
                          defaultQuizId: item.quizId,
                        })
                      }
                    >
                      Edit
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </section>

      {/* Impor terakhir */}
      <section className="import-section" aria-label="Impor terakhir">
        <h2 className="import-section__heading">Impor terakhir</h2>

        {importTask ? (
          <div className="import-card">
            <div className="import-card__file">
              <span className="csv-badge">CSV</span>
              <span className="import-card__filename">{importTask.fileName}</span>
            </div>

            <div className="import-card__progress">
              <div className="import-card__meta">
                {importTask.percent}% · {importTask.processed} dari {importTask.total} soal
              </div>
              <div className="import-bar">
                <div
                  className="import-bar__fill"
                  style={{ width: `${importTask.percent}%` }}
                />
              </div>
            </div>

            <button type="button" className="btn-cancel-import" onClick={handleCancelImport}>
              Batal
            </button>
          </div>
        ) : (
          <div className="import-card import-card--empty">
            <span className="import-card__empty-text">Tidak ada proses impor aktif saat ini.</span>
            <button
              type="button"
              className="btn-edit-question"
              onClick={() => setImportTask(INITIAL_IMPORT)}
            >
              Pulihkan demo
            </button>
          </div>
        )}
      </section>
    </>
  );
}
