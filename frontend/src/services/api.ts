import axios from "axios"

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3001"

const api = axios.create({
  baseURL: API_URL,
  headers: {
    "Content-Type": "application/json",
  },
})

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token")
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem("token")
      localStorage.removeItem("user")
      window.location.href = "/login"
    }
    return Promise.reject(error)
  },
)

export const authAPI = {
  register: (email: string, password: string) => api.post("/auth/register", { email, password }),
  login: (email: string, password: string) => api.post("/auth/login", { email, password }),
}

export const characterAPI = {
  create: (data: any) => api.post("/characters", data),
  list: () => api.get("/characters"),
  get: (id: string) => api.get(`/characters/${id}`),
}

export const storyAPI = {
  create: (data: any) => api.post("/stories", data),
  list: () => api.get("/stories"),
  get: (id: string) => api.get(`/stories/${id}`),
  getPages: (id: string) => api.get(`/stories/${id}/pages`),
  acceptPage: (id: string, pageNumber: number, choice?: string) =>
    api.post(`/stories/${id}/accept-page`, { pageNumber, choice }),
  rewritePage: (id: string, pageNumber: number) => api.post(`/stories/${id}/rewrite-page`, { pageNumber }),
}

export const analyticsAPI = {
  get: () => api.get("/analytics"),
  getGlobal: () => api.get("/analytics/global"),
}

export default api
