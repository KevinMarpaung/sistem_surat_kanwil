import PDFDocument from "pdfkit";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const uploadsDir = path.resolve(__dirname, "../uploads");
const fontsDir = path.resolve(__dirname, "../fonts");
const logoPath = path.resolve(__dirname, "../assets/logo_imigrasi.png");
const ttdPath = path.resolve(__dirname, "../assets/ttd.png");
const stempelPath = path.resolve(__dirname, "../assets/stempel.png");

if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

export const generateLetterPDF = (letterData) => {
  return new Promise((resolve, reject) => {
    const { id, nama, nip, pangkat, jabatan, unit_kerja, tanggal_custom } =
      letterData;

    const dateToUse = tanggal_custom ? new Date(tanggal_custom) : new Date();
    const formattedDate = dateToUse.toLocaleDateString("id-ID", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });

    const filename = `Surat-Keterangan-${nip}-${Date.now()}.pdf`;
    const filepath = path.join(uploadsDir, filename);

    const fontArial = path.join(fontsDir, "ARIAL.TTF");
    const fontArialBold = path.join(fontsDir, "ARIALBD.TTF");

    try {
      const doc = new PDFDocument({ size: "A4", margin: 50 });
      const stream = fs.createWriteStream(filepath);

      stream.on("error", (err) => reject(err));
      doc.on("error", (err) => reject(err));

      doc.pipe(stream);

      if (fs.existsSync(logoPath)) {
        doc.image(logoPath, 55, 45, { width: 55 });
      }

      doc
        .fontSize(11)
        .font(fontArial)
        .text("KEMENTERIAN IMIGRASI DAN PEMASYARAKATAN REPUBLIK INDONESIA", {
          align: "center",
          indent: 30,
        });
      doc.text("DIREKTORAT JENDERAL IMIGRASI", { align: "center", indent: 30 });

      doc
        .font(fontArialBold)
        .text("KANTOR WILAYAH KEPULAUAN RIAU", { align: "center", indent: 30 });

      doc
        .fontSize(8)
        .font(fontArial)
        .text(
          "Jl. RE. Martadinata, Tanjung Pinggir, Sekupang, Batam, Kepulauan Riau",
          { align: "center", indent: 30 },
        );
      doc.text("Pos-el : kanwil.imigrasi.kepri@imigrasi.go.id", {
        align: "center",
        indent: 30,
      });

      doc.moveDown(0.5);
      doc.moveTo(50, doc.y).lineTo(545, doc.y).lineWidth(1.5).stroke();
      doc.moveDown(1.5);

      doc
        .fontSize(12)
        .font(fontArial)
        .text("SURAT KETERANGAN", { align: "center", underline: true });
      doc
        .fontSize(11)
        .font(fontArial)
        .text(`NOMOR :${id || "......"}`, { align: "center" });
      doc.moveDown(1.5);

      doc.font(fontArial).text("Yang bertanda tangan di bawah ini :", 50);
      doc.moveDown(0.5);

      const labelX = 70;
      const colonX = 170;
      const valueX = 180;

      const drawRow = (label, value, isBold = false) => {
        const currentY = doc.y;
        doc.font(fontArial).text(label, labelX, currentY);
        doc.text(":", colonX, currentY);
        doc
          .font(isBold ? fontArialBold : fontArial)
          .text(value || "-", valueX, currentY);
        doc.font(fontArial);
        doc.moveDown(0.3);
      };

      drawRow("Nama", "Guntur Sahat Hamonangan, S.E., M.H.");
      drawRow("NIP", "197909042002121002");
      drawRow("Pangkat / Gol.Ruang", "Pembina Tk. I / (IV/b)");
      drawRow(
        "Jabatan",
        "Kepala Kantor Wilayah Direktorat Jenderal Imigrasi Kepulauan Riau",
      );

      doc.moveDown(1);
      doc.x = 50;
      doc.font(fontArial).text("dengan ini menerangkan bahwa pegawai:");
      doc.moveDown(0.5);

      drawRow("Nama", nama);
      drawRow("NIP", nip);
      drawRow("Pangkat / Gol.Ruang", pangkat);
      drawRow("Jabatan", jabatan);
      drawRow("Unit Kerja", unit_kerja);

      doc.moveDown(1);
      doc.x = 50;
      doc
        .font(fontArial)
        .text(
          "Tidak pernah dijatuhi hukuman disiplin tingkat sedang atau berat.",
          { align: "justify" },
        );
      doc.moveDown(0.5);
      doc.text(
        "Demikian surat pernyataan ini saya buat dengan sesungguhnya dengan mengingat sumpah jabatan dan apabila di kemudian hari ternyata isi surat pernyataan ini tidak benar yang mengakibatkan kerugian bagi negara, maka saya bersedia menanggung kerugian tersebut.",
        { align: "justify", lineGap: 2 },
      );

      // --- 4. BAGIAN TANDA TANGAN (POSISI ABSOLUT) ---
      doc.moveDown(3);

      const sigX = 330;
      const sigY = doc.y; // Mengunci posisi Y agar tidak melompat

      // Cetak Tanggal dan Jabatan
      doc.x = sigX;
      doc.font(fontArial).text(`Batam, ${formattedDate}`, sigX, sigY);
      doc.text("Kepala Kantor Wilayah,", sigX, doc.y);

      // Cetak Stempel & Tanda Tangan (menggunakan patokan sigY)
      if (fs.existsSync(stempelPath)) {
        doc.image(stempelPath, sigX - 45, sigY + 15, { width: 90 });
      }

      if (fs.existsSync(ttdPath)) {
        doc.image(ttdPath, sigX + 10, sigY + 25, { width: 100 });
      }

      // Cetak Nama Kepala (turunkan paksa 100 point dari sigY agar di bawah gambar)
      doc.y = sigY + 100;
      doc.x = sigX;
      doc
        .font(fontArialBold)
        .text("Guntur Sahat Hamonangan", { underline: true }); // Saya ubah jadi bold + garis bawah agar seperti surat resmi

      // --- AKHIR PDF ---
      doc.end();
      stream.on("finish", () => {
        resolve({ filename, filepath: `uploads/${filename}` });
      });
    } catch (error) {
      reject(error);
    }
  });
};

/**
 * Fungsi untuk menghapus file PDF
 */
export const deleteLetterPDF = (filename) => {
  return new Promise((resolve, reject) => {
    const baseName = path.basename(filename);
    const filepath = path.join(uploadsDir, baseName);

    if (fs.existsSync(filepath)) {
      fs.unlink(filepath, (err) => {
        if (err) reject(err);
        else resolve(true);
      });
    } else {
      resolve(true);
    }
  });
};
