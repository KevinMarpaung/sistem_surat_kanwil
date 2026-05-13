import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { authService } from "../services/api";

export default function AdminLogin() {
  const [formData, setFormData] = useState({
    username: "",
    password: "",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const response = await authService.login(
        formData.username,
        formData.password,
      );

      localStorage.setItem("token", response.data.data.token);
      localStorage.setItem("admin", JSON.stringify(response.data.data.admin));

      navigate("/dashboard");
    } catch (error) {
      const errorMessage =
        error.response?.data?.message || "Akses ditolak. Cek kredensial Anda.";
      setError(errorMessage);
      setTimeout(() => setError(""), 4000);
    } finally {
      setLoading(false);
    }
  };

  return (
    /* UBAH: Background Utama sekarang menggunakan Navy yang sangat gelap 
       untuk menonjolkan elemen Emas.
    */
    <div className="min-h-screen w-full flex items-center justify-center bg-[#050C17] relative overflow-hidden">
      {/* ORNAMEN BACKGROUND (Pendaran Emas & Biru) */}
      <div className="absolute top-[-10%] left-[-10%] w-[500px] h-[500px] bg-blue-600/10 rounded-full blur-[120px] pointer-events-none"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-[600px] h-[600px] bg-amber-500/5 rounded-full blur-[150px] pointer-events-none"></div>

      <div className="relative w-full max-w-md mx-auto px-4 z-10">
        {/* --- FLOATING ERROR TOAST --- */}
        <AnimatePresence>
          {error && (
            <motion.div
              initial={{ opacity: 0, y: -20, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.2 } }}
              className="fixed top-10 left-1/2 -translate-x-1/2 z-[100] w-[90%] max-w-sm"
            >
              <div className="bg-[#0B192C] border-l-4 border-amber-500 shadow-2xl rounded-2xl p-4 flex items-center gap-4 border border-white/5">
                <div className="bg-amber-500/10 text-amber-500 w-10 h-10 rounded-xl flex items-center justify-center shrink-0 text-xl">
                  ⚠️
                </div>
                <div>
                  <p className="text-[10px] font-black uppercase tracking-widest text-amber-500/60">
                    Otentikasi Gagal
                  </p>
                  <p className="text-sm font-bold text-white">{error}</p>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* --- LOGIN CARD --- */}
        <div className="bg-[#0B192C]/80 backdrop-blur-xl rounded-[2.5rem] shadow-[0_20px_50px_rgba(0,0,0,0.5)] border border-white/5 overflow-hidden">
          {/* Aksen Emas Solid */}
          <div className="h-2 w-full bg-[#FFD700]"></div>

          <div className="p-10">
            <div className="text-center mb-10">
              <h2 className="text-3xl font-black text-white tracking-tight uppercase">
                Admin <span className="text-[#FFD700]">Portal</span>
              </h2>
              <p className="text-amber-500/50 text-[10px] font-black tracking-[0.3em] mt-2 uppercase">
                Direktorat Imigrasi Kepri
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label className="block text-[10px] font-black text-[#FFD700] uppercase tracking-widest mb-3 ml-1">
                  Identitas Pengguna
                </label>
                <input
                  type="text"
                  name="username"
                  value={formData.username}
                  onChange={handleChange}
                  required
                  className="w-full bg-white/5 border border-amber-500/20 rounded-2xl px-5 py-4 text-white outline-none focus:border-[#FFD700] focus:ring-4 focus:ring-[#FFD700]/5 transition-all placeholder:text-slate-700"
                  placeholder="Username"
                />
              </div>

              <div>
                <label className="block text-[10px] font-black text-[#FFD700] uppercase tracking-widest mb-3 ml-1">
                  Kata Sandi Aman
                </label>
                <input
                  type="password"
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  required
                  className="w-full bg-white/5 border border-amber-500/20 rounded-2xl px-5 py-4 text-white outline-none focus:border-[#FFD700] focus:ring-4 focus:ring-[#FFD700]/5 transition-all placeholder:text-slate-700"
                  placeholder="••••••••"
                />
              </div>

              <motion.button
                whileHover={{ scale: 1.02, backgroundColor: "#FFC400" }}
                whileTap={{ scale: 0.98 }}
                type="submit"
                disabled={loading}
                className="w-full bg-[#FFD700] disabled:bg-slate-800 text-[#0B192C] font-black text-[11px] uppercase tracking-[0.2em] py-5 rounded-2xl shadow-xl shadow-[#FFD700]/10 transition-all mt-4 flex items-center justify-center"
              >
                {loading ? (
                  <div className="h-5 w-5 border-2 border-[#0B192C]/20 border-t-[#0B192C] rounded-full animate-spin"></div>
                ) : (
                  "Masuk ke Dashboard"
                )}
              </motion.button>
            </form>

            <div className="mt-10 pt-8 border-t border-amber-500/5 text-center">
              <p className="text-[9px] font-bold text-slate-500 uppercase tracking-widest text-center">
                Security Level:{" "}
                <span className="text-amber-500/40 text-[10px]">
                  High Encryption
                </span>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
