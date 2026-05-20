import React, { useState } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import UserForm from "../components/UserForm";

export default function Home() {
  const [showToast, setShowToast] = useState(false);

  return (
    <div className="min-h-screen bg-[#F8F9FA] font-sans selection:bg-amber-100 selection:text-amber-900 overflow-hidden">
      <AnimatePresence>
        {showToast && (
          <motion.div
            initial={{ opacity: 0, x: 50, filter: "blur(10px)" }}
            animate={{ opacity: 1, x: 0, filter: "blur(0px)" }}
            exit={{ opacity: 0, x: 20, filter: "blur(10px)" }}
            className="fixed top-10 right-10 z-[100] p-5 rounded-[2rem] shadow-2xl flex items-center gap-4 border bg-[#0B192C] border-amber-400/20 min-w-[320px]"
          >
            <div className="w-12 h-12 rounded-2xl flex items-center justify-center text-2xl bg-amber-500/20 text-amber-500">
              ✨
            </div>
            <div className="flex flex-col">
              <span className="text-[10px] font-black uppercase tracking-widest text-slate-500">
                Info Sistem
              </span>
              <span className="font-bold text-sm text-white">
                Selamat Datang di
              </span>
            </div>
            <button
              onClick={() => setShowToast(false)}
              className="text-slate-500 hover:text-white ml-auto"
            >
              ✕
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.header
        initial={{ y: -100 }}
        animate={{ y: 0 }}
        className="bg-[#0B192C] shadow-xl border-b border-amber-400/10 sticky top-0 z-50"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-lg md:text-xl font-black text-white leading-tight uppercase tracking-tight">
              Kantor Wilayah Direktorat Jendral Imigrasi{" "}
              <span className="text-amber-400 ">Kepulauan Riau</span>
            </h1>
          </div>
          <Link
            to="/cek-status"
            className="inline-block bg-green-600 hover:bg-green-700 text-white font-medium py-2 px-4 rounded-lg transition"
          >
            Cek Status Surat
          </Link>

          <Link
            to="/login"
            className="inline-flex items-center justify-center bg-amber-400 hover:bg-amber-500 text-[#0B192C] font-black text-xs uppercase tracking-widest py-3 px-8 rounded-2xl transition-all active:scale-95 shadow-lg shadow-amber-500/20"
          >
            🔐 Login Admin
          </Link>
        </div>
      </motion.header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 relative">
        {/* Dekorasi Background */}
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-amber-500/5 rounded-full blur-[120px] -z-10"></div>
        <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-blue-900/5 rounded-full blur-[120px] -z-10"></div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          <motion.div
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
            className="lg:col-span-5 space-y-8"
          >
            <div>
              <h2 className="text-3xl font-black text-[#0B192C] mb-6 leading-tight uppercase">
                Suket HUKDIS <br />
                <span>Layanan Digitalisasi Penerbitan</span>
                <span className="text-lg  text-transparent bg-clip-text text-black">
                  Layanan Digitalisasi Penerbitan
                </span>
                <br />
                <span className="text-lg font-extrabold text-amber-400 ">
                  Surat Keterangan Tidak Hukuman Disiplin
                </span>
              </h2>
            </div>

            <div className="bg-white rounded-[2.5rem] shadow-2xl shadow-slate-200/60 p-10 border border-slate-100 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-amber-50 rounded-full -mr-16 -mt-16 z-0"></div>

              <div className="relative z-10">
                <h3 className="text-sm font-black text-[#0B192C] mb-8 flex items-center gap-3 uppercase tracking-widest">
                  <span className="bg-amber-100 text-amber-600 p-2 rounded-xl text-lg">
                    📜
                  </span>
                  Prosedur Digital
                </h3>
                <ul className="space-y-8">
                  {[
                    {
                      step: "01",
                      title: "Validasi Data",
                      desc: "Input identitas lengkap sesuai basis data kepegawaian.",
                    },
                    {
                      step: "02",
                      title: "Sistem Otomasi",
                      desc: "Generator PDF akan menyiapkan draf surat secara instan.",
                    },
                    {
                      step: "03",
                      title: "Persetujuan",
                      desc: "Admin akan melakukan verifikasi sebelum surat diterbitkan.",
                    },
                  ].map((item, idx) => (
                    <li key={idx} className="flex gap-5">
                      <span className="text-3xl font-black text-slate-100 leading-none">
                        {item.step}
                      </span>
                      <div>
                        <h4 className="font-black text-slate-800 text-sm uppercase tracking-wide">
                          {item.title}
                        </h4>
                        <p className="text-xs text-slate-500 mt-1 font-medium">
                          {item.desc}
                        </p>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <motion.div
              whileHover={{ scale: 1.02 }}
              className="bg-[#0B192C] border-l-4 border-amber-400 p-6 rounded-r-3xl shadow-xl shadow-slate-200"
            ></motion.div>
          </motion.div>

          {/* RIGHT SIDE: FORM */}
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="lg:col-span-7"
          >
            <div className="relative">
              {/* Ornamen dekoratif di belakang form */}
              <div className="absolute -top-10 -right-10 w-40 h-40 bg-amber-200 rounded-full blur-3xl opacity-30 animate-pulse"></div>

              <div className="relative bg-white rounded-[3rem] shadow-[0_32px_64px_-12px_rgba(0,0,0,0.14)] border border-slate-100 overflow-hidden">
                <div className="bg-[#0B192C] px-10 py-6 text-white border-b border-amber-400/20">
                  <h3 className="font-black text-xs tracking-[0.3em] uppercase text-amber-400">
                    Portal Pengajuan Surat
                  </h3>
                </div>
                <div className="p-10">
                  <UserForm />
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </main>

      <footer className="bg-[#0B192C] text-slate-400 py-1 mt-6 border-t border-amber-400/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="mb-8 mt-5">
            <h2 className="text-white font-black tracking-[0.2em] uppercase">
              Kantor Wilayah Direktorat Jendral Imigrasi{" "}
              <span className="text-amber-400">Kepulauan Riau</span>
            </h2>
          </div>
        </div>
      </footer>
    </div>
  );
}
