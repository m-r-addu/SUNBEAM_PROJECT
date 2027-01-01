import { useEffect, useMemo, useState } from "react";
import {
    CalendarDays,
    Plus,
    Search,
    Eye,
    Pencil,
    Trash2,
    X,
    Clock3,
    BookOpen,
    GraduationCap,
    Users,
    CheckCircle2,
    AlertCircle,
    CalendarCheck,
    CalendarClock,
    CalendarX,
    ChevronDown
} from "lucide-react";

import Sidebar from "../../components/sidebar/sidebar";
import Decoration from "../../../../commoncomponents/footerdecoration/footerdecoration";

import { getAllCourses } from "../../../../services/admin/courseService";
import { getModulesByCourse } from "../../../../services/admin/moduleService";
import { getAllStaff } from "../../../../services/admin/staffService";

import {
    getAllSchedules,
    getScheduleById,
    addSchedule,
    updateSchedule,
    deleteSchedule
} from "../../../../services/admin/dailyScheduleService";

import "./dailySchedule.css";


const initialForm = {
    courseId: "",
    moduleId: "",
    staffId: "",
    scheduleDate: "",
    startTime: "",
    endTime: "",
    sessionType: "theory",
    topic: "",
    status: "scheduled"
};


const readList = (response, keys = []) => {
    if (Array.isArray(response)) return response;

    for (const key of keys) {
        if (Array.isArray(response?.[key])) return response[key];
        if (Array.isArray(response?.data?.[key])) return response.data[key];
    }

    if (Array.isArray(response?.data)) return response.data;

    return [];
};


const formatDate = (value) => {
    if (!value) return "—";

    const date = new Date(`${String(value).slice(0, 10)}T00:00:00`);

    if (Number.isNaN(date.getTime())) return value;

    return date.toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric"
    });
};


const formatTime = (value) => {
    if (!value) return "—";

    const [hours, minutes] = String(value).slice(0, 5).split(":");
    const date = new Date();

    date.setHours(Number(hours), Number(minutes), 0, 0);

    return date.toLocaleTimeString("en-IN", {
        hour: "2-digit",
        minute: "2-digit",
        hour12: true
    });
};


const getStaffIds = (schedule) => {
    if (Array.isArray(schedule.staffIds)) {
        return schedule.staffIds.map(Number);
    }

    if (Array.isArray(schedule.staff)) {
        return schedule.staff
            .map((member) => Number(member.user_id || member.staff_id))
            .filter(Boolean);
    }

    if (Array.isArray(schedule.assignedStaff)) {
        return schedule.assignedStaff
            .map((member) => Number(member.user_id || member.staff_id))
            .filter(Boolean);
    }

    if (schedule.staff_id) return [Number(schedule.staff_id)];

    return [];
};


const getStaffNames = (schedule, staffList) => {
    if (Array.isArray(schedule.staff)) {
        return schedule.staff
            .map((member) => member.name)
            .filter(Boolean);
    }

    if (Array.isArray(schedule.assignedStaff)) {
        return schedule.assignedStaff
            .map((member) => member.name)
            .filter(Boolean);
    }

    if (schedule.staff_name) return [schedule.staff_name];

    return getStaffIds(schedule)
        .map((id) => staffList.find((member) => Number(member.user_id) === id)?.name)
        .filter(Boolean);
};


