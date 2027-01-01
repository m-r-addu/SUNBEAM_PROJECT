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


/* GET ALL STAFF */

export const getAllStaff = async () => {
    const response = await API.get("/staff/all");
    return response.data;
};


/* GET SINGLE STAFF */

export const getStaffById = async (staffId) => {
    const response = await API.get(`/staff/${staffId}`);
    return response.data;
};


/* ADD STAFF */

export const addStaff = async (staffData) => {
    const response = await API.post("/staff/add", staffData);
    return response.data;
};


/* UPDATE STAFF */

export const updateStaff = async (staffId, staffData) => {
    const response = await API.put(
        `/staff/update/${staffId}`,
        staffData
    );

    return response.data;
};


/* DEACTIVATE STAFF */

export const deactivateStaff = async (staffId) => {
    const response = await API.put(
        `/staff/deactivate/${staffId}`
    );

    return response.data;
};


/* ACTIVATE STAFF */

export const activateStaff = async (staffId) => {
    const response = await API.put(
        `/staff/activate/${staffId}`
    );

    return response.data;
};