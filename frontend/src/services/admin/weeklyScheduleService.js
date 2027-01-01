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

// Add Weekly Schedule
export const addWeeklySchedule = async (scheduleData) => {
    const response = await API.post(
        "/schedule/weekly/add",
        scheduleData
    );

    return response.data;
};

// Get All Weekly Schedules
export const getAllWeeklySchedules = async () => {
    const response = await API.get("/schedule/weekly/all");

    return response.data;
};

// Get Weekly Schedule By ID
export const getWeeklyScheduleById = async (weeklyScheduleId) => {
    const response = await API.get(
        `/schedule/weekly/${weeklyScheduleId}`
    );

    return response.data;
};

// Update Weekly Schedule
export const updateWeeklySchedule = async (weeklyScheduleId, scheduleData) => {
    const response = await API.put(
        `/schedule/weekly/${weeklyScheduleId}`,
        scheduleData
    );

    return response.data;
};

// Delete Weekly Schedule
export const deleteWeeklySchedule = async (weeklyScheduleId) => {
    const response = await API.delete(
        `/schedule/weekly/${weeklyScheduleId}`
    );

    return response.data;
};