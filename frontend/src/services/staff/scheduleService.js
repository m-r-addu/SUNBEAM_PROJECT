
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


/* =========================================
   GET MY SCHEDULES - STAFF
   GET /api/schedule/my
========================================= */

export const getMySchedules = async () => {
    const response = await API.get("/schedule/my");
    return response.data;
};


/* =========================================
   GET SINGLE SCHEDULE
   GET /api/schedule/:scheduleId
========================================= */

export const getScheduleById = async (scheduleId) => {
    const response = await API.get(`/schedule/${scheduleId}`);
    return response.data;
};
