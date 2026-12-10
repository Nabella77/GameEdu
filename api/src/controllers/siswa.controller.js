const Kelas = require("../models/kelas.model");
const Siswa = require("../models/siswa.model");

const VALID_TIM = ["A", "B", "C", "D"];

const parseId = (rawId) => {
    const id = Number(rawId);
    return Number.isInteger(id) && id > 0 ? id : null;
};

const ambilSiswaPerKelas = async (req, res, next) => {
    try {
        const kelasId = parseId(req.params.id);
        if (!kelasId) {
            return res.status(400).json({
                data: null,
                pesan: "ID kelas tidak valid."
            });
        }

        const kelas = await Kelas.findByIdAndGuru(kelasId, req.guru.id);
        if (!kelas) {
            return res.status(404).json({
                data: null,
                pesan: "Kelas tidak ditemukan."
            });
        }

        const daftarSiswa = await Siswa.findByKelasId(kelasId);
        return res.status(200).json({
            data: daftarSiswa,
            pesan: "Daftar siswa berhasil diambil."
        });
    } catch (error) {
        return next(error);
    }
};

const tambahSiswa = async (req, res, next) => {
    try {
        const kelasId = parseId(req.params.id);
        if (!kelasId) {
            return res.status(400).json({
                data: null,
                pesan: "ID kelas tidak valid."
            });
        }

        const kelas = await Kelas.findByIdAndGuru(kelasId, req.guru.id);
        if (!kelas) {
            return res.status(404).json({
                data: null,
                pesan: "Kelas tidak ditemukan."
            });
        }

        const body = req.body || {};
        const nama = typeof body.nama === "string" ? body.nama.trim() : "";
        const nis = body.nis !== undefined && body.nis !== null ? String(body.nis).trim() : "";
        const rawTim = body.tim_default ?? body.timDefault ?? "A";
        const timDefault = typeof rawTim === "string" ? rawTim.trim().toUpperCase() : "";

        if (!nama || !nis) {
            return res.status(400).json({
                data: null,
                pesan: "Nama dan NIS siswa wajib diisi."
            });
        }

        if (!VALID_TIM.includes(timDefault)) {
            return res.status(400).json({
                data: null,
                pesan: "Tim default harus A, B, C, atau D."
            });
        }

        const nisDuplikat = await Siswa.existsNisInKelas(kelasId, nis);
        if (nisDuplikat) {
            return res.status(409).json({
                data: null,
                pesan: "NIS sudah terdaftar di kelas ini."
            });
        }

        const siswa = await Siswa.create({
            kelasId,
            nama,
            nis,
            timDefault
        });

        return res.status(201).json({
            data: siswa,
            pesan: "Siswa berhasil ditambahkan."
        });
    } catch (error) {
        return next(error);
    }
};

const ubahSiswa = async (req, res, next) => {
    try {
        const id = parseId(req.params.id);
        if (!id) {
            return res.status(400).json({
                data: null,
                pesan: "ID siswa tidak valid."
            });
        }

        const existing = await Siswa.findByIdAndGuru(id, req.guru.id);
        if (!existing) {
            return res.status(404).json({
                data: null,
                pesan: "Siswa tidak ditemukan."
            });
        }

        const body = req.body || {};
        const nama =
            body.nama !== undefined
                ? typeof body.nama === "string"
                    ? body.nama.trim()
                    : ""
                : existing.nama;
        const nis =
            body.nis !== undefined
                ? body.nis !== null
                    ? String(body.nis).trim()
                    : ""
                : existing.nis;
        const rawTim = body.tim_default ?? body.timDefault ?? existing.tim_default;
        const timDefault = typeof rawTim === "string" ? rawTim.trim().toUpperCase() : "";

        if (!nama || !nis) {
            return res.status(400).json({
                data: null,
                pesan: "Nama dan NIS siswa wajib diisi."
            });
        }

        if (!VALID_TIM.includes(timDefault)) {
            return res.status(400).json({
                data: null,
                pesan: "Tim default harus A, B, C, atau D."
            });
        }

        const nisDuplikat = await Siswa.existsNisInKelas(existing.kelas_id, nis, id);
        if (nisDuplikat) {
            return res.status(409).json({
                data: null,
                pesan: "NIS sudah terdaftar di kelas ini."
            });
        }

        const updated = await Siswa.updateById(id, req.guru.id, {
            nama,
            nis,
            timDefault
        });

        return res.status(200).json({
            data: updated,
            pesan: "Data siswa berhasil diperbarui."
        });
    } catch (error) {
        return next(error);
    }
};

const hapusSiswa = async (req, res, next) => {
    try {
        const id = parseId(req.params.id);
        if (!id) {
            return res.status(400).json({
                data: null,
                pesan: "ID siswa tidak valid."
            });
        }

        const existing = await Siswa.findByIdAndGuru(id, req.guru.id);
        if (!existing) {
            return res.status(404).json({
                data: null,
                pesan: "Siswa tidak ditemukan."
            });
        }

        const isUsed = await Siswa.hasUsageReferences(id);
        if (isUsed) {
            return res.status(409).json({
                data: null,
                pesan: "Siswa tidak dapat dihapus karena sudah memiliki riwayat sesi atau jawaban."
            });
        }

        await Siswa.removeById(id);

        return res.status(200).json({
            data: { id },
            pesan: "Siswa berhasil dihapus."
        });
    } catch (error) {
        return next(error);
    }
};

module.exports = {
    ambilSiswaPerKelas,
    tambahSiswa,
    ubahSiswa,
    hapusSiswa
};
