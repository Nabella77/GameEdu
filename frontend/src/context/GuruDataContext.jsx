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
  buatKelas,
  hapusKelas,
  hapusSiswa,
  tambahSiswa,
  ubahKelas,
  ubahProfilGuru,
  ubahSiswa,
} from '../services/api';

const GuruDataContext = createContext(null);

export function GuruDataProvider({ children }) {
  const kuisState = useKuis();
  const sesiState = useSesi();

  const [classes, setClassesState] = useState([]);
  const [classesLoading, setClassesLoading] = useState(true);
  const [classesError, setClassesError] = useState(null);

  const [teacher, setTeacherState] = useState({
    initials: 'GD',
    name: 'Guru DOLAN',
    subject: 'Matematika · SMA',
    school: '',
    email: 'guru@dolan.com',
  });

  const [importTask, setImportTask] = useState(INITIAL_IMPORT);
  const [notifications, setNotifications] = useState(INITIAL_NOTIFICATIONS);
  const [invitations, setInvitations] = useState(INITIAL_INVITATIONS);
  const [selectedQuizId, setSelectedQuizId] = useState(null);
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

  const saveClass = useCallback(async (classData, isEditing) => {
    const saved = isEditing
      ? await ubahKelas(classData.id, classData)
      : await buatKelas(classData);
    setClassesState((prev) => {
      const exists = prev.some((c) => c.id === saved.id);
      return exists
        ? prev.map((c) => (c.id === saved.id ? { ...c, ...saved } : c))
        : [saved, ...prev];
    });
    return saved;
  }, []);

  const removeClass = useCallback(async (classId) => {
    await hapusKelas(classId);
    setClassesState((prev) => prev.filter((c) => c.id !== classId));
  }, []);

  const addStudentToClass = useCallback(async (kelasId, studentData) => {
    const saved = await tambahSiswa(kelasId, studentData);
    setClassesState((prev) =>
      prev.map((cls) => {
        if (cls.id !== kelasId) return cls;
        const roster = [...cls.roster, saved];
        return { ...cls, roster, students: roster.length };
      })
    );
    return saved;
  }, []);

  const updateStudentInClass = useCallback(async (kelasId, studentId, studentData) => {
    const saved = await ubahSiswa(studentId, studentData);
    setClassesState((prev) =>
      prev.map((cls) => {
        if (cls.id !== kelasId) return cls;
        const roster = cls.roster.map((s) => (s.id === studentId ? saved : s));
        return { ...cls, roster };
      })
    );
    return saved;
  }, []);

  const removeStudentFromClass = useCallback(async (kelasId, studentId) => {
    await hapusSiswa(studentId);
    setClassesState((prev) =>
      prev.map((cls) => {
        if (cls.id !== kelasId) return cls;
        const roster = cls.roster.filter((s) => s.id !== studentId);
        return { ...cls, roster, students: roster.length };
      })
    );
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
    saveClass,
    removeClass,
    addStudentToClass,
    updateStudentInClass,
    removeStudentFromClass,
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
