import {
  createSuratRequest,
  getAllSuratRequests,
  getSuratRequestById,
  getSuratRequestByTicket,
  updateSuratStatus,
  deleteSuratRequest,
  updateSuratData,
} from "../models/suratRequest.js";
import { generateLetterPDF, deleteLetterPDF } from "../utils/pdfGenerator.js";
import { generateTicketNumber } from "../utils/ticketGenerator.js";
import { checkStatusHukdisByNip } from "../models/userModel.js";

export const submitSuratRequest = async (req, res) => {
  try {
    const { nama, nip, jabatan, pangkat, unit_kerja, keperluan } = req.body;

    // Validation
    if (!nama || !nip || !jabatan || !pangkat || !unit_kerja || !keperluan) {
      return res.status(400).json({
        success: false,
        message: "Nama, NIP,  Jabatan ,pangkat dan unit_kerja harus diisi",
      });
    }

    const statusHukdis = await checkStatusHukdisByNip(nip);

    // Jika statusnya 1 (Sedang Hukdis), langsung tolak dan batalkan proses!
    if (statusHukdis === 1) {
      return res.status(403).json({
        success: false,
        message:
          "TIDAK DAPAT MENGAJUKAN PERMOHONAN SURAT, KARENA MASIH MENJALANI HUKUMAN DISIPLIN",
      });
    }

    // --- (Pengecekan NIP ganda sudah dihapus dari sini) ---

    let pdfData;
    try {
      pdfData = await generateLetterPDF({
        nama,
        nip,
        jabatan,
        pangkat,
        unit_kerja,
      });
    } catch (pdfError) {
      console.error("PDF Generation Error:", pdfError);
      return res.status(500).json({
        success: false,
        message: "Gagal membuat PDF surat",
      });
    }

    const nomorTiket = generateTicketNumber();

    const result = await createSuratRequest({
      nama,
      nip,
      jabatan,
      pangkat,
      unit_kerja,
      fileSurat: pdfData.filepath,
      nomor_tiket: nomorTiket,
      keperluan,
    });

    res.status(201).json({
      success: true,
      message: "Permintaan surat berhasil dibuat",
      data: {
        id: result.id,
        status: result.status,
        nomor_tiket: nomorTiket,
      },
    });
  } catch (error) {
    console.error("Submit Surat Error:", error);
    res.status(500).json({
      success: false,
      message: "Terjadi kesalahan server",
    });
  }
};

export const checkSuratStatus = async (req, res) => {
  try {
    const { nomor_tiket } = req.params;

    // Validation
    if (!nomor_tiket) {
      return res.status(400).json({
        success: false,
        message: "Nomor tiket harus disediakan",
      });
    }

    // Get surat by ticket number
    const surat = await getSuratRequestByTicket(nomor_tiket);
    if (!surat) {
      return res.status(404).json({
        success: false,
        message: "Surat dengan nomor tiket ini tidak ditemukan",
      });
    }

    res.status(200).json({
      success: true,
      data: {
        nama: surat.nama,
        nip: surat.nip,
        jabatan: surat.jabatan,
        nomor_tiket: surat.nomor_tiket,
        status: surat.status,
        tanggal_pengajuan: surat.created_at,
      },
    });
  } catch (error) {
    console.error("Check Status Error:", error);
    res.status(500).json({
      success: false,
      message: "Terjadi kesalahan server",
    });
  }
};

export const downloadSuratByTicket = async (req, res) => {
  try {
    const { nomor_tiket } = req.params;

    // 1. Validasi parameter
    if (!nomor_tiket) {
      return res
        .status(400)
        .json({ success: false, message: "Nomor tiket wajib diisi" });
    }

    // 2. Ambil data surat dari database
    const surat = await getSuratRequestByTicket(nomor_tiket);
    if (!surat) {
      return res.status(404).json({
        success: false,
        message: "Data surat tidak ditemukan di database",
      });
    }

    // 3. Pastikan status sudah disetujui (Case sensitive sesuai DB)
    if (surat.status !== "Disetujui") {
      return res.status(403).json({
        success: false,
        message: "Surat belum disetujui, tidak bisa diunduh",
      });
    }

    // 4. Import module secara dinamis atau pastikan sudah ada di atas
    const fs = await import("fs").then((module) => module.default);
    const path = await import("path").then((module) => module.default);

    /**
     * PERBAIKAN UTAMA:
     * Gunakan path.basename untuk mengambil nama filenya saja (contoh: 'surat-123.pdf')
     * Ini mencegah error jika di DB tersimpan 'uploads/surat-123.pdf'
     */
    const fileName = path.basename(surat.file_surat);
    const filePath = path.join(process.cwd(), "uploads", fileName);

    // DEBUG: Cek di terminal server path mana yang dicari oleh sistem
    console.log("Mencari file fisik di path:", filePath);

    // 5. Cek keberadaan file fisik di folder 'uploads'
    if (!fs.existsSync(filePath)) {
      return res.status(404).json({
        success: false,
        message: "File fisik PDF tidak ditemukan di folder server",
      });
    }

    // 6. Kirim file ke browser untuk didownload
    res.download(filePath, `Surat-${surat.nomor_tiket}.pdf`);
  } catch (error) {
    console.error("Download Surat Error:", error);
    res
      .status(500)
      .json({ success: false, message: "Terjadi kesalahan server" });
  }
};

