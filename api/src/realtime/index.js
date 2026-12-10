const jwt = require("jsonwebtoken");
const db = require("../config/db");
const EVENTS = require("./events");

const TIM_ORDER = ["A", "B", "C", "D"];

// Nilai petak sawah 5x5 (100/200/300/500 sesuai CHECK constraint sql/01_database.sql)
const SAWAH_GRID_NILAI = [
    [100, 200, 300, 200, 100],
    [200, 300, 300, 300, 200],
    [300, 300, 500, 300, 300],
    [200, 300, 300, 300, 200],
    [100, 200, 300, 200, 100]
];

function getRoomName(kodeRoom) {
    return `room:${kodeRoom}`;
}

function getSmartboardRoomName(kodeRoom) {
    return `smartboard:${kodeRoom}`;
}

function emitAck(ack, payload) {
    if (typeof ack === "function") {
        ack(payload);
    }
}

/**
 * ATURAN KEAMANAN 1:
 * Kunci jawaban (isKunci) dan pembahasan TIDAK PERNAH disertakan dalam question:show.
 */
function buildQuestionPublicPayload(soal, index, totalSoal) {
    return {
        soalId: soal.id,
        nomor: index + 1,
        totalSoal,
        tipe: soal.tipe,
        teks: soal.teks,
        bloom: soal.bloom,
        durasiDetik: soal.durasiDetik,
        opsi: soal.opsi.map((o) => ({
            id: o.id,
            huruf: o.huruf,
            teks: o.teks
        }))
    };
}

/**
 * ATURAN KEAMANAN 2:
 * Skor/poin dihitung sepenuhnya di server dari kebenaran & waktuMs.
 */
function hitungPoinServer(benar, waktuMs, durasiDetik) {
    if (!benar) {
        return 0;
    }
    const maxMs = Math.max(1000, (Number(durasiDetik) || 30) * 1000);
    const parsedWaktu = Number(waktuMs);
    const clampedMs = Number.isFinite(parsedWaktu)
        ? Math.min(Math.max(0, parsedWaktu), maxMs)
        : maxMs;
    const speedFactor = 1 - (clampedMs / maxMs) * 0.5;
    return Math.round(1000 * speedFactor);
}

async function loadSoalListWithKunci(kuisId) {
    const [soalRows] = await db.query(
        `SELECT id, tipe, teks, bloom, durasi_detik AS durasiDetik, pembahasan
         FROM soal
         WHERE kuis_id = ?
         ORDER BY id ASC`,
        [kuisId]
    );

    if (soalRows.length === 0) {
        return [];
    }

    const soalIds = soalRows.map((s) => s.id);
    const [opsiRows] = await db.query(
        `SELECT id, soal_id AS soalId, huruf, teks, is_kunci AS isKunci
         FROM opsi
         WHERE soal_id IN (?)
         ORDER BY soal_id ASC, huruf ASC`,
        [soalIds]
    );

    const opsiBySoal = new Map();
    for (const o of opsiRows) {
        if (!opsiBySoal.has(o.soalId)) {
            opsiBySoal.set(o.soalId, []);
        }
        opsiBySoal.get(o.soalId).push({
            id: o.id,
            huruf: o.huruf,
            teks: o.teks,
            isKunci: Boolean(o.isKunci)
        });
    }

    return soalRows.map((s) => ({
        id: s.id,
        tipe: s.tipe,
        teks: s.teks,
        bloom: s.bloom,
        durasiDetik: s.durasiDetik,
        pembahasan: s.pembahasan,
        opsi: opsiBySoal.get(s.id) || []
    }));
}

