import { useCallback, useEffect, useState } from 'react';
import {
  ambilDaftarKuis,
  ambilDaftarSoal,
  buatKuis,
  hapusKuis,
  hapusSoal,
  simpanSoal,
  ubahKuis,
  ubahSoal,
} from '../services/api';

export function useKuis() {
  const [quizzes, setQuizzes] = useState([]);
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchAll = useCallback(async () => {
    const [quizData, questionData] = await Promise.all([
      ambilDaftarKuis(),
      ambilDaftarSoal(),
    ]);
    return {
      quizzes: Array.isArray(quizData) ? quizData : [],
      questions: Array.isArray(questionData) ? questionData : [],
    };
  }, []);

  const reload = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchAll();
      setQuizzes(data.quizzes);
      setQuestions(data.questions);
    } catch (err) {
      setError(err.message || 'Gagal memuat data bank soal');
    } finally {
      setLoading(false);
    }
  }, [fetchAll]);

  useEffect(() => {
    let active = true;
    fetchAll()
      .then((data) => {
        if (!active) return;
        setQuizzes(data.quizzes);
        setQuestions(data.questions);
        setError(null);
      })
      .catch((err) => {
        if (!active) return;
        setError(err.message || 'Gagal memuat data bank soal');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [fetchAll]);

  const saveQuiz = useCallback(async (quizData, isEditing) => {
    const saved = isEditing
      ? await ubahKuis(quizData.id, quizData)
      : await buatKuis(quizData);
    setQuizzes((prev) => {
      const exists = prev.some((qz) => qz.id === saved.id);
      return exists
        ? prev.map((qz) => (qz.id === saved.id ? saved : qz))
        : [...prev, saved];
    });
    return saved;
  }, []);

  const removeQuiz = useCallback(async (quizId) => {
    await hapusKuis(quizId);
    setQuizzes((prev) => prev.filter((qz) => qz.id !== quizId));
    setQuestions((prev) => prev.filter((q) => q.quizId !== quizId));
  }, []);

  const saveQuestion = useCallback(async (questionData, isEditing) => {
    const saved = isEditing
      ? await ubahSoal(questionData.id, questionData)
      : await simpanSoal(questionData);
    setQuestions((prev) => {
      const exists = prev.some((q) => q.id === saved.id);
      return exists
        ? prev.map((q) => (q.id === saved.id ? saved : q))
        : [saved, ...prev];
    });
    return saved;
  }, []);

  const removeQuestion = useCallback(async (questionId) => {
    await hapusSoal(questionId);
    setQuestions((prev) => prev.filter((q) => q.id !== questionId));
  }, []);

  return {
    quizzes,
    questions,
    loading,
    error,
    reload,
    saveQuiz,
    removeQuiz,
    saveQuestion,
    removeQuestion,
  };
}
