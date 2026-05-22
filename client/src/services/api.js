import axios from "axios";

const API_BASE_URL = "/api";

const api = axios.create({
  baseURL: API_BASE_URL,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const authService = {
  login: (username, password) =>
    api.post("/auth/login", { username, password }),

  verifyToken: () => api.get("/auth/verify"),

  logout: () => {
    localStorage.removeItem("token");
    localStorage.removeItem("admin");
  },
};

export const suratService = {
  submitRequest: (nama, nip, jabatan, pangkat, unit_kerja, keperluan) =>
    api.post("/surat/submit", {
      nama,
      nip,
      jabatan,
      pangkat,
      unit_kerja,
      keperluan,
    }),

  checkStatus: (nomorTiket) => api.get(`/surat/status/${nomorTiket}`),

  downloadSuratByTicket: (nomorTiket) =>
    api.get(`/surat/download/${nomorTiket}`, { responseType: "blob" }),

  getSuratList: () => api.get("/surat/list"),

  approveSurat: (id, data) => api.patch(`/surat/${id}/approve`, data),

  rejectSurat: (id) => api.patch(`/surat/${id}/reject`),

  deleteSurat: (id) => api.delete(`/surat/${id}`),

  downloadSurat: (filePath) => {
    window.open(filePath, "_blank");
  },
};
export const userService = {
  getUsers: () => api.get("/users"), // Asumsi endpoint backend kamu adalah /api/users
  deleteUser: (id) => api.delete(`/users/${id}`),
  updateHukdisStatus: (id, data) => api.patch(`/users/${id}/hukdis`, data),
  createUser: (data) => api.post("/users", data),
};

export default api;
