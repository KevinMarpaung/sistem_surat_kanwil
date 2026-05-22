import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { suratService, authService, userService } from "../services/api";

export default function AdminDashboard() {
  const [activeMenu, setActiveMenu] = useState("surat");
  const [suratList, setSuratList] = useState([]);
  const [userList, setUserList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(null);
  const [message, setMessage] = useState({ type: "", text: "" });
  const [showAddUserModal, setShowAddUserModal] = useState(false);
  const [newUserData, setNewUserData] = useState({
    nama: "",
    nip: "",
    pangkat: "",
    jabatan: "",
    unit_kerja: "",
    is_hukuman_disiplin: 1, // Default langsung masuk status Hukdis
  });

  const [deleteModal, setDeleteModal] = useState({ show: false, id: null });
  const [deleteUserModal, setDeleteUserModal] = useState({
    show: false,
    id: null,
  });
  const [approveModal, setApproveModal] = useState({
    show: false,
    id: null,
    nomorSurat: "",
  });

  const navigate = useNavigate();
  const admin = JSON.parse(localStorage.getItem("admin") || "{}");

  useEffect(() => {
    if (activeMenu === "surat") {
      fetchSuratList();
    } else if (activeMenu === "user") {
      fetchUserList();
    }
  }, [activeMenu]);

  const fetchSuratList = async () => {
    try {
      setLoading(true);
      const response = await suratService.getSuratList();
      setSuratList(response.data.data || response.data);
    } catch (error) {
      showAlert("error", "Gagal sinkronisasi data surat");
    } finally {
      setLoading(false);
    }
  };

  const fetchUserList = async () => {
    try {
      setLoading(true);
      const response = await userService.getUsers();
      setUserList(response.data.data || response.data);
    } catch (error) {
      showAlert("error", "Gagal mengambil database pegawai");
    } finally {
      setLoading(false);
    }
  };

  const showAlert = (type, text) => {
    setMessage({ type, text });
    setTimeout(() => setMessage({ type: "", text: "" }), 3000);
  };

  const handleApprove = (id) =>
    setApproveModal({ show: true, id: id, nomorSurat: "" });

  const confirmApprove = async (e) => {
    e.preventDefault();
    if (!approveModal.nomorSurat)
      return showAlert("error", "Nomor surat wajib diisi!");
    try {
      const { id, nomorSurat } = approveModal;
      setApproveModal({ show: false, id: null, nomorSurat: "" });
      setActionLoading(id);
      await suratService.approveSurat(id, { nomor_surat: nomorSurat });
      showAlert("success", "Surat disetujui! ✨");
      await fetchSuratList();
    } catch (error) {
      showAlert("error", "Gagal menyetujui");
    } finally {
      setActionLoading(null);
    }
  };

  const handleReject = async (id) => {
    try {
      setActionLoading(id);
      await suratService.rejectSurat(id);
      showAlert("success", "Permohonan ditolak");
      await fetchSuratList();
    } catch (error) {
      showAlert("error", "Gagal menolak");
    } finally {
      setActionLoading(null);
    }
  };

  const handleToggleHukdis = async (userId, currentStatus) => {
    try {
      const newStatus = currentStatus ? 0 : 1; // Jika sedang hukdis (1) ubah ke bersih (0), dan sebaliknya

      // Pastikan di services/api.js Anda sudah memiliki fungsi updateHukdisStatus
      await userService.updateHukdisStatus(userId, { status: newStatus });

      showAlert(
        "success",
        newStatus
          ? "Pegawai telah diblokir (Hukdis)!"
          : "Status hukdis telah dicabut!",
      );

      // Refresh data tabel pegawai
      fetchUserList();
    } catch (error) {
      showAlert("error", "Gagal memperbarui status pegawai");
    }
  };

  const confirmDelete = async () => {
    const id = deleteModal.id;
    try {
      setDeleteModal({ show: false, id: null });
      setActionLoading(id);
      await suratService.deleteSurat(id);
      showAlert("success", "Data surat dihapus 🗑️");
      await fetchSuratList();
    } catch (error) {
      showAlert("error", "Gagal hapus surat");
    } finally {
      setActionLoading(null);
    }
  };

  const confirmDeleteUser = async () => {
    const id = deleteUserModal.id;
    try {
      setDeleteUserModal({ show: false, id: null });
      setActionLoading(id);
      await userService.deleteUser(id);
      showAlert("success", "Data pegawai dihapus 🗑️");
      await fetchUserList();
    } catch (error) {
      showAlert("error", "Gagal menghapus pegawai");
    } finally {
      setActionLoading(null);
    }
  };

  const handleDownload = (fileSurat) => {
    const fileName = fileSurat.split("/").pop();
    const fileUrl = `http://localhost:5000/uploads/${fileName}`;
    window.open(fileUrl, "_blank");
  };

  const getStatusColor = (status) => {
    const s = (status || "").toLowerCase().trim();
    if (s === "pending") return "bg-blue-50 text-blue-700 border-blue-100";
    if (s === "disetujui") return "bg-amber-50 text-amber-700 border-amber-200";
    if (s === "ditolak") return "bg-rose-50 text-rose-700 border-rose-100";
    return "bg-slate-100 text-slate-700 border-slate-200";
  };

  const handleAddUser = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      // Asumsi Anda memiliki endpoint POST /api/users di userService
      await userService.createUser(newUserData);

      showAlert("success", "Pegawai Hukdis berhasil ditambahkan! ⚖️");
      setShowAddUserModal(false);
      setNewUserData({
        nama: "",
        nip: "",
        pangkat: "",
        jabatan: "",
        unit_kerja: "",
        is_hukuman_disiplin: 1,
      });
      fetchUserList();
    } catch (error) {
      showAlert(
        "error",
        error.response?.data?.message || "Gagal menambah data",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex h-screen bg-[#F8F9FA] font-sans overflow-hidden text-slate-900">
      {/* --- MODALS (Approve, Delete Surat, Delete User) --- */}
      <AnimatePresence>
        {approveModal.show && (
          <div className="fixed inset-0 z-[150] flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setApproveModal({ show: false })}
              className="absolute inset-0 bg-[#050C17]/90 backdrop-blur-sm"
            />
            <motion.div
              initial={{ scale: 0.9 }}
              animate={{ scale: 1 }}
              className="relative bg-white rounded-[2.5rem] p-10 shadow-2xl max-w-md w-full border border-amber-400/20"
            >
              <h3 className="text-xl font-black text-[#0B192C] mb-4 uppercase text-center">
                Nomor Surat Resmi
              </h3>
              <form onSubmit={confirmApprove} className="space-y-6">
                <input
                  autoFocus
                  type="text"
                  placeholder="WIM.32-SA.05.03-..."
                  value={approveModal.nomorSurat}
                  onChange={(e) =>
                    setApproveModal({
                      ...approveModal,
                      nomorSurat: e.target.value,
                    })
                  }
                  className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-5 py-4 font-bold outline-none focus:border-amber-400 text-[#0B192C]"
                />
                <div className="flex gap-3">
                  <button
                    type="button"
                    onClick={() => setApproveModal({ show: false })}
                    className="flex-1 py-4 font-bold text-slate-400 uppercase text-[10px]"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    className="flex-1 py-4 bg-[#0B192C] text-amber-400 rounded-2xl font-bold shadow-lg uppercase text-[10px]"
                  >
                    Setujui
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {deleteModal.show && (
          <div className="fixed inset-0 z-[150] flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              onClick={() => setDeleteModal({ show: false })}
              className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
            />
            <motion.div
              initial={{ scale: 0.9 }}
              animate={{ scale: 1 }}
              className="relative bg-white rounded-[2.5rem] p-10 shadow-2xl max-w-sm w-full text-center"
            >
              <div className="text-3xl mb-4">🗑️</div>
              <h3 className="text-xl font-black mb-8">
                Hapus Pengajuan Surat?
              </h3>
              <div className="flex gap-3">
                <button
                  onClick={() => setDeleteModal({ show: false })}
                  className="flex-1 py-4 font-bold text-slate-400 text-[10px] uppercase"
                >
                  Batal
                </button>
                <button
                  onClick={confirmDelete}
                  className="flex-1 py-4 bg-rose-600 text-white rounded-2xl font-bold text-[10px] uppercase"
                >
                  Hapus
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {deleteUserModal.show && (
          <div className="fixed inset-0 z-[150] flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              onClick={() => setDeleteUserModal({ show: false })}
              className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
            />
            <motion.div
              initial={{ scale: 0.9 }}
              animate={{ scale: 1 }}
              className="relative bg-white rounded-[2.5rem] p-10 shadow-2xl max-w-sm w-full text-center"
            >
              <div className="text-3xl mb-4">⚠️</div>
              <h3 className="text-xl font-black mb-8">Hapus Data Pegawai?</h3>
              <div className="flex gap-3">
                <button
                  onClick={() => setDeleteUserModal({ show: false })}
                  className="flex-1 py-4 font-bold text-slate-400 text-[10px] uppercase"
                >
                  Batal
                </button>
                <button
                  onClick={confirmDeleteUser}
                  className="flex-1 py-4 bg-rose-600 text-white rounded-2xl font-bold text-[10px] uppercase"
                >
                  Hapus Pegawai
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* --- TOAST NOTIFICATION --- */}
      <div className="fixed top-10 right-10 z-[200]">
        <AnimatePresence>
          {message.text && (
            <motion.div
              initial={{ opacity: 0, x: 100 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              className={`p-5 rounded-[2rem] shadow-2xl flex items-center gap-4 border min-w-[300px] bg-white ${message.type === "success" ? "border-emerald-100" : "border-rose-100"}`}
            >
              <div
                className={`w-10 h-10 rounded-xl flex items-center justify-center ${message.type === "success" ? "bg-emerald-50 text-emerald-500" : "bg-rose-50 text-rose-500"}`}
              >
                {message.type === "success" ? "✨" : "⚠️"}
              </div>
              <span className="font-bold text-sm">{message.text}</span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* --- SIDEBAR --- */}
      <aside className="w-72 bg-[#0B192C] text-white flex flex-col shadow-2xl z-10">
        <div className="p-8 border-b border-white/5 text-center">
          <div className="bg-[#FFD700] w-12 h-12 rounded-xl flex items-center justify-center mx-auto mb-4 text-[#0B192C] text-2xl shadow-lg shadow-amber-500/20">
            🏛️
          </div>
          <h1 className="text-lg font-black tracking-widest uppercase">
            Admin Panel
          </h1>
          <p className="text-[10px] text-slate-400 font-bold uppercase mt-1">
            {admin.username || "Super Admin"}
          </p>
        </div>
        <nav className="flex-grow p-6 space-y-3">
          <button
            onClick={() => setActiveMenu("surat")}
            className={`w-full flex items-center gap-4 px-5 py-4 rounded-2xl transition-all ${activeMenu === "surat" ? "bg-[#FFD700] text-[#0B192C] shadow-xl" : "text-slate-400 hover:bg-white/5"}`}
          >
            <span>📩</span>{" "}
            <span className="font-bold text-sm">Manajemen Surat</span>
          </button>
          <button
            onClick={() => setActiveMenu("user")}
            className={`w-full flex items-center gap-4 px-5 py-4 rounded-2xl transition-all ${activeMenu === "user" ? "bg-[#FFD700] text-[#0B192C] shadow-xl" : "text-slate-400 hover:bg-white/5"}`}
          >
            <span>👥</span>{" "}
            <span className="font-bold text-sm">Database Pegawai</span>
          </button>
        </nav>

        <div className="p-6">
          <button
            onClick={() => {
              authService.logout();
              navigate("/login");
            }}
            className="w-full py-4 bg-white/5 text-slate-400 rounded-2xl font-bold text-xs uppercase border border-white/5 hover:text-rose-400"
          >
            Logout
          </button>
        </div>
      </aside>

      {/* --- MAIN CONTENT --- */}
      <main className="flex-1 flex flex-col overflow-hidden relative">
        <header className="bg-white h-20 border-b border-slate-200 flex items-center justify-between px-10">
          <h2 className="text-xl font-black text-[#0B192C] uppercase tracking-widest">
            {activeMenu === "surat"
              ? "📂 Pengajuan Surat"
              : "👥 Database Pegawai"}
          </h2>
          <div className="bg-[#0B192C] px-5 py-2.5 rounded-2xl text-amber-400 font-bold text-xs border border-amber-400/20 uppercase">
            {new Date().toLocaleDateString("id-ID", {
              weekday: "long",
              day: "numeric",
              month: "long",
              year: "numeric",
            })}
          </div>
        </header>

        <div className="p-10 overflow-y-auto bg-[#F8F9FA] flex-1">
          <AnimatePresence mode="wait">
            {activeMenu === "surat" ? (
              <motion.div
                key="surat"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="bg-white rounded-[2.5rem] shadow-xl border border-slate-100 overflow-hidden"
              >
                <div className="overflow-x-auto">
                  <table className="w-full text-left">
                    <thead>
                      <tr className="bg-[#0B192C] text-amber-400 uppercase text-[10px] font-black tracking-[0.2em]">
                        <th className="px-8 py-6">No</th>
                        <th className="px-8 py-6">Nomor Tiket</th>
                        <th className="px-8 py-6">Informasi Pegawai</th>
                        <th className="px-8 py-6">Pangkat/Gol</th>
                        <th className="px-8 py-6">Jabatan / Satker</th>
                        <th className="px-8 py-6 text-center">Status</th>
                        <th className="px-8 py-6 text-center">Aksi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-50">
                      {loading ? (
                        <tr>
                          <td
                            colSpan="7"
                            className="py-20 text-center font-bold text-slate-300 italic uppercase text-xs"
                          >
                            Sinkronisasi Server...
                          </td>
                        </tr>
                      ) : (
                        suratList.map((surat, index) => {
                          const isPending =
                            String(surat.status || "")
                              .toLowerCase()
                              .trim() === "pending";
                          return (
                            <tr
                              key={surat.id}
                              className="hover:bg-slate-50/80 transition-colors"
                            >
                              <td className="px-8 py-6 text-sm font-black text-slate-300">
                                {index + 1}
                              </td>
                              <td className="px-8 py-6 text-sm font-mono text-gray-700">
                                {surat.nomor_tiket}
                              </td>

                              {/* --- KOLOM INFORMASI PEGAWAI DENGAN KEPERLUAN --- */}
                              <td className="px-8 py-6">
                                <div className="font-black text-[#0B192C] text-sm uppercase">
                                  {surat.nama}
                                </div>
                                <div className="text-[10px] font-bold text-blue-500 mb-2">
                                  NIP. {surat.nip}
                                </div>
                                <div className="flex items-start gap-1.5">
                                  <span className="text-[9px] font-black text-slate-400 uppercase mt-0.5">
                                    Ket:
                                  </span>
                                  <p className="text-[10px] text-slate-600 italic leading-relaxed bg-slate-50 px-2 py-1 rounded-lg border border-slate-100 inline-block">
                                    {surat.keperluan || "Tanpa keterangan"}
                                  </p>
                                </div>
                              </td>

                              <td className="px-8 py-6">
                                <span className="text-[10px] font-bold text-slate-600 bg-slate-100 px-2 py-1 rounded">
                                  {surat.pangkat || "-"}
                                </span>
                              </td>
                              <td className="px-8 py-6">
                                <div className="text-[10px] font-black uppercase text-slate-600">
                                  {surat.jabatan}
                                </div>
                                <div className="text-[9px] text-slate-400 font-bold">
                                  {surat.unit_kerja || "Kanwil Kepri"}
                                </div>
                              </td>
                              <td className="px-8 py-6 text-center">
                                <span
                                  className={`px-4 py-2 rounded-xl text-[9px] font-black uppercase tracking-wider border ${getStatusColor(surat.status)}`}
                                >
                                  {surat.status}
                                </span>
                              </td>
                              <td className="px-8 py-6">
                                <div className="flex justify-center items-center gap-2">
                                  {isPending && (
                                    <>
                                      <button
                                        onClick={() => handleApprove(surat.id)}
                                        className="w-10 h-10 flex items-center justify-center bg-white border-2 border-emerald-500 text-emerald-500 rounded-xl hover:bg-emerald-500 hover:text-white transition-all shadow-sm"
                                      >
                                        ✓
                                      </button>
                                      <button
                                        onClick={() => handleReject(surat.id)}
                                        className="w-10 h-10 flex items-center justify-center bg-white border-2 border-rose-500 text-rose-500 rounded-xl hover:bg-rose-500 hover:text-white transition-all shadow-sm"
                                      >
                                        ✕
                                      </button>
                                    </>
                                  )}
                                  {surat.file_surat && (
                                    <button
                                      onClick={() =>
                                        handleDownload(surat.file_surat)
                                      }
                                      className="w-10 h-10 flex items-center justify-center bg-[#0B192C] text-amber-400 rounded-xl border border-amber-400/20 shadow-lg active:scale-90"
                                    >
                                      📄
                                    </button>
                                  )}
                                  <button
                                    onClick={() =>
                                      setDeleteModal({
                                        show: true,
                                        id: surat.id,
                                      })
                                    }
                                    className="w-10 h-10 flex items-center justify-center bg-slate-50 text-slate-300 hover:text-rose-600 rounded-xl transition-all"
                                  >
                                    🗑️
                                  </button>
                                </div>
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>
              </motion.div>
            ) : (
              /* --- DATABASE PEGAWAI --- */

              <motion.div
                key="user"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="bg-white rounded-[2.5rem] shadow-xl border border-slate-100 overflow-hidden"
              >
                {activeMenu === "user" && (
                  <div className="mb-6 flex justify-between items-center">
                    <h3 className="text-xl font-black text-[#0B192C] uppercase tracking-wider">
                      Database Pegawai
                    </h3>
                    <button
                      onClick={() => setShowAddUserModal(true)}
                      className="bg-[#0B192C] text-amber-400 px-6 py-3 rounded-2xl font-bold text-xs uppercase shadow-lg flex items-center gap-2 active:scale-95 transition-all"
                    >
                      <span>➕</span> Tambah Pegawai Hukdis
                    </button>
                  </div>
                )}
                {/* MODAL TAMBAH PEGAWAI */}
                {showAddUserModal && (
                  <div className="fixed inset-0 z-[150] flex items-center justify-center p-4">
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      onClick={() => setShowAddUserModal(false)}
                      className="absolute inset-0 bg-[#050C17]/90 backdrop-blur-sm"
                    />
                    <motion.div
                      initial={{ scale: 0.9, y: 20 }}
                      animate={{ scale: 1, y: 0 }}
                      className="relative bg-white rounded-[2.5rem] p-10 shadow-2xl max-w-lg w-full border border-amber-400/20"
                    >
                      <h3 className="text-xl font-black text-[#0B192C] mb-6 uppercase text-center">
                        Tambah Pegawai Hukdis
                      </h3>
                      <form
                        onSubmit={handleAddUser}
                        className="grid grid-cols-2 gap-4"
                      >
                        <div className="col-span-2">
                          <label className="text-[10px] font-black text-slate-400 uppercase ml-2">
                            Nama Lengkap
                          </label>
                          <input
                            required
                            type="text"
                            className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-5 py-3 font-bold outline-none focus:border-amber-400"
                            onChange={(e) =>
                              setNewUserData({
                                ...newUserData,
                                nama: e.target.value,
                              })
                            }
                          />
                        </div>
                        <div>
                          <label className="text-[10px] font-black text-slate-400 uppercase ml-2">
                            NIP (18 Digit)
                          </label>
                          <input
                            required
                            type="text"
                            maxLength="18"
                            className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-5 py-3 font-bold outline-none focus:border-amber-400"
                            onChange={(e) =>
                              setNewUserData({
                                ...newUserData,
                                nip: e.target.value,
                              })
                            }
                          />
                        </div>
                        <div>
                          <label className="text-[10px] font-black text-slate-400 uppercase ml-2">
                            Pangkat/Gol
                          </label>
                          <input
                            required
                            type="text"
                            className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-5 py-3 font-bold outline-none focus:border-amber-400"
                            onChange={(e) =>
                              setNewUserData({
                                ...newUserData,
                                pangkat: e.target.value,
                              })
                            }
                          />
                        </div>
                        <div className="col-span-2">
                          <label className="text-[10px] font-black text-slate-400 uppercase ml-2">
                            Jabatan
                          </label>
                          <input
                            required
                            type="text"
                            className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-5 py-3 font-bold outline-none focus:border-amber-400"
                            onChange={(e) =>
                              setNewUserData({
                                ...newUserData,
                                jabatan: e.target.value,
                              })
                            }
                          />
                        </div>
                        <div className="flex gap-3 col-span-2 mt-4">
                          <button
                            type="button"
                            onClick={() => setShowAddUserModal(false)}
                            className="flex-1 py-4 font-bold text-slate-400 uppercase text-[10px]"
                          >
                            Batal
                          </button>
                          <button
                            type="submit"
                            className="flex-1 py-4 bg-[#0B192C] text-amber-400 rounded-2xl font-bold shadow-lg uppercase text-[10px]"
                          >
                            Simpan Data
                          </button>
                        </div>
                      </form>
                    </motion.div>
                  </div>
                )}
                <div className="overflow-x-auto">
                  <table className="w-full text-left">
                    <thead>
                      <tr className="bg-[#0B192C] text-amber-400 uppercase text-[10px] font-black tracking-[0.2em]">
                        <th className="px-8 py-6">No</th>
                        <th className="px-8 py-6">Informasi Pegawai</th>
                        <th className="px-8 py-6">Pangkat/Gol</th>
                        <th className="px-8 py-6 text-center">
                          Status Hukdis
                        </th>{" "}
                        <th className="px-8 py-6 text-center">Aksi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-50">
                      {loading ? (
                        <tr>
                          <td
                            colSpan="5"
                            className="py-20 text-center font-bold text-slate-300 italic uppercase text-xs"
                          >
                            Sinkronisasi...
                          </td>
                        </tr>
                      ) : (
                        userList.map((user, index) => (
                          <tr
                            key={user.id}
                            className="hover:bg-slate-50/80 transition-colors"
                          >
                            <td className="px-8 py-6 text-sm font-black text-slate-300">
                              {index + 1}
                            </td>
                            <td className="px-8 py-6">
                              <div className="font-black text-[#0B192C] text-sm uppercase">
                                {user.nama}
                              </div>
                              <div className="text-[10px] font-bold text-blue-500">
                                NIP. {user.nip}
                              </div>
                            </td>
                            <td className="px-8 py-6">
                              <span className="text-[10px] font-bold text-slate-600 bg-slate-100 px-2 py-1 rounded">
                                {user.pangkat || "-"}
                              </span>
                            </td>

                            {/* --- KOLOM STATUS HUKDIS --- */}
                            <td className="px-8 py-6 text-center">
                              <span
                                className={`px-3 py-1 rounded-full text-[9px] font-black uppercase border ${
                                  user.is_hukuman_disiplin
                                    ? "bg-rose-50 text-rose-600 border-rose-100"
                                    : "bg-emerald-50 text-emerald-600 border-emerald-100"
                                }`}
                              >
                                {user.is_hukuman_disiplin
                                  ? "🚫 Sedang Hukdis"
                                  : "✅ Tidak Hukdis"}
                              </span>
                            </td>

                            <td className="px-8 py-6">
                              <div className="flex justify-center items-center gap-2">
                                {/* TOMBOL TOGGLE HUKDIS */}
                                <button
                                  onClick={() =>
                                    handleToggleHukdis(
                                      user.id,
                                      user.is_hukuman_disiplin,
                                    )
                                  }
                                  className={`px-3 py-1.5 rounded-xl font-bold text-[9px] uppercase transition-all ${
                                    user.is_hukuman_disiplin
                                      ? "bg-emerald-500 text-white shadow-md"
                                      : "bg-[#0B192C] text-amber-400 border border-amber-400/20"
                                  }`}
                                >
                                  {user.is_hukuman_disiplin
                                    ? "Pulihkan"
                                    : "Set Hukdis"}
                                </button>

                                <button
                                  onClick={() =>
                                    setDeleteUserModal({
                                      show: true,
                                      id: user.id,
                                    })
                                  }
                                  className="w-8 h-8 flex items-center justify-center bg-rose-50 text-rose-500 rounded-xl"
                                >
                                  🗑️
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
}
