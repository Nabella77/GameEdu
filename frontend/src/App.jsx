import { useMemo, useState } from 'react';
import CreateSessionView from './components/CreateSessionView';
import HeroBanner from './components/HeroBanner';
import {
  CheckIcon,
  MenuIcon,
  QuestionBankIcon,
  StarOutlineIcon,
} from './components/Icons';
import { QuestionModal } from './components/Modals';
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
  INITIAL_SESSIONS,
} from './data/dashboardData';

const LEVEL_STYLES = {
  C1: { bg: '#FDEBD6', color: '#8C5828' },
  C2: { bg: '#FDEBD6', color: '#8C5828' },
  C3: { bg: '#DCF7F0', color: '#176B58' },
  C4: { bg: '#EBF0FE', color: '#2B4CB8' },
  C5: { bg: '#EBF0FE', color: '#2B4CB8' },
  C6: { bg: '#FCE7F3', color: '#9D174D' },
};

export default function App() {
  const [activeNav, setActiveNav] = useState('beranda');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [questions, setQuestions] = useState(INITIAL_QUESTIONS);
  const [sessions, setSessions] = useState(INITIAL_SESSIONS);
  const [importTask, setImportTask] = useState(INITIAL_IMPORT);
  const [notifications, setNotifications] = useState(INITIAL_NOTIFICATIONS);
  const [invitations, setInvitations] = useState(INITIAL_INVITATIONS);

  const [sessionEditor, setSessionEditor] = useState({
    open: false,
    modeId: null,
    className: null,
    editing: null,
    returnNav: 'sesi-game',
  });
  const [questionModal, setQuestionModal] = useState({ open: false, editing: null });
  const [toast, setToast] = useState(null);

  const openSessionEditor = ({
    modeId = 'speed-clash',
    className = null,
    editing = null,
    returnNav = activeNav,
  } = {}) => {
    setSessionEditor({
      open: true,
      modeId,
      className,
      editing,
      returnNav,
    });
  };

  const teacher = {
    initials: 'RZ',
    name: '[Nama Guru]',
    subject: 'Matematika · SMA',
    school: '[Nama]',
  };

  const stats = useMemo(() => {
    const baseExtra = questions.length - INITIAL_QUESTIONS.length;
    const totalSoal = 24 + baseExtra;
    const reviewed = 18 + Math.max(0, baseExtra);
    const hotsExtra = questions.slice(INITIAL_QUESTIONS.length).filter((q) =>
      ['C4', 'C5', 'C6'].includes(q.level)
    ).length;
    const hotsPercent = Math.round(((6 + hotsExtra) / totalSoal) * 100);

    return {
      totalSoal,
      reviewed,
      reviewedPercent: Math.min(100, Math.round((reviewed / totalSoal) * 100)),
      hotsPercent,
    };
  }, [questions]);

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
    setSessionEditor({
      open: false,
      modeId: null,
      className: null,
      editing: null,
      returnNav: 'sesi-game',
    });
    setActiveNav('sesi-game');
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
        ? `Sesi "${savedSession.title}" ditampilkan di smartboard`
        : `Sesi "${savedSession.title}" ditampilkan di smartboard (${savedSession.className})`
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
      setActiveNav('laporan');
      showToast(`Menampilkan laporan untuk "${session.title}"`);
      return;
    }
    openSessionEditor({ editing: session, returnNav: 'sesi-game' });
  };

  const handleSaveQuestion = (saved) => {
    setQuestions((prev) => {
      const exists = prev.some((q) => q.id === saved.id);
      if (exists) {
        return prev.map((q) => (q.id === saved.id ? saved : q));
      }
      return [saved, ...prev];
    });
    setQuestionModal({ open: false, editing: null });
    showToast(questionModal.editing ? 'Soal berhasil diperbarui' : 'Soal baru ditambahkan ke Bab 3');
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
      <HeroBanner onCreateSession={() => openSessionEditor({ modeId: 'speed-clash', returnNav: 'beranda' })} />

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
                onClick={() => openSessionEditor({ modeId: mode.id, returnNav: 'beranda' })}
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
            onClick={() => setQuestionModal({ open: true, editing: null })}
          >
            + Tambah soal
          </button>
        </div>

        <div className="question-list">
          {questions.map((item) => {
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
        <section className="questions-card">
          <div className="questions-card__header">
            <h2 className="questions-card__title">Bank soal · Matematika SMA</h2>
            <button
              type="button"
              className="btn-add-question"
              onClick={() => setQuestionModal({ open: true, editing: null })}
            >
              + Tambah soal
            </button>
          </div>
          <div className="question-list">
            {questions.map((item) => {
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
                      <div className="question-row__type">
                        {item.chapter} · {item.type}
                      </div>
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
      );
    }

    if (activeNav === 'sesi-game') {
      return (
        <SesiGameView
          sessions={sessions}
          onCreateSession={() => openSessionEditor({ modeId: 'speed-clash', returnNav: 'sesi-game' })}
          onEditSession={(session) => openSessionEditor({ editing: session, returnNav: 'sesi-game' })}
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
                    onClick={() => openSessionEditor({ modeId: 'speed-clash', className: cls.name, returnNav: 'kelas-siswa' })}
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

  const BACK_LABELS = {
    beranda: 'beranda',
    'bank-soal': 'bank soal',
    'sesi-game': 'sesi game',
    'kelas-siswa': 'kelas & siswa',
    laporan: 'laporan',
    pengaturan: 'pengaturan',
  };

  const showRightPanel = activeNav !== 'sesi-game';

  return (
    <div className="app-viewport">
      {sessionEditor.open ? (
        <CreateSessionView
          initialModeId={sessionEditor.modeId}
          initialClassName={sessionEditor.className}
          editingSession={sessionEditor.editing}
          backLabel={BACK_LABELS[sessionEditor.returnNav] || 'sesi game'}
          onBack={() => {
            const targetNav = sessionEditor.returnNav || 'sesi-game';
            setSessionEditor({
              open: false,
              modeId: null,
              className: null,
              editing: null,
              returnNav: 'sesi-game',
            });
            setActiveNav(targetNav);
          }}
          onSubmitSession={handleLaunchSession}
        />
      ) : (
        <div className={`dashboard-shell ${showRightPanel ? '' : 'dashboard-shell--two-col'}`}>
          <Sidebar
            activeNav={activeNav}
            onSelectNav={setActiveNav}
            teacher={teacher}
            mobileOpen={mobileMenuOpen}
            onCloseMobile={() => setMobileMenuOpen(false)}
          />

          <main className="main-content">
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

          {showRightPanel && (
            <RightPanel
              notifications={notifications}
              invitations={invitations}
              onAcceptInvitation={handleAcceptInvitation}
              onNavigate={setActiveNav}
            />
          )}
        </div>
      )}

      {questionModal.open && (
        <QuestionModal
          editingQuestion={questionModal.editing}
          onClose={() => setQuestionModal({ open: false, editing: null })}
          onSave={handleSaveQuestion}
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
