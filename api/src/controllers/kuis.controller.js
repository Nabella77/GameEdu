const Kuis = require("../models/kuis.model");

const VALID_STATUS = ["draf", "siap"];

const parseId = (rawId) => {
    const id = Number(rawId);
    return Number.isInteger(id) && id > 0 ? id : null;
};

const ambilDaftarKuis = async (req, res, next) => {
    try {
        const { status, mapel } = req.query;

        if (status && !VALID_STATUS.includes(status)) {
            return res.status(400).json({
                data: null,
                pesan: "Status kuis harus 'draf' atau 'siap'."
            });
        }

        const daftarKuis = await Kuis.findAllByGuru(req.guru.id, { status, mapel });
        return res.status(200).json({
            data: daftarKuis,
            pesan: "Daftar kuis berhasil diambil."
        });
    } catch (error) {
        return next(error);
    }
};

const buatKuis = async (req, res, next) => {
    try {
        const body = req.body || {};
        const judul = typeof body.judul === "string" ? body.judul.trim() : "";
        const mapel = typeof body.mapel === "string" ? body.mapel.trim() : null;
        const bab = typeof body.bab === "string" ? body.bab.trim() : null;
        const rawKelasSasaran = body.kelas_sasaran ?? body.kelasSasaran ?? null;
        const kelasSasaran = typeof rawKelasSasaran === "string" ? rawKelasSasaran.trim() : null;
        const status = body.status || "draf";

        if (!judul) {
            return res.status(400).json({
                data: null,
                pesan: "Judul kuis wajib diisi."
            });
        }

        if (!VALID_STATUS.includes(status)) {
            return res.status(400).json({
                data: null,
                pesan: "Status kuis harus 'draf' atau 'siap'."
            });
        }

        const kuis = await Kuis.create({
            guruId: req.guru.id,
            judul,
            mapel,
            bab,
            kelasSasaran,
            status
        });

        return res.status(201).json({
            data: kuis,
            pesan: "Kuis berhasil dibuat."
        });
    } catch (error) {
        return next(error);
    }
};

const ambilDetailKuis = async (req, res, next) => {
    try {
        const id = parseId(req.params.id);
        if (!id) {
            return res.status(400).json({
                data: null,
                pesan: "ID kuis tidak valid."
            });
        }

        const kuis = await Kuis.findDetailByIdAndGuru(id, req.guru.id);
        if (!kuis) {
            return res.status(404).json({
                data: null,
                pesan: "Kuis tidak ditemukan."
            });
        }

        return res.status(200).json({
            data: kuis,
            pesan: "Detail kuis berhasil diambil."
        });
    } catch (error) {
        return next(error);
    }
};

const ubahKuis = async (req, res, next) => {
    try {
        const id = parseId(req.params.id);
        if (!id) {
            return res.status(400).json({
                data: null,
                pesan: "ID kuis tidak valid."
            });
        }

        const existing = await Kuis.findByIdAndGuru(id, req.guru.id);
        if (!existing) {
            return res.status(404).json({
                data: null,
                pesan: "Kuis tidak ditemukan."
            });
        }

        const body = req.body || {};
        const judul =
            body.judul !== undefined
                ? typeof body.judul === "string"
                    ? body.judul.trim()
                    : ""
                : existing.judul;

        if (!judul) {
            return res.status(400).json({
                data: null,
                pesan: "Judul kuis wajib diisi."
            });
        }

        const status = body.status !== undefined ? body.status : existing.status;
        if (!VALID_STATUS.includes(status)) {
            return res.status(400).json({
                data: null,
                pesan: "Status kuis harus 'draf' atau 'siap'."
            });
        }

        const mapel = body.mapel !== undefined ? body.mapel : existing.mapel;
        const bab = body.bab !== undefined ? body.bab : existing.bab;
        const rawKelasSasaran = body.kelas_sasaran ?? body.kelasSasaran;
        const kelasSasaran =
            rawKelasSasaran !== undefined ? rawKelasSasaran : existing.kelas_sasaran;

        const updated = await Kuis.updateByIdAndGuru(id, req.guru.id, {
            judul,
            mapel: typeof mapel === "string" ? mapel.trim() : mapel,
            bab: typeof bab === "string" ? bab.trim() : bab,
            kelasSasaran:
                typeof kelasSasaran === "string" ? kelasSasaran.trim() : kelasSasaran,
            status
        });

        return res.status(200).json({
            data: updated,
            pesan: "Kuis berhasil diperbarui."
        });
    } catch (error) {
        return next(error);
    }
};

const hapusKuis = async (req, res, next) => {
    try {
        const id = parseId(req.params.id);
        if (!id) {
            return res.status(400).json({
                data: null,
                pesan: "ID kuis tidak valid."
            });
        }

        const existing = await Kuis.findByIdAndGuru(id, req.guru.id);
        if (!existing) {
            return res.status(404).json({
                data: null,
                pesan: "Kuis tidak ditemukan."
            });
        }

        const isUsed = await Kuis.hasUsageReferences(id);
        if (isUsed) {
            return res.status(409).json({
                data: null,
                pesan: "Kuis tidak dapat dihapus karena sudah digunakan pada sesi atau latihan."
            });
        }

        await Kuis.removeByIdAndGuru(id, req.guru.id);

        return res.status(200).json({
            data: { id },
            pesan: "Kuis berhasil dihapus."
        });
    } catch (error) {
        return next(error);
    }
};

module.exports = {
    ambilDaftarKuis,
    buatKuis,
    ambilDetailKuis,
    ubahKuis,
    hapusKuis
};
