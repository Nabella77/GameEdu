import { useLocation, useNavigate, useParams } from 'react-router-dom';
import CreateSessionView from '../../components/CreateSessionView';
import { useGuruData } from '../../context/GuruDataContext';

export default function FormSesiPage() {
  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const {
    sessions,
    classes,
    quizzes,
    saveSession,
    pushNotification,
    showToast,
    toast,
  } = useGuruData();

  const state = location.state || {};
  const editingSession =
    state.editingSession ||
    (id ? sessions.find((s) => String(s.id) === String(id)) || null : null);

  const returnTo = state.returnTo || '/guru/sesi-game';
  const backLabel = state.backLabel || 'sesi game';

  const handleSubmitSession = async (savedSession) => {
    try {
      const saved = await saveSession(savedSession, savedSession.isEdit);
      if (!savedSession.isEdit) {
        pushNotification({
          id: `n-${Date.now()}`,
          kind: 'info',
          title: `Sesi ${savedSession.modeName} siap`,
          subtitle: `${savedSession.className} · ${savedSession.chapter}`,
        });
      }
      showToast(
        savedSession.isEdit
          ? `Sesi "${saved.title}" diperbarui`
          : `Sesi "${saved.title}" dibuat (kode room ${saved.kodeRoom || 'baru'})`
      );
      navigate('/guru/sesi-game');
    } catch (err) {
      showToast(err.message || 'Gagal menyimpan sesi');
    }
  };

  return (
    <div className="app-viewport">
      <CreateSessionView
        initialModeId={state.initialModeId}
        initialClassName={state.initialClassName}
        initialChapter={state.initialChapter}
        initialQuizId={state.initialQuizId}
        editingSession={editingSession}
        classes={classes}
        quizzes={quizzes}
        backLabel={backLabel}
        onBack={() => navigate(returnTo)}
        onSubmitSession={handleSubmitSession}
      />

      {toast && (
        <div className="toast-banner" role="status" aria-live="polite">
          {toast}
        </div>
      )}
    </div>
  );
}
