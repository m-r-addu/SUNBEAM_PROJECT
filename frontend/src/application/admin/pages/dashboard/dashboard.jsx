import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Decoration from "../../../../commoncomponents/footerdecoration/footerdecoration";

import {
    Users,
    BookOpen,
    Play,
    CalendarDays,
    CheckCircle,
    ClipboardList,
    Clock,
    PieChart,
    ArrowRight,
    Plus
} from "lucide-react";

import Sidebar from "../../components/sidebar/sidebar";
import "./dashboard.css";

const initialStats = {
    activeStaff: 0,
    totalCourses: 0,
    ongoingCourses: 0,
    upcomingCourses: 0,
    completedCourses: 0,
    totalSchedules: 0,
    completedSchedules: 0,
    totalLogs: 0,
    pendingLogs: 0,
    approvedLogs: 0,
    rejectedLogs: 0,
    totalApprovedHours: 0
};

export default function Dashboard() {

    const navigate = useNavigate();

    const [stats, setStats] = useState(initialStats);
    const [logs, setLogs] = useState([]);

    /* =========================================
       FETCH ADMIN DASHBOARD
    ========================================= */

    useEffect(() => {

        const token = localStorage.getItem("token");

        if (!token) {
            navigate("/login", { replace: true });
            return;
        }

        const headers = {
            Authorization: `Bearer ${token}`
        };

        const fetchDashboard = async () => {

            try {

                const response = await fetch(
                    "http://localhost:4444/api/dashboard/admin",
                    { headers }
                );

                const data = await response.json();

                if (!response.ok || !data.success) {
                    throw new Error(data.message);
                }

                const result = data.dashboard;
                console.log(result);

                const totalCourses =
                    Number(result.total_courses) || 0;

                const ongoingCourses =
                    Number(result.ongoing_courses) || 0;

                const upcomingCourses =
                    Number(result.upcoming_courses) || 0;

                const completedCourses =
                    result.completed_courses != null
                        ? Number(result.completed_courses) || 0
                        : Math.max(
                            0,
                            totalCourses -
                            ongoingCourses -
                            upcomingCourses
                        );

                setStats({

                    activeStaff:
                        Number(result.active_staff) || 0,

                    totalCourses,

                    ongoingCourses,

                    upcomingCourses,

                    completedCourses,

                    totalSchedules:
                        Number(result.total_schedules) || 0,

                    completedSchedules:
                        Number(result.completed_schedules) || 0,

                    totalLogs:
                        Number(result.total_logs) || 0,

                    pendingLogs:
                        Number(result.pending_logs) || 0,

                    approvedLogs:
                        Number(result.approved_logs) || 0,

                    rejectedLogs:
                        Number(result.rejected_logs) || 0,

                    totalApprovedHours:
                        Number(result.total_approved_hours) || 0

                });

            } catch (error) {

                console.error(
                    "Dashboard API error:",
                    error
                );

            }

        };

        /* =========================================
           FETCH RECENT TEACHING LOGS
        ========================================= */

        const fetchRecentLogs = async () => {

            try {

                const response = await fetch(
                    "http://localhost:4444/api/logs/all",
                    { headers }
                );

                const data = await response.json();

                if (!response.ok || !data.success) {
                    throw new Error(data.message);
                }

                const result = data.logs || [];

                setLogs(

                    Array.isArray(result)
                        ? [...result]
                            .sort(
                                (a, b) =>
                                    new Date(b.submitted_at) -
                                    new Date(a.submitted_at)
                            )
                            .slice(0, 4)
                        : []

                );

            } catch (error) {

                console.error(
                    "Teaching logs API error:",
                    error
                );

            }

        };

        fetchDashboard();
        fetchRecentLogs();

    }, [navigate]);

    /* =========================================
       STATISTICS CARDS
    ========================================= */

    const statCards = [

        {
            title: "Active Staff",
            value: stats.activeStaff,
            icon: Users,
            color: "purple"
        },

        {
            title: "Total Courses",
            value: stats.totalCourses,
            icon: BookOpen,
            color: "blue"
        },

        {
            title: "Ongoing Courses",
            value: stats.ongoingCourses,
            icon: Play,
            color: "green"
        },

        {
            title: "Upcoming Courses",
            value: stats.upcomingCourses,
            icon: CalendarDays,
            color: "orange"
        },

        {
            title: "Total Schedules",
            value: stats.totalSchedules,
            icon: CalendarDays,
            color: "blue"
        },

        {
            title: "Completed Schedules",
            value: stats.completedSchedules,
            icon: CheckCircle,
            color: "green"
        },

        {
            title: "Pending Teaching Logs",
            value: stats.pendingLogs,
            icon: ClipboardList,
            color: "purple"
        },

        {
            title: "Approved Teaching Hours",
            value: stats.totalApprovedHours,
            icon: Clock,
            color: "blue"
        }

    ];

    /* =========================================
       COURSE STATUS CHART
    ========================================= */

    const courseTotal =
        stats.ongoingCourses +
        stats.upcomingCourses +
        stats.completedCourses;

    const ongoingPercent = courseTotal
        ? (stats.ongoingCourses / courseTotal) * 100
        : 0;

    const upcomingPercent = courseTotal
        ? (stats.upcomingCourses / courseTotal) * 100
        : 0;

    const completedPercent = courseTotal
        ? (stats.completedCourses / courseTotal) * 100
        : 0;

    const chartStyle = {

        background: courseTotal

            ? `conic-gradient(
                #7838f5 0% ${ongoingPercent}%,
                #3478f6 ${ongoingPercent}%
                ${ongoingPercent + upcomingPercent}%,
                #43c477 ${ongoingPercent + upcomingPercent}% 100%
            )`

            : "#eee9fa"

    };

    const courseStatuses = [

        {
            title: "Ongoing",
            value: stats.ongoingCourses,
            percent: ongoingPercent,
            color: "#7838f5"
        },

        {
            title: "Upcoming",
            value: stats.upcomingCourses,
            percent: upcomingPercent,
            color: "#3478f6"
        },

        {
            title: "Completed",
            value: stats.completedCourses,
            percent: completedPercent,
            color: "#43c477"
        }

    ];

    /* =========================================
       QUICK ACTIONS
    ========================================= */

    const quickActions = [

        {
            title: "Add Course",
            icon: Plus,
            path: "/app/admin/courses",
            primary: true
        },

        {
            title: "Manage Staff",
            icon: Users,
            path: "/app/admin/staff"
        },

        {
            title: "View Schedules",
            icon: CalendarDays,
            path: "/app/admin/daily-schedule"
        },

        {
            title: "View Logs",
            icon: ClipboardList,
            path: "/app/admin/teaching-logs"
        }

    ];

    /* =========================================
       JSX
    ========================================= */

    return (

        <div className="admin-dashboard-layout">

            {/* Sidebar */}

            <Sidebar />

            <div className="admin-dashboard-right">

                <main className="admin-dashboard-main">

                    {/* Welcome Background Decoration */}

                    <svg
                        className="admin-dashboard-wave"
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

                    {/* Welcome Section */}

                    <section className="admin-dashboard-welcome">

                        <div className="admin-welcome-content">

                            <h1>
                                Welcome back, <span>Admin!</span> 👋
                            </h1>


                        </div>

                    </section>

                    {/* Statistics Cards */}

                    <section className="admin-dashboard-stats">

                        {statCards.map((item) => {

                            const Icon = item.icon;

                            return (

                                <div
                                    className="admin-dashboard-stat-card"
                                    key={item.title}
                                >

                                    <div
                                        className={
                                            `admin-dashboard-stat-icon ${item.color}`
                                        }
                                    >

                                        <Icon
                                            size={29}
                                            strokeWidth={2.5}
                                        />

                                    </div>

                                    <div className="admin-dashboard-stat-info">

                                        <p>{item.title}</p>

                                        <h2>{item.value}</h2>

                                    </div>

                                </div>

                            );

                        })}

                    </section>

                    {/* Course Status and Recent Logs */}

                    <section className="admin-dashboard-panels">

                        {/* Course Status */}

                        <div className="admin-dashboard-panel">

                            <div className="admin-dashboard-panel-heading">

                                <PieChart
                                    size={26}
                                    color="#7838f5"
                                    fill="#7838f5"
                                />

                                <h2>Course Status</h2>

                            </div>

                            <div className="admin-course-chart-content">

                                <div
                                    className="admin-course-donut"
                                    style={chartStyle}
                                >

                                    <div className="admin-course-donut-center">

                                        <strong>
                                            {stats.totalCourses}
                                        </strong>

                                        <span>
                                            Total
                                            <br />
                                            Courses
                                        </span>

                                    </div>

                                </div>

                                <div className="admin-course-legend">

                                    {courseStatuses.map((item) => (

                                        <div
                                            className="admin-course-legend-item"
                                            key={item.title}
                                        >

                                            <span
                                                className="admin-course-legend-dot"
                                                style={{
                                                    background: item.color
                                                }}
                                            ></span>

                                            <span>{item.title}</span>

                                            <strong>

                                                {item.value}

                                                {" "}

                                                (
                                                {item.percent.toFixed(1)}
                                                %)

                                            </strong>

                                        </div>

                                    ))}

                                </div>

                            </div>

                        </div>

                        {/* Recent Teaching Logs */}

                        <div className="admin-dashboard-panel">

                            <div className="admin-dashboard-panel-heading">

                                <ClipboardList
                                    size={26}
                                    color="#7838f5"
                                    fill="#7838f5"
                                />

                                <h2>Recent Teaching Logs</h2>

                                <button
                                    className="admin-view-all-btn"
                                    onClick={() =>
                                        navigate(
                                            "/app/admin/teaching-logs"
                                        )
                                    }
                                >

                                    View All

                                    <ArrowRight size={17} />

                                </button>

                            </div>

                            <div className="admin-dashboard-table-wrapper">

                                <table className="admin-dashboard-table">

                                    <thead>

                                        <tr>

                                            <th>Course</th>

                                            <th>Staff</th>

                                            <th>Hours</th>

                                            <th>Status</th>

                                        </tr>

                                    </thead>

                                    <tbody>

                                        {logs.length === 0 ? (

                                            <tr>

                                                <td
                                                    colSpan={4}
                                                    className="admin-dashboard-empty"
                                                >

                                                    No teaching logs available

                                                </td>

                                            </tr>

                                        ) : (

                                            logs.map((log) => {

                                                const status =
                                                    (
                                                        log.status ||
                                                        "pending"
                                                    ).toLowerCase();

                                                return (

                                                    <tr key={log.log_id}>

                                                        {/* Course Name */}

                                                        <td>

                                                            {log.course_name ||
                                                                "—"}

                                                        </td>

                                                        {/* Staff Name */}

                                                        <td>

                                                            {log.staff_name ||
                                                                "—"}

                                                        </td>

                                                        {/* Completed Hours */}

                                                        <td>

                                                            {Number(
                                                                log.hours_completed
                                                            ) || 0}

                                                            h

                                                        </td>

                                                        {/* Status */}

                                                        <td>

                                                            <span
                                                                className={
                                                                    `admin-log-status ${status}`
                                                                }
                                                            >

                                                                {status}

                                                            </span>

                                                        </td>

                                                    </tr>

                                                );

                                            })

                                        )}

                                    </tbody>

                                </table>

                            </div>

                        </div>


                    </section>



                </main>

                <Decoration/>




            </div>


        </div>

    );

}