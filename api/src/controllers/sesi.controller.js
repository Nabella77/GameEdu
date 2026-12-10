const Kuis = require("../models/kuis.model");
const Kelas = require("../models/kelas.model");
const Sesi = require("../models/sesi.model");

const VALID_TEMPLATE = ["speed_clash", "rebut_sawah"];
const VALID_MODE = ["latihan", "arena"];
const VALID_STATUS = ["draf", "terjadwal", "berlangsung", "selesai"];

const parseId = (rawId) => {
    const id = Number(rawId);
    return Number.isInteger(id) && id > 0 ? id : null;
};

const normalizeDateTime = (value) => {
    if (value === undefined || value === null || value === "") return null;
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return false;
    return date.toISOString().slice(0, 19).replace("T", " ");
};

const ambilDaftarSesi = async (req, res, next) => {
    try {
        const status = typeof req.query.status === "string" ? req.query.status.trim() : "";

        if (status && !VALID_STATUS.includes(status)) {
            return res.status(400).json({
                data: null,
                pesan: "Status sesi tidak valid. Gunakan draf, terjadwal, berlangsung, atau selesai."
            });
        }

        const daftarSesi = await Sesi.findAllByGuru(req.guru.id, { status: status || undefined });
        return res.status(200).json({
            data: daftarSesi,
            pesan: "Daftar sesi berhasil diambil."
        });
    } catch (error) {
        return next(error);
    }
};

const ambilDetailSesi = async (req, res, next) => {
    try {
        const id = parseId(req.params.id);
        if (!id) {
            return res.status(400).json({
                data: null,
                pesan: "ID sesi tidak valid."
            });
        }

        const sesi = await Sesi.findDetailByIdAndGuru(id, req.guru.id);
        if (!sesi) {
            return res.status(404).json({
                data: null,
                pesan: "Sesi tidak ditemukan."
            });
        }

        return res.status(200).json({
            data: sesi,
            pesan: "Detail sesi berhasil diambil."
        });
    } catch (error) {
        return next(error);
    }
};

const buatSesi = async (req, res, next) => {
    try {
        const body = req.body || {};
        const nama = typeof body.nama === "string" ? body.nama.trim() : "";
        const kuisId = parseId(body.kuisId ?? body.kuis_id);
        const kelasId = parseId(body.kelasId ?? body.kelas_id);
        const template = body.template;
        const mode = body.mode || "arena";
        const jadwal = normalizeDateTime(body.jadwal);
        const status = body.status || (jadwal ? "terjadwal" : "draf");

        if (!nama || !kuisId || !kelasId || !template) {
            return res.status(400).json({
                data: null,
                pesan: "Nama sesi, kuis, kelas, dan template wajib diisi."
            });
        }

        if (!VALID_TEMPLATE.includes(template)) {
            return res.status(400).json({
                data: null,
                pesan: "Template sesi harus speed_clash atau rebut_sawah."
            });
        }

        if (!VALID_MODE.includes(mode)) {
            return res.status(400).json({
                data: null,
                pesan: "Mode sesi harus latihan atau arena."
            });
        }

        if (!VALID_STATUS.includes(status)) {
            return res.status(400).json({
                data: null,
                pesan: "Status sesi harus draf, terjadwal, berlangsung, atau selesai."
            });
        }

        if (jadwal === false) {
            return res.status(400).json({
                data: null,
                pesan: "Format jadwal tidak valid."
            });
        }

        const kuis = await Kuis.findByIdAndGuru(kuisId, req.guru.id);
        if (!kuis) {
            return res.status(404).json({
                data: null,
                pesan: "Kuis tidak ditemukan."
            });
        }

        const kelas = await Kelas.findByIdAndGuru(kelasId, req.guru.id);
        if (!kelas) {
            return res.status(404).json({
                data: null,
                pesan: "Kelas tidak ditemukan."
            });
        }

        const sesi = await Sesi.create({
            guruId: req.guru.id,
            kuisId,
            kelasId,
            nama,
            template,
            mode,
            status,
            jadwal
        });

        return res.status(201).json({
            data: sesi,
            pesan: "Sesi berhasil dibuat."
        });
    } catch (error) {
        return next(error);
    }
};

