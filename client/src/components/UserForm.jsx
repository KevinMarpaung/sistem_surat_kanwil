import React, { useState } from "react";
import { suratService } from "../services/api";

export default function UserForm() {
  const [formData, setFormData] = useState({
    nama: "",
    nip: "",
    jabatan: "",
    pangkat: "",
    unit_kerja: "",
    keperluan: "", // 1. Tambahan state untuk keperluan surat
  });

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: "", text: "" });
  const [ticketNumber, setTicketNumber] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;

    // VALIDASI KHUSUS NIP: Hanya izinkan angka dan maksimal 18 digit saat mengetik
    if (name === "nip") {
      // replace(/\D/g, "") akan menghapus semua karakter yang bukan angka
      const numericValue = value.replace(/\D/g, "").slice(0, 18);
      setFormData((prev) => ({
        ...prev,
        [name]: numericValue,
      }));
      return; // Hentikan fungsi di sini agar tidak menjalankan setState default di bawah
    }

    // Default untuk input lainnya
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage({ type: "", text: "" });

    // VALIDASI FINAL NIP SEBELUM SUBMIT: Pastikan tepat 18 digit
    if (formData.nip.length !== 18) {
      setMessage({
        type: "error",
        text: "NIP harus terdiri dari tepat 18 digit angka!",
      });
      setLoading(false);
      return;
    }

    try {
      // 2. Tambahkan formData.keperluan ke dalam request API
      const response = await suratService.submitRequest(
        formData.nama,
        formData.nip,
        formData.jabatan,
        formData.pangkat,
        formData.unit_kerja,
        formData.keperluan,
      );
      const nomorTiket = response.data.data.nomor_tiket;
      setTicketNumber(nomorTiket);

      setMessage({
        type: "success",
        text: response.data.message || "Permintaan berhasil dikirim!",
      });

      // 3. Reset form data termasuk keperluan
      setFormData({
        nama: "",
        nip: "",
        jabatan: "",
        pangkat: "",
        unit_kerja: "",
        keperluan: "",
      });

      setTimeout(() => {
        setMessage({ type: "", text: "" });
      }, 3000);
    } catch (error) {
      const errorMessage =
        error.response?.data?.message ||
        "Terjadi kesalahan saat mengirim permintaan";
      setMessage({
        type: "error",
        text: errorMessage,
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-8 max-w-md mx-auto my-10">
      <h2 className="text-2xl font-bold text-gray-800 mb-6 text-center">
        Masukkan Data Pengawai
      </h2>

      {ticketNumber && (
        <div className="mb-6 p-4 rounded-lg bg-blue-100 border border-blue-300">
          <p className="text-blue-800 font-semibold text-sm mb-2">
            Nomor Tiket Anda:
          </p>
          <p className="text-blue-900 font-mono font-bold text-lg">
            {ticketNumber}
          </p>
          <p className="text-blue-700 text-xs mt-2">
            Simpan nomor tiket ini untuk cek status surat Anda
          </p>
        </div>
      )}

      {message.text && (
        <div
          className={`mb-6 p-4 rounded-lg border ${
            message.type === "success"
              ? "bg-green-50 text-green-800 border-green-200"
              : "bg-red-50 text-red-800 border-red-200"
          }`}
        >
          {message.text}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label
            htmlFor="nama"
            className="block text-sm font-medium text-gray-700 mb-1"
          >
            Nama Lengkap
          </label>
          <input
            type="text"
            id="nama"
            name="nama"
            value={formData.nama}
            onChange={handleChange}
            required
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
          />
        </div>

        {/* NIP INPUT */}
        <div>
          <label
            htmlFor="nip"
            className="block text-sm font-medium text-gray-700 mb-1"
          >
            NIP{" "}
            <span className="text-xs text-gray-400 font-normal">
              (18 digit angka)
            </span>
          </label>
          <input
            type="text"
            inputMode="numeric"
            id="nip"
            name="nip"
            value={formData.nip}
            onChange={handleChange}
            required
            maxLength={18}
            minLength={18}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
            placeholder="Masukkan 18 digit NIP"
          />
        </div>

        {/* Pangkat / Golongan */}
        <div>
          <label
            htmlFor="pangkat"
            className="block text-sm font-medium text-gray-700 mb-1"
          >
            Pangkat / Golongan
          </label>
          <input
            type="text"
            id="pangkat"
            name="pangkat"
            value={formData.pangkat}
            onChange={handleChange}
            required
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
            placeholder="Contoh: Pembina / IV.a"
          />
        </div>

        {/* Jabatan */}
        <div>
          <label
            htmlFor="jabatan"
            className="block text-sm font-medium text-gray-700 mb-1"
          >
            Jabatan
          </label>
          <input
            type="text"
            id="jabatan"
            name="jabatan"
            value={formData.jabatan}
            onChange={handleChange}
            required
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
            placeholder="Contoh: Pranata Komputer Ahli Muda"
          />
        </div>

        {/* Unit Kerja */}
        <div>
          <label
            htmlFor="unit_kerja"
            className="block text-sm font-medium text-gray-700 mb-1"
          >
            Unit Kerja
          </label>
          <input
            type="text"
            id="unit_kerja"
            name="unit_kerja"
            value={formData.unit_kerja}
            onChange={handleChange}
            required
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
            placeholder="Contoh: Bagian Umum dan Kepegawaian"
          />
        </div>

        {/* 4. Keperluan Surat - TAMBAHAN BARU */}
        <div>
          <label
            htmlFor="keperluan"
            className="block text-sm font-medium text-gray-700 mb-1"
          >
            Keperluan Surat
          </label>
          <input
            type="text"
            id="keperluan"
            name="keperluan"
            value={formData.keperluan}
            onChange={handleChange}
            required
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
            placeholder="Contoh: Persyaratan Naik Jabatan"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white font-bold py-3 px-4 rounded-lg transition duration-200 shadow-md active:scale-[0.98]"
        >
          {loading ? (
            <span className="flex items-center justify-center">
              <svg
                className="animate-spin h-5 w-5 mr-3 text-white"
                viewBox="0 0 24 24"
              >
                <circle
                  className="opacity-25"
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  strokeWidth="4"
                ></circle>
                <path
                  className="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                ></path>
              </svg>
              Mengirim...
            </span>
          ) : (
            "Kirim Permintaan"
          )}
        </button>
      </form>
    </div>
  );
}