export default function DailySchedule() {

    const [schedules, setSchedules] = useState([]);
    const [courses, setCourses] = useState([]);
    const [modules, setModules] = useState([]);
    const [staff, setStaff] = useState([]);

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("all");
    const [dateFilter, setDateFilter] = useState("");

    const [modal, setModal] = useState(null);
    const [selectedSchedule, setSelectedSchedule] = useState(null);
    const [form, setForm] = useState(initialForm);

    const [toast, setToast] = useState(null);


    /* ================= TOAST ================= */

    const showToast = (type, message) => {
        setToast({ type, message });
    };

    useEffect(() => {
        if (!toast) return;

        const timer = setTimeout(() => setToast(null), 3500);

        return () => clearTimeout(timer);
    }, [toast]);


    /* ================= FETCH INITIAL DATA ================= */

    const fetchSchedules = async () => {
        try {
            setLoading(true);

            const response = await getAllSchedules();
            setSchedules(readList(response, ["schedules"]));
        } catch (error) {
            setSchedules([]);
            showToast(
                "error",
                error.response?.data?.message || "Unable to load daily schedules."
            );
        } finally {
            setLoading(false);
        }
    };

    const fetchReferenceData = async () => {
        try {
            const [courseResponse, staffResponse] = await Promise.all([
                getAllCourses(),
                getAllStaff()
            ]);

            setCourses(readList(courseResponse, ["courses"]));

            const staffList = readList(staffResponse, ["staff"]);
            setStaff(staffList.filter((member) => member.status === "active"));
        } catch (error) {
            showToast(
                "error",
                error.response?.data?.message || "Unable to load courses or staff."
            );
        }
    };

    useEffect(() => {
        fetchSchedules();
        fetchReferenceData();
    }, []);


    /* ================= COURSE / MODULE ================= */

    const loadModules = async (courseId) => {
        if (!courseId) {
            setModules([]);
            return;
        }

        try {
            const response = await getModulesByCourse(Number(courseId));
            setModules(readList(response, ["modules"]));
        } catch (error) {
            setModules([]);
            showToast(
                "error",
                error.response?.data?.message || "Unable to load course modules."
            );
        }
    };

    const handleCourseChange = async (event) => {
        const courseId = event.target.value;

        setForm((previous) => ({
            ...previous,
            courseId,
            moduleId: ""
        }));

        await loadModules(courseId);
    };


    /* ================= STATISTICS ================= */

    const totalSchedules = schedules.length;

    const scheduledCount = schedules.filter(
        (item) => item.status === "scheduled"
    ).length;

    const completedCount = schedules.filter(
        (item) => item.status === "completed"
    ).length;

    const cancelledCount = schedules.filter(
        (item) => item.status === "cancelled"
    ).length;


    /* ================= FILTERS ================= */

    const filteredSchedules = useMemo(() => {
        const term = search.trim().toLowerCase();

        return schedules.filter((schedule) => {
            const courseName =
                schedule.course_name ||
                courses.find((course) => Number(course.course_id) === Number(schedule.course_id))?.course_name ||
                "";

            const moduleName =
                schedule.module_name ||
                modules.find((module) => Number(module.module_id) === Number(schedule.module_id))?.module_name ||
                "";

            const staffNames = getStaffNames(schedule, staff).join(" ");

            const matchesSearch =
                !term ||
                courseName.toLowerCase().includes(term) ||
                moduleName.toLowerCase().includes(term) ||
                String(schedule.topic || "").toLowerCase().includes(term) ||
                staffNames.toLowerCase().includes(term);

            const matchesStatus =
                statusFilter === "all" || schedule.status === statusFilter;

            const matchesDate =
                !dateFilter ||
                String(schedule.schedule_date || "").slice(0, 10) === dateFilter;

            return matchesSearch && matchesStatus && matchesDate;
        });
    }, [schedules, courses, modules, staff, search, statusFilter, dateFilter]);


    /* ================= MODAL HANDLERS ================= */

    const closeModal = () => {
        if (saving) return;

        setModal(null);
        setSelectedSchedule(null);
        setForm(initialForm);
        setModules([]);
    };

    const openAddModal = () => {
        setSelectedSchedule(null);
        setForm(initialForm);
        setModules([]);
        setModal("add");
    };

    const openEditModal = async (schedule) => {
        try {
            setSaving(true);

            const response = await getScheduleById(schedule.schedule_id);
            const detail = response.schedule || response.data?.schedule || response;

            const courseId = String(detail.course_id || "");
            await loadModules(courseId);

            setSelectedSchedule(detail);
            setForm({
                courseId,
                moduleId: String(detail.module_id || ""),
                staffId: String(detail.staff_id || ""),
                scheduleDate: String(detail.schedule_date || "").slice(0, 10),
                startTime: String(detail.start_time || "").slice(0, 5),
                endTime: String(detail.end_time || "").slice(0, 5),
                sessionType: detail.session_type || "theory",
                topic: detail.topic || "",
                status: detail.status || "scheduled"
            });

            setModal("edit");
        } catch (error) {
            showToast(
                "error",
                error.response?.data?.message || "Unable to load schedule details."
            );
        } finally {
            setSaving(false);
        }
    };

    const openViewModal = async (schedule) => {
        try {
            setSaving(true);

            const response = await getScheduleById(schedule.schedule_id);
            const detail = response.schedule || response.data?.schedule || response;

            setSelectedSchedule(detail);
            setModal("view");
        } catch (error) {
            showToast(
                "error",
                error.response?.data?.message || "Unable to load schedule details."
            );
        } finally {
            setSaving(false);
        }
    };

    const openDeleteModal = (schedule) => {
        setSelectedSchedule(schedule);
        setModal("delete");
    };


    /* ================= FORM HANDLERS ================= */

    const handleChange = (event) => {
        const { name, value } = event.target;

        setForm((previous) => ({
            ...previous,
            [name]: value
        }));
    };

    /* ================= ADD / UPDATE ================= */

    const handleSubmit = async (event) => {
        event.preventDefault();

        if (
            !form.courseId ||
            !form.moduleId ||
            !form.staffId ||
            !form.scheduleDate ||
            !form.startTime ||
            !form.endTime ||
            !form.sessionType ||
            !form.topic.trim()
        ) {
            showToast("error", "All required fields must be provided.");
            return;
        }

        if (form.startTime >= form.endTime) {
            showToast("error", "End time must be greater than start time.");
            return;
        }

        // Match the exact snake_case fields expected by scheduleRoutes.js
        const payload = {
            course_id: Number(form.courseId),
            module_id: Number(form.moduleId),
            staff_id: Number(form.staffId),
            schedule_date: form.scheduleDate,
            start_time: form.startTime,
            end_time: form.endTime,
            session_type: form.sessionType,
            topic: form.topic.trim(),
            status: form.status
        };

        try {
            setSaving(true);

            if (modal === "edit") {
                const response = await updateSchedule(
                    selectedSchedule.schedule_id,
                    payload
                );

                setModal(null);
                setSelectedSchedule(null);
                setForm(initialForm);

                await fetchSchedules();

                showToast(
                    "success",
                    response.message || "Daily schedule updated successfully."
                );
            } else {
                const response = await addSchedule(payload);

                setModal(null);
                setForm(initialForm);

                await fetchSchedules();

                showToast(
                    "success",
                    response.message || "Daily schedule created successfully."
                );
            }
        } catch (error) {
            showToast(
                "error",
                error.response?.data?.message || "Unable to save daily schedule."
            );
        } finally {
            setSaving(false);
        }
    };


        /* ================= DELETE ================= */

    const handleDelete = async () => {
        try {
            setSaving(true);

            const response = await deleteSchedule(selectedSchedule.schedule_id);

            setModal(null);
            setSelectedSchedule(null);

            await fetchSchedules();

            showToast(
                "success",
                response.message || "Daily schedule deleted successfully."
            );
        } catch (error) {
            setModal(null);
            setSelectedSchedule(null);

            showToast(
                "error",
                error.response?.data?.message || "Unable to delete daily schedule."
            );
        } finally {
            setSaving(false);
        }
    };


    /* ================= DISPLAY HELPERS ================= */

    const getCourseName = (schedule) =>
        schedule.course_name ||
        courses.find((course) => Number(course.course_id) === Number(schedule.course_id))?.course_name ||
        "—";

    const getModuleName = (schedule) =>
        schedule.module_name ||
        modules.find((module) => Number(module.module_id) === Number(schedule.module_id))?.module_name ||
        "—";

    const getStatusClass = (status) => {
        if (status === "completed") return "completed";
        if (status === "cancelled") return "cancelled";
        if (status === "missed") return "missed";
        return "scheduled";
    };


    /* ================= JSX ================= */

    return (
        <div className="admin-daily-layout">

            <Sidebar />

            <div className="admin-daily-right">

                <main className="ch-daily">

                    <svg
                        className="admin-daily-wave"
                        viewBox="0 0 1200 420"
                        preserveAspectRatio="none"
                        aria-hidden="true"
                    >
                        <path
                            d="M1200 0H800C690 10 640 80 520 105C390 135 290 90 180 140C100 175 45 225 0 250V0Z"
                            fill="#eae5ff"
                        />
                        <path
                            d="M1200 0H930C830 15 765 85 640 105C520 125 435 115 340 145C250 175 180 220 120 260C260 180 340 180 460 175C650 170 750 95 880 70C1000 45 1090 60 1200 35Z"
                            fill="#eae5ff"
                            opacity="0.65"
                        />
                    </svg>


                    {/* HEADER */}

                    <header className="ch-daily-header">

                        <div className="ch-daily-heading">
                            <div className="ch-daily-title-icon">
                                <CalendarDays size={26} strokeWidth={2.7} />
                            </div>

                            <div>
                                <h1>Daily Schedule</h1>
                                <p>Create and manage daily teaching sessions.</p>
                            </div>
                        </div>

                        <button
                            type="button"
                            className="ch-daily-primary-btn"
                            onClick={openAddModal}
                        >
                            <Plus size={19} />
                            Add Schedule
                        </button>

                    </header>


                    {/* STATISTICS */}

                    <section className="ch-daily-stats">

                        <div className="ch-daily-stat-card">
                            <div className="ch-daily-stat-icon purple">
                                <CalendarDays size={23} />
                            </div>
                            <div>
                                <span>Total Schedules</span>
                                <strong>{totalSchedules}</strong>
                            </div>
                        </div>

                        <div className="ch-daily-stat-card">
                            <div className="ch-daily-stat-icon blue">
                                <CalendarClock size={23} />
                            </div>
                            <div>
                                <span>Scheduled</span>
                                <strong>{scheduledCount}</strong>
                            </div>
                        </div>

                        <div className="ch-daily-stat-card">
                            <div className="ch-daily-stat-icon green">
                                <CalendarCheck size={23} />
                            </div>
                            <div>
                                <span>Completed</span>
                                <strong>{completedCount}</strong>
                            </div>
                        </div>

                        <div className="ch-daily-stat-card">
                            <div className="ch-daily-stat-icon orange">
                                <CalendarX size={23} />
                            </div>
                            <div>
                                <span>Cancelled</span>
                                <strong>{cancelledCount}</strong>
                            </div>
                        </div>

                    </section>


                    {/* TABLE PANEL */}

                    <section className="ch-daily-panel">

                        <div className="ch-daily-panel-header">
                            <div>
                                <h2>Teaching Sessions</h2>
                                <p>View and manage all daily schedules.</p>
                            </div>

                            <span className="ch-daily-count">
                                {filteredSchedules.length} Sessions
                            </span>
                        </div>


                        <div className="ch-daily-filters">

                            <div className="ch-daily-search">
                                <Search size={18} />
                                <input
                                    type="text"
                                    placeholder="Search course, module, topic or staff..."
                                    value={search}
                                    onChange={(event) => setSearch(event.target.value)}
                                />
                            </div>

                            <input
                                className="ch-daily-date-filter"
                                type="date"
                                value={dateFilter}
                                onChange={(event) => setDateFilter(event.target.value)}
                                aria-label="Filter by schedule date"
                            />

                            <select
                                value={statusFilter}
                                onChange={(event) => setStatusFilter(event.target.value)}
                            >
                                <option value="all">All Status</option>
                                <option value="scheduled">Scheduled</option>
                                <option value="completed">Completed</option>
                                <option value="missed">Missed</option>
                                <option value="cancelled">Cancelled</option>
                            </select>

                        </div>


                        <div className="ch-daily-table-wrapper">

                            <table className="ch-daily-table">

                                <thead>
                                    <tr>
                                        <th>Session</th>
                                        <th>Course / Module</th>
                                        <th>Assigned Staff</th>
                                        <th>Date & Time</th>
                                        <th>Type</th>
                                        <th>Status</th>
                                        <th>Actions</th>
                                    </tr>
                                </thead>

                                <tbody>

                                    {loading ? (
                                        <tr>
                                            <td colSpan="7" className="ch-daily-empty">
                                                <div className="ch-daily-spinner" />
                                                Loading schedules...
                                            </td>
                                        </tr>
                                    ) : filteredSchedules.length === 0 ? (
                                        <tr>
                                            <td colSpan="7">
                                                <div className="ch-daily-empty">
                                                    <CalendarDays size={30} />
                                                    <h3>No schedules found</h3>
                                                    <p>Try changing your filters or create a new schedule.</p>
                                                </div>
                                            </td>
                                        </tr>
                                    ) : (
                                        filteredSchedules.map((schedule) => {
                                            const names = getStaffNames(schedule, staff);

                                            return (
                                                <tr key={schedule.schedule_id}>

                                                    <td>
                                                        <div className="ch-daily-session-cell">
                                                            <div className="ch-daily-session-icon">
                                                                <BookOpen size={17} />
                                                            </div>
                                                            <div>
                                                                <strong>{schedule.topic || "Untitled session"}</strong>
                                                                <small>#{schedule.schedule_id}</small>
                                                            </div>
                                                        </div>
                                                    </td>

                                                    <td>
                                                        <div className="ch-daily-course-cell">
                                                            <strong>{getCourseName(schedule)}</strong>
                                                            <small>{getModuleName(schedule)}</small>
                                                        </div>
                                                    </td>

                                                    <td>
                                                        <div className="ch-daily-staff-list">
                                                            {names.length
                                                                ? names.map((name, index) => (
                                                                    <span key={`${name}-${index}`}>{name}</span>
                                                                ))
                                                                : <span className="ch-daily-no-staff">Not available</span>
                                                            }
                                                        </div>
                                                    </td>

                                                    <td>
                                                        <div className="ch-daily-time-cell">
                                                            <strong>{formatDate(schedule.schedule_date)}</strong>
                                                            <small>
                                                                <Clock3 size={13} />
                                                                {formatTime(schedule.start_time)} – {formatTime(schedule.end_time)}
                                                            </small>
                                                        </div>
                                                    </td>

                                                    <td>
                                                        <span className="ch-daily-type">
                                                            {schedule.session_type || "—"}
                                                        </span>
                                                    </td>

                                                    <td>
                                                        <span className={`ch-daily-status ${getStatusClass(schedule.status)}`}>
                                                            <i />
                                                            {schedule.status || "scheduled"}
                                                        </span>
                                                    </td>

                                                    <td>
                                                        <div className="ch-daily-actions">

                                                            <button
                                                                type="button"
                                                                title="View schedule"
                                                                onClick={() => openViewModal(schedule)}
                                                            >
                                                                <Eye size={17} />
                                                            </button>

                                                            <button
                                                                type="button"
                                                                title="Edit schedule"
                                                                onClick={() => openEditModal(schedule)}
                                                            >
                                                                <Pencil size={16} />
                                                            </button>

                                                            <button
                                                                type="button"
                                                                className="delete"
                                                                title="Delete schedule"
                                                                onClick={() => openDeleteModal(schedule)}
                                                            >
                                                                <Trash2 size={16} />
                                                            </button>

                                                        </div>
                                                    </td>

                                                </tr>
                                            );
                                        })
                                    )}

                                </tbody>

                            </table>

                        </div>

                    </section>

                </main>


                <Decoration />


                {/* ADD / EDIT MODAL */}

                {(modal === "add" || modal === "edit") && (
                    <div className="ch-daily-overlay" onClick={closeModal}>

                        <div
                            className="ch-daily-modal"
                            onClick={(event) => event.stopPropagation()}
                        >

                            <div className="ch-daily-modal-header">
                                <div>
                                    <h2>{modal === "add" ? "Create Daily Schedule" : "Update Daily Schedule"}</h2>
                                    <p>Enter the teaching session details below.</p>
                                </div>

                                <button type="button" onClick={closeModal} className="ch-daily-close">
                                    <X size={20} />
                                </button>
                            </div>


                            <form onSubmit={handleSubmit}>

                                <div className="ch-daily-form-grid">

                                    <div className="ch-daily-form-group">
                                        <label>Course *</label>
                                        <select
                                            name="courseId"
                                            value={form.courseId}
                                            onChange={handleCourseChange}
                                            required
                                        >
                                            <option value="">Select course</option>
                                            {courses.map((course) => (
                                                <option key={course.course_id} value={course.course_id}>
                                                    {course.course_name}
                                                </option>
                                            ))}
                                        </select>
                                    </div>


                                    <div className="ch-daily-form-group">
                                        <label>Module *</label>
                                        <select
                                            name="moduleId"
                                            value={form.moduleId}
                                            onChange={handleChange}
                                            disabled={!form.courseId}
                                            required
                                        >
                                            <option value="">Select module</option>
                                            {modules.map((module) => (
                                                <option key={module.module_id} value={module.module_id}>
                                                    {module.module_name}
                                                </option>
                                            ))}
                                        </select>
                                    </div>


                                    <div className="ch-daily-form-group">
                                        <label>Schedule Date *</label>
                                        <input
                                            type="date"
                                            name="scheduleDate"
                                            value={form.scheduleDate}
                                            onChange={handleChange}
                                            required
                                        />
                                    </div>


                                    <div className="ch-daily-form-group">
                                        <label>Session Type *</label>
                                        <select
                                            name="sessionType"
                                            value={form.sessionType}
                                            onChange={handleChange}
                                            required
                                        >
                                            <option value="theory">Theory</option>
                                            <option value="lab">Lab</option>
                                            <option value="practical">Practical</option>
                                        </select>
                                    </div>


                                    <div className="ch-daily-form-group">
                                        <label>Start Time *</label>
                                        <input
                                            type="time"
                                            name="startTime"
                                            value={form.startTime}
                                            onChange={handleChange}
                                            required
                                        />
                                    </div>


                                    <div className="ch-daily-form-group">
                                        <label>End Time *</label>
                                        <input
                                            type="time"
                                            name="endTime"
                                            value={form.endTime}
                                            onChange={handleChange}
                                            required
                                        />
                                    </div>


                                    <div className="ch-daily-form-group full">
                                        <label>Topic *</label>
                                        <input
                                            type="text"
                                            name="topic"
                                            value={form.topic}
                                            onChange={handleChange}
                                            maxLength="255"
                                            placeholder="Enter session topic"
                                            required
                                        />
                                    </div>


                                    <div className="ch-daily-form-group full">
                                        <label>Assign Staff *</label>

                                        <select
                                            name="staffId"
                                            value={form.staffId}
                                            onChange={handleChange}
                                            required
                                        >
                                            <option value="">Select Staff</option>

                                            {staff.map((member) => (
                                                <option
                                                    key={member.user_id}
                                                    value={member.user_id}
                                                >
                                                    {member.name} - {member.designation || member.email}
                                                </option>
                                            ))}
                                        </select>

                                    </div>


                                    <div className="ch-daily-form-group full">
                                        <label>Status</label>
                                        <select
                                            name="status"
                                            value={form.status}
                                            onChange={handleChange}
                                        >
                                            <option value="scheduled">Scheduled</option>
                                            <option value="completed">Completed</option>
                                            <option value="missed">Missed</option>
                                            <option value="cancelled">Cancelled</option>
                                        </select>
                                    </div>

                                </div>


                                <div className="ch-daily-modal-actions">
                                    <button
                                        type="button"
                                        className="ch-daily-cancel-btn"
                                        onClick={closeModal}
                                        disabled={saving}
                                    >
                                        Cancel
                                    </button>

                                    <button
                                        type="submit"
                                        className="ch-daily-save-btn"
                                        disabled={saving}
                                    >
                                        {saving
                                            ? "Saving..."
                                            : modal === "add"
                                                ? "Create Schedule"
                                                : "Save Changes"}
                                    </button>
                                </div>

                            </form>

                        </div>

                    </div>
                )}


                {/* VIEW MODAL */}

                {modal === "view" && selectedSchedule && (
                    <div className="ch-daily-overlay" onClick={closeModal}>

                        <div
                            className="ch-daily-modal ch-daily-view-modal"
                            onClick={(event) => event.stopPropagation()}
                        >

                            <div className="ch-daily-modal-header">
                                <div>
                                    <h2>Schedule Details</h2>
                                    <p>Complete information about this teaching session.</p>
                                </div>

                                <button type="button" onClick={closeModal} className="ch-daily-close">
                                    <X size={20} />
                                </button>
                            </div>


                            <div className="ch-daily-view-title">
                                <div className="ch-daily-view-icon">
                                    <CalendarDays size={25} />
                                </div>
                                <h3>{selectedSchedule.topic}</h3>
                                <span className={`ch-daily-status ${getStatusClass(selectedSchedule.status)}`}>
                                    <i />
                                    {selectedSchedule.status}
                                </span>
                            </div>


                            <div className="ch-daily-view-details">

                                <div>
                                    <GraduationCap size={18} />
                                    <span>
                                        <small>Course</small>
                                        <strong>{getCourseName(selectedSchedule)}</strong>
                                    </span>
                                </div>

                                <div>
                                    <BookOpen size={18} />
                                    <span>
                                        <small>Module</small>
                                        <strong>{getModuleName(selectedSchedule)}</strong>
                                    </span>
                                </div>

                                <div>
                                    <CalendarDays size={18} />
                                    <span>
                                        <small>Date</small>
                                        <strong>{formatDate(selectedSchedule.schedule_date)}</strong>
                                    </span>
                                </div>

                                <div>
                                    <Clock3 size={18} />
                                    <span>
                                        <small>Time</small>
                                        <strong>
                                            {formatTime(selectedSchedule.start_time)} – {formatTime(selectedSchedule.end_time)}
                                        </strong>
                                    </span>
                                </div>

                                <div>
                                    <Users size={18} />
                                    <span>
                                        <small>Assigned Staff</small>
                                        <strong>{getStaffNames(selectedSchedule, staff).join(", ") || "—"}</strong>
                                    </span>
                                </div>

                            </div>

                        </div>

                    </div>
                )}


                {/* DELETE CONFIRMATION */}

                {modal === "delete" && selectedSchedule && (
                    <div className="ch-daily-overlay" onClick={closeModal}>

                        <div
                            className="ch-daily-modal ch-daily-delete-modal"
                            onClick={(event) => event.stopPropagation()}
                        >

                            <div className="ch-daily-delete-icon">
                                <AlertCircle size={28} />
                            </div>

                            <h2>Delete Schedule?</h2>

                            <p>
                                Are you sure you want to delete{" "}
                                <strong>{selectedSchedule.topic}</strong>?
                                This action cannot be undone.
                            </p>

                            <div className="ch-daily-modal-actions">
                                <button
                                    type="button"
                                    className="ch-daily-cancel-btn"
                                    onClick={closeModal}
                                    disabled={saving}
                                >
                                    Cancel
                                </button>

                                <button
                                    type="button"
                                    className="ch-daily-delete-btn"
                                    onClick={handleDelete}
                                    disabled={saving}
                                >
                                    {saving ? "Deleting..." : "Delete Schedule"}
                                </button>
                            </div>

                        </div>

                    </div>
                )}


                {/* TOAST */}

                {toast && (
                    <div className={`ch-daily-toast ${toast.type}`}>
                        {toast.type === "success"
                            ? <CheckCircle2 size={19} />
                            : <AlertCircle size={19} />
                        }

                        <span>{toast.message}</span>

                        <button type="button" onClick={() => setToast(null)}>
                            <X size={17} />
                        </button>
                    </div>
                )}

            </div>

        </div>
    );
}
