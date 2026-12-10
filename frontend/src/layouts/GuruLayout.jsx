import { useEffect, useState } from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { MenuIcon } from '../components/Icons';
import { QuestionModal, QuizModal } from '../components/Modals';
import RightPanel from '../components/RightPanel';
import Sidebar from '../components/Sidebar';
import { useGuruData } from '../context/GuruDataContext';
import { getStoredToken, logoutGuru } from '../services/api';

const ROUTE_TO_NAV = {
  '/guru': 'beranda',
  '/guru/bank-soal': 'bank-soal',
  '/guru/sesi-game': 'sesi-game',
  '/guru/kelas-siswa': 'kelas-siswa',
  '/guru/laporan': 'laporan',
  '/guru/pengaturan': 'pengaturan',
};

const NAV_TO_ROUTE = {
  beranda: '/guru',
  'bank-soal': '/guru/bank-soal',
  'sesi-game': '/guru/sesi-game',
  'kelas-siswa': '/guru/kelas-siswa',
  laporan: '/guru/laporan',
  pengaturan: '/guru/pengaturan',
};

export default function GuruLayout() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const {
    teacher,
    notifications,
    invitations,
    acceptInvitation,
    quizzes,
    selectedQuizId,
    setSelectedQuizId,
    saveQuestion,
    saveQuiz,
    questionModal,
    setQuestionModal,
    quizModal,
    setQuizModal,
    toast,
    showToast,
    kuisLoading,
    sesiLoading,
    classesLoading,
    kuisError,
    sesiError,
    classesError,
    reload,
    reloadClasses,
  } = useGuruData();

  const activeNav = ROUTE_TO_NAV[location.pathname] || 'beranda';
  const isFullWidthView = activeNav !== 'beranda';

  const handleSelectNav = (navId) => {
    navigate(NAV_TO_ROUTE[navId] || '/guru');
  };

  const handleLogout = () => {
    logoutGuru();
    navigate('/guru/login', { replace: true });
  };

  const handleSaveQuestion = async (saved) => {
    const isEditing = Boolean(questionModal.editing);
    try {
      const result = await saveQuestion(saved, isEditing);
      if (result.quizId) {
        setSelectedQuizId(result.quizId);
      }
      setQuestionModal({ open: false, editing: null, defaultQuizId: null });
      const targetQuiz = quizzes.find((qz) => qz.id === result.quizId);
      showToast(
        isEditing
          ? 'Soal berhasil diperbarui'
          : `Soal baru ditambahkan ke ${targetQuiz ? targetQuiz.title : 'kuis'}`
      );
    } catch (err) {
      showToast(err.message || 'Gagal menyimpan soal');
    }
  };

  const handleSaveQuiz = async (savedQuiz) => {
    const isEditing = Boolean(quizModal.editing);
    try {
      const result = await saveQuiz(savedQuiz, isEditing);
      setSelectedQuizId(result.id);
      setQuizModal({ open: false, editing: null });
      showToast(isEditing ? 'Kuis berhasil diperbarui' : `Kuis "${result.title}" dibuat`);
    } catch (err) {
      showToast(err.message || 'Gagal menyimpan kuis');
    }
  };

  const anyLoading = kuisLoading || sesiLoading || classesLoading;
  const firstError = kuisError || sesiError || classesError;

  useEffect(() => {
    if (firstError && !getStoredToken()) {
      navigate('/guru/login', { replace: true });
    }
  }, [firstError, navigate]);

  return (
    <div className="app-viewport">
      <div className={`dashboard-shell ${isFullWidthView ? 'dashboard-shell--full' : ''}`}>
        <Sidebar
          activeNav={activeNav}
          onSelectNav={handleSelectNav}
          teacher={teacher}
          mobileOpen={mobileMenuOpen}
          onCloseMobile={() => setMobileMenuOpen(false)}
          onLogout={handleLogout}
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

          {anyLoading && (
            <div className="api-status-banner api-status-banner--loading" role="status">
              Memuat data dashboard dari server...
            </div>
          )}

          {firstError && (
            <div className="api-status-banner api-status-banner--error" role="alert">
              <span>{firstError}</span>
              <button
                type="button"
                className="btn-banner-retry"
                onClick={() => {
                  reload();
                  reloadClasses();
                }}
              >
                Coba lagi
              </button>
            </div>
          )}

          <Outlet />
        </main>

        {!isFullWidthView && (
          <RightPanel
            notifications={notifications}
            invitations={invitations}
            onAcceptInvitation={acceptInvitation}
            onNavigate={handleSelectNav}
          />
        )}
      </div>

      {questionModal.open && (
        <QuestionModal
          editingQuestion={questionModal.editing}
          quizzes={quizzes}
          defaultQuizId={questionModal.defaultQuizId || selectedQuizId}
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
