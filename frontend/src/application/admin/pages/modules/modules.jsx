
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import Sidebar from "../../components/sidebar/sidebar";
import Decoration from "../../../../commoncomponents/footerdecoration/footerdecoration";

import { getAllCourses } from "../../../../services/admin/courseService";

import {
    getModulesByCourse,
    getModuleById,
    addModule,
    updateModule,
    deleteModule
} from "../../../../services/admin/moduleService";

import {
    Layers,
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
    AlertCircle,
    GraduationCap
} from "lucide-react";

import "./modules.css";


const initialForm = {
    moduleName: "",
    description: "",
    plannedHours: "",
    status: "upcoming"
};


export default function Modules() {

    const navigate = useNavigate();

    /* ================= STATE ================= */

    const [courses, setCourses] = useState([]);
    const [selectedCourseId, setSelectedCourseId] = useState("");

    const [modules, setModules] = useState([]);

    const [loadingCourses, setLoadingCourses] = useState(true);
    const [loadingModules, setLoadingModules] = useState(false);
    const [saving, setSaving] = useState(false);

    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("all");

    const [modal, setModal] = useState(null);
    const [selectedModule, setSelectedModule] = useState(null);

    const [form, setForm] = useState(initialForm);

    const [message, setMessage] = useState(null);


    /* ================= NOTIFICATION ================= */

    const showMessage = (type, text) => {
        setMessage({ type, text });
    };

    useEffect(() => {

        if (!message) return;

        const timer = setTimeout(() => {
            setMessage(null);
        }, 3500);

        return () => clearTimeout(timer);

    }, [message]);


    /* ================= GET ALL COURSES ================= */

    const fetchCourses = async () => {

        try {

            const data = await getAllCourses();

            setCourses(data);

            if (data.length > 0) {
                setSelectedCourseId("all");
            }

        } catch (error) {

            showMessage(
                "error",
                error.response?.data?.message ||
                error.message ||
                "Failed to fetch courses"
            );

        } finally {

            setLoadingCourses(false);
        }
    };


    /* ================= AUTHENTICATION ================= */

    useEffect(() => {

        if (!localStorage.getItem("token")) {

            navigate("/login", { replace: true });
            return;

        }

        fetchCourses();

    }, [navigate]);


    /* ================= GET MODULES BY COURSE ================= */

    const fetchModules = async (courseId) => {

        if (!courseId) {
            setModules([]);
            return;
        }

        try {

            setLoadingModules(true);

            if (courseId === "all") {
                const moduleResults = await Promise.all(
                    courses.map(course =>
                        getModulesByCourse(String(course.course_id))
                    )
                );

                setModules(moduleResults.flatMap(data =>
                    Array.isArray(data) ? data : []
                ));
            } else {
                const data = await getModulesByCourse(courseId);
                setModules(Array.isArray(data) ? data : []);
            }

        } catch (error) {

            setModules([]);

            showMessage(
                "error",
                error.response?.data?.message ||
                error.message ||
                "Failed to fetch modules"
            );

        } finally {

            setLoadingModules(false);
        }
    };


    useEffect(() => {

        if (selectedCourseId) {
            fetchModules(selectedCourseId);
        } else {
            setModules([]);
        }

    }, [selectedCourseId, courses]);


    /* ================= SELECT COURSE ================= */

    const handleCourseChange = (event) => {

        setSelectedCourseId(event.target.value);

        setSearch("");
        setStatusFilter("all");

    };


    const selectedCourse = courses.find(
        course =>
            String(course.course_id) === String(selectedCourseId)
    );


    /* ================= ADD MODULE ================= */

    const openAdd = () => {

        if (!selectedCourseId || selectedCourseId === "all") {

            showMessage("error", "Please select a specific course before adding a module");
            return;

        }

        setForm(initialForm);
        setSelectedModule(null);
        setModal("add");

    };


    /* ================= VIEW MODULE ================= */

    const viewModule = async (moduleId) => {

        try {

            setLoadingModules(true);

            const data = await getModuleById(moduleId);

            setSelectedModule(data);
            setModal("view");

        } catch (error) {

            showMessage(
                "error",
                error.response?.data?.message ||
                error.message ||
                "Failed to fetch module details"
            );

        } finally {

            setLoadingModules(false);
        }
    };


    /* ================= EDIT MODULE ================= */

    const openEdit = (module) => {

        setSelectedModule(module);

        setForm({
            moduleName: module.module_name || "",
            description: module.description || "",
            plannedHours: module.planned_hours ?? "",
            status: module.status || "upcoming"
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


    /* ================= CREATE / UPDATE MODULE ================= */

    const handleSubmit = async (event) => {

        event.preventDefault();

        if (!form.moduleName.trim()) {

            setModal(null);

            showMessage("error", "Module name is required");

            return;
        }

        if (
            !form.plannedHours ||
            Number(form.plannedHours) <= 0
        ) {

            setModal(null);

            showMessage(
                "error",
                "Planned hours must be greater than zero"
            );

            return;
        }

        try {

            setSaving(true);

            const isEditing = modal === "edit";

            const moduleData = {
                module_name: form.moduleName.trim(),
                description: form.description.trim(),
                planned_hours: Number(form.plannedHours),
                status: form.status
            };

            if (!isEditing) {
                moduleData.course_id = Number(selectedCourseId);
            }

            const data = isEditing

                ? await updateModule(
                    selectedModule.module_id,
                    moduleData
                )

                : await addModule(moduleData);


            // Close modal after successful operation.

            setModal(null);
            setForm(initialForm);

            await fetchModules(selectedCourseId);

            showMessage(
                "success",
                data.message || (
                    isEditing
                        ? "Module updated successfully"
                        : "Module added successfully"
                )
            );

        } catch (error) {

            // Close modal even if operation fails.

            setModal(null);
            setForm(initialForm);

            showMessage(
                "error",
                error.response?.data?.message ||
                error.message ||
                "Something went wrong"
            );

        } finally {

            setSaving(false);
        }
    };


    /* ================= DELETE MODULE ================= */

    const openDelete = (module) => {

        setSelectedModule(module);
        setModal("delete");

    };


    const handleDelete = async () => {

        try {

            setSaving(true);

            const data = await deleteModule(
                selectedModule.module_id
            );

            setModal(null);

            await fetchModules(selectedCourseId);

            showMessage(
                "success",
                data.message || "Module deleted successfully"
            );

        } catch (error) {

            setModal(null);

            showMessage(
                "error",
                error.response?.data?.message ||
                error.message ||
                "Failed to delete module"
            );

        } finally {

            setSaving(false);
        }
    };


    /* ================= FILTER MODULES ================= */

    const filteredModules = modules.filter(module => {

        const matchesSearch = (
            module.module_name || ""
        ).toLowerCase().includes(
            search.toLowerCase()
        );

        const matchesStatus =
            statusFilter === "all" ||
            module.status === statusFilter;

        return matchesSearch && matchesStatus;

    });


    /* ================= STATISTICS ================= */

    const totalModules = modules.length;

    const upcomingModules = modules.filter(
        module => module.status === "upcoming"
    ).length;

    const ongoingModules = modules.filter(
        module => module.status === "ongoing"
    ).length;

    const completedModules = modules.filter(
        module => module.status === "completed"
    ).length;

    const totalPlannedHours = modules.reduce(
        (total, module) =>
            total + (Number(module.planned_hours) || 0),
        0
    );


    /* ================= COURSE NAME ================= */

    const getCourseName = (courseId) => {

        const course = courses.find(
            item =>
                Number(item.course_id) === Number(courseId)
        );

        return course?.course_name || "Unknown Course";

    };


    /* ================= FORMAT HOURS ================= */

    const formatHours = (hours) => {
        return `${Number(hours) || 0} hrs`;
    };


    /* ================= CLOSE MODAL ================= */

    const closeModal = () => {

        if (!saving) {
            setModal(null);
        }

    };


    /* ================= RETURN ================= */

    return (

        <div className="admin-modules-layout">

            {/* ================= SIDEBAR ================= */}

            <Sidebar />


            {/* ================= RIGHT CONTENT ================= */}

            <div className="admin-modules-right">

                <main className="ch-modules">

                    {/* Background wave SVG */}
                    <svg
                        className="admin-modules-wave"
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

                    {/* ================= PAGE HEADER ================= */}

                    <div className="ch-modules-header">

                        <div>

                            <h1 className="ch-modules-gradient-text">

                                <div className="ch-modules-title-icon">

                                    <Layers
                                        size={26}
                                        strokeWidth={2.8}
                                    />

                                </div>

                                <span>Modules</span>

                            </h1>

                        </div>


                        <button
                            className="ch-modules-primary-btn"
                            onClick={openAdd}
                            disabled={
                                loadingCourses ||
                                !selectedCourseId
                            }
                        >

                            <Plus size={19} />

                            Add Module

                        </button>

                    </div>


                    {/* ================= COURSE SELECTOR ================= */}

                    <div className="ch-modules-course-panel">

                        <div className="ch-modules-course-icon">

                            <GraduationCap size={26} />

                        </div>


                        <div className="ch-modules-course-info">

                            <label htmlFor="module-course">
                                Select Course
                            </label>

                            <div className="ch-modules-course-select-wrap">
                                <select
                                    id="module-course"
                                    value={selectedCourseId}
                                    onChange={handleCourseChange}
                                    disabled={
                                        loadingCourses ||
                                        courses.length === 0
                                    }
                                >

                                    {loadingCourses && (
                                        <option value="">
                                            Loading courses...
                                        </option>
                                    )}

                                    {!loadingCourses && courses.length === 0 && (
                                        <option value="">
                                            No courses available
                                        </option>
                                    )}

                                    {!loadingCourses && courses.length > 0 && (
                                        <option value="all">
                                            All Courses
                                        </option>
                                    )}

                                    {courses.map(course => (

                                        <option
                                            key={course.course_id}
                                            value={course.course_id}
                                        >
                                            {course.course_name}
                                        </option>

                                    ))}

                                </select>
                            </div>

                        </div>


                        <div className="ch-modules-course-hours">

                            <span>Total Planned Hours</span>

                            <strong>
                                {totalPlannedHours} hrs
                            </strong>

                        </div>

                    </div>


                    {/* ================= STATISTICS ================= */}

                    <div className="ch-modules-stats">


                        {/* TOTAL MODULES */}

                        <div className="ch-module-stat-card">

                            <div className="ch-module-stat-icon purple">
                                <Layers size={25} />
                            </div>

                            <div>

                                <span>Total Modules</span>

                                <h2>{totalModules}</h2>

                            </div>

                        </div>


                        {/* UPCOMING */}

                        <div className="ch-module-stat-card">

                            <div className="ch-module-stat-icon blue">
                                <CalendarDays size={25} />
                            </div>

                            <div>

                                <span>Upcoming Modules</span>

                                <h2>{upcomingModules}</h2>

                            </div>

                        </div>


                        {/* ONGOING */}

                        <div className="ch-module-stat-card">

                            <div className="ch-module-stat-icon orange">
                                <Clock size={25} />
                            </div>

                            <div>

                                <span>Ongoing Modules</span>

                                <h2>{ongoingModules}</h2>

                            </div>

                        </div>


                        {/* COMPLETED */}

                        <div className="ch-module-stat-card">

                            <div className="ch-module-stat-icon green">
                                <CheckCircle2 size={25} />
                            </div>

                            <div>

                                <span>Completed Modules</span>

                                <h2>{completedModules}</h2>

                            </div>

                        </div>

                    </div>


                    {/* ================= MODULES PANEL ================= */}

                    <div className="ch-modules-panel">


                        {/* PANEL HEADER */}

                        <div className="ch-modules-panel-header">

                            <div>

                                <h2>Course Modules</h2>

                                <p>
                                    {selectedCourseId === "all"
                                        ? "Manage modules across all courses."
                                        : selectedCourse
                                            ? `Manage modules of ${selectedCourse.course_name}.`
                                            : "Select a course to view its modules."
                                    }
                                </p>

                            </div>


                            <span className="ch-modules-count">

                                <Layers size={16} />

                                {filteredModules.length} Modules

                            </span>

                        </div>


                        {/* ================= FILTERS ================= */}

                        <div className="ch-modules-filters">

                            <div className="ch-modules-search">

                                <Search size={19} />

                                <input
                                    type="text"
                                    placeholder="Search modules..."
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

                                <option value="all">
                                    All Status
                                </option>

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


                        {/* ================= TABLE ================= */}

                        <div className="ch-modules-table-wrapper">

                            <table className="ch-modules-table">

                                <thead>

                                    <tr>

                                        <th>Module</th>

                                        <th>Course</th>

                                        <th>Planned Hours</th>

                                        <th>Status</th>

                                        <th>Actions</th>

                                    </tr>

                                </thead>


                                <tbody>

                                    {loadingModules ? (

                                        <tr>

                                            <td colSpan="5">

                                                <div className="ch-modules-empty">

                                                    <div className="ch-modules-spinner" />

                                                    <p>
                                                        Loading modules...
                                                    </p>

                                                </div>

                                            </td>

                                        </tr>

                                    ) : filteredModules.length === 0 ? (

                                        <tr>

                                            <td colSpan="5">

                                                <div className="ch-modules-empty">

                                                    <BookOpen size={42} />

                                                    <h3>No modules found</h3>

                                                    <p>
                                                        {modules.length === 0
                                                            ? "This course does not have any modules yet."
                                                            : "Try changing your search or status filter."
                                                        }
                                                    </p>

                                                </div>

                                            </td>

                                        </tr>

                                    ) : (

                                        filteredModules.map(module => (

                                            <tr key={module.module_id}>


                                                {/* MODULE */}

                                                <td>

                                                    <div className="ch-module-name">

                                                        <div className="ch-module-avatar">

                                                            <BookOpen size={21} />

                                                        </div>


                                                        <div>

                                                            <strong>
                                                                {module.module_name}
                                                            </strong>

                                                            <small>
                                                                {module.description ||
                                                                    "No description"}
                                                            </small>

                                                        </div>

                                                    </div>

                                                </td>


                                                {/* COURSE */}

                                                <td>
                                                    {getCourseName(module.course_id)}
                                                </td>


                                                {/* HOURS */}

                                                <td>
                                                    {formatHours(module.planned_hours)}
                                                </td>


                                                {/* STATUS */}

                                                <td>

                                                    <span
                                                        className={`ch-module-status ${module.status}`}
                                                    >

                                                        {module.status}

                                                    </span>

                                                </td>


                                                {/* ACTIONS */}

                                                <td>

                                                    <div className="ch-module-actions">

                                                        <button
                                                            type="button"
                                                            title="View Module"
                                                            onClick={() =>
                                                                viewModule(module.module_id)
                                                            }
                                                        >
                                                            <Eye size={18} />
                                                        </button>


                                                        <button
                                                            type="button"
                                                            title="Edit Module"
                                                            onClick={() =>
                                                                openEdit(module)
                                                            }
                                                        >
                                                            <Pencil size={17} />
                                                        </button>


                                                        <button
                                                            type="button"
                                                            className="delete"
                                                            title="Delete Module"
                                                            onClick={() =>
                                                                openDelete(module)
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


                    {/* =================================================
                       ADD / EDIT / VIEW / DELETE MODAL
                    ================================================= */}

                    {modal && (

                        <div
                            className="ch-module-modal-overlay"
                            onClick={closeModal}
                        >

                            <div
                                className="ch-module-modal"
                                onClick={event =>
                                    event.stopPropagation()
                                }
                            >


                                {/* MODAL HEADER */}

                                <div className="ch-module-modal-header">

                                    <h2>

                                        {modal === "add" && "Add New Module"}

                                        {modal === "edit" && "Edit Module"}

                                        {modal === "view" && "Module Details"}

                                        {modal === "delete" && "Delete Module"}

                                    </h2>


                                    <button
                                        type="button"
                                        className="ch-module-close-btn"
                                        onClick={closeModal}
                                        disabled={saving}
                                    >

                                        <X size={21} />

                                    </button>

                                </div>


                                {/* ================= ADD / EDIT ================= */}

                                {(modal === "add" || modal === "edit") && (

                                    <form
                                        className="ch-module-form"
                                        onSubmit={handleSubmit}
                                    >


                                        {/* COURSE */}

                                        <div className="ch-module-field">

                                            <label>
                                                Course
                                            </label>

                                            <input
                                                value={
                                                    selectedCourse?.course_name || ""
                                                }
                                                disabled
                                            />

                                        </div>


                                        {/* MODULE NAME */}

                                        <div className="ch-module-field">

                                            <label>
                                                Module Name
                                            </label>

                                            <input
                                                type="text"
                                                name="moduleName"
                                                value={form.moduleName}
                                                onChange={handleChange}
                                                placeholder="Enter module name"
                                                required
                                            />

                                        </div>


                                        {/* DESCRIPTION */}

                                        <div className="ch-module-field">

                                            <label>
                                                Description
                                            </label>

                                            <textarea
                                                name="description"
                                                value={form.description}
                                                onChange={handleChange}
                                                placeholder="Enter module description"
                                                rows="4"
                                            />

                                        </div>


                                        {/* HOURS AND STATUS */}

                                        <div className="ch-module-form-grid">


                                            <div className="ch-module-field">

                                                <label>
                                                    Planned Hours
                                                </label>

                                                <input
                                                    type="number"
                                                    name="plannedHours"
                                                    value={form.plannedHours}
                                                    onChange={handleChange}
                                                    placeholder="Enter planned hours"
                                                    min="1"
                                                    step="1"
                                                    required
                                                />

                                            </div>


                                            <div className="ch-module-field">

                                                <label>
                                                    Status
                                                </label>

                                                <select
                                                    name="status"
                                                    value={form.status}
                                                    onChange={handleChange}
                                                    disabled={modal === "add"}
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


                                        {/* FORM FOOTER */}

                                        <div className="ch-module-modal-footer">

                                            <button
                                                type="button"
                                                className="ch-module-secondary-btn"
                                                onClick={closeModal}
                                                disabled={saving}
                                            >
                                                Cancel
                                            </button>


                                            <button
                                                type="submit"
                                                className="ch-modules-primary-btn"
                                                disabled={saving}
                                            >

                                                {saving
                                                    ? "Saving..."
                                                    : modal === "add"
                                                        ? "Create Module"
                                                        : "Update Module"
                                                }

                                            </button>

                                        </div>

                                    </form>

                                )}


                                {/* ================= VIEW DETAILS ================= */}

                                {modal === "view" && selectedModule && (

                                    <div className="ch-module-details">


                                        <div className="ch-module-details-title">

                                            <div className="ch-module-avatar large">

                                                <BookOpen size={29} />

                                            </div>


                                            <div>

                                                <h3>
                                                    {selectedModule.module_name}
                                                </h3>

                                                <span
                                                    className={`ch-module-status ${selectedModule.status}`}
                                                >
                                                    {selectedModule.status}
                                                </span>

                                            </div>

                                        </div>


                                        <div className="ch-module-description">

                                            <h4>Description</h4>

                                            <p>
                                                {selectedModule.description ||
                                                    "No description available"}
                                            </p>

                                        </div>


                                        <div className="ch-module-details-grid">


                                            <div>

                                                <span>Module ID</span>

                                                <strong>
                                                    #{selectedModule.module_id}
                                                </strong>

                                            </div>


                                            <div>

                                                <span>Planned Hours</span>

                                                <strong>
                                                    {formatHours(
                                                        selectedModule.planned_hours
                                                    )}
                                                </strong>

                                            </div>


                                            <div>

                                                <span>Course</span>

                                                <strong>
                                                    {getCourseName(
                                                        selectedModule.course_id
                                                    )}
                                                </strong>

                                            </div>


                                            <div>

                                                <span>Status</span>

                                                <strong>
                                                    {selectedModule.status}
                                                </strong>

                                            </div>

                                        </div>


                                        <div className="ch-module-modal-footer">

                                            <button
                                                type="button"
                                                className="ch-module-secondary-btn"
                                                onClick={closeModal}
                                            >
                                                Close
                                            </button>


                                            <button
                                                type="button"
                                                className="ch-modules-primary-btn"
                                                onClick={() =>
                                                    openEdit(selectedModule)
                                                }
                                            >

                                                <Pencil size={17} />

                                                Edit Module

                                            </button>

                                        </div>

                                    </div>

                                )}


                                {/* ================= DELETE ================= */}

                                {modal === "delete" && selectedModule && (

                                    <div className="ch-module-delete-content">


                                        <div className="ch-module-delete-icon">

                                            <Trash2 size={29} />

                                        </div>


                                        <h3>
                                            Are you sure?
                                        </h3>


                                        <p>

                                            You are about to delete

                                            <strong>
                                                {" "}
                                                {selectedModule.module_name}
                                            </strong>.

                                            This action cannot be undone.

                                        </p>


                                        <div className="ch-module-modal-footer">

                                            <button
                                                type="button"
                                                className="ch-module-secondary-btn"
                                                onClick={closeModal}
                                                disabled={saving}
                                            >
                                                Cancel
                                            </button>


                                            <button
                                                type="button"
                                                className="ch-module-danger-btn"
                                                onClick={handleDelete}
                                                disabled={saving}
                                            >

                                                <Trash2 size={17} />

                                                {saving
                                                    ? "Deleting..."
                                                    : "Delete Module"
                                                }

                                            </button>

                                        </div>

                                    </div>

                                )}

                            </div>

                        </div>

                    )}


                    {/* ================= TOAST NOTIFICATION ================= */}

                    {message && (

                        <div
                            className={`ch-modules-toast ${message.type}`}
                            role="alert"
                            aria-live="assertive"
                        >

                            <div className="ch-modules-toast-icon">

                                {message.type === "success"

                                    ? <CheckCircle2 size={21} />

                                    : <AlertCircle size={21} />

                                }

                            </div>


                            <span className="ch-modules-toast-text">
                                {message.text}
                            </span>


                            <button
                                type="button"
                                className="ch-modules-toast-close"
                                onClick={() => setMessage(null)}
                                aria-label="Close notification"
                            >

                                <X size={18} />

                            </button>

                        </div>

                    )}

                </main>
                
                <Decoration />
                

            </div>
            

        </div>

    );

}
