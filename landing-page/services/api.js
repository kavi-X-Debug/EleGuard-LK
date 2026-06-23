import axios from "axios";
const BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080/api/v1";
const api = axios.create({
    baseURL: BASE_URL,
    timeout: 10000,
    headers: {
        "Content-Type": "application/json",
    },
});
// Request interceptor — attach JWT token
api.interceptors.request.use((config) => {
    const token = localStorage.getItem("access_token");
    if (token && config.headers) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
}, (error) => Promise.reject(error));
// Response interceptor — handle 401
api.interceptors.response.use((response) => response, (error) => {
    if (error.response?.status === 401) {
        localStorage.removeItem("access_token");
        localStorage.removeItem("user");
        localStorage.removeItem("role");
        // Also clear cookies so middleware doesn't redirect to wrong dashboard
        document.cookie = "access_token=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;";
        document.cookie = "role=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;";
        if (typeof window !== "undefined") {
            window.location.href = "/login";
        }
    }
    return Promise.reject(error);
});
// Auth
export const loginUser = (credentials) => 
// Backend expects a GET with a body (legacy) — use request to allow a body on GET
api.request({ url: "/auth/login", method: "GET", data: credentials });
export const registerUser = (data) => api.post("/auth/register", data);
// Sensor data
export const getActiveSensors = () => api.get("/sensors/active");
export const getSensorHistory = (params) => api.get("/sensors/history", { params });
// AI Prediction
export const getPrediction = (data) => api.post("/prediction", data);
// Farm Info
export const submitFarmInfo = (data) => api.post("/user/farm-info", data);
export const getFarmInfo = () => api.get("/user/farm-info");
export const updateFarmInfo = (data) => api.put("/user/farm-info", data);
// Mock data for development (when backend unavailable)
export const mockSensorData = () => ({
    data: {
        activeSensors: [],
    },
});
export const mockPrediction = (data) => ({
    data: {
        threat: Math.random() > 0.4,
        probability: Math.floor(Math.random() * 60) + 30,
        message: "Prediction based on historical movement patterns",
    },
});
export const mockHistory = () => ({
    data: {
        items: [
            {
                id: 1,
                sensorId: "S1",
                status: "HIGH",
                timestamp: "2026-05-16T14:23:00",
                duration: "12 min",
            },
            {
                id: 2,
                sensorId: "S2",
                status: "MEDIUM",
                timestamp: "2026-05-16T13:10:00",
                duration: "8 min",
            },
            {
                id: 3,
                sensorId: "S15",
                status: "HIGH",
                timestamp: "2026-05-15T20:45:00",
                duration: "25 min",
            },
            {
                id: 4,
                sensorId: "S16",
                status: "LOW",
                timestamp: "2026-05-15T19:30:00",
                duration: "5 min",
            },
            {
                id: 5,
                sensorId: "S8",
                status: "CRITICAL",
                timestamp: "2026-05-14T22:15:00",
                duration: "35 min",
            },
            {
                id: 6,
                sensorId: "S9",
                status: "MEDIUM",
                timestamp: "2026-05-14T21:00:00",
                duration: "18 min",
            },
            {
                id: 7,
                sensorId: "S3",
                status: "LOW",
                timestamp: "2026-05-13T16:30:00",
                duration: "3 min",
            },
            {
                id: 8,
                sensorId: "S14",
                status: "HIGH",
                timestamp: "2026-05-12T23:50:00",
                duration: "42 min",
            },
        ],
        total: 8,
        page: 1,
        perPage: 10,
    },
});
export default api;
