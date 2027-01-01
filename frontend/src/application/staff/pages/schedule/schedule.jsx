
import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
    CalendarDays,
    CalendarCheck,
    CheckCircle,
    XCircle,
    Clock,
    Search,
    Eye,
    X,
    BookOpen,
    GraduationCap,
    Filter,
    RefreshCw,
    ClipboardList,
    CalendarClock
} from "lucide-react";

import Sidebar from "../../components/sidebar/sidebar";

import Decoration from "../../../../commoncomponents/footerdecoration/footerdecoration";

import {
    getMySchedules,
    getScheduleById
} from "../../../../services/staff/scheduleService";

import "./schedule.css";


/* =========================================
   HELPER FUNCTIONS
========================================= */

const readSchedules = (response) => {

    if (Array.isArray(response)) {
        return response;
    }

    if (Array.isArray(response?.schedules)) {
        return response.schedules;
    }

    if (Array.isArray(response?.data?.schedules)) {
        return response.data.schedules;
    }

    if (Array.isArray(response?.data)) {
        return response.data;
    }

    return [];

};


const formatDate = (value) => {

    if (!value) return "—";

    const date = new Date(
        `${String(value).slice(0, 10)}T00:00:00`
    );

    if (Number.isNaN(date.getTime())) return "—";

    return date.toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric"
    });

};


const formatTime = (value) => {

    if (!value) return "—";

    const [hours, minutes] = String(value)
        .slice(0, 5)
        .split(":");

    const date = new Date();

    date.setHours(
        Number(hours),
        Number(minutes),
        0,
        0
    );

    return date.toLocaleTimeString("en-IN", {
        hour: "2-digit",
        minute: "2-digit",
        hour12: true
    });

};


const getStatusClass = (status) => {

    switch (String(status || "").toLowerCase()) {

        case "scheduled":
            return "scheduled";

        case "completed":
            return "completed";

        case "missed":
            return "missed";

        case "cancelled":
            return "cancelled";

        default:
            return "scheduled";

    }

};


const getDuration = (startTime, endTime) => {

    if (!startTime || !endTime) return "—";

    const [startHours, startMinutes] = String(startTime)
        .slice(0, 5)
        .split(":")
        .map(Number);

    const [endHours, endMinutes] = String(endTime)
        .slice(0, 5)
        .split(":")
        .map(Number);

    const start = startHours * 60 + startMinutes;
    const end = endHours * 60 + endMinutes;

    if (end <= start) return "—";

    const duration = end - start;

    const hours = Math.floor(duration / 60);
    const minutes = duration % 60;

    if (hours && minutes) {
        return `${hours}h ${minutes}m`;
    }

    if (hours) {
        return `${hours} hours`;
    }

    return `${minutes} minutes`;

};


/* =========================================
   INITIAL COMPONENT
========================================= */

