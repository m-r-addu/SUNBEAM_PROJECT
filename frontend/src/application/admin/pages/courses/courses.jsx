import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Sidebar from "../../components/sidebar/sidebar";
import { BookOpenText } from "lucide-react";
import Decoration from "../../../../commoncomponents/footerdecoration/footerdecoration";

import {
    getAllCourses,
    getCourseById,
    addCourse,
    updateCourse,
    deleteCourse
} from "../../../../services/admin/courseService";
import {
    BookOpen,
    Plus,
    Search,
    Pencil,
    Trash2,
    Eye,
    X,
    Clock,
    CalendarDays,
    CheckCircle2,
    Layers,
    AlertCircle
} from "lucide-react";

import "./courses.css";

const API_URL = "http://localhost:4444/api/course";

const initialForm = {
    courseName: "",
    description: "",
    startDate: "",
    endDate: "",
    totalPlannedHours: "",
    status: "upcoming"
};

export default function Courses() {

    const navigate = useNavigate();

    const [courses, setCourses] = useState([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("all");

    const [modal, setModal] = useState(null);
    const [selectedCourse, setSelectedCourse] = useState(null);
    const [form, setForm] = useState(initialForm);

    const [message, setMessage] = useState(null);

    /* ================= AUTH HEADERS ================= */

    const getHeaders = () => ({
        "Content-Type": "application/json",
        Authorization: `Bearer ${localStorage.getItem("token")}`
    });

    /* ================= API REQUEST ================= */

    const request = async (url, options = {}) => {

        const response = await fetch(url, {
            ...options,
            headers: getHeaders()
        });

        const data = await response.json();

        if (!response.ok || data.success === false) {
            throw new Error(
                data.message || "Something went wrong"
            );
        }

        return data;
    };

    /* ================= GET ALL COURSES ================= */

    const fetchCourses = async () => {

        try {

            setLoading(true);

            const data = await getAllCourses();

            setCourses(data);

        } catch (error) {

            showMessage("error", error.message);

        } finally {

            setLoading(false);
        }
    };

    useEffect(() => {

        if (!localStorage.getItem("token")) {
            navigate("/login", { replace: true });
            return;
        }

        fetchCourses();

    }, [navigate]);

    /* ================= NOTIFICATION ================= */

    const showMessage = (type, text) => {

        setMessage({ type, text });
    };

    // Automatically remove notification after 3.5 seconds

    useEffect(() => {

        if (!message) return;

        const timer = setTimeout(() => {
            setMessage(null);
        }, 3500);

        return () => clearTimeout(timer);

    }, [message]);

    /* ================= ADD COURSE ================= */

    const openAdd = () => {

        setForm(initialForm);
        setSelectedCourse(null);
        setModal("add");
    };

    /* ================= VIEW COURSE ================= */

    const viewCourse = async (courseId) => {

        try {

            setLoading(true);

            const data = await getCourseById(courseId);

            setSelectedCourse(data);
            setModal("view");

        } catch (error) {

            showMessage("error", error.message);

        } finally {

            setLoading(false);
        }
    };

    /* ================= EDIT COURSE ================= */

    const openEdit = (course) => {

        setSelectedCourse(course);

        setForm({
            courseName: course.course_name || "",
            description: course.description || "",
            startDate: course.start_date?.slice(0, 10) || "",
            endDate: course.end_date?.slice(0, 10) || "",
            totalPlannedHours: course.total_planned_hours || "",
            status: course.status || "upcoming"
        });

        setModal("edit");
    };

    /* ================= INPUT CHANGE ================= */

    const handleChange = (event) => {

        const { name, value } = event.target;

        setForm(previous => ({
            ...previous,
            [name]: value
        }));
    };

    /* ================= CREATE / UPDATE ================= */

    const handleSubmit = async (event) => {

        event.preventDefault();

        // Validate dates

        if (form.endDate < form.startDate) {

            setModal(null);
            setForm(initialForm);

            showMessage(
                "error",
                "End date cannot be before start date"
            );

            return;
        }

        // Validate planned hours

        if (Number(form.totalPlannedHours) <= 0) {

            setModal(null);
            setForm(initialForm);

            showMessage(
                "error",
                "Planned hours must be greater than zero"
            );

            return;
        }

        try {

            setSaving(true);

            const isEditing = modal === "edit";

            const courseData = {
                course_name: form.courseName,
                description: form.description,
                start_date: form.startDate,
                end_date: form.endDate,
                total_planned_hours: Number(form.totalPlannedHours),
                status: form.status
            };

            const data = isEditing

                ? await updateCourse(
                    selectedCourse.course_id,
                    courseData
                )

                : await addCourse(courseData);

            // Close modal after successful operation

            setModal(null);
            setForm(initialForm);

            await fetchCourses();

            // Show success notification

            showMessage(
                "success",
                data.message || (
                    isEditing
                        ? "Course updated successfully"
                        : "Course created successfully"
                )
            );

        } catch (error) {

            // Close modal even if operation fails

            setModal(null);
            setForm(initialForm);

            // Show error notification

            showMessage("error", error.message);

        } finally {

            setSaving(false);
        }
    };

    /* ================= DELETE COURSE ================= */

    const openDelete = (course) => {

        setSelectedCourse(course);
        setModal("delete");
    };

    const handleDelete = async () => {

        try {

            setSaving(true);

            const data = await deleteCourse(
                selectedCourse.course_id
            );

            setModal(null);

            await fetchCourses();

            showMessage(
                "success",
                data.message || "Course deleted successfully"
            );

        } catch (error) {

            showMessage("error", error.message);

        } finally {

            setSaving(false);
        }
    };

    /* ================= FILTER COURSES ================= */

    const filteredCourses = courses.filter(course => {

        const matchesSearch = (
            course.course_name || ""
        ).toLowerCase().includes(
            search.toLowerCase()
        );

        const matchesStatus =
            statusFilter === "all" ||
            course.status === statusFilter;

        return matchesSearch && matchesStatus;
    });

    /* ================= STATISTICS ================= */

    const totalCourses = courses.length;

    const upcomingCourses = courses.filter(
        course => course.status === "upcoming"
    ).length;

    const ongoingCourses = courses.filter(
        course => course.status === "ongoing"
    ).length;

    const completedCourses = courses.filter(
        course => course.status === "completed"
    ).length;

    /* ================= FORMAT DATE ================= */

    const formatDate = (date) => {

        if (!date) return "—";

        return new Date(date).toLocaleDateString(
            "en-IN",
            {
                day: "numeric",
                month: "short",
                year: "numeric"
            }
        );
    };

    /* ================= CLOSE MODAL ================= */

    const closeModal = () => {

        if (!saving) {
            setModal(null);
        }
    };

    return (

        <div className="admin-courses-layout">

            <Sidebar />

            <div className="admin-courses-right">

                <main className="ch-courses">

                    {/* Dashboard-style background decoration */}

                    <svg
                        className="admin-courses-wave"
                        viewBox="0 0 1200 420"
                        preserveAspectRatio="none"
                        aria-hidden="true"
                    >
                        <path
                            d="M1200 0 H800 C690 10 640 80 520 105 C390 135 290 90 180 140 C100 175 45 225 0 250 V0 Z"
                            fill="#eae5ff"
                        />
                        <path
                            d="M1200 0 H930 C830 15 765 85 640 105 C520 125 435 115 340 145 C250 175 180 220 120 260 C260 180 340 180 460 175 C650 170 750 95 880 70 C1000 45 1090 60 1200 35 Z"
                            fill="#eae5ff"
                        />
                    </svg>

                    {/* ================= HEADER ================= */}

                    <div className="ch-courses-header">

                        <div>

                            <h1 className="ch-courses-gradient-text">

                                <div className="ch-courses-title-icon">
                                    <BookOpenText
                                        size={26}
                                        strokeWidth={2.8}
                                    />
                                </div>

                                <span>Courses</span>

                            </h1>

                        </div>

                        <button
                            className="ch-courses-primary-btn"
                            onClick={openAdd}
                        >
                            <Plus size={19} />
                            Add Course
                        </button>

                    </div>

                    {/* ================= STATISTICS ================= */}

                    <div className="ch-courses-stats">

                        <div className="ch-course-stat-card">

                            <div className="ch-course-stat-icon purple">
                                <BookOpen size={24} />
                            </div>

                            <div>
                                <span>Total Courses</span>
                                <h2>{totalCourses}</h2>
                            </div>

                        </div>

                        <div className="ch-course-stat-card">

                            <div className="ch-course-stat-icon blue">
                                <CalendarDays size={24} />
                            </div>

                            <div>
                                <span>Upcoming</span>
                                <h2>{upcomingCourses}</h2>
                            </div>

                        </div>

                        <div className="ch-course-stat-card">

                            <div className="ch-course-stat-icon orange">
                                <Clock size={24} />
                            </div>

                            <div>
                                <span>Ongoing</span>
                                <h2>{ongoingCourses}</h2>
                            </div>

                        </div>

                        <div className="ch-course-stat-card">

                            <div className="ch-course-stat-icon green">
                                <CheckCircle2 size={24} />
                            </div>

                            <div>
                                <span>Completed</span>
                                <h2>{completedCourses}</h2>
                            </div>

                        </div>

                    </div>

                    {/* ================= COURSES PANEL ================= */}

                    <div className="ch-courses-panel">

                        <div className="ch-courses-panel-header">

                            <div>

                                <h2>All Courses</h2>

                                <p>
                                    View and manage your course list.
                                </p>

                            </div>

                            <span className="ch-courses-count">
                                <Layers size={16} />
                                {filteredCourses.length} Courses
                            </span>

                        </div>

                        {/* ================= FILTERS ================= */}

                        <div className="ch-courses-filters">

                            <div className="ch-courses-search">

                                <Search size={20} />

                                <input
                                    type="text"
                                    placeholder="Search courses..."
                                    value={search}
                                    onChange={event =>
                                        setSearch(event.target.value)
                                    }
                                />

                            </div>

                            <select
                                value={statusFilter}
                                onChange={event =>
                                    setStatusFilter(event.target.value)
                                }
                            >

                                <option value="all">All Status</option>
                                <option value="upcoming">Upcoming</option>
                                <option value="ongoing">Ongoing</option>
                                <option value="completed">Completed</option>

                            </select>

                        </div>

                        {/* ================= TABLE ================= */}

                        <div className="ch-courses-table-wrapper">

                            <table className="ch-courses-table">

                                <thead>

                                    <tr>
                                        <th>Course</th>
                                        <th>Start Date</th>
                                        <th>End Date</th>
                                        <th>Planned Hours</th>
                                        <th>Status</th>
                                        <th>Actions</th>
                                    </tr>

                                </thead>

                                <tbody>

                                    {loading ? (

                                        <tr>
                                            <td colSpan="6">
                                                <div className="ch-courses-empty">
                                                    <div className="ch-courses-spinner" />
                                                    <p>Loading courses...</p>
                                                </div>
                                            </td>
                                        </tr>

                                    ) : filteredCourses.length === 0 ? (

                                        <tr>
                                            <td colSpan="6">

                                                <div className="ch-courses-empty">

                                                    <BookOpen size={42} />

                                                    <h3>No courses found</h3>

                                                    <p>
                                                        Try changing your search
                                                        or add a new course.
                                                    </p>

                                                </div>

                                            </td>
                                        </tr>

                                    ) : (

                                        filteredCourses.map(course => (

                                            <tr key={course.course_id}>

                                                <td>

                                                    <div className="ch-course-name">

                                                        <div className="ch-course-avatar">
                                                            <BookOpen size={20} />
                                                        </div>

                                                        <div>

                                                            <strong>
                                                                {course.course_name}
                                                            </strong>

                                                            <small>
                                                                {course.description ||
                                                                    "No description"}
                                                            </small>

                                                        </div>

                                                    </div>

                                                </td>

                                                <td>
                                                    {formatDate(course.start_date)}
                                                </td>

                                                <td>
                                                    {formatDate(course.end_date)}
                                                </td>

                                                <td>
                                                    {course.total_planned_hours} hrs
                                                </td>

                                                <td>

                                                    <span
                                                        className={
                                                            `ch-course-status ${course.status}`
                                                        }
                                                    >
                                                        {course.status}
                                                    </span>

                                                </td>

                                                <td>

                                                    <div className="ch-course-actions">

                                                        <button
                                                            title="View Course"
                                                            onClick={() =>
                                                                viewCourse(
                                                                    course.course_id
                                                                )
                                                            }
                                                        >
                                                            <Eye size={18} />
                                                        </button>

                                                        <button
                                                            title="Edit Course"
                                                            onClick={() =>
                                                                openEdit(course)
                                                            }
                                                        >
                                                            <Pencil size={17} />
                                                        </button>

                                                        <button
                                                            className="delete"
                                                            title="Delete Course"
                                                            onClick={() =>
                                                                openDelete(course)
                                                            }
                                                        >
                                                            <Trash2 size={18} />
                                                        </button>

                                                    </div>

                                                </td>

                                            </tr>

                                        ))

                                    )}

                                </tbody>

                            </table>

                        </div>

                    </div>

                    {/* ================= MODAL ================= */}

                    {modal && (

                        <div
                            className="ch-course-modal-overlay"
                            onClick={closeModal}
                        >

                            <div
                                className="ch-course-modal"
                                onClick={event =>
                                    event.stopPropagation()
                                }
                            >

                                <div className="ch-course-modal-header">

                                    <h2>

                                        {modal === "add" && "Add New Course"}
                                        {modal === "edit" && "Edit Course"}
                                        {modal === "view" && "Course Details"}
                                        {modal === "delete" && "Delete Course"}

                                    </h2>

                                    <button
                                        className="ch-course-close-btn"
                                        onClick={closeModal}
                                        aria-label="Close"
                                    >
                                        <X size={22} />
                                    </button>

                                </div>

                                {/* ================= ADD / EDIT FORM ================= */}

                                {(modal === "add" || modal === "edit") && (

                                    <form
                                        className="ch-course-form"
                                        onSubmit={handleSubmit}
                                    >

                                        <div className="ch-course-field">

                                            <label>Course Name</label>

                                            <input
                                                name="courseName"
                                                value={form.courseName}
                                                onChange={handleChange}
                                                placeholder="Enter course name"
                                                required
                                            />

                                        </div>

                                        <div className="ch-course-field">

                                            <label>Description</label>

                                            <textarea
                                                name="description"
                                                value={form.description}
                                                onChange={handleChange}
                                                placeholder="Enter course description"
                                                rows="4"
                                                required
                                            />

                                        </div>

                                        <div className="ch-course-form-grid">

                                            <div className="ch-course-field">

                                                <label>Start Date</label>

                                                <input
                                                    type="date"
                                                    name="startDate"
                                                    value={form.startDate}
                                                    onChange={handleChange}
                                                    required
                                                />

                                            </div>

                                            <div className="ch-course-field">

                                                <label>End Date</label>

                                                <input
                                                    type="date"
                                                    name="endDate"
                                                    value={form.endDate}
                                                    onChange={handleChange}
                                                    required
                                                />

                                            </div>

                                        </div>

                                        <div className="ch-course-form-grid">

                                            <div className="ch-course-field">

                                                <label>Total Planned Hours</label>

                                                <input
                                                    type="number"
                                                    name="totalPlannedHours"
                                                    value={form.totalPlannedHours}
                                                    onChange={handleChange}
                                                    placeholder="120"
                                                    min="1"
                                                    step="1"
                                                    required
                                                />

                                            </div>

                                            <div className="ch-course-field">

                                                <label>Status</label>

                                                <select
                                                    name="status"
                                                    value={form.status}
                                                    onChange={handleChange}
                                                >

                                                    <option value="upcoming">
                                                        Upcoming
                                                    </option>

                                                    <option value="ongoing">
                                                        Ongoing
                                                    </option>

                                                    <option value="completed">
                                                        Completed
                                                    </option>

                                                </select>

                                            </div>

                                        </div>

                                        <div className="ch-course-modal-footer">

                                            <button
                                                type="button"
                                                className="ch-course-secondary-btn"
                                                onClick={closeModal}
                                            >
                                                Cancel
                                            </button>

                                            <button
                                                type="submit"
                                                className="ch-courses-primary-btn"
                                                disabled={saving}
                                            >

                                                {saving
                                                    ? "Saving..."
                                                    : modal === "add"
                                                        ? "Create Course"
                                                        : "Update Course"
                                                }

                                            </button>

                                        </div>

                                    </form>

                                )}

                                {/* ================= VIEW DETAILS ================= */}

                                {modal === "view" && selectedCourse && (

                                    <div className="ch-course-details">

                                        <div className="ch-course-details-title">

                                            <div className="ch-course-avatar large">
                                                <BookOpen size={30} />
                                            </div>

                                            <div>

                                                <h3>
                                                    {selectedCourse.course_name}
                                                </h3>

                                                <span
                                                    className={
                                                        `ch-course-status ${selectedCourse.status}`
                                                    }
                                                >
                                                    {selectedCourse.status}
                                                </span>

                                            </div>

                                        </div>

                                        <div className="ch-course-description">

                                            <h4>Description</h4>

                                            <p>
                                                {selectedCourse.description ||
                                                    "No description available"}
                                            </p>

                                        </div>

                                        <div className="ch-course-details-grid">

                                            <div>

                                                <span>Course ID</span>

                                                <strong>
                                                    #{selectedCourse.course_id}
                                                </strong>

                                            </div>

                                            <div>

                                                <span>Planned Hours</span>

                                                <strong>
                                                    {selectedCourse.total_planned_hours}
                                                    {" "}hrs
                                                </strong>

                                            </div>

                                            <div>

                                                <span>Start Date</span>

                                                <strong>
                                                    {formatDate(
                                                        selectedCourse.start_date
                                                    )}
                                                </strong>

                                            </div>

                                            <div>

                                                <span>End Date</span>

                                                <strong>
                                                    {formatDate(
                                                        selectedCourse.end_date
                                                    )}
                                                </strong>

                                            </div>

                                        </div>

                                        <div className="ch-course-modal-footer">

                                            <button
                                                className="ch-course-secondary-btn"
                                                onClick={closeModal}
                                            >
                                                Close
                                            </button>

                                            <button
                                                className="ch-courses-primary-btn"
                                                onClick={() =>
                                                    openEdit(selectedCourse)
                                                }
                                            >
                                                <Pencil size={17} />
                                                Edit Course
                                            </button>

                                        </div>

                                    </div>

                                )}

                                {/* ================= DELETE CONFIRMATION ================= */}

                                {modal === "delete" && selectedCourse && (

                                    <div className="ch-course-delete-content">

                                        <div className="ch-course-delete-icon">
                                            <Trash2 size={30} />
                                        </div>

                                        <h3>Are you sure?</h3>

                                        <p>

                                            You are about to delete

                                            <strong>
                                                {" "}
                                                {selectedCourse.course_name}
                                            </strong>.

                                            This action cannot be undone.

                                        </p>

                                        <div className="ch-course-modal-footer">

                                            <button
                                                className="ch-course-secondary-btn"
                                                onClick={closeModal}
                                            >
                                                Cancel
                                            </button>

                                            <button
                                                className="ch-course-danger-btn"
                                                onClick={handleDelete}
                                                disabled={saving}
                                            >

                                                <Trash2 size={18} />

                                                {saving
                                                    ? "Deleting..."
                                                    : "Delete Course"
                                                }

                                            </button>

                                        </div>

                                    </div>

                                )}

                            </div>

                        </div>

                    )}

                    {/* ================= BOTTOM TOAST NOTIFICATION ================= */}

                    {message && (

                        <div
                            className={`ch-courses-toast ${message.type}`}
                            role="alert"
                            aria-live="assertive"
                        >

                            <div className="ch-courses-toast-icon">

                                {message.type === "success"
                                    ? <CheckCircle2 size={21} />
                                    : <AlertCircle size={21} />
                                }

                            </div>

                            <span className="ch-courses-toast-text">
                                {message.text}
                            </span>

                            <button
                                className="ch-courses-toast-close"
                                onClick={() => setMessage(null)}
                                aria-label="Close notification"
                            >
                                <X size={18} />
                            </button>

                        </div>

                    )}

                </main>

                <Decoration/>

            </div>

        </div>

    );

}
