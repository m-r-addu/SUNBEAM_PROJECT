import axios from "axios";

const API = axios.create({
    baseURL: "http://localhost:4444/api"
});

// Add JWT token to every request
API.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem("token");

        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }

        return config;
    },
    (error) => Promise.reject(error)
);

// Get All Teaching Logs
export const getAllTeachingLogs = async () => {
    const response = await API.get("/logs/all");
    return response.data;
};

// Get Teaching Log By ID
export const getTeachingLogById = async (logId) => {
    const response = await API.get(`/logs/${logId}`);
    return response.data;
};

// Review Teaching Log
export const reviewTeachingLog = async (logId, reviewData) => {
    const response = await API.put(
        `/logs/${logId}/review`,
        reviewData
    );

    return response.data;
};