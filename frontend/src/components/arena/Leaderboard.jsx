import TeamBadge from './TeamBadge';

export default function Leaderboard({ items = [], title = 'Peringkat Sementara', maxItems = 6 }) {
  const visible = items.slice(0, maxItems);

  return (
    <section className="arena-leaderboard" aria-label={title}>
      <h3 className="arena-leaderboard__title">{title}</h3>
      <div className="arena-leaderboard__list">
        {visible.length === 0 ? (
          <div className="arena-leaderboard__empty">Menunggu skor pertama masuk...</div>
        ) : (
          visible.map((item, idx) => (
            <div
              key={item.id || `${item.nama}-${idx}`}
              className={`arena-leaderboard__row ${idx === 0 ? 'arena-leaderboard__row--top' : ''}`}
            >
              <div className="arena-leaderboard__left">
                <span className="arena-leaderboard__rank">#{idx + 1}</span>
                <span className="arena-leaderboard__name">{item.nama}</span>
                {item.tim && <TeamBadge tim={item.tim} compact />}
              </div>
              <span className="arena-leaderboard__score">{item.poin} pts</span>
            </div>
          ))
        )}
      </div>
    </section>
  );
}
