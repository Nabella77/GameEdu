const Kuis = require("../models/kuis.model");
const Soal = require("../models/soal.model");

const VALID_TIPE = ["pilihan_ganda", "benar_salah", "isian"];
const VALID_BLOOM = ["C1", "C2", "C3", "C4", "C5", "C6"];
const VALID_KESULITAN = ["mudah", "sedang", "sulit"];
const HURUF_DEFAULT = ["A", "B", "C", "D"];

const parseId = (rawId) => {
    const id = Number(rawId);
    return Number.isInteger(id) && id > 0 ? id : null;
};

const ambilDaftarSoal = async (req, res, next) => {
    try {
        const rawKuisId = req.query.kuisId ?? req.query.kuis_id;
        let kuisId = null;
        if (rawKuisId !== undefined && rawKuisId !== "") {
            kuisId = parseId(rawKuisId);
            if (!kuisId) {
                return res.status(400).json({
                    data: null,
                    pesan: "Filter kuisId tidak valid."
                });
            }
        }

        const daftarSoal = await Soal.findAllByGuru(req.guru.id, kuisId);
        return res.status(200).json({
            data: daftarSoal,
            pesan: "Daftar soal berhasil diambil."
        });
    } catch (error) {
        return next(error);
    }
};

const normalizeAndValidateOpsi = (rawOpsi, tipe) => {
    if (tipe === "isian" && (!rawOpsi || (Array.isArray(rawOpsi) && rawOpsi.length === 0))) {
        return { valid: true, opsi: [] };
    }

    if (!Array.isArray(rawOpsi) || rawOpsi.length < 2) {
        return {
            valid: false,
            pesan: "Opsi jawaban minimal harus 2 pilihan dan memiliki tepat satu kunci jawaban."
        };
    }

    if (rawOpsi.length > 4) {
        return {
            valid: false,
            pesan: "Maksimal 4 opsi jawaban (A sampai D)."
        };
    }

    const seenHuruf = new Set();
    const normalized = [];

    for (let i = 0; i < rawOpsi.length; i += 1) {
        const item = rawOpsi[i] || {};
        const teks = typeof item.teks === "string" ? item.teks.trim() : "";
        if (!teks) {
            return {
                valid: false,
                pesan: "Setiap opsi wajib memiliki teks jawaban."
            };
        }

        const huruf = typeof item.huruf === "string" && item.huruf.trim()
            ? item.huruf.trim().toUpperCase()
            : HURUF_DEFAULT[i];

        if (!HURUF_DEFAULT.includes(huruf)) {
            return {
                valid: false,
                pesan: "Huruf opsi hanya boleh A, B, C, atau D."
            };
        }

        if (seenHuruf.has(huruf)) {
            return {
                valid: false,
                pesan: "Huruf opsi tidak boleh duplikat."
            };
        }
        seenHuruf.add(huruf);

        const isKunci = Boolean(item.is_kunci ?? item.isKunci ?? item.kunci);
        normalized.push({ huruf, teks, is_kunci: isKunci });
    }

    const jumlahKunci = normalized.filter((o) => o.is_kunci).length;
    if (tipe === "pilihan_ganda" || tipe === "benar_salah") {
        if (jumlahKunci !== 1) {
            return {
                valid: false,
                pesan: "Harus ada tepat satu kunci jawaban"
            };
        }
    }

    return { valid: true, opsi: normalized };
};

const buatSoal = async (req, res, next) => {
    try {
        const body = req.body || {};
        const kuisId = parseId(body.kuisId ?? body.kuis_id);
        const teks = typeof body.teks === "string" ? body.teks.trim() : "";
        const tipe = body.tipe || "pilihan_ganda";
        const bloom = typeof body.bloom === "string" ? body.bloom.trim().toUpperCase() : "";
        const kesulitan = body.kesulitan || "sedang";
        const durasiRaw = body.durasiDetik ?? body.durasi_detik ?? 30;
        const durasiDetik = Number(durasiRaw);
        const pembahasan = typeof body.pembahasan === "string" ? body.pembahasan.trim() : null;

        if (!teks || !kuisId) {
            return res.status(400).json({
                data: null,
                pesan: "Teks soal dan kuis wajib diisi"
            });
        }

        if (!VALID_TIPE.includes(tipe)) {
            return res.status(400).json({
                data: null,
                pesan: "Tipe soal harus pilihan_ganda, benar_salah, atau isian."
            });
        }

        if (!VALID_BLOOM.includes(bloom)) {
            return res.status(400).json({
                data: null,
                pesan: "Level Bloom wajib diisi dengan C1 sampai C6."
            });
        }

        if (!VALID_KESULITAN.includes(kesulitan)) {
            return res.status(400).json({
                data: null,
                pesan: "Tingkat kesulitan harus mudah, sedang, atau sulit."
            });
        }

        if (!Number.isInteger(durasiDetik) || durasiDetik <= 0) {
            return res.status(400).json({
                data: null,
                pesan: "Durasi detik harus berupa bilangan bulat positif."
            });
        }

        const kuis = await Kuis.findByIdAndGuru(kuisId, req.guru.id);
        if (!kuis) {
            return res.status(404).json({
                data: null,
                pesan: "Kuis tidak ditemukan."
            });
        }

        const opsiCheck = normalizeAndValidateOpsi(body.opsi, tipe);
        if (!opsiCheck.valid) {
            return res.status(400).json({
                data: null,
                pesan: opsiCheck.pesan
            });
        }

        const soal = await Soal.create(
            {
                kuisId,
                tipe,
                teks,
                bloom,
                kesulitan,
                durasiDetik,
                pembahasan,
                opsi: opsiCheck.opsi
            },
            req.guru.id
        );

        return res.status(201).json({
            data: soal,
            pesan: "Soal tersimpan"
        });
    } catch (error) {
        return next(error);
    }
};