export default function Schedule() {

    const navigate = useNavigate();

    const [schedules, setSchedules] = useState([]);

    const [loading, setLoading] = useState(true);

    const [refreshing, setRefreshing] = useState(false);

    const [search, setSearch] = useState("");

    const [statusFilter, setStatusFilter] = useState("all");

    const [dateFilter, setDateFilter] = useState("");

    const [selectedSchedule, setSelectedSchedule] = useState(null);

    const [detailsLoading, setDetailsLoading] = useState(false);

    const [error, setError] = useState("");


    /* =========================================
       FETCH MY SCHEDULES
    ========================================= */

    const fetchSchedules = async (isRefresh = false) => {

        try {

            if (isRefresh) {
                setRefreshing(true);
            } else {
                setLoading(true);
            }

            setError("");

            const response = await getMySchedules();

            if (response.success === false) {
                throw new Error(
                    response.message || "Unable to fetch schedules."
                );
            }

            setSchedules(readSchedules(response));

        } catch (error) {

            console.error("My Schedules API Error:", error);

            setError(
                error.response?.data?.message ||
                error.message ||
                "Unable to load your schedules."
            );

        } finally {

            setLoading(false);
            setRefreshing(false);

        }

    };


    useEffect(() => {

        const token = localStorage.getItem("token");

        if (!token) {
            navigate("/login", { replace: true });
            return;
        }

        fetchSchedules();

    }, [navigate]);


    /* =========================================
       STATISTICS
    ========================================= */

    const totalSchedules = schedules.length;

    const scheduledCount = schedules.filter(
        (item) => item.status === "scheduled"
    ).length;

    const completedCount = schedules.filter(
        (item) => item.status === "completed"
    ).length;

    const missedCount = schedules.filter(
        (item) => item.status === "missed"
    ).length;

    const cancelledCount = schedules.filter(
        (item) => item.status === "cancelled"
    ).length;


    /* =========================================
       FILTER SCHEDULES
    ========================================= */

    const filteredSchedules = useMemo(() => {

        const term = search.trim().toLowerCase();

        return schedules.filter((schedule) => {

            const courseName = String(
                schedule.course_name || ""
            ).toLowerCase();

            const moduleName = String(
                schedule.module_name || ""
            ).toLowerCase();

            const topic = String(
                schedule.topic || ""
            ).toLowerCase();

            const sessionType = String(
                schedule.session_type || ""
            ).toLowerCase();

            const matchesSearch =
                !term ||
                courseName.includes(term) ||
                moduleName.includes(term) ||
                topic.includes(term) ||
                sessionType.includes(term);

            const matchesStatus =
                statusFilter === "all" ||
                schedule.status === statusFilter;

            const matchesDate =
                !dateFilter ||
                String(schedule.schedule_date || "")
                    .slice(0, 10) === dateFilter;

            return (
                matchesSearch &&
                matchesStatus &&
                matchesDate
            );

        });

    }, [
        schedules,
        search,
        statusFilter,
        dateFilter
    ]);


    /* =========================================
       VIEW SCHEDULE DETAILS
    ========================================= */

    const handleViewSchedule = async (schedule) => {

        try {

            setDetailsLoading(true);

            const response = await getScheduleById(
                schedule.schedule_id
            );

            const detail =
                response.schedule ||
                response.data?.schedule ||
                response.data ||
                response;

            setSelectedSchedule(detail);

        } catch (error) {

            console.error("Schedule Details Error:", error);

            setSelectedSchedule(schedule);

        } finally {

            setDetailsLoading(false);

        }

    };


    const closeDetails = () => {

        if (detailsLoading) return;

        setSelectedSchedule(null);

    };


    /* =========================================
       STATISTICS CARDS
    ========================================= */

    const statCards = [

        {
            title: "Total Schedules",
            value: totalSchedules,
            icon: CalendarDays,
            color: "purple"
        },

        {
            title: "Scheduled",
            value: scheduledCount,
            icon: CalendarClock,
            color: "blue"
        },

        {
            title: "Completed",
            value: completedCount,
            icon: CheckCircle,
            color: "green"
        },

        {
            title: "Missed",
            value: missedCount,
            icon: XCircle,
            color: "orange"
        }

    ];


    /* =========================================
       JSX
    ========================================= */

    return (

        <div className="staff-schedule-layout">

            {/* Sidebar */}

            <Sidebar />


            <div className="staff-schedule-right">

                <main className="staff-schedule-main">


                    {/* Background Decoration */}

                    <svg
                        className="staff-schedule-wave"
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
                            fill="#ded4ff"
                        />

                    </svg>


                    {/* Page Heading */}

                    <section className="staff-schedule-header">

                        <div className="staff-schedule-title">

                            <div className="staff-schedule-title-icon">

                                <CalendarDays
                                    size={27}
                                    strokeWidth={2.5}
                                />

                            </div>

                            <div>

                                <h1>My Schedules</h1>

                            </div>

                        </div>


                        <button
                            className="staff-schedule-refresh"
                            onClick={() => fetchSchedules(true)}
                            disabled={refreshing}
                        >

                            <RefreshCw
                                size={17}
                                className={refreshing ? "schedule-spinning" : ""}
                            />

                            {refreshing ? "Refreshing..." : "Refresh"}

                        </button>

                    </section>


                    {/* Statistics Cards */}

                    <section className="staff-schedule-stats">

                        {statCards.map((item) => {

                            const Icon = item.icon;

                            return (

                                <div
                                    className="staff-schedule-stat-card"
                                    key={item.title}
                                >

                                    <div
                                        className={`staff-schedule-stat-icon ${item.color}`}
                                    >

                                        <Icon
                                            size={26}
                                            strokeWidth={2.5}
                                        />

                                    </div>

                                    <div className="staff-schedule-stat-info">

                                        <p>{item.title}</p>

                                        <h2>
                                            {loading ? "—" : item.value}
                                        </h2>

                                    </div>

                                </div>

                            );

                        })}

                    </section>


                    {/* Schedule List Section */}

                    <section className="staff-schedule-section">

                        <div className="staff-schedule-section-heading">

                            <div>

                                <h2>Assigned Schedules</h2>

                                <p>
                                    All your assigned daily teaching sessions.
                                </p>

                            </div>

                            <span className="staff-schedule-total">

                                <CalendarCheck size={16} />

                                {filteredSchedules.length} Schedules

                            </span>

                        </div>


                        {/* Search and Filters */}

                        <div className="staff-schedule-toolbar">

                            <div className="staff-schedule-search">

                                <Search size={19} />

                                <input
                                    type="text"
                                    placeholder="Search course, module or topic..."
                                    value={search}
                                    onChange={(event) =>
                                        setSearch(event.target.value)
                                    }
                                />

                                {search && (

                                    <button
                                        onClick={() => setSearch("")}
                                        aria-label="Clear search"
                                    >

                                        <X size={16} />

                                    </button>

                                )}

                            </div>


                            <div className="staff-schedule-filters">

                                <div className="staff-schedule-filter-select">

                                    <Filter size={16} />

                                    <select
                                        value={statusFilter}
                                        onChange={(event) =>
                                            setStatusFilter(event.target.value)
                                        }
                                    >

                                        <option value="all">
                                            All Status
                                        </option>

                                        <option value="scheduled">
                                            Scheduled
                                        </option>

                                        <option value="completed">
                                            Completed
                                        </option>

                                        <option value="missed">
                                            Missed
                                        </option>

                                        <option value="cancelled">
                                            Cancelled
                                        </option>

                                    </select>

                                </div>


                                <input
                                    className="staff-schedule-date-filter"
                                    type="date"
                                    value={dateFilter}
                                    onChange={(event) =>
                                        setDateFilter(event.target.value)
                                    }
                                />


                                {(statusFilter !== "all" || dateFilter) && (

                                    <button
                                        className="staff-schedule-clear-filter"
                                        onClick={() => {
                                            setStatusFilter("all");
                                            setDateFilter("");
                                        }}
                                    >

                                        Clear

                                    </button>

                                )}

                            </div>

                        </div>


                        {/* Error */}

                        {error && (

                            <div className="staff-schedule-error">

                                <XCircle size={19} />

                                <span>{error}</span>

                                <button
                                    onClick={() => fetchSchedules()}
                                >
                                    Try Again
                                </button>

                            </div>

                        )}


                        {/* Loading */}

                        {loading ? (

                            <div className="staff-schedule-loading">

                                <div className="staff-schedule-spinner" />

                                <p>Loading your schedules...</p>

                            </div>

                        ) : (

                            <>

                                {/* Empty State */}

                                {filteredSchedules.length === 0 ? (

                                    <div className="staff-schedule-empty">

                                        <div className="staff-schedule-empty-icon">

                                            <CalendarDays size={35} />

                                        </div>

                                        <h3>
                                            No schedules found
                                        </h3>

                                        <p>

                                            {schedules.length === 0
                                                ? "You don't have any assigned schedules yet."
                                                : "Try changing your search or filters."
                                            }

                                        </p>

                                        {(search ||
                                            statusFilter !== "all" ||
                                            dateFilter) && (

                                            <button
                                                onClick={() => {
                                                    setSearch("");
                                                    setStatusFilter("all");
                                                    setDateFilter("");
                                                }}
                                            >
                                                Clear Filters
                                            </button>

                                        )}

                                    </div>

                                ) : (

                                    /* Schedule Cards */

                                    <div className="staff-schedule-list">

                                        {filteredSchedules.map((schedule) => (

                                            <div
                                                className="staff-schedule-card"
                                                key={schedule.schedule_id}
                                            >

                                                <div className="staff-schedule-card-top">

                                                    <div className="staff-schedule-card-course">

                                                        <div className="staff-schedule-course-icon">

                                                            <BookOpen size={22} />

                                                        </div>

                                                        <div>

                                                            <h3>
                                                                {schedule.course_name || "Course"}
                                                            </h3>

                                                            <p>
                                                                {schedule.module_name || "Module"}
                                                            </p>

                                                        </div>

                                                    </div>


                                                    <span
                                                        className={`staff-schedule-status ${getStatusClass(schedule.status)}`}
                                                    >

                                                        {schedule.status || "scheduled"}

                                                    </span>

                                                </div>


                                                <div className="staff-schedule-topic">

                                                    <span>Session Topic</span>

                                                    <h4>
                                                        {schedule.topic || "—"}
                                                    </h4>

                                                </div>


                                                <div className="staff-schedule-card-details">

                                                    <div className="staff-schedule-detail">

                                                        <CalendarDays size={17} />

                                                        <div>

                                                            <span>Date</span>

                                                            <strong>
                                                                {formatDate(schedule.schedule_date)}
                                                            </strong>

                                                        </div>

                                                    </div>


                                                    <div className="staff-schedule-detail">

                                                        <Clock size={17} />

                                                        <div>

                                                            <span>Time</span>

                                                            <strong>
                                                                {formatTime(schedule.start_time)}
                                                                {" - "}
                                                                {formatTime(schedule.end_time)}
                                                            </strong>

                                                        </div>

                                                    </div>


                                                    <div className="staff-schedule-detail">

                                                        <GraduationCap size={18} />

                                                        <div>

                                                            <span>Session Type</span>

                                                            <strong>
                                                                {schedule.session_type || "—"}
                                                            </strong>

                                                        </div>

                                                    </div>

                                                </div>


                                                <div className="staff-schedule-card-footer">

                                                    <span>

                                                        <Clock size={15} />

                                                        {getDuration(
                                                            schedule.start_time,
                                                            schedule.end_time
                                                        )}

                                                    </span>


                                                    <button
                                                        onClick={() =>
                                                            handleViewSchedule(schedule)
                                                        }
                                                    >

                                                        <Eye size={16} />

                                                        View Details

                                                    </button>

                                                </div>

                                            </div>

                                        ))}

                                    </div>

                                )}

                            </>

                        )}

                    </section>


                    {/* Schedule Details Modal */}

                    {selectedSchedule && (

                        <div
                            className="staff-schedule-modal-overlay"
                            onClick={closeDetails}
                        >

                            <div
                                className="staff-schedule-modal"
                                onClick={(event) => event.stopPropagation()}
                            >

                                <div className="staff-schedule-modal-header">

                                    <div>

                                        <h2>Schedule Details</h2>

                                        <p>
                                            Complete information about your session.
                                        </p>

                                    </div>

                                    <button
                                        onClick={closeDetails}
                                        aria-label="Close modal"
                                    >

                                        <X size={21} />

                                    </button>

                                </div>


                                {detailsLoading ? (

                                    <div className="staff-schedule-modal-loading">

                                        <div className="staff-schedule-spinner" />

                                        <p>Loading schedule details...</p>

                                    </div>

                                ) : (

                                    <div className="staff-schedule-modal-body">

                                        <div className="staff-schedule-modal-course">

                                            <div className="staff-schedule-course-icon">

                                                <BookOpen size={25} />

                                            </div>

                                            <div>

                                                <h3>
                                                    {selectedSchedule.course_name || "Course"}
                                                </h3>

                                                <p>
                                                    {selectedSchedule.module_name || "Module"}
                                                </p>

                                            </div>

                                        </div>


                                        <div className="staff-schedule-modal-status">

                                            <span>Status</span>

                                            <strong
                                                className={`staff-schedule-status ${getStatusClass(selectedSchedule.status)}`}
                                            >

                                                {selectedSchedule.status || "scheduled"}

                                            </strong>

                                        </div>


                                        <div className="staff-schedule-modal-topic">

                                            <span>Session Topic</span>

                                            <h3>
                                                {selectedSchedule.topic || "—"}
                                            </h3>

                                        </div>


                                        <div className="staff-schedule-modal-grid">

                                            <div>

                                                <CalendarDays size={19} />

                                                <span>Schedule Date</span>

                                                <strong>
                                                    {formatDate(selectedSchedule.schedule_date)}
                                                </strong>

                                            </div>


                                            <div>

                                                <Clock size={19} />

                                                <span>Start Time</span>

                                                <strong>
                                                    {formatTime(selectedSchedule.start_time)}
                                                </strong>

                                            </div>


                                            <div>

                                                <Clock size={19} />

                                                <span>End Time</span>

                                                <strong>
                                                    {formatTime(selectedSchedule.end_time)}
                                                </strong>

                                            </div>


                                            <div>

                                                <GraduationCap size={19} />

                                                <span>Session Type</span>

                                                <strong>
                                                    {selectedSchedule.session_type || "—"}
                                                </strong>

                                            </div>


                                            <div>

                                                <ClipboardList size={19} />

                                                <span>Schedule ID</span>

                                                <strong>
                                                    #{selectedSchedule.schedule_id}
                                                </strong>

                                            </div>


                                            <div>

                                                <Clock size={19} />

                                                <span>Duration</span>

                                                <strong>
                                                    {getDuration(
                                                        selectedSchedule.start_time,
                                                        selectedSchedule.end_time
                                                    )}
                                                </strong>

                                            </div>

                                        </div>

                                    </div>

                                )}


                                <div className="staff-schedule-modal-footer">

                                    <button
                                        onClick={closeDetails}
                                    >
                                        Close
                                    </button>

                                </div>

                            </div>

                        </div>

                    )}


                </main>

                <Decoration />

            </div>

        </div>

    );

}
