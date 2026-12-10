const Kelas = require("../models/kelas.model");

const parseId = (rawId) => {
    const id = Number(rawId);
    return Number.isInteger(id) && id > 0 ? id : null;
};

const ambilDaftarKelas = async (req, res, next) => {
    try {
        const daftarKelas = await Kelas.findAllByGuru(req.guru.id);
        return res.status(200).json({
            data: daftarKelas,
            pesan: "Daftar kelas berhasil diambil."
        });
    } catch (error) {
        return next(error);
    }
};

const buatKelas = async (req, res, next) => {
    try {
        const body = req.body || {};
        const nama = typeof body.nama === "string" ? body.nama.trim() : "";
        const rawTahun = body.tahun_ajaran ?? body.tahunAjaran ?? null;
        const tahunAjaran = typeof rawTahun === "string" ? rawTahun.trim() : null;

        if (!nama) {
            return res.status(400).json({
                data: null,
                pesan: "Nama kelas wajib diisi."
            });
        }

        const kelas = await Kelas.create({
            guruId: req.guru.id,
            nama,
            tahunAjaran
        });

        return res.status(201).json({
            data: kelas,
            pesan: "Kelas berhasil dibuat."
        });
    } catch (error) {
        return next(error);
    }
};

const ubahKelas = async (req, res, next) => {
    try {
        const id = parseId(req.params.id);
        if (!id) {
            return res.status(400).json({
                data: null,
                pesan: "ID kelas tidak valid."
            });
        }

        const existing = await Kelas.findByIdAndGuru(id, req.guru.id);
        if (!existing) {
            return res.status(404).json({
                data: null,
                pesan: "Kelas tidak ditemukan."
            });
        }

        const body = req.body || {};
        const nama =
            body.nama !== undefined
                ? typeof body.nama === "string"
                    ? body.nama.trim()
                    : ""
                : existing.nama;

        if (!nama) {
            return res.status(400).json({
                data: null,
                pesan: "Nama kelas wajib diisi."
            });
        }

        const rawTahun = body.tahun_ajaran ?? body.tahunAjaran;
        const tahunAjaran =
            rawTahun !== undefined
                ? typeof rawTahun === "string"
                    ? rawTahun.trim()
                    : rawTahun
                : existing.tahun_ajaran;

        const updated = await Kelas.updateByIdAndGuru(id, req.guru.id, {
            nama,
            tahunAjaran
        });

        return res.status(200).json({
            data: updated,
            pesan: "Kelas berhasil diperbarui."
        });
    } catch (error) {
        return next(error);
    }
};

const hapusKelas = async (req, res, next) => {
    try {
        const id = parseId(req.params.id);
        if (!id) {
            return res.status(400).json({
                data: null,
                pesan: "ID kelas tidak valid."
            });
        }

        const existing = await Kelas.findByIdAndGuru(id, req.guru.id);
        if (!existing) {
            return res.status(404).json({
                data: null,
                pesan: "Kelas tidak ditemukan."
            });
        }

        const isUsed = await Kelas.hasUsageReferences(id);
        if (isUsed) {
            return res.status(409).json({
                data: null,
                pesan: "Kelas tidak dapat dihapus karena masih memiliki siswa atau sesi."
            });
        }

        await Kelas.removeByIdAndGuru(id, req.guru.id);

        return res.status(200).json({
            data: { id },
            pesan: "Kelas berhasil dihapus."
        });
    } catch (error) {
        return next(error);
    }
};

module.exports = {
    ambilDaftarKelas,
    buatKelas,
    ubahKelas,
    hapusKelas
};
