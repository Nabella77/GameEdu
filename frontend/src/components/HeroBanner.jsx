import { ArrowRightIcon, StarFilledIcon } from './Icons';

const HERO_TILES = [
  { id: 't1', label: 'A', bg: '#98A9F8', color: '#1E293B' },
  { id: 't2', bg: '#98A9F8' },
  { id: 't3', bg: '#E7ECF4' },
  { id: 't4', label: 'B', bg: '#FDBA74', color: '#1E293B' },

  { id: 't5', bg: '#E7ECF4' },
  { id: 't6', star: true, bg: '#2563EB', color: '#FFFFFF' },
  { id: 't7', bg: '#E7ECF4' },
  { id: 't8', bg: '#FDBA74' },

  { id: 't9', label: 'C', bg: '#4CE0C5', color: '#1E293B' },
  { id: 't10', bg: '#E7ECF4' },
  { id: 't11', bg: '#F9A8D4' },
  { id: 't12', label: 'D', bg: '#F9A8D4', color: '#1E293B' },
];

export default function HeroBanner({ onCreateSession }) {
  return (
    <section className="hero-card" aria-label="Buat sesi game kelas">
      <div className="hero-card__content">
        <h1 className="hero-card__title">
          Ubah bab jadi
          <br />
          arena kelas
        </h1>
        <button type="button" className="btn-hero" onClick={onCreateSession}>
          <span>Buat sesi game</span>
          <span className="btn-hero__circle" aria-hidden="true">
            <ArrowRightIcon size={15} />
          </span>
        </button>
      </div>

      <div className="hero-card__visual" aria-hidden="true">
        <div className="territory-board">
          {HERO_TILES.map((tile) => (
            <div
              key={tile.id}
              className="territory-tile"
              style={{ backgroundColor: tile.bg, color: tile.color || 'transparent' }}
            >
              {tile.star ? <StarFilledIcon size={24} /> : tile.label || ''}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
