import React from "react";
import { Link } from "react-router-dom";
import CheckStatus from "../components/CheckStatus";

export default function CheckStatusPage() {
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <h1 className="text-3xl font-bold text-gray-900">
            Kantor Wilayah Direktorat Jendral Imigrasi Kepri
          </h1>
          <p className="text-gray-600 mt-2">Cek Status Surat Kerja</p>
        </div>
      </header>

      {/* Navigation */}
      <nav className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex gap-4">
          <Link
            to="/"
            className="inline-block bg-gray-600 hover:bg-gray-700 text-white font-medium py-2 px-4 rounded-lg transition"
          >
            Kembali ke Home
          </Link>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Left Column - Info */}
          <div>
            <h2 className="text-2xl font-bold text-gray-900 mb-4">
              Cara Menggunakan
            </h2>
            <div className="bg-white rounded-lg shadow p-6 space-y-4">
              <div>
                <h3 className="font-semibold text-gray-900 mb-2">
                  Langkah-langkah:
                </h3>
                <ol className="list-decimal list-inside space-y-2 text-gray-700">
                  <li>
                    Masukkan nomor tiket yang Anda terima saat membuat surat
                  </li>
                  <li>Klik tombol "Cek Status"</li>
                  <li>Sistem akan menampilkan status persetujuan surat Anda</li>
                  <li>
                    Jika sudah disetujui, Anda dapat mengunduh surat langsung
                  </li>
                </ol>
              </div>

              <div className="space-y-2">
                <h3 className="font-semibold text-gray-900">Status Surat:</h3>
                <div className="space-y-1 text-sm">
                  <div className="flex items-center gap-2">
                    <span className="inline-block w-3 h-3 rounded-full bg-yellow-500"></span>
                    <span className="text-gray-700">
                      <strong>Pending:</strong> Menunggu persetujuan admin
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="inline-block w-3 h-3 rounded-full bg-green-500"></span>
                    <span className="text-gray-700">
                      <strong>Disetujui:</strong> Surat dapat diunduh
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="inline-block w-3 h-3 rounded-full bg-red-500"></span>
                    <span className="text-gray-700">
                      <strong>Ditolak:</strong> Hubungi admin untuk info lebih
                      lanjut
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column - Form */}
          <div>
            <CheckStatus />
          </div>
        </div>
      </main>

      {/* Footer */}
    </div>
  );
}
