export default function Timer({ seconds = 20, totalSeconds = 20 }) {
  const safeTotal = Math.max(1, totalSeconds);
  const pct = Math.max(0, Math.min(100, Math.round((seconds / safeTotal) * 100)));
  const isLow = seconds <= 5;

  return (
    <div className={`arena-timer ${isLow ? 'arena-timer--low' : ''}`} aria-live="polite">
      <div className="arena-timer__head">
        <span className="arena-timer__label">Sisa waktu</span>
        <span className="arena-timer__value">{seconds} dtk</span>
      </div>
      <div className="arena-timer__bar">
        <div className="arena-timer__fill" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}
