import { useNavigate } from 'react-router-dom';
import BankSoalView from '../../components/BankSoalView';
import { useGuruData } from '../../context/GuruDataContext';

const LEVEL_STYLES = {
  C1: { bg: '#FDEBD6', color: '#8C5828' },
  C2: { bg: '#FDEBD6', color: '#8C5828' },
  C3: { bg: '#DCF7F0', color: '#176B58' },
  C4: { bg: '#EBF0FE', color: '#2B4CB8' },
  C5: { bg: '#EBF0FE', color: '#2B4CB8' },
  C6: { bg: '#FCE7F3', color: '#9D174D' },
};

export default function BankSoalPage() {
  const navigate = useNavigate();
  const {
    quizzes,
    questions,
    selectedQuizId,
    setSelectedQuizId,
    setQuestionModal,
    setQuizModal,
    removeQuestion,
    removeQuiz,
    showToast,
  } = useGuruData();

  const handleDeleteQuestion = async (questionId) => {
    try {
      await removeQuestion(questionId);
      showToast('Soal dihapus dari kuis');
    } catch (err) {
      showToast(err.message || 'Gagal menghapus soal');
    }
  };

  const handleDeleteQuiz = async (quizId) => {
    const target = quizzes.find((qz) => qz.id === quizId);
    try {
      await removeQuiz(quizId);
      if (selectedQuizId === quizId) {
        const remaining = quizzes.filter((qz) => qz.id !== quizId);
        setSelectedQuizId(remaining[0]?.id || null);
      }
      if (target) {
        showToast(`Kuis "${target.title}" dihapus`);
      }
    } catch (err) {
      showToast(err.message || 'Gagal menghapus kuis');
    }
  };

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
        navigate('/guru/sesi-game/buat', {
          state: {
            initialModeId: 'speed-clash',
            initialChapter: quiz.title,
            initialQuizId: quiz.id,
            returnTo: '/guru/bank-soal',
            backLabel: 'bank soal',
          },
        })
      }
    />
  );
}
