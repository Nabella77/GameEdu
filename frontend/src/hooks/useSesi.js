import { useCallback, useEffect, useState } from 'react';
import {
  ambilDaftarSesi,
  buatSesi,
  hapusSesi,
  ubahSesi,
} from '../services/api';

export function useSesi(statusFilter = '') {
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const reload = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await ambilDaftarSesi(statusFilter);
      setSessions(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message || 'Gagal memuat daftar sesi game');
    } finally {
      setLoading(false);
    }
  }, [statusFilter]);

  useEffect(() => {
    let active = true;
    ambilDaftarSesi(statusFilter)
      .then((data) => {
        if (!active) return;
        setSessions(Array.isArray(data) ? data : []);
        setError(null);
      })
      .catch((err) => {
        if (!active) return;
        setError(err.message || 'Gagal memuat daftar sesi game');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [statusFilter]);

  const saveSession = useCallback(async (sessionData, isEditing) => {
    const saved = isEditing
      ? await ubahSesi(sessionData.id, sessionData)
      : await buatSesi(sessionData);
    setSessions((prev) => {
      const exists = prev.some((s) => s.id === saved.id);
      return exists
        ? prev.map((s) => (s.id === saved.id ? saved : s))
        : [saved, ...prev];
    });
    return saved;
  }, []);

  const duplicateSession = useCallback(async (session) => {
    const copy = await buatSesi({
      ...session,
      id: `ses-${Date.now()}`,
      title: `${session.title} (Salinan)`,
      status: 'draf',
      schedule: 'Belum dijadwalkan',
    });
    setSessions((prev) => [copy, ...prev]);
    return copy;
  }, []);

  const removeSession = useCallback(async (sessionId) => {
    await hapusSesi(sessionId);
    setSessions((prev) => prev.filter((s) => s.id !== sessionId));
  }, []);

  const startSessionNow = useCallback(async (session) => {
    const updated = await ubahSesi(session.id, {
      ...session,
      status: 'berlangsung',
      schedule: 'Hari ini, sekarang',
    });
    setSessions((prev) =>
      prev.map((s) => (s.id === session.id ? updated : s))
    );
    return updated;
  }, []);

  return {
    sessions,
    loading,
    error,
    reload,
    saveSession,
    duplicateSession,
    removeSession,
    startSessionNow,
  };
}
