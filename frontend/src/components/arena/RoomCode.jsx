export default function RoomCode({ code = '482913', subtitle = 'Buka aplikasi DOLAN Siswa di HP & masukkan kode room' }) {
  return (
    <div className="arena-room-code">
      <span className="arena-room-code__label">KODE ROOM</span>
      <div className="arena-room-code__digits" aria-label={`Kode room ${code}`}>
        {code}
      </div>
      <span className="arena-room-code__hint">{subtitle}</span>
    </div>
  );
}
