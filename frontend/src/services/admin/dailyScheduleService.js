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


/* ADD SINGLE DAILY SCHEDULE */

export const addSchedule = async (scheduleData) => {
    const response = await API.post(
        "/schedule/add",
        scheduleData
    );

    return response.data;
};


/* GET ALL DAILY SCHEDULES */

export const getAllSchedules = async () => {
    const response = await API.get("/schedule/all");

    return response.data;
};


/* GET SINGLE DAILY SCHEDULE */

export const getScheduleById = async (scheduleId) => {
    const response = await API.get(
        `/schedule/${scheduleId}`
    );

    return response.data;
};


/* UPDATE SINGLE DAILY SCHEDULE */

export const updateSchedule = async (scheduleId, scheduleData) => {
    const response = await API.put(
        `/schedule/${scheduleId}`,
        scheduleData
    );

    return response.data;
};


/* DELETE SINGLE DAILY SCHEDULE */

export const deleteSchedule = async (scheduleId) => {
    const response = await API.delete(
        `/schedule/${scheduleId}`
    );

    return response.data;
};