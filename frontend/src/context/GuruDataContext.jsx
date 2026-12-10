import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  INITIAL_IMPORT,
  INITIAL_INVITATIONS,
  INITIAL_NOTIFICATIONS,
} from '../data/dashboardData';
import { useKuis } from '../hooks/useKuis';
import { useSesi } from '../hooks/useSesi';
import {
  ambilDaftarKelas,
  ambilProfilGuru,
  simpanDaftarKelas,
  ubahProfilGuru,
} from '../services/api';

const GuruDataContext = createContext(null);

export function GuruDataProvider({ children }) {
  const kuisState = useKuis();
  const sesiState = useSesi();

  const [classes, setClassesState] = useState([]);
  const [classesLoading, setClassesLoading] = useState(true);
  const [classesError, setClassesError] = useState(null);

  const [teacher, setTeacherState] = useState({
    initials: 'RZ',
    name: '[Nama Guru]',
    subject: 'Matematika · SMA',
    school: '[Nama]',
    email: 'guru@dolan.sch.id',
  });

  const [importTask, setImportTask] = useState(INITIAL_IMPORT);
  const [notifications, setNotifications] = useState(INITIAL_NOTIFICATIONS);
  const [invitations, setInvitations] = useState(INITIAL_INVITATIONS);
  const [selectedQuizId, setSelectedQuizId] = useState('quiz-b3');
  const [toast, setToast] = useState(null);

  const [questionModal, setQuestionModal] = useState({
    open: false,
    editing: null,
    defaultQuizId: null,
  });
  const [quizModal, setQuizModal] = useState({ open: false, editing: null });

  const reloadClasses = useCallback(async () => {
    setClassesLoading(true);
    setClassesError(null);
    try {
      const [kelasData, guruData] = await Promise.all([
        ambilDaftarKelas(),
        ambilProfilGuru(),
      ]);
      setClassesState(Array.isArray(kelasData) ? kelasData : []);
      if (guruData) {
        setTeacherState(guruData);
      }
    } catch (err) {
      setClassesError(err.message || 'Gagal memuat data kelas');
    } finally {
      setClassesLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    Promise.all([ambilDaftarKelas(), ambilProfilGuru()])
      .then(([kelasData, guruData]) => {
        if (!active) return;
        setClassesState(Array.isArray(kelasData) ? kelasData : []);
        if (guruData) {
          setTeacherState(guruData);
        }
        setClassesError(null);
      })
      .catch((err) => {
        if (!active) return;
        setClassesError(err.message || 'Gagal memuat data kelas');
      })
      .finally(() => {
        if (active) setClassesLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const showToast = useCallback((message) => {
    setToast(message);
    window.clearTimeout(window.__dolanToastTimer);
    window.__dolanToastTimer = window.setTimeout(() => {
      setToast(null);
    }, 3200);
  }, []);

  const updateClasses = useCallback((updater) => {
    setClassesState((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : updater;
      simpanDaftarKelas(next).catch(() => {});
      return next;
    });
  }, []);

  const updateTeacher = useCallback(
    async (nextTeacher) => {
      const saved = await ubahProfilGuru(nextTeacher);
      setTeacherState(saved);
    },
    []
  );

  const pushNotification = useCallback((notif) => {
    setNotifications((prev) => [notif, ...prev.slice(0, 2)]);
  }, []);

  const acceptInvitation = useCallback(
    (id) => {
      const target = invitations.find((inv) => inv.id === id);
      setInvitations((prev) =>
        prev.map((inv) => (inv.id === id ? { ...inv, accepted: true } : inv))
      );
      if (target) {
        showToast(`Ajakan dari ${target.sender} diterima`);
      }
    },
    [invitations, showToast]
  );

  const value = {
    ...kuisState,
    ...sesiState,
    kuisLoading: kuisState.loading,
    kuisError: kuisState.error,
    sesiLoading: sesiState.loading,
    sesiError: sesiState.error,
    classes,
    classesLoading,
    classesError,
    setClasses: updateClasses,
    reloadClasses,
    teacher,
    setTeacher: updateTeacher,
    importTask,
    setImportTask,
    notifications,
    pushNotification,
    invitations,
    acceptInvitation,
    selectedQuizId,
    setSelectedQuizId,
    toast,
    showToast,
    questionModal,
    setQuestionModal,
    quizModal,
    setQuizModal,
  };

  return <GuruDataContext.Provider value={value}>{children}</GuruDataContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useGuruData() {
  const ctx = useContext(GuruDataContext);
  if (!ctx) {
    throw new Error('useGuruData harus digunakan di dalam GuruDataProvider');
  }
  return ctx;
}
