import axios from "axios";

const API = axios.create({
    baseURL: "http://localhost:4444/api"
});


/* =========================================
   AUTHORIZATION INTERCEPTOR
========================================= */

API.interceptors.request.use(
    (config) => {

        const token = localStorage.getItem("token");

        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }

        return config;

    },
    (error) => {
        return Promise.reject(error);
    }
);


/* =========================================
   GET STAFF DASHBOARD
========================================= */

export const getStaffDashboard = async () => {

    const response = await API.get("/dashboard/staff");

    return response.data;

};