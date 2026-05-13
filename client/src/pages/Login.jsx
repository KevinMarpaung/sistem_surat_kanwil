import React from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import AdminLogin from "../components/AdminLogin";

export default function Login() {
  return (
    <div className="min-h-screen bg-[#050C17] flex flex-col font-sans relative overflow-hidden">
      <div className="absolute top-[-10%] right-[-5%] w-[500px] h-[500px] bg-amber-500/10 rounded-full blur-[120px] pointer-events-none"></div>
      <div className="absolute bottom-[-10%] left-[-5%] w-[400px] h-[400px] bg-blue-600/10 rounded-full blur-[100px] pointer-events-none"></div>

      <motion.header
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-[#0B192C]/40 backdrop-blur-md sticky top-0 z-50 border-b border-white/5"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <Link
            to="/"
            className="inline-flex items-center text-slate-400 hover:text-[#FFD700] font-bold text-xs uppercase tracking-widest transition-all group"
          >
            <span className="mr-2 transform group-hover:-translate-x-1 transition-transform">
              ←
            </span>
            Kembali ke Beranda
          </Link>
        </div>
      </motion.header>

      <main className="flex-1 flex items-center justify-center p-6 relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: "easeOut" }}
          className="w-full max-w-md relative"
        >
          <div className="bg-[#0B192C]/60 backdrop-blur-xl rounded-[2.5rem] shadow-[0_25px_80px_rgba(0,0,0,0.5)] border border-white/5 overflow-hidden">
            <div className="p-2">
              <AdminLogin />
            </div>
          </div>
        </motion.div>
      </main>

      <footer className="bg-[#0B192C] border-t border-white/5 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <p className="text-[#FFD700] font-black text-[10px] uppercase tracking-widest opacity-70">
            &copy; {new Date().getFullYear()} Kantor Wilayah Direktorat Jendral
            Imigrasi
          </p>
        </div>
      </footer>
    </div>
  );
}
