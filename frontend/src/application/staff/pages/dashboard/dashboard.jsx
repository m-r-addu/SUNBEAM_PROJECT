
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import Decoration from "../../../../commoncomponents/footerdecoration/footerdecoration";

import {
    CalendarDays,
    CalendarCheck,
    CheckCircle,
    XCircle,
    ClipboardList,
    Clock,
    BookOpen,
    TrendingUp,
    PieChart,
    ArrowRight
} from "lucide-react";

import { getStaffDashboard } from "../../../../services/staff/dashboardService";

import Sidebar from "../../components/sidebar/sidebar";
import "./dashboard.css";


const initialStats = {
    totalSchedules: 0,
    upcomingSchedules: 0,
    completedSchedules: 0,
    missedSchedules: 0,
    totalTeachingLogs: 0,
    pendingLogs: 0,
    approvedLogs: 0,
    rejectedLogs: 0,
    approvedHours: 0
};


export default function Dashboard() {

    const navigate = useNavigate();

    const [stats, setStats] = useState(initialStats);
    const [loading, setLoading] = useState(true);


    /* =========================================
       FETCH STAFF DASHBOARD
    ========================================= */

    useEffect(() => {

        const token = localStorage.getItem("token");

        if (!token) {
            navigate("/login", { replace: true });
            return;
        }

        const fetchDashboard = async () => {

            try {

                const response = await getStaffDashboard();

                if (!response.success) {
                    throw new Error(
                        response.message || "Failed to fetch dashboard"
                    );
                }

                const result = response.dashboard;

                setStats({

                    totalSchedules:
                        Number(result.total_schedules) || 0,

                    upcomingSchedules:
                        Number(result.upcoming_schedules) || 0,

                    completedSchedules:
                        Number(result.completed_schedules) || 0,

                    missedSchedules:
                        Number(result.missed_schedules) || 0,

                    totalTeachingLogs:
                        Number(result.total_teaching_logs) || 0,

                    pendingLogs:
                        Number(result.pending_logs) || 0,

                    approvedLogs:
                        Number(result.approved_logs) || 0,

                    rejectedLogs:
                        Number(result.rejected_logs) || 0,

                    approvedHours:
                        Number(result.approved_hours) || 0

                });

            } catch (error) {

                console.error(
                    "Staff Dashboard API Error:",
                    error
                );

            } finally {

                setLoading(false);

            }

        };

        fetchDashboard();

    }, [navigate]);


    /* =========================================
       STATISTICS CARDS
    ========================================= */

    const statCards = [

        {
            title: "Total Schedules",
            value: stats.totalSchedules,
            icon: CalendarDays,
            color: "purple"
        },

        {
            title: "Upcoming Schedules",
            value: stats.upcomingSchedules,
            icon: CalendarCheck,
            color: "blue"
        },

        {
            title: "Completed Schedules",
            value: stats.completedSchedules,
            icon: CheckCircle,
            color: "green"
        },

        {
            title: "Missed Schedules",
            value: stats.missedSchedules,
            icon: XCircle,
            color: "orange"
        },

        {
            title: "Total Teaching Logs",
            value: stats.totalTeachingLogs,
            icon: ClipboardList,
            color: "purple"
        },

        {
            title: "Pending Logs",
            value: stats.pendingLogs,
            icon: Clock,
            color: "orange"
        },

        {
            title: "Approved Logs",
            value: stats.approvedLogs,
            icon: CheckCircle,
            color: "green"
        },

        {
            title: "Rejected Logs",
            value: stats.rejectedLogs,
            icon: XCircle,
            color: "red"
        },

        {
            title: "Approved Teaching Hours",
            value: `${stats.approvedHours.toFixed(2)} hrs`,
            icon: BookOpen,
            color: "blue"
        }

    ];


    /* =========================================
       SCHEDULE GRAPH DATA
    ========================================= */

    const scheduleTotal =
        stats.upcomingSchedules +
        stats.completedSchedules +
        stats.missedSchedules;

    const scheduleStatuses = [

        {
            title: "Upcoming",
            value: stats.upcomingSchedules,
            percent: scheduleTotal
                ? (stats.upcomingSchedules / scheduleTotal) * 100
                : 0,
            color: "blue"
        },

        {
            title: "Completed",
            value: stats.completedSchedules,
            percent: scheduleTotal
                ? (stats.completedSchedules / scheduleTotal) * 100
                : 0,
            color: "green"
        },

        {
            title: "Missed",
            value: stats.missedSchedules,
            percent: scheduleTotal
                ? (stats.missedSchedules / scheduleTotal) * 100
                : 0,
            color: "orange"
        }

    ];


    /* =========================================
       TEACHING LOG GRAPH DATA
    ========================================= */

    const logTotal =
        stats.pendingLogs +
        stats.approvedLogs +
        stats.rejectedLogs;

    const logStatuses = [

        {
            title: "Pending",
            value: stats.pendingLogs,
            percent: logTotal
                ? (stats.pendingLogs / logTotal) * 100
                : 0,
            color: "orange"
        },

        {
            title: "Approved",
            value: stats.approvedLogs,
            percent: logTotal
                ? (stats.approvedLogs / logTotal) * 100
                : 0,
            color: "green"
        },

        {
            title: "Rejected",
            value: stats.rejectedLogs,
            percent: logTotal
                ? (stats.rejectedLogs / logTotal) * 100
                : 0,
            color: "red"
        }

    ];


    /* =========================================
       GRAPH COMPONENT - HISTOGRAM
    ========================================= */

    const StatusGraph = ({ items, total, loading }) => {

        const maxValue = Math.max(
            ...items.map((item) => item.value),
            1
        );

        return (

            <div className="staff-status-graph">

                <div className="staff-histogram">

                    {items.map((item) => {

                        const barHeight = item.value
                            ? Math.max((item.value / maxValue) * 100, 5)
                            : 0;

                        return (

                            <div
                                className="staff-histogram-column"
                                key={item.title}
                            >

                                <strong className="staff-histogram-value">
                                    {loading ? "—" : item.value}
                                </strong>

                                <div className="staff-histogram-bar-area">

                                    <div
                                        className={`staff-histogram-bar ${item.color}`}
                                        style={{
                                            height: loading
                                                ? "0%"
                                                : `${barHeight}%`
                                        }}
                                    />

                                </div>

                                <span className="staff-histogram-label">
                                    {item.title}
                                </span>

                                <span className="staff-histogram-percent">
                                    {loading
                                        ? ""
                                        : `${item.percent.toFixed(1)}%`
                                    }
                                </span>

                            </div>

                        );

                    })}

                </div>


                <div className="staff-graph-footer">

                    <span>Total Records</span>

                    <strong>
                        {loading ? "—" : total}
                    </strong>

                </div>

            </div>

        );

    };


    /* =========================================
       JSX
    ========================================= */

    return (

        <div className="staff-dashboard-layout">

            {/* Sidebar */}

            <Sidebar />


            <div className="staff-dashboard-right">

                <main className="staff-dashboard-main">

                    {/* Welcome Background Decoration */}

                    <svg
                        className="staff-dashboard-wave"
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

                    <section className="staff-dashboard-welcome">

                        <div className="staff-welcome-content">

                            <h1>
                                Welcome back, <span>Staff!</span> 👋
                            </h1>

                        </div>

                    </section>


                    {/* Statistics Cards */}

                    <section className="staff-dashboard-stats">

                        {statCards.map((item) => {

                            const Icon = item.icon;

                            return (

                                <div
                                    className="staff-dashboard-stat-card"
                                    key={item.title}
                                >

                                    <div
                                        className={
                                            `staff-dashboard-stat-icon ${item.color}`
                                        }
                                    >

                                        <Icon
                                            size={29}
                                            strokeWidth={2.5}
                                        />

                                    </div>


                                    <div className="staff-dashboard-stat-info">

                                        <p>{item.title}</p>

                                        <h2>
                                            {loading ? "—" : item.value}
                                        </h2>

                                    </div>

                                </div>

                            );

                        })}

                    </section>


                    {/* Dashboard Graph Panels */}

                    <section className="staff-dashboard-panels">


                        {/* Schedule Overview */}

                        <div className="staff-dashboard-panel">

                            <div className="staff-dashboard-panel-heading">

                                <PieChart
                                    size={26}
                                    color="#7838f5"
                                />

                                <h2>Schedule Overview</h2>

                                <button
                                    className="staff-view-all-btn"
                                    onClick={() =>
                                        navigate("/app/staff/schedules")
                                    }
                                >

                                    View All

                                    <ArrowRight size={17} />

                                </button>

                            </div>


                            <StatusGraph
                                items={scheduleStatuses}
                                total={scheduleTotal}
                                loading={loading}
                            />

                        </div>


                        {/* Teaching Log Overview */}

                        <div className="staff-dashboard-panel">

                            <div className="staff-dashboard-panel-heading">

                                <ClipboardList
                                    size={26}
                                    color="#7838f5"
                                />

                                <h2>Teaching Log Overview</h2>

                                <button
                                    className="staff-view-all-btn"
                                    onClick={() =>
                                        navigate("/app/staff/teaching-logs")
                                    }
                                >

                                    View All

                                    <ArrowRight size={17} />

                                </button>

                            </div>


                            <StatusGraph
                                items={logStatuses}
                                total={logTotal}
                                loading={loading}
                            />

                        </div>


                    </section>


                    {/* Workload Summary */}

                    <section className="staff-dashboard-workload">

                        <div className="staff-workload-icon">

                            <TrendingUp
                                size={27}
                                strokeWidth={2.4}
                            />

                        </div>

                        <div className="staff-workload-info">

                            <h2>My Teaching Workload</h2>

                            <p>
                                Your total approved teaching hours
                            </p>

                        </div>

                        <div className="staff-workload-hours">

                            <strong>
                                {loading
                                    ? "—"
                                    : stats.approvedHours.toFixed(2)
                                }
                            </strong>

                            <span>Approved Hours</span>

                        </div>

                        <button
                            className="staff-workload-btn"
                            onClick={() =>
                                navigate("/app/staff/workload")
                            }
                        >

                            View Workload

                            <ArrowRight size={18} />

                        </button>

                    </section>


                </main>

                <Decoration />

            </div>

        </div>

    );

}
