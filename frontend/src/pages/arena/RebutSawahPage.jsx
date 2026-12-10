import { useNavigate, useParams } from 'react-router-dom';
import Leaderboard from '../../components/arena/Leaderboard';
import OptionTile from '../../components/arena/OptionTile';
import RoomCode from '../../components/arena/RoomCode';
import SawahBoard from '../../components/arena/SawahBoard';
import TeamBadge from '../../components/arena/TeamBadge';
import Timer from '../../components/arena/Timer';
import { useArena } from '../../hooks/useArena';

export default function RebutSawahPage() {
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
    sawahPlots,
    timGiliran,
    selectedPlotId,
    startGame,
    revealAnswer,
    pickSawahPlot,
    nextQuestion,
    addSimulatedPlayer,
    resetArena,
  } = useArena(sesiId, 'rebut-sawah');

  if (loading) {
    return <div className="arena-banner">Menyiapkan arena Rebut Sawah...</div>;
  }

  if (error) {
    return <div className="arena-error-banner">{error}</div>;
  }

  const totalVotes = (currentQuestion?.opsi || []).reduce((sum, o) => sum + (o.votes || 0), 0);

  return (
    <div className="arena-game-shell">
      <div className="arena-game-header">
        <div>
          <span className="arena-template-badge arena-template-badge--green">Rebut Sawah</span>
          <h1 className="arena-game-title">{session?.title || 'Turnamen Fungsi'}</h1>
          <p className="arena-game-sub">
            {session?.className || 'XI IPA 1'} · {session?.subtitle || 'Bab 2 · Fungsi · mode Arena'}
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
            <RoomCode code={session?.kodeRoom || '715204'} />

            <div className="arena-lobby-actions">
              <button type="button" className="btn-arena-primary btn-arena-lg" onClick={startGame}>
                Mulai Pertandingan Rebut Sawah
              </button>
              <button type="button" className="btn-arena-secondary" onClick={addSimulatedPlayer}>
                + Simulasi Siswa Masuk
              </button>
            </div>
          </div>

          <section className="arena-roster-card" aria-label="Tim peserta">
            <h2 className="arena-roster-card__title">Pembagian Tim ({players.length} Siswa)</h2>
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

      {/* PLAY & REVEAL PHASES */}
      {(phase === 'question' || phase === 'reveal') && currentQuestion && (
        <div className="arena-sawah-layout">
          <div className="arena-sawah-board-col">
            <SawahBoard
              plots={sawahPlots}
              timGiliran={timGiliran}
              selectedPlotId={selectedPlotId}
              onPickPlot={(plotId) => pickSawahPlot(plotId)}
            />
          </div>

          <div className="arena-sawah-side-col">
            <div className="arena-question-meta">
              <span className="arena-q-badge">
                Ronde {questionIndex + 1} / {questions.length}
              </span>
              <span className="arena-q-bloom">{currentQuestion.bloom}</span>
              <span className="arena-answer-count">
                Terjawab: <strong>{answerCount.sudah}</strong>/{answerCount.total}
              </span>
            </div>

            <Timer seconds={timeLeft} totalSeconds={currentQuestion.durasiDetik} />

            <div className="arena-question-box arena-question-box--compact">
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

            <div className="arena-host-controls">
              {phase === 'question' ? (
                <button type="button" className="btn-arena-primary" onClick={revealAnswer}>
                  Buka Jawaban Tim
                </button>
              ) : (
                <button type="button" className="btn-arena-primary" onClick={nextQuestion}>
                  {questionIndex + 1 >= questions.length ? 'Akhiri Permainan' : 'Ronde Berikutnya →'}
                </button>
              )}
            </div>

            <Leaderboard items={leaderboard} title="Skor Wilayah Tim" maxItems={4} />
          </div>
        </div>
      )}

      {/* ENDED PHASE */}
      {phase === 'ended' && (
        <div className="arena-ended-card">
          <span className="arena-template-badge arena-template-badge--green">Pertandingan Selesai</span>
          <h2 className="arena-ended-title">
            Pemenang Rebut Sawah: {leaderboard[0]?.nama || 'Tim Komering'}
          </h2>
          <p className="arena-ended-sub">
            Total nilai petak sawah: <strong>{leaderboard[0]?.poin || 0} poin</strong>
          </p>

          <Leaderboard items={leaderboard} title="Klasemen Akhir Tim" maxItems={4} />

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