const ubahSesi = async (req, res, next) => {
    try {
        const id = parseId(req.params.id);
        if (!id) {
            return res.status(400).json({
                data: null,
                pesan: "ID sesi tidak valid."
            });
        }

        const existing = await Sesi.findByIdAndGuru(id, req.guru.id);
        if (!existing) {
            return res.status(404).json({
                data: null,
                pesan: "Sesi tidak ditemukan."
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
                pesan: "Nama sesi wajib diisi."
            });
        }

        const kuisId =
            body.kuisId !== undefined || body.kuis_id !== undefined
                ? parseId(body.kuisId ?? body.kuis_id)
                : existing.kuis_id;
        const kelasId =
            body.kelasId !== undefined || body.kelas_id !== undefined
                ? parseId(body.kelasId ?? body.kelas_id)
                : existing.kelas_id;

        if (!kuisId || !kelasId) {
            return res.status(400).json({
                data: null,
                pesan: "ID kuis dan kelas harus valid."
            });
        }

        const template = body.template !== undefined ? body.template : existing.template;
        if (!VALID_TEMPLATE.includes(template)) {
            return res.status(400).json({
                data: null,
                pesan: "Template sesi harus speed_clash atau rebut_sawah."
            });
        }

        const mode = body.mode !== undefined ? body.mode : existing.mode;
        if (!VALID_MODE.includes(mode)) {
            return res.status(400).json({
                data: null,
                pesan: "Mode sesi harus latihan atau arena."
            });
        }

        const status = body.status !== undefined ? body.status : existing.status;
        if (!VALID_STATUS.includes(status)) {
            return res.status(400).json({
                data: null,
                pesan: "Status sesi harus draf, terjadwal, berlangsung, atau selesai."
            });
        }

        const jadwal =
            body.jadwal !== undefined ? normalizeDateTime(body.jadwal) : existing.jadwal;
        if (jadwal === false) {
            return res.status(400).json({
                data: null,
                pesan: "Format jadwal tidak valid."
            });
        }

        const mulaiAtRaw = body.mulaiAt ?? body.mulai_at;
        const mulaiAt =
            mulaiAtRaw !== undefined ? normalizeDateTime(mulaiAtRaw) : existing.mulai_at;
        if (mulaiAt === false) {
            return res.status(400).json({
                data: null,
                pesan: "Format mulai_at tidak valid."
            });
        }

        const selesaiAtRaw = body.selesaiAt ?? body.selesai_at;
        const selesaiAt =
            selesaiAtRaw !== undefined ? normalizeDateTime(selesaiAtRaw) : existing.selesai_at;
        if (selesaiAt === false) {
            return res.status(400).json({
                data: null,
                pesan: "Format selesai_at tidak valid."
            });
        }

        if (kuisId !== existing.kuis_id) {
            const kuis = await Kuis.findByIdAndGuru(kuisId, req.guru.id);
            if (!kuis) {
                return res.status(404).json({
                    data: null,
                    pesan: "Kuis tidak ditemukan."
                });
            }
        }

        if (kelasId !== existing.kelas_id) {
            const kelas = await Kelas.findByIdAndGuru(kelasId, req.guru.id);
            if (!kelas) {
                return res.status(404).json({
                    data: null,
                    pesan: "Kelas tidak ditemukan."
                });
            }
        }

        const updated = await Sesi.updateByIdAndGuru(id, req.guru.id, {
            kuisId,
            kelasId,
            nama,
            template,
            mode,
            status,
            jadwal,
            mulaiAt,
            selesaiAt
        });

        return res.status(200).json({
            data: updated,
            pesan: "Sesi berhasil diperbarui."
        });
    } catch (error) {
        return next(error);
    }
};

const hapusSesi = async (req, res, next) => {
    try {
        const id = parseId(req.params.id);
        if (!id) {
            return res.status(400).json({
                data: null,
                pesan: "ID sesi tidak valid."
            });
        }

        const existing = await Sesi.findByIdAndGuru(id, req.guru.id);
        if (!existing) {
            return res.status(404).json({
                data: null,
                pesan: "Sesi tidak ditemukan."
            });
        }

        const isUsed = await Sesi.hasUsageReferences(id);
        if (isUsed) {
            return res.status(409).json({
                data: null,
                pesan: "Sesi tidak dapat dihapus karena sudah memiliki data peserta atau jawaban."
            });
        }

        await Sesi.removeByIdAndGuru(id, req.guru.id);

        return res.status(200).json({
            data: { id },
            pesan: "Sesi berhasil dihapus."
        });
    } catch (error) {
        return next(error);
    }
};

module.exports = {
    ambilDaftarSesi,
    ambilDetailSesi,
    buatSesi,
    ubahSesi,
    hapusSesi
};
