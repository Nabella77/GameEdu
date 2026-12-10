const Kelas = require("../models/kelas.model");
const Laporan = require("../models/laporan.model");

const parseId = (rawId) => {
    const id = Number(rawId);
    return Number.isInteger(id) && id > 0 ? id : null;
};

const ambilLaporanKelas = async (req, res, next) => {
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

        const rawKuisId = req.query.kuisId ?? req.query.kuis_id;
        const rawSesiId = req.query.sesiId ?? req.query.sesi_id;

        const kuisId = rawKuisId !== undefined ? parseId(rawKuisId) : undefined;
        if (rawKuisId !== undefined && !kuisId) {
            return res.status(400).json({
                data: null,
                pesan: "Filter kuisId tidak valid."
            });
        }

        const sesiId = rawSesiId !== undefined ? parseId(rawSesiId) : undefined;
        if (rawSesiId !== undefined && !sesiId) {
            return res.status(400).json({
                data: null,
                pesan: "Filter sesiId tidak valid."
            });
        }

        const laporan = await Laporan.getLaporanKelas(kelasId, { kuisId, sesiId });

        return res.status(200).json({
            data: {
                kelas,
                ...laporan
            },
            pesan: "Laporan kelas berhasil diambil."
        });
    } catch (error) {
        return next(error);
    }
};

module.exports = {
    ambilLaporanKelas
};
