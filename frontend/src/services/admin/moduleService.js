
import axios from "axios";

const API_URL = "http://localhost:4444/api/module";

// ========================================
// COMMON API REQUEST
// ========================================

const request = async (url, options = {}) => {

    const response = await axios({
        url,
        method: options.method || "GET",

        headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
            ...options.headers
        },

        data: options.data
    });

    return response.data;
};


// ========================================
// GET MODULES BY COURSE ID
// ========================================

export const getModulesByCourse = async (courseId) => {

    const data = await request(
        `${API_URL}/course/${courseId}`
    );

    return data.modules || [];
};


// ========================================
// GET MODULE BY ID
// ========================================

export const getModuleById = async (moduleId) => {

    const data = await request(
        `${API_URL}/${moduleId}`
    );

    return data.module;
};


// ========================================
// ADD NEW MODULE
// ========================================

export const addModule = async (moduleData) => {

    return await request(`${API_URL}/add`, {

        method: "POST",

        data: moduleData

    });
};


// ========================================
// UPDATE MODULE
// ========================================

export const updateModule = async (moduleId, moduleData) => {

    return await request(`${API_URL}/${moduleId}`, {

        method: "PUT",

        data: moduleData

    });
};


// ========================================
// DELETE MODULE
// ========================================

export const deleteModule = async (moduleId) => {

    return await request(`${API_URL}/${moduleId}`, {

        method: "DELETE"

    });
};
