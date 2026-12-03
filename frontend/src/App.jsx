import { useEffect, useMemo, useState } from 'react';
import BankSoalView from './components/BankSoalView';
import HeroBanner from './components/HeroBanner';
import {
  CheckIcon,
  MenuIcon,
  QuestionBankIcon,
  StarOutlineIcon,
} from './components/Icons';
import { QuestionModal, QuizModal, SessionModal } from './components/Modals';
import RightPanel from './components/RightPanel';
import SesiGameView from './components/SesiGameView';
import Sidebar from './components/Sidebar';
import {
  CLASS_LIST,
  INITIAL_GAME_MODES,
  INITIAL_IMPORT,
  INITIAL_INVITATIONS,
  INITIAL_NOTIFICATIONS,
  INITIAL_QUESTIONS,
  INITIAL_QUIZZES,
  INITIAL_SESSIONS,
  NAV_ITEMS,
} from './data/dashboardData';

const LEVEL_STYLES = {
  C1: { bg: '#FDEBD6', color: '#8C5828' },
  C2: { bg: '#FDEBD6', color: '#8C5828' },
  C3: { bg: '#DCF7F0', color: '#176B58' },
  C4: { bg: '#EBF0FE', color: '#2B4CB8' },
  C5: { bg: '#EBF0FE', color: '#2B4CB8' },
  C6: { bg: '#FCE7F3', color: '#9D174D' },
};

const VALID_NAV_IDS = new Set(NAV_ITEMS.map((item) => item.id));

