
import axios from "axios";

const API_URL = "http://localhost:4444/api";

// ========================================
// GET ADMIN DASHBOARD STATISTICS
// ========================================

export const getAdminDashboard = async () => {

    const token = localStorage.getItem("token");

    const response = await axios.get(
        `${API_URL}/dashboard/admin`,
        {
            headers: {
                Authorization: `Bearer ${token}`
            }
        }
    );

    return response.data.dashboard;
};


// ========================================
// GET ALL TEACHING LOGS
// ========================================

export const getAllTeachingLogs = async () => {

    const token = localStorage.getItem("token");

    const response = await axios.get(
        `${API_URL}/logs/all`,
        {
            headers: {
                Authorization: `Bearer ${token}`
            }
        }
    );

    const logs = response.data.logs || [];

    return Array.isArray(logs)
        ? [...logs]
            .sort(
                (a, b) =>
                    new Date(b.submitted_at) -
                    new Date(a.submitted_at)
            )
            .slice(0, 4)
        : [];
};
