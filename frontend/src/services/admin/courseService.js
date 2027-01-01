
import axios from "axios";

const API_URL = "http://localhost:4444/api/course";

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
// GET ALL COURSES
// ========================================

export const getAllCourses = async () => {

    const data = await request(`${API_URL}/all`);

    return data.courses || [];
};


// ========================================
// GET COURSE BY ID
// ========================================

export const getCourseById = async (courseId) => {

    const data = await request(
        `${API_URL}/${courseId}`
    );

    return data.course;
};


// ========================================
// ADD NEW COURSE
// ========================================

export const addCourse = async (courseData) => {

    return await request(`${API_URL}/add`, {

        method: "POST",

        data: courseData

    });
};


// ========================================
// UPDATE COURSE
// ========================================

export const updateCourse = async (courseId, courseData) => {

    return await request(`${API_URL}/${courseId}`, {

        method: "PUT",

        data: courseData

    });
};


// ========================================
// DELETE COURSE
// ========================================

export const deleteCourse = async (courseId) => {

    return await request(`${API_URL}/${courseId}`, {

        method: "DELETE"

    });
};
