const OPTION_COLORS = {
  A: { bg: '#1D4ED8', border: '#3B82F6' },
  B: { bg: '#C2410C', border: '#F97316' },
  C: { bg: '#0F766E', border: '#14B8A6' },
  D: { bg: '#9D174D', border: '#EC4899' },
};

export default function OptionTile({
  huruf,
  teks,
  votes = 0,
  totalVotes = 0,
  revealed = false,
  isCorrect = false,
}) {
  const accent = OPTION_COLORS[huruf] || OPTION_COLORS.A;
  const pct = totalVotes > 0 ? Math.round((votes / totalVotes) * 100) : 0;

  return (
    <div
      className={`arena-option-tile ${
        revealed ? (isCorrect ? 'arena-option-tile--correct' : 'arena-option-tile--dim') : ''
      }`}
      style={{ borderColor: revealed && isCorrect ? '#22C55E' : accent.border }}
    >
      <div className="arena-option-tile__top">
        <span className="arena-option-tile__letter" style={{ backgroundColor: accent.bg }}>
          {huruf}
        </span>
        <span className="arena-option-tile__text">{teks}</span>
      </div>

      {revealed && (
        <div className="arena-option-tile__stats">
          <div className="arena-option-tile__bar">
            <div className="arena-option-tile__fill" style={{ width: `${pct}%` }} />
          </div>
          <span className="arena-option-tile__votes">
            {votes} siswa ({pct}%)
          </span>
        </div>
      )}
    </div>
  );
}
