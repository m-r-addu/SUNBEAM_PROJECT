
import axios from "axios";

const API = axios.create({
    baseURL: "http://localhost:4444/api"
});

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

export const getMyTeachingLogs = async () => {
    const response = await API.get("/logs/my");
    return response.data;
};

export const addTeachingLog = async (logData) => {
    const response = await API.post("/logs/add", logData);
    return response.data;
};

export const uploadTeachingLogAttachments = async (logId, files) => {
    const formData = new FormData();

    Array.from(files).forEach((file) => {
        formData.append("attachments", file);
    });

    const response = await API.post(
        `/logs/${logId}/attachments`,
        formData
    );

    return response.data;
};

export const downloadTeachingLogAttachment = async (
    logId,
    attachmentId
) => {
    const response = await API.get(
        `/logs/${logId}/attachments/${attachmentId}`,
        { responseType: "blob" }
    );

    return response.data;
};


export const updateTeachingLog = async (logId, data) => {
    const response = await API.put(`/logs/${logId}`, data);
    return response.data;
};