const ubahSoal = async (req, res, next) => {
    try {
        const id = parseId(req.params.id);
        if (!id) {
            return res.status(400).json({
                data: null,
                pesan: "ID soal tidak valid."
            });
        }

        const existing = await Soal.findByIdAndGuru(id, req.guru.id);
        if (!existing) {
            return res.status(404).json({
                data: null,
                pesan: "Soal tidak ditemukan."
            });
        }

        const body = req.body || {};
        const teks =
            body.teks !== undefined
                ? typeof body.teks === "string"
                    ? body.teks.trim()
                    : ""
                : existing.teks;

        if (!teks) {
            return res.status(400).json({
                data: null,
                pesan: "Teks soal wajib diisi."
            });
        }

        const tipe = body.tipe !== undefined ? body.tipe : existing.tipe;
        if (!VALID_TIPE.includes(tipe)) {
            return res.status(400).json({
                data: null,
                pesan: "Tipe soal harus pilihan_ganda, benar_salah, atau isian."
            });
        }

        const bloom =
            body.bloom !== undefined
                ? typeof body.bloom === "string"
                    ? body.bloom.trim().toUpperCase()
                    : ""
                : existing.bloom;
        if (!VALID_BLOOM.includes(bloom)) {
            return res.status(400).json({
                data: null,
                pesan: "Level Bloom wajib diisi dengan C1 sampai C6."
            });
        }

        const kesulitan = body.kesulitan !== undefined ? body.kesulitan : existing.kesulitan;
        if (!VALID_KESULITAN.includes(kesulitan)) {
            return res.status(400).json({
                data: null,
                pesan: "Tingkat kesulitan harus mudah, sedang, atau sulit."
            });
        }

        const durasiRaw = body.durasiDetik ?? body.durasi_detik ?? existing.durasi_detik;
        const durasiDetik = Number(durasiRaw);
        if (!Number.isInteger(durasiDetik) || durasiDetik <= 0) {
            return res.status(400).json({
                data: null,
                pesan: "Durasi detik harus berupa bilangan bulat positif."
            });
        }

        const pembahasan =
            body.pembahasan !== undefined
                ? typeof body.pembahasan === "string"
                    ? body.pembahasan.trim()
                    : body.pembahasan
                : existing.pembahasan;

        let opsiToSave;
        if (body.opsi !== undefined) {
            const opsiCheck = normalizeAndValidateOpsi(body.opsi, tipe);
            if (!opsiCheck.valid) {
                return res.status(400).json({
                    data: null,
                    pesan: opsiCheck.pesan
                });
            }
            opsiToSave = opsiCheck.opsi;
        } else if (tipe === "pilihan_ganda") {
            const existingCheck = normalizeAndValidateOpsi(existing.opsi, tipe);
            if (!existingCheck.valid) {
                return res.status(400).json({
                    data: null,
                    pesan: existingCheck.pesan
                });
            }
        }

        const updated = await Soal.updateByIdAndGuru(id, req.guru.id, {
            tipe,
            teks,
            bloom,
            kesulitan,
            durasiDetik,
            pembahasan,
            opsi: opsiToSave
        });

        return res.status(200).json({
            data: updated,
            pesan: "Soal berhasil diperbarui."
        });
    } catch (error) {
        return next(error);
    }
};

const hapusSoal = async (req, res, next) => {
    try {
        const id = parseId(req.params.id);
        if (!id) {
            return res.status(400).json({
                data: null,
                pesan: "ID soal tidak valid."
            });
        }

        const existing = await Soal.findByIdAndGuru(id, req.guru.id);
        if (!existing) {
            return res.status(404).json({
                data: null,
                pesan: "Soal tidak ditemukan."
            });
        }

        const hasJawaban = await Soal.hasJawabanReferences(id);
        if (hasJawaban) {
            return res.status(409).json({
                data: null,
                pesan: "Soal tidak dapat dihapus karena sudah memiliki data jawaban siswa."
            });
        }

        await Soal.removeById(id);

        return res.status(200).json({
            data: { id },
            pesan: "Soal berhasil dihapus."
        });
    } catch (error) {
        return next(error);
    }
};

module.exports = {
    ambilDaftarSoal,
    buatSoal,
    ubahSoal,
    hapusSoal
};