async function ensurePetakSawah(sesiId) {
    const [existing] = await db.query(
        `SELECT id, baris, kolom, nilai, tim_pemilik AS timPemilik
         FROM petak_sawah
         WHERE sesi_id = ?
         ORDER BY baris ASC, kolom ASC`,
        [sesiId]
    );

    if (existing.length > 0) {
        return existing;
    }

    const values = [];
    for (let b = 1; b <= 5; b += 1) {
        for (let k = 1; k <= 5; k += 1) {
            values.push([sesiId, b, k, SAWAH_GRID_NILAI[b - 1][k - 1], null]);
        }
    }

    await db.query(
        `INSERT INTO petak_sawah (sesi_id, baris, kolom, nilai, tim_pemilik) VALUES ?`,
        [values]
    );

    const [created] = await db.query(
        `SELECT id, baris, kolom, nilai, tim_pemilik AS timPemilik
         FROM petak_sawah
         WHERE sesi_id = ?
         ORDER BY baris ASC, kolom ASC`,
        [sesiId]
    );
    return created;
}

async function fetchLeaderboard(sesiId) {
    const [rows] = await db.query(
        `SELECT ps.siswa_id AS siswaId, sw.nama, ps.tim, ps.poin
         FROM peserta_sesi ps
         INNER JOIN siswa sw ON sw.id = ps.siswa_id
         WHERE ps.sesi_id = ?
         ORDER BY ps.poin DESC, sw.nama ASC`,
        [sesiId]
    );
    return rows.map((r) => ({
        siswaId: r.siswaId,
        nama: r.nama,
        tim: r.tim,
        poin: Number(r.poin) || 0
    }));
}

function hitungSkorTimDariPapan(papan) {
    const skorTim = { A: 0, B: 0, C: 0, D: 0 };
    for (const petak of papan) {
        if (petak.timPemilik && skorTim[petak.timPemilik] !== undefined) {
            skorTim[petak.timPemilik] += Number(petak.nilai) || 0;
        }
    }
    return skorTim;
}

function nextTim(currentTim) {
    const idx = TIM_ORDER.indexOf(currentTim);
    return TIM_ORDER[(idx + 1) % TIM_ORDER.length];
}

async function finishGame(io, roomState) {
    await db.query(
        `UPDATE sesi SET status = 'selesai', selesai_at = NOW() WHERE id = ?`,
        [roomState.sesiId]
    );

    const leaderboard = await fetchLeaderboard(roomState.sesiId);
    const juara = leaderboard[0] || null;

    let skorTim = null;
    if (roomState.template === "rebut_sawah") {
        const [papan] = await db.query(
            `SELECT id, baris, kolom, nilai, tim_pemilik AS timPemilik
             FROM petak_sawah
             WHERE sesi_id = ?`,
            [roomState.sesiId]
        );
        skorTim = hitungSkorTimDariPapan(papan);
    }

    roomState.finished = true;

    io.to(getRoomName(roomState.kodeRoom)).emit(EVENTS.GAME_END, {
        sesiId: roomState.sesiId,
        juara,
        skorAkhir: leaderboard,
        skorTim
    });
}

/**
 * Inisialisasi seluruh handler realtime Socket.io.
 */