export const getSuratList = async (req, res) => {
  try {
    const suratList = await getAllSuratRequests();

    res.status(200).json({
      success: true,
      data: suratList,
    });
  } catch (error) {
    console.error("Get Surat List Error:", error);
    res.status(500).json({
      success: false,
      message: "Terjadi kesalahan server",
    });
  }
};

export const approveSurat = async (req, res) => {
  try {
    const { id } = req.params;
    const { nomor_surat } = req.body; // Ambil nomor surat dari input admin

    // 1. Validasi Input
    if (!id || !nomor_surat) {
      return res.status(400).json({
        success: false,
        message: "ID surat dan Nomor Surat harus disediakan",
      });
    }

    // 2. Cek apakah data surat ada di database
    const surat = await getSuratRequestById(id);
    if (!surat) {
      return res.status(404).json({
        success: false,
        message: "Surat tidak ditemukan",
      });
    }

    // 3. Siapkan data untuk PDF (Nomor manual & Tanggal sekarang)
    const tanggal_acc = new Date();
    const letterData = {
      ...surat,
      id: nomor_surat, // Mengganti ID database dengan Nomor Surat di PDF
      tanggal_custom: tanggal_acc, // Mengirim waktu ACC ke generator
    };

    // 4. Generate file PDF baru dengan nomor & tanggal ACC
    // Import generateLetterPDF di bagian atas file ini
    const pdfData = await generateLetterPDF(letterData);

    const updateData = {
      status: "Disetujui",
      nomor_surat: nomor_surat,
      tanggal_acc: tanggal_acc,
      file_surat: pdfData.filepath,
    };

    // Pastikan kamu punya fungsi update data di model/service
    await updateSuratData(id, updateData);

    res.status(200).json({
      success: true,
      message: "Surat berhasil disetujui dan PDF telah diterbitkan",
      data: { nomor_surat, file: pdfData.filepath },
    });
  } catch (error) {
    console.error("Approve Surat Error:", error);
    res.status(500).json({
      success: false,
      message: "Terjadi kesalahan server saat memproses PDF",
    });
  }
};

export const rejectSurat = async (req, res) => {
  try {
    const { id } = req.params;

    // Validate ID
    if (!id) {
      return res.status(400).json({
        success: false,
        message: "ID surat harus disediakan",
      });
    }

    // Check if surat exists
    const surat = await getSuratRequestById(id);
    if (!surat) {
      return res.status(404).json({
        success: false,
        message: "Surat tidak ditemukan",
      });
    }

    // Update status
    await updateSuratStatus(id, "Ditolak");

    res.status(200).json({
      success: true,
      message: "Surat berhasil ditolak",
    });
  } catch (error) {
    console.error("Reject Surat Error:", error);
    res.status(500).json({
      success: false,
      message: "Terjadi kesalahan server",
    });
  }
};

export const deleteSurat = async (req, res) => {
  try {
    const { id } = req.params;

    // Validate ID
    if (!id) {
      return res.status(400).json({
        success: false,
        message: "ID surat harus disediakan",
      });
    }

    // Get surat data
    const surat = await getSuratRequestById(id);
    if (!surat) {
      return res.status(404).json({
        success: false,
        message: "Surat tidak ditemukan",
      });
    }

    // Delete PDF file if exists
    if (surat.file_surat) {
      const filename = surat.file_surat.split("/").pop();
      await deleteLetterPDF(filename).catch((err) => {
        console.error("Delete PDF Error:", err);
      });
    }

    // Delete from database
    await deleteSuratRequest(id);

    res.status(200).json({
      success: true,
      message: "Surat berhasil dihapus",
    });
  } catch (error) {
    console.error("Delete Surat Error:", error);
    res.status(500).json({
      success: false,
      message: "Terjadi kesalahan server",
    });
  }
};
