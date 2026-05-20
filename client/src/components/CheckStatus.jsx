import React, { useState } from "react";
import { suratService } from "../services/api";

export default function CheckStatus() {
  const [nomorTiket, setNomorTiket] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: "", text: "" });
  const [suratData, setSuratData] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage({ type: "", text: "" });
    setSuratData(null);

    try {
      const response = await suratService.checkStatus(nomorTiket);
      setSuratData(response.data.data);
      setMessage({
        type: "success",
        text: "Surat ditemukan",
      });
    } catch (error) {
      const errorMessage =
        error.response?.data?.message || "Terjadi kesalahan saat mencari surat";
      setMessage({
        type: "error",
        text: errorMessage,
      });
      setSuratData(null);
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = async () => {
    try {
      const response = await suratService.downloadSuratByTicket(nomorTiket);

      const blob = new Blob([response.data], { type: "application/pdf" });
      const url = window.URL.createObjectURL(blob);

      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", `Surat-${nomorTiket}.pdf`);

      document.body.appendChild(link);
      link.click();

      document.body.removeChild(link); // Menghapus elemen dari DOM
      window.URL.revokeObjectURL(url); // Menghapus URL blob dari memori
    } catch (error) {
      const errorMessage =
        error.response?.data?.message || "Gagal mengunduh surat";
      setMessage({
        type: "error",
        text: errorMessage,
      });
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "Disetujui":
        return "text-green-700";
      case "Ditolak":
        return "text-red-700";
      default:
        return "text-yellow-700";
    }
  };

  const getStatusBg = (status) => {
    switch (status) {
      case "Disetujui":
        return "bg-green-100 text-green-800";
      case "Ditolak":
        return "bg-red-100 text-red-800";
      default:
        return "bg-yellow-100 text-yellow-800";
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-8 max-w-md mx-auto">
      <h2 className="text-2xl font-bold text-gray-800 mb-6">
        Cek Status Surat
      </h2>

      <form onSubmit={handleSubmit} className="space-y-4 mb-6">
        <div>
          <label
            htmlFor="nomorTiket"
            className="block text-sm font-medium text-gray-700 mb-2"
          >
            Nomor Tiket
          </label>
          <input
            type="text"
            id="nomorTiket"
            value={nomorTiket}
            onChange={(e) => setNomorTiket(e.target.value)}
            required
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
          />
        </div>

        <button
          type="submit"
          disabled={loading || !nomorTiket}
          className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white font-medium py-2 px-4 rounded-lg transition duration-200"
        >
          {loading ? "Mencari..." : "Cek Status"}
        </button>
      </form>

      {message.text && (
        <div
          className={`mb-6 p-4 rounded-lg ${
            message.type === "success"
              ? "bg-green-100 text-green-800 border border-green-300"
              : "bg-red-100 text-red-800 border border-red-300"
          }`}
        >
          {message.text}
        </div>
      )}

      {suratData && (
        <div className="border border-gray-300 rounded-lg p-6 space-y-4">
          <div>
            <p className="text-gray-600 text-sm">Nama</p>
            <p className="text-gray-900 font-semibold">{suratData.nama}</p>
          </div>

          <div>
            <p className="text-gray-600 text-sm">NIP</p>
            <p className="text-gray-900 font-semibold">{suratData.nip}</p>
          </div>

          <div>
            <p className="text-gray-600 text-sm">Jabatan</p>
            <p className="text-gray-900 font-semibold">{suratData.jabatan}</p>
          </div>

          <div>
            <p className="text-gray-600 text-sm">Nomor Tiket</p>
            <p className="text-gray-900 font-mono font-bold">
              {suratData.nomor_tiket}
            </p>
          </div>

          <div>
            <p className="text-gray-600 text-sm">Tanggal Pengajuan</p>
            <p className="text-gray-900 font-semibold">
              {new Date(suratData.tanggal_pengajuan).toLocaleDateString(
                "id-ID",
              )}
            </p>
          </div>

          <div>
            <p className="text-gray-600 text-sm mb-2">Status</p>
            <div
              className={`inline-block px-3 py-1 rounded-full font-semibold text-sm ${getStatusBg(suratData.status)}`}
            >
              {suratData.status}
            </div>
          </div>

          {suratData.status === "Disetujui" && (
            <button
              onClick={handleDownload}
              className="w-full mt-4 bg-green-600 hover:bg-green-700 text-white font-medium py-2 px-4 rounded-lg transition duration-200"
            >
              Download Surat
            </button>
          )}

          {suratData.status === "Pending" && (
            <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
              <p className="text-blue-700 text-sm">
                Surat Anda masih dalam proses persetujuan. Silakan cek kembali
                nanti.
              </p>
            </div>
          )}

          {suratData.status === "Ditolak" && (
            <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-lg">
              <p className="text-red-700 text-sm">
                Surat Anda ditolak. Silakan hubungi administrator untuk
                informasi lebih lanjut.
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