function initRealtime(io) {
    const rooms = new Map();

    function getOrCreateRoomState(sesi) {
        if (!rooms.has(sesi.kodeRoom)) {
            rooms.set(sesi.kodeRoom, {
                sesiId: sesi.id,
                kodeRoom: sesi.kodeRoom,
                kuisId: sesi.kuisId,
                kelasId: sesi.kelasId,
                template: sesi.template,
                players: new Map(),
                soalList: [],
                currentIndex: -1,
                answersCurrentQuestion: new Map(),
                revealedCurrent: false,
                timGiliran: "A",
                finished: false
            });
        }
        return rooms.get(sesi.kodeRoom);
    }

    io.on("connection", (socket) => {
        /**
         * Event: room:join
         * HP siswa: { kodeRoom, token }
         * Smartboard host: { kodeRoom, role: 'host', kodePairing? }
         */
        socket.on(EVENTS.ROOM_JOIN, async (payload = {}, ack) => {
            try {
                const kodeRoom =
                    typeof payload.kodeRoom === "string" ? payload.kodeRoom.trim() : "";

                if (!kodeRoom) {
                    const msg = "kodeRoom wajib diisi.";
                    socket.emit(EVENTS.ROOM_ERROR, { pesan: msg });
                    return emitAck(ack, { ok: false, pesan: msg });
                }

                const [sesiRows] = await db.query(
                    `SELECT id, kuis_id AS kuisId, kelas_id AS kelasId, nama, template, mode, kode_room AS kodeRoom, status
                     FROM sesi
                     WHERE kode_room = ?
                     LIMIT 1`,
                    [kodeRoom]
                );

                if (sesiRows.length === 0) {
                    const msg = "Room tidak ditemukan.";
                    socket.emit(EVENTS.ROOM_ERROR, { pesan: msg });
                    return emitAck(ack, { ok: false, pesan: msg });
                }

                const sesi = sesiRows[0];
                const roomState = getOrCreateRoomState(sesi);

                const isHost = payload.role === "host" || payload.isHost === true;
                if (isHost) {
                    socket.join(getRoomName(kodeRoom));
                    socket.join(getSmartboardRoomName(kodeRoom));
                    socket.data = {
                        role: "host",
                        kodeRoom,
                        sesiId: sesi.id
                    };

                    return emitAck(ack, {
                        ok: true,
                        sesi: {
                            id: sesi.id,
                            nama: sesi.nama,
                            template: sesi.template,
                            kodeRoom: sesi.kodeRoom,
                            status: sesi.status
                        },
                        peserta: Array.from(roomState.players.values()).map((p) => ({
                            siswaId: p.siswaId,
                            nama: p.nama,
                            tim: p.tim,
                            poin: p.poin
                        }))
                    });
                }

                // Join sebagai siswa (HP)
                const token = typeof payload.token === "string" ? payload.token.trim() : "";
                if (!token) {
                    const msg = "Token siswa wajib disertakan saat bergabung ke room.";
                    socket.emit(EVENTS.ROOM_ERROR, { pesan: msg });
                    return emitAck(ack, { ok: false, pesan: msg });
                }

                let decoded;
                try {
                    decoded = jwt.verify(token, process.env.JWT_SECRET);
                } catch (_err) {
                    const msg = "Token siswa tidak valid atau kedaluwarsa.";
                    socket.emit(EVENTS.ROOM_ERROR, { pesan: msg });
                    return emitAck(ack, { ok: false, pesan: msg });
                }

                if (!decoded || !decoded.id || !decoded.kelasId || (decoded.role && decoded.role !== "siswa")) {
                    const msg = "Token bukan token siswa yang valid.";
                    socket.emit(EVENTS.ROOM_ERROR, { pesan: msg });
                    return emitAck(ack, { ok: false, pesan: msg });
                }

                if (sesi.kelasId !== decoded.kelasId) {
                    const msg = "Anda tidak terdaftar di kelas pada sesi ini.";
                    socket.emit(EVENTS.ROOM_ERROR, { pesan: msg });
                    return emitAck(ack, { ok: false, pesan: msg });
                }

                if (sesi.status === "selesai" || sesi.status === "draf") {
                    const msg =
                        sesi.status === "selesai"
                            ? "Sesi permainan sudah selesai."
                            : "Sesi permainan belum dibuka.";
                    socket.emit(EVENTS.ROOM_ERROR, { pesan: msg });
                    return emitAck(ack, { ok: false, pesan: msg });
                }

                const [pesertaRows] = await db.query(
                    `SELECT id, tim, poin
                     FROM peserta_sesi
                     WHERE sesi_id = ? AND siswa_id = ?
                     LIMIT 1`,
                    [sesi.id, decoded.id]
                );

                let tim = decoded.tim || "A";
                let poin = 0;
                if (pesertaRows.length > 0) {
                    tim = pesertaRows[0].tim;
                    poin = Number(pesertaRows[0].poin) || 0;
                } else {
                    await db.query(
                        `INSERT INTO peserta_sesi (sesi_id, siswa_id, tim, poin, tereliminasi)
                         VALUES (?, ?, ?, 0, FALSE)`,
                        [sesi.id, decoded.id, tim]
                    );
                }

                socket.join(getRoomName(kodeRoom));
                socket.data = {
                    role: "siswa",
                    kodeRoom,
                    sesiId: sesi.id,
                    siswaId: decoded.id,
                    nama: decoded.nama,
                    tim
                };

                roomState.players.set(decoded.id, {
                    socketId: socket.id,
                    siswaId: decoded.id,
                    nama: decoded.nama,
                    tim,
                    poin
                });

                io.to(getSmartboardRoomName(kodeRoom)).emit(EVENTS.ROOM_PLAYER_JOINED, {
                    siswaId: decoded.id,
                    nama: decoded.nama,
                    tim,
                    totalPeserta: roomState.players.size
                });

                return emitAck(ack, {
                    ok: true,
                    sesi: {
                        id: sesi.id,
                        nama: sesi.nama,
                        template: sesi.template,
                        kodeRoom: sesi.kodeRoom,
                        status: sesi.status
                    },
                    siswa: {
                        id: decoded.id,
                        nama: decoded.nama,
                        tim,
                        poin
                    }
                });
            } catch (error) {
                console.error("Realtime room:join error:", error);
                const msg = "Gagal bergabung ke room.";
                socket.emit(EVENTS.ROOM_ERROR, { pesan: msg });
                return emitAck(ack, { ok: false, pesan: msg });
            }
        });

        /**
         * Event: game:start (smartboard -> server)
         * Payload: { sesiId }
         */
        socket.on(EVENTS.GAME_START, async (payload = {}, ack) => {
            try {
                if (socket.data?.role !== "host") {
                    const msg = "Hanya smartboard host yang dapat memulai permainan.";
                    socket.emit(EVENTS.ROOM_ERROR, { pesan: msg });
                    return emitAck(ack, { ok: false, pesan: msg });
                }

                const sesiId = Number(payload.sesiId || socket.data.sesiId);
                if (!Number.isInteger(sesiId) || sesiId <= 0) {
                    const msg = "sesiId tidak valid.";
                    socket.emit(EVENTS.ROOM_ERROR, { pesan: msg });
                    return emitAck(ack, { ok: false, pesan: msg });
                }

                const [sesiRows] = await db.query(
                    `SELECT id, kuis_id AS kuisId, kelas_id AS kelasId, template, kode_room AS kodeRoom
                     FROM sesi
                     WHERE id = ?
                     LIMIT 1`,
                    [sesiId]
                );

                if (sesiRows.length === 0) {
                    const msg = "Sesi tidak ditemukan.";
                    socket.emit(EVENTS.ROOM_ERROR, { pesan: msg });
                    return emitAck(ack, { ok: false, pesan: msg });
                }

                const sesi = sesiRows[0];
                const roomState = getOrCreateRoomState(sesi);

                const soalList = await loadSoalListWithKunci(sesi.kuisId);
                if (soalList.length === 0) {
                    const msg = "Kuis pada sesi ini belum memiliki soal.";
                    socket.emit(EVENTS.ROOM_ERROR, { pesan: msg });
                    return emitAck(ack, { ok: false, pesan: msg });
                }

                await db.query(
                    `UPDATE sesi SET status = 'berlangsung', mulai_at = COALESCE(mulai_at, NOW()) WHERE id = ?`,
                    [sesi.id]
                );

                roomState.soalList = soalList;
                roomState.currentIndex = 0;
                roomState.answersCurrentQuestion.clear();
                roomState.revealedCurrent = false;
                roomState.finished = false;
                roomState.timGiliran = "A";

                io.to(getRoomName(sesi.kodeRoom)).emit(EVENTS.GAME_START, {
                    sesiId: sesi.id,
                    template: sesi.template,
                    totalSoal: soalList.length
                });

                if (sesi.template === "rebut_sawah") {
                    const papan = await ensurePetakSawah(sesi.id);
                    io.to(getRoomName(sesi.kodeRoom)).emit(EVENTS.SAWAH_UPDATE, {
                        petak: null,
                        papan,
                        timGiliran: roomState.timGiliran,
                        skorTim: hitungSkorTimDariPapan(papan)
                    });
                }

                // Kirim soal pertama TANPA kunci jawaban
                io.to(getRoomName(sesi.kodeRoom)).emit(
                    EVENTS.QUESTION_SHOW,
                    buildQuestionPublicPayload(soalList[0], 0, soalList.length)
                );

                return emitAck(ack, { ok: true, sesiId: sesi.id, totalSoal: soalList.length });
            } catch (error) {
                console.error("Realtime game:start error:", error);
                const msg = "Gagal memulai permainan.";
                socket.emit(EVENTS.ROOM_ERROR, { pesan: msg });
                return emitAck(ack, { ok: false, pesan: msg });
            }
        });

        /**
         * Event: answer:submit (HP -> server)
         * Payload: { soalId, opsiId?, opsi?, isian?, waktuMs }
         */
        socket.on(EVENTS.ANSWER_SUBMIT, async (payload = {}, ack) => {
            try {
                if (socket.data?.role !== "siswa") {
                    const msg = "Hanya siswa yang dapat mengirim jawaban.";
                    socket.emit(EVENTS.ROOM_ERROR, { pesan: msg });
                    return emitAck(ack, { ok: false, pesan: msg });
                }

                const { kodeRoom, siswaId, sesiId } = socket.data;
                const roomState = rooms.get(kodeRoom);
                if (!roomState || roomState.currentIndex < 0 || roomState.finished) {
                    const msg = "Permainan belum dimulai atau sudah berakhir.";
                    socket.emit(EVENTS.ROOM_ERROR, { pesan: msg });
                    return emitAck(ack, { ok: false, pesan: msg });
                }

                if (roomState.revealedCurrent) {
                    const msg = "Waktu menjawab soal ini sudah ditutup.";
                    socket.emit(EVENTS.ROOM_ERROR, { pesan: msg });
                    return emitAck(ack, { ok: false, pesan: msg });
                }

                const currentSoal = roomState.soalList[roomState.currentIndex];
                if (!currentSoal || (payload.soalId && Number(payload.soalId) !== currentSoal.id)) {
                    const msg = "Soal tidak sesuai dengan pertanyaan aktif saat ini.";
                    socket.emit(EVENTS.ROOM_ERROR, { pesan: msg });
                    return emitAck(ack, { ok: false, pesan: msg });
                }

                if (roomState.answersCurrentQuestion.has(siswaId)) {
                    const msg = "Anda sudah menjawab soal ini.";
                    socket.emit(EVENTS.ROOM_ERROR, { pesan: msg });
                    return emitAck(ack, { ok: false, pesan: msg });
                }

                let benar = false;
                let opsiIdToSave = null;
                let isianToSave = null;

                if (currentSoal.tipe === "isian") {
                    const teksIsian =
                        typeof payload.isian === "string" ? payload.isian.trim() : "";
                    if (!teksIsian) {
                        const msg = "Jawaban isian tidak boleh kosong.";
                        socket.emit(EVENTS.ROOM_ERROR, { pesan: msg });
                        return emitAck(ack, { ok: false, pesan: msg });
                    }
                    isianToSave = teksIsian;
                    benar = currentSoal.opsi.some(
                        (o) =>
                            o.isKunci &&
                            o.teks.trim().toLowerCase() === teksIsian.toLowerCase()
                    );
                } else {
                    let dipilih = null;
                    if (payload.opsiId !== undefined && payload.opsiId !== null) {
                        dipilih = currentSoal.opsi.find(
                            (o) => o.id === Number(payload.opsiId)
                        );
                    } else if (typeof payload.opsi === "string") {
                        const huruf = payload.opsi.trim().toUpperCase();
                        dipilih = currentSoal.opsi.find(
                            (o) => o.huruf.toUpperCase() === huruf
                        );
                    } else if (typeof payload.opsi === "number") {
                        dipilih = currentSoal.opsi.find((o) => o.id === payload.opsi);
                    }

                    if (!dipilih) {
                        const msg = "Pilihan jawaban tidak valid.";
                        socket.emit(EVENTS.ROOM_ERROR, { pesan: msg });
                        return emitAck(ack, { ok: false, pesan: msg });
                    }

                    opsiIdToSave = dipilih.id;
                    benar = Boolean(dipilih.isKunci);
                }

                const poin = hitungPoinServer(
                    benar,
                    payload.waktuMs,
                    currentSoal.durasiDetik
                );
                const waktuValid =
                    payload.waktuMs !== undefined &&
                    payload.waktuMs !== null &&
                    Number.isFinite(Number(payload.waktuMs))
                        ? Math.max(0, Math.round(Number(payload.waktuMs)))
                        : null;

                await db.query(
                    `INSERT INTO jawaban
                        (siswa_id, soal_id, opsi_id, sesi_id, latihan_id, isian, benar, waktu_ms, yakin)
                     VALUES (?, ?, ?, ?, NULL, ?, ?, ?, NULL)`,
                    [
                        siswaId,
                        currentSoal.id,
                        opsiIdToSave,
                        sesiId,
                        isianToSave,
                        benar ? 1 : 0,
                        waktuValid
                    ]
                );

                if (poin > 0) {
                    await db.query(
                        `UPDATE peserta_sesi SET poin = poin + ? WHERE sesi_id = ? AND siswa_id = ?`,
                        [poin, sesiId, siswaId]
                    );
                }

                const player = roomState.players.get(siswaId);
                if (player) {
                    player.poin += poin;
                }

                roomState.answersCurrentQuestion.set(siswaId, {
                    siswaId,
                    benar,
                    poin,
                    opsiId: opsiIdToSave
                });

                const totalPeserta = roomState.players.size;
                io.to(getSmartboardRoomName(kodeRoom)).emit(EVENTS.ANSWER_COUNT, {
                    sudah: roomState.answersCurrentQuestion.size,
                    total: totalPeserta
                });

                // Jangan kirim benar/poin/kunci sebelum answer:reveal agar konsisten
                return emitAck(ack, { ok: true, diterima: true });
            } catch (error) {
                console.error("Realtime answer:submit error:", error);
                const msg = "Gagal memproses jawaban.";
                socket.emit(EVENTS.ROOM_ERROR, { pesan: msg });
                return emitAck(ack, { ok: false, pesan: msg });
            }
        });

        /**
         * Event: answer:reveal (smartboard -> server)
         * Payload: { soalId }
         */
        socket.on(EVENTS.ANSWER_REVEAL, async (payload = {}, ack) => {
            try {
                if (socket.data?.role !== "host") {
                    const msg = "Hanya smartboard host yang dapat membuka kunci jawaban.";
                    socket.emit(EVENTS.ROOM_ERROR, { pesan: msg });
                    return emitAck(ack, { ok: false, pesan: msg });
                }

                const roomState = rooms.get(socket.data.kodeRoom);
                if (!roomState || roomState.currentIndex < 0) {
                    const msg = "Tidak ada soal aktif saat ini.";
                    socket.emit(EVENTS.ROOM_ERROR, { pesan: msg });
                    return emitAck(ack, { ok: false, pesan: msg });
                }

                const currentSoal = roomState.soalList[roomState.currentIndex];
                if (!currentSoal || (payload.soalId && Number(payload.soalId) !== currentSoal.id)) {
                    const msg = "soalId tidak cocok dengan soal yang sedang berlangsung.";
                    socket.emit(EVENTS.ROOM_ERROR, { pesan: msg });
                    return emitAck(ack, { ok: false, pesan: msg });
                }

                roomState.revealedCurrent = true;
                const kunciOpsi = currentSoal.opsi.find((o) => o.isKunci) || null;
                const kunciPayload = kunciOpsi
                    ? { opsiId: kunciOpsi.id, huruf: kunciOpsi.huruf, teks: kunciOpsi.teks }
                    : null;

                // Kirim kunci & pembahasan ke smartboard
                io.to(getSmartboardRoomName(roomState.kodeRoom)).emit(EVENTS.ANSWER_REVEAL, {
                    soalId: currentSoal.id,
                    kunci: kunciPayload,
                    pembahasan: currentSoal.pembahasan || null
                });

                // Kirim hasil masing-masing (answer:result) ke setiap HP siswa
                for (const player of roomState.players.values()) {
                    const sub = roomState.answersCurrentQuestion.get(player.siswaId);
                    io.to(player.socketId).emit(EVENTS.ANSWER_RESULT, {
                        soalId: currentSoal.id,
                        benar: sub ? sub.benar : false,
                        poin: sub ? sub.poin : 0,
                        totalPoin: player.poin,
                        kunci: kunciPayload,
                        pembahasan: currentSoal.pembahasan || null
                    });
                }

                // Perbarui leaderboard ke semua klien
                const leaderboard = await fetchLeaderboard(roomState.sesiId);
                io.to(getRoomName(roomState.kodeRoom)).emit(
                    EVENTS.LEADERBOARD_UPDATE,
                    leaderboard
                );

                return emitAck(ack, { ok: true, kunci: kunciPayload, leaderboard });
            } catch (error) {
                console.error("Realtime answer:reveal error:", error);
                const msg = "Gagal membuka kunci jawaban.";
                socket.emit(EVENTS.ROOM_ERROR, { pesan: msg });
                return emitAck(ack, { ok: false, pesan: msg });
            }
        });

        /**
         * Event: sawah:pick (HP kapten -> server)
         * Payload: { baris, kolom }
         */
        socket.on(EVENTS.SAWAH_PICK, async (payload = {}, ack) => {
            try {
                if (socket.data?.role !== "siswa") {
                    const msg = "Hanya siswa yang dapat memilih petak sawah.";
                    socket.emit(EVENTS.ROOM_ERROR, { pesan: msg });
                    return emitAck(ack, { ok: false, pesan: msg });
                }

                const { kodeRoom, sesiId, siswaId, tim } = socket.data;
                const roomState = rooms.get(kodeRoom);
                if (!roomState || roomState.template !== "rebut_sawah") {
                    const msg = "Fitur sawah hanya berlaku untuk template rebut_sawah.";
                    socket.emit(EVENTS.ROOM_ERROR, { pesan: msg });
                    return emitAck(ack, { ok: false, pesan: msg });
                }

                const baris = Number(payload.baris);
                const kolom = Number(payload.kolom);
                if (
                    !Number.isInteger(baris) ||
                    baris < 1 ||
                    baris > 5 ||
                    !Number.isInteger(kolom) ||
                    kolom < 1 ||
                    kolom > 5
                ) {
                    const msg = "Koordinat baris dan kolom harus antara 1 sampai 5.";
                    socket.emit(EVENTS.ROOM_ERROR, { pesan: msg });
                    return emitAck(ack, { ok: false, pesan: msg });
                }

                if (roomState.timGiliran !== tim) {
                    const msg = `Sekarang giliran Tim ${roomState.timGiliran}, bukan Tim ${tim}.`;
                    socket.emit(EVENTS.ROOM_ERROR, { pesan: msg });
                    return emitAck(ack, { ok: false, pesan: msg });
                }

                const [petakRows] = await db.query(
                    `SELECT id, baris, kolom, nilai, tim_pemilik AS timPemilik
                     FROM petak_sawah
                     WHERE sesi_id = ? AND baris = ? AND kolom = ?
                     LIMIT 1`,
                    [sesiId, baris, kolom]
                );

                if (petakRows.length === 0) {
                    const msg = "Petak sawah tidak ditemukan.";
                    socket.emit(EVENTS.ROOM_ERROR, { pesan: msg });
                    return emitAck(ack, { ok: false, pesan: msg });
                }

                const target = petakRows[0];
                if (target.timPemilik !== null) {
                    const msg = "Petak sawah ini sudah dimiliki tim lain.";
                    socket.emit(EVENTS.ROOM_ERROR, { pesan: msg });
                    return emitAck(ack, { ok: false, pesan: msg });
                }

                await db.query(
                    `UPDATE petak_sawah SET tim_pemilik = ? WHERE id = ?`,
                    [tim, target.id]
                );

                await db.query(
                    `UPDATE peserta_sesi SET poin = poin + ? WHERE sesi_id = ? AND siswa_id = ?`,
                    [target.nilai, sesiId, siswaId]
                );

                const player = roomState.players.get(siswaId);
                if (player) {
                    player.poin += Number(target.nilai) || 0;
                }

                const [papan] = await db.query(
                    `SELECT id, baris, kolom, nilai, tim_pemilik AS timPemilik
                     FROM petak_sawah
                     WHERE sesi_id = ?
                     ORDER BY baris ASC, kolom ASC`,
                    [sesiId]
                );

                roomState.timGiliran = nextTim(tim);
                const updatedPetak = {
                    id: target.id,
                    baris: target.baris,
                    kolom: target.kolom,
                    nilai: target.nilai,
                    timPemilik: tim
                };
                const skorTim = hitungSkorTimDariPapan(papan);

                io.to(getRoomName(kodeRoom)).emit(EVENTS.SAWAH_UPDATE, {
                    petak: updatedPetak,
                    papan,
                    timGiliran: roomState.timGiliran,
                    skorTim
                });

                const leaderboard = await fetchLeaderboard(sesiId);
                io.to(getRoomName(kodeRoom)).emit(
                    EVENTS.LEADERBOARD_UPDATE,
                    leaderboard
                );

                return emitAck(ack, {
                    ok: true,
                    petak: updatedPetak,
                    timGiliran: roomState.timGiliran
                });
            } catch (error) {
                console.error("Realtime sawah:pick error:", error);
                const msg = "Gagal merebut petak sawah.";
                socket.emit(EVENTS.ROOM_ERROR, { pesan: msg });
                return emitAck(ack, { ok: false, pesan: msg });
            }
        });

        /**
         * Event: question:next (smartboard -> server)
         * Payload: {}
         */
        socket.on(EVENTS.QUESTION_NEXT, async (_payload = {}, ack) => {
            try {
                if (socket.data?.role !== "host") {
                    const msg = "Hanya smartboard host yang dapat melanjutkan soal.";
                    socket.emit(EVENTS.ROOM_ERROR, { pesan: msg });
                    return emitAck(ack, { ok: false, pesan: msg });
                }

                const roomState = rooms.get(socket.data.kodeRoom);
                if (!roomState || roomState.finished) {
                    const msg = "Sesi tidak aktif atau sudah selesai.";
                    socket.emit(EVENTS.ROOM_ERROR, { pesan: msg });
                    return emitAck(ack, { ok: false, pesan: msg });
                }

                roomState.currentIndex += 1;

                if (roomState.currentIndex < roomState.soalList.length) {
                    roomState.answersCurrentQuestion.clear();
                    roomState.revealedCurrent = false;

                    const nextSoal = roomState.soalList[roomState.currentIndex];
                    const publicPayload = buildQuestionPublicPayload(
                        nextSoal,
                        roomState.currentIndex,
                        roomState.soalList.length
                    );

                    io.to(getRoomName(roomState.kodeRoom)).emit(
                        EVENTS.QUESTION_SHOW,
                        publicPayload
                    );

                    return emitAck(ack, {
                        ok: true,
                        selesai: false,
                        nomor: publicPayload.nomor
                    });
                }

                await finishGame(io, roomState);
                return emitAck(ack, { ok: true, selesai: true });
            } catch (error) {
                console.error("Realtime question:next error:", error);
                const msg = "Gagal melanjutkan ke soal berikutnya.";
                socket.emit(EVENTS.ROOM_ERROR, { pesan: msg });
                return emitAck(ack, { ok: false, pesan: msg });
            }
        });
    });

    return { rooms };
}

module.exports = {
    initRealtime,
    buildQuestionPublicPayload,
    hitungPoinServer
};
