import { useNavigate, useParams } from 'react-router-dom';
import Leaderboard from '../../components/arena/Leaderboard';
import OptionTile from '../../components/arena/OptionTile';
import RoomCode from '../../components/arena/RoomCode';
import TeamBadge from '../../components/arena/TeamBadge';
import Timer from '../../components/arena/Timer';
import { useArena } from '../../hooks/useArena';

export default function SpeedClashPage() {
  const { sesiId } = useParams();
  const navigate = useNavigate();
  const {
    session,
    loading,
    error,
    connected,
    phase,
    players,
    questions,
    currentQuestion,
    questionIndex,
    timeLeft,
    answerCount,
    leaderboard,
    startGame,
    revealAnswer,
    nextQuestion,
    addSimulatedPlayer,
    resetArena,
  } = useArena(sesiId, 'speed-clash');

  if (loading) {
    return <div className="arena-banner">Menyiapkan arena Speed Clash...</div>;
  }

  if (error) {
    return <div className="arena-error-banner">{error}</div>;
  }

  const totalVotes = (currentQuestion?.opsi || []).reduce((sum, o) => sum + (o.votes || 0), 0);

  return (
    <div className="arena-game-shell">
      {/* Header Status */}
      <div className="arena-game-header">
        <div>
          <span className="arena-template-badge arena-template-badge--orange">Speed Clash</span>
          <h1 className="arena-game-title">{session?.title || 'Pemanasan Bab 3'}</h1>
          <p className="arena-game-sub">
            {session?.className || 'XI IPA 2'} · {session?.subtitle || 'Bab 3 · Barisan dan deret'}
          </p>
        </div>

        <div className="arena-game-header__right">
          <span className={`arena-socket-pill ${connected ? 'arena-socket-pill--on' : ''}`}>
            {connected ? 'Socket Terhubung' : 'Offline'}
          </span>
          <span className="arena-player-counter">{players.length} Siswa Bergabung</span>
        </div>
      </div>

      {/* LOBBY PHASE */}
      {phase === 'lobby' && (
        <div className="arena-lobby-grid">
          <div className="arena-lobby-left">
            <RoomCode code={session?.kodeRoom || '482913'} />

            <div className="arena-lobby-actions">
              <button type="button" className="btn-arena-primary btn-arena-lg" onClick={startGame}>
                Mulai Game Sekarang ({questions.length} Soal)
              </button>
              <button type="button" className="btn-arena-secondary" onClick={addSimulatedPlayer}>
                + Simulasi Siswa Masuk
              </button>
            </div>
          </div>

          <section className="arena-roster-card" aria-label="Siswa di lobby">
            <h2 className="arena-roster-card__title">Peserta di Lobby ({players.length})</h2>
            <div className="arena-roster-grid">
              {players.map((player) => (
                <div key={player.id} className="arena-player-chip">
                  <span className="arena-player-chip__name">{player.nama}</span>
                  <TeamBadge tim={player.tim} compact />
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      {/* QUESTION & REVEAL PHASES */}
      {(phase === 'question' || phase === 'reveal') && currentQuestion && (
        <div className="arena-play-grid">
          <div className="arena-play-main">
            <div className="arena-question-meta">
              <span className="arena-q-badge">
                Soal {questionIndex + 1} / {questions.length}
              </span>
              <span className="arena-q-bloom">{currentQuestion.bloom}</span>
              <span className="arena-answer-count">
                Jawaban masuk: <strong>{answerCount.sudah}</strong> / {answerCount.total}
              </span>
            </div>

            <Timer seconds={timeLeft} totalSeconds={currentQuestion.durasiDetik} />

            <div className="arena-question-box">
              <p className="arena-question-text">{currentQuestion.teks}</p>
            </div>

            <div className="arena-options-grid">
              {currentQuestion.opsi.map((opt) => (
                <OptionTile
                  key={opt.huruf}
                  huruf={opt.huruf}
                  teks={opt.teks}
                  votes={opt.votes}
                  totalVotes={totalVotes}
                  revealed={phase === 'reveal'}
                  isCorrect={opt.huruf === currentQuestion.kunci}
                />
              ))}
            </div>

            {phase === 'reveal' && (
              <div className="arena-reveal-note">
                <strong>Kunci Jawaban: {currentQuestion.kunci}</strong> — {currentQuestion.pembahasan}
              </div>
            )}

            <div className="arena-host-controls">
              {phase === 'question' ? (
                <button type="button" className="btn-arena-primary" onClick={revealAnswer}>
                  Buka Jawaban & Hitung Poin
                </button>
              ) : (
                <button type="button" className="btn-arena-primary" onClick={nextQuestion}>
                  {questionIndex + 1 >= questions.length ? 'Lihat Pemenang Akhir' : 'Soal Berikutnya →'}
                </button>
              )}
            </div>
          </div>

          <aside className="arena-play-side">
            <Leaderboard items={leaderboard} />
          </aside>
        </div>
      )}

      {/* ENDED PHASE */}
      {phase === 'ended' && (
        <div className="arena-ended-card">
          <span className="arena-template-badge arena-template-badge--orange">Sesi Selesai</span>
          <h2 className="arena-ended-title">Juara Speed Clash: {leaderboard[0]?.nama || '—'}</h2>
          <p className="arena-ended-sub">
            Skor tertinggi: <strong>{leaderboard[0]?.poin || 0} poin</strong>
          </p>

          <Leaderboard items={leaderboard} title="Klasemen Akhir" maxItems={8} />

          <div className="arena-ended-actions">
            <button type="button" className="btn-arena-primary" onClick={resetArena}>
              Mainkan Ulang
            </button>
            <button type="button" className="btn-arena-secondary" onClick={() => navigate('/arena')}>
              Pilih Sesi Lain
            </button>
            <button
              type="button"
              className="btn-arena-secondary"
              onClick={() => navigate('/guru/laporan')}
            >
              Buka Laporan Guru
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