function getInitialNav() {
  const hash = window.location.hash.replace(/^#/, '');
  return VALID_NAV_IDS.has(hash) ? hash : 'beranda';
}

export default function App() {
  const [activeNav, setActiveNav] = useState(getInitialNav);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [quizzes, setQuizzes] = useState(INITIAL_QUIZZES);
  const [selectedQuizId, setSelectedQuizId] = useState(INITIAL_QUIZZES[0].id);
  const [questions, setQuestions] = useState(INITIAL_QUESTIONS);
  const [sessions, setSessions] = useState(INITIAL_SESSIONS);
  const [importTask, setImportTask] = useState(INITIAL_IMPORT);
  const [notifications, setNotifications] = useState(INITIAL_NOTIFICATIONS);
  const [invitations, setInvitations] = useState(INITIAL_INVITATIONS);

  const [sessionModal, setSessionModal] = useState({
    open: false,
    modeId: null,
    chapter: null,
    editing: null,
  });
  const [questionModal, setQuestionModal] = useState({
    open: false,
    editing: null,
    defaultQuizId: null,
  });
  const [quizModal, setQuizModal] = useState({ open: false, editing: null });
  const [toast, setToast] = useState(null);

  useEffect(() => {
    const onHashChange = () => {
      const hash = window.location.hash.replace(/^#/, '');
      if (VALID_NAV_IDS.has(hash)) {
        setActiveNav(hash);
      }
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const handleSelectNav = (navId) => {
    setActiveNav(navId);
    if (window.location.hash !== `#${navId}`) {
      window.history.replaceState(null, '', `#${navId}`);
    }
  };

  const teacher = {
    initials: 'RZ',
    name: '[Nama Guru]',
    subject: 'Matematika · SMA',
    school: '[Nama]',
  };

  const bab3Questions = useMemo(
    () => questions.filter((q) => q.quizId === 'quiz-b3'),
    [questions]
  );

  const initialBab3Count = useMemo(
    () => INITIAL_QUESTIONS.filter((q) => q.quizId === 'quiz-b3').length,
    []
  );

  const stats = useMemo(() => {
    const baseExtra = bab3Questions.length - initialBab3Count;
    const totalSoal = Math.max(1, 24 + baseExtra);
    const reviewed = Math.max(0, 18 + Math.max(0, baseExtra));
    const hotsExtra = bab3Questions
      .slice(0, Math.max(0, baseExtra))
      .filter((q) => ['C4', 'C5', 'C6'].includes(q.level)).length;
    const hotsPercent = Math.round(((6 + hotsExtra) / totalSoal) * 100);

    return {
      totalSoal,
      reviewed,
      reviewedPercent: Math.min(100, Math.round((reviewed / totalSoal) * 100)),
      hotsPercent,
    };
  }, [bab3Questions, initialBab3Count]);

  const showToast = (message) => {
    setToast(message);
    window.clearTimeout(window.__dolanToastTimer);
    window.__dolanToastTimer = window.setTimeout(() => {
      setToast(null);
    }, 3200);
  };

  const handleLaunchSession = (savedSession) => {
    setSessions((prev) => {
      if (savedSession.isEdit) {
        return prev.map((s) =>
          s.id === savedSession.id
            ? {
                id: savedSession.id,
                title: savedSession.title,
                subtitle: savedSession.subtitle,
                template: savedSession.template,
                className: savedSession.className,
                schedule: savedSession.schedule,
                status: savedSession.status,
              }
            : s
        );
      }
      return [
        {
          id: savedSession.id,
          title: savedSession.title,
          subtitle: savedSession.subtitle,
          template: savedSession.template,
          className: savedSession.className,
          schedule: savedSession.schedule,
          status: savedSession.status,
        },
        ...prev,
      ];
    });
    setSessionModal({ open: false, modeId: null, chapter: null, editing: null });
    if (!savedSession.isEdit) {
      setNotifications((prev) => [
        {
          id: `n-${Date.now()}`,
          kind: 'info',
          title: `Sesi ${savedSession.modeName} siap`,
          subtitle: `${savedSession.className} · ${savedSession.chapter}`,
        },
        ...prev.slice(0, 2),
      ]);
    }
    showToast(
      savedSession.isEdit
        ? `Sesi "${savedSession.title}" diperbarui`
        : `Sesi "${savedSession.title}" dibuat untuk ${savedSession.className}`
    );
  };

  const handleDuplicateSession = (session) => {
    const copy = {
      ...session,
      id: `ses-${Date.now()}`,
      title: `${session.title} (Salinan)`,
      status: 'draf',
      schedule: 'Belum dijadwalkan',
    };
    setSessions((prev) => [copy, ...prev]);
    showToast(`Sesi "${session.title}" diduplikat sebagai draf`);
  };

  const handleDeleteSession = (session) => {
    setSessions((prev) => prev.filter((s) => s.id !== session.id));
    showToast(`Sesi "${session.title}" dihapus`);
  };

  const handleSessionPrimaryAction = (session) => {
    if (session.status === 'berlangsung') {
      showToast(`Membuka "${session.title}" di smartboard (${session.className})`);
      return;
    }
    if (session.status === 'terjadwal') {
      setSessions((prev) =>
        prev.map((s) => (s.id === session.id ? { ...s, status: 'berlangsung', schedule: 'Hari ini, sekarang' } : s))
      );
      showToast(`Sesi "${session.title}" dimulai`);
      return;
    }
    if (session.status === 'selesai') {
      handleSelectNav('laporan');
      showToast(`Menampilkan laporan untuk "${session.title}"`);
      return;
    }
    setSessionModal({ open: true, modeId: null, chapter: null, editing: session });
  };

  const handleSaveQuestion = (saved) => {
    const isEditing = Boolean(questionModal.editing);
    setQuestions((prev) => {
      const exists = prev.some((q) => q.id === saved.id);
      if (exists) {
        return prev.map((q) => (q.id === saved.id ? saved : q));
      }
      return [saved, ...prev];
    });
    if (saved.quizId) {
      setSelectedQuizId(saved.quizId);
    }
    setQuestionModal({ open: false, editing: null, defaultQuizId: null });
    const targetQuiz = quizzes.find((qz) => qz.id === saved.quizId);
    showToast(
      isEditing
        ? 'Soal berhasil diperbarui'
        : `Soal baru ditambahkan ke ${targetQuiz ? targetQuiz.title : 'kuis'}`
    );
  };

  const handleDeleteQuestion = (questionId) => {
    setQuestions((prev) => prev.filter((q) => q.id !== questionId));
    showToast('Soal dihapus dari kuis');
  };

  const handleSaveQuiz = (savedQuiz) => {
    const isEditing = Boolean(quizModal.editing);
    setQuizzes((prev) => {
      const exists = prev.some((qz) => qz.id === savedQuiz.id);
      if (exists) {
        return prev.map((qz) => (qz.id === savedQuiz.id ? savedQuiz : qz));
      }
      return [...prev, savedQuiz];
    });
    setSelectedQuizId(savedQuiz.id);
    setQuizModal({ open: false, editing: null });
    showToast(isEditing ? 'Kuis berhasil diperbarui' : `Kuis "${savedQuiz.title}" dibuat`);
  };

  const handleDeleteQuiz = (quizId) => {
    const target = quizzes.find((qz) => qz.id === quizId);
    const remaining = quizzes.filter((qz) => qz.id !== quizId);
    setQuizzes(remaining);
    setQuestions((prev) => prev.filter((q) => q.quizId !== quizId));
    if (selectedQuizId === quizId) {
      setSelectedQuizId(remaining[0]?.id || null);
    }
    if (target) {
      showToast(`Kuis "${target.title}" dihapus`);
    }
  };

  const handleAcceptInvitation = (id) => {
    const target = invitations.find((inv) => inv.id === id);
    setInvitations((prev) =>
      prev.map((inv) => (inv.id === id ? { ...inv, accepted: true } : inv))
    );
    if (target) {
      showToast(`Ajakan dari ${target.sender} diterima`);
    }
  };

  const handleCancelImport = () => {
    setImportTask(null);
    showToast('Impor CSV dibatalkan');
  };

  const renderBeranda = () => (
    <>
      <HeroBanner onCreateSession={() => setSessionModal({ open: true, modeId: 'speed-clash' })} />

      {/* 3 Stats Cards */}
      <section className="stats-grid" aria-label="Ringkasan bank soal">
        <article className="stat-card">
          <div className="stat-card__top">
            <div className="stat-icon stat-icon--orange" aria-hidden="true">
              <QuestionBankIcon />
            </div>
            <div>
              <div className="stat-card__title">Total soal</div>
              <div className="stat-card__sub">Bab 3 · Barisan dan deret</div>
            </div>
          </div>
          <div className="stat-progress">
            <div className="stat-progress__fill stat-progress__fill--orange" style={{ width: '92%' }} />
          </div>
          <div className="stat-card__value stat-card__value--orange">{stats.totalSoal} soal</div>
        </article>

        <article className="stat-card">
          <div className="stat-card__top">
            <div className="stat-icon stat-icon--green" aria-hidden="true">
              <CheckIcon size={18} />
            </div>
            <div>
              <div className="stat-card__title">Sudah direview</div>
              <div className="stat-card__sub">Siap dipakai di game</div>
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
                onClick={() => setSessionModal({ open: true, modeId: mode.id })}
              >
                Pakai
              </button>
            </div>
          </article>
        ))}
      </section>

      {/* Soal terbaru · Bab 3 */}
      <section className="questions-card" aria-label="Soal terbaru Bab 3">
        <div className="questions-card__header">
          <h2 className="questions-card__title">Soal terbaru · Bab 3</h2>
          <button
            type="button"
            className="btn-add-question"
            onClick={() =>
              setQuestionModal({ open: true, editing: null, defaultQuizId: 'quiz-b3' })
            }
          >
            + Tambah soal
          </button>
        </div>

        <div className="question-list">
          {bab3Questions.slice(0, 3).map((item) => {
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
                    onClick={() => setQuestionModal({ open: true, editing: item })}
                  >
                    Edit
                  </button>
                </div>
              </div>
            );
          })}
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

  const renderSecondaryView = () => {
    if (activeNav === 'bank-soal') {
      return (
        <BankSoalView
          quizzes={quizzes}
          questions={questions}
          levelStyles={LEVEL_STYLES}
          selectedQuizId={selectedQuizId}
          onSelectQuiz={setSelectedQuizId}
          onOpenAddQuestion={(quizId) =>
            setQuestionModal({
              open: true,
              editing: null,
              defaultQuizId: quizId || selectedQuizId || quizzes[0]?.id,
            })
          }
          onOpenEditQuestion={(item) =>
            setQuestionModal({ open: true, editing: item, defaultQuizId: item.quizId })
          }
          onDeleteQuestion={handleDeleteQuestion}
          onOpenAddQuiz={() => setQuizModal({ open: true, editing: null })}
          onOpenEditQuiz={(quiz) => setQuizModal({ open: true, editing: quiz })}
          onDeleteQuiz={handleDeleteQuiz}
          onUseQuizInSession={(quiz) =>
            setSessionModal({ open: true, modeId: 'speed-clash', chapter: quiz.title })
          }
        />
      );
    }

    if (activeNav === 'sesi-game') {
      return (
        <SesiGameView
          sessions={sessions}
          onCreateSession={() => setSessionModal({ open: true, modeId: 'speed-clash', editing: null })}
          onEditSession={(session) => setSessionModal({ open: true, modeId: null, editing: session })}
          onDuplicateSession={handleDuplicateSession}
          onDeleteSession={handleDeleteSession}
          onPrimaryAction={handleSessionPrimaryAction}
        />
      );
    }

    if (activeNav === 'kelas-siswa') {
      return (
        <section className="questions-card">
          <div className="questions-card__header">
            <h2 className="questions-card__title">Daftar kelas & siswa</h2>
            <button type="button" className="btn-add-question" onClick={() => setActiveNav('beranda')}>
              Kembali ke Beranda
            </button>
          </div>
          <div className="question-list">
            {CLASS_LIST.map((cls) => (
              <div key={cls.id} className="question-row">
                <div className="question-row__left">
                  <span className="level-badge" style={{ backgroundColor: '#EBF0FE', color: '#2563EB' }}>
                    {cls.students}
                  </span>
                  <div className="question-row__text">
                    <div className="question-row__prompt">{cls.name}</div>
                    <div className="question-row__type">Mode terakhir: {cls.lastGame}</div>
                  </div>
                </div>
                <div className="question-row__right">
                  <span className="question-row__time">Rata-rata {cls.avgScore}</span>
                  <button
                    type="button"
                    className="btn-edit-question"
                    onClick={() => setSessionModal({ open: true, modeId: 'speed-clash' })}
                  >
                    Mainkan
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      );
    }

    return (
      <section className="questions-card">
        <div className="questions-card__header">
          <h2 className="questions-card__title">
            {activeNav === 'laporan' ? 'Laporan aktivitas game' : 'Pengaturan akun guru'}
          </h2>
          <button type="button" className="btn-add-question" onClick={() => setActiveNav('beranda')}>
            Kembali ke Beranda
          </button>
        </div>
        <p className="secondary-note">
          {activeNav === 'laporan'
            ? 'Sesi Speed Clash terakhir di XI IPA 2 selesai dengan partisipasi 100% siswa dan rata-rata akurasi 88%.'
            : `Profil aktif: ${teacher.name} (${teacher.subject} · ${teacher.school}). Smartboard Ruang XI IPA 2 terhubung.`}
        </p>
      </section>
    );
  };

  const isFullWidthView = activeNav === 'bank-soal' || activeNav === 'sesi-game';

  return (
    <div className="app-viewport">
      <div className={`dashboard-shell ${isFullWidthView ? 'dashboard-shell--full' : ''}`}>
        <Sidebar
          activeNav={activeNav}
          onSelectNav={handleSelectNav}
          teacher={teacher}
          mobileOpen={mobileMenuOpen}
          onCloseMobile={() => setMobileMenuOpen(false)}
        />

        <main className={`main-content ${isFullWidthView ? 'main-content--full' : ''}`}>
          <div className="mobile-topbar">
            <button
              type="button"
              className="mobile-menu-btn"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Buka menu navigasi"
            >
              <MenuIcon />
            </button>
            <span className="mobile-topbar__title">DOLAN</span>
          </div>

          {activeNav === 'beranda' ? renderBeranda() : renderSecondaryView()}
        </main>

        {!isFullWidthView && (
          <RightPanel
            notifications={notifications}
            invitations={invitations}
            onAcceptInvitation={handleAcceptInvitation}
            onNavigate={handleSelectNav}
          />
        )}
      </div>

      {sessionModal.open && (
        <SessionModal
          initialModeId={sessionModal.modeId}
          initialChapter={sessionModal.chapter}
          editingSession={sessionModal.editing}
          onClose={() =>
            setSessionModal({ open: false, modeId: null, chapter: null, editing: null })
          }
          onLaunch={handleLaunchSession}
        />
      )}

      {questionModal.open && (
        <QuestionModal
          editingQuestion={questionModal.editing}
          quizzes={quizzes}
          defaultQuizId={questionModal.defaultQuizId}
          onClose={() => setQuestionModal({ open: false, editing: null, defaultQuizId: null })}
          onSave={handleSaveQuestion}
        />
      )}

      {quizModal.open && (
        <QuizModal
          editingQuiz={quizModal.editing}
          onClose={() => setQuizModal({ open: false, editing: null })}
          onSave={handleSaveQuiz}
        />
      )}

      {toast && (
        <div className="toast-banner" role="status" aria-live="polite">
          {toast}
        </div>
      )}
    </div>
  );
}
