import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Decoration from "../../../../commoncomponents/footerdecoration/footerdecoration";
import {
    getAdminDashboard,
    getAllTeachingLogs
} from "../../../../services/admin/dashboardService";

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
    Plus,
    FileDown,
    LoaderCircle
} from "lucide-react";

import { getAdminReport } from "../../../../services/admin/reportService";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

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
    const [generatingReport, setGeneratingReport] = useState(false);

    /* =========================================
       FETCH ADMIN DASHBOARD
    ========================================= */


    useEffect(() => {

        const token = localStorage.getItem("token");

        if (!token) {
            navigate("/login", { replace: true });
            return;
        }

        // Fetch dashboard statistics
        const fetchDashboard = async () => {

            try {

                const result = await getAdminDashboard();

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

                    activeStaff: Number(result.active_staff) || 0,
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

                console.error("Dashboard API error:", error);

            }

        };


        // Fetch recent teaching logs
        const fetchRecentLogs = async () => {

            try {

                const result = await getAllTeachingLogs();

                setLogs(result);

            } catch (error) {

                console.error("Teaching logs API error:", error);

            }

        };


        fetchDashboard();
        fetchRecentLogs();

    }, [navigate]);


    /* =========================================
       GENERATE AND DOWNLOAD ADMIN PDF REPORT
    ========================================= */

    const handleGenerateReport = async () => {
        if (generatingReport) return;

        setGeneratingReport(true);

        try {
            const response = await getAdminReport();
            const report = response?.report;

            if (!response?.success || !report) {
                throw new Error(response?.message || "Report data is unavailable.");
            }

            const doc = new jsPDF({ orientation: "landscape", unit: "mm", format: "a4" });
            const pageWidth = doc.internal.pageSize.getWidth();
            const pageHeight = doc.internal.pageSize.getHeight();
            const safeValue = (value) => {
                if (value === null || value === undefined || value === "") return "—";
                if (typeof value === "object") return JSON.stringify(value);
                return String(value);
            };

            const titleCase = (value) => String(value)
                .replace(/_/g, " ")
                .replace(/([a-z])([A-Z])/g, "$1 $2")
                .replace(/\b\w/g, (letter) => letter.toUpperCase());

            const addFooter = () => {
                const totalPages = doc.internal.getNumberOfPages();
                for (let page = 1; page <= totalPages; page += 1) {
                    doc.setPage(page);
                    doc.setDrawColor(225, 220, 242);
                    doc.line(14, pageHeight - 12, pageWidth - 14, pageHeight - 12);
                    doc.setFont("helvetica", "normal");
                    doc.setFontSize(8);
                    doc.setTextColor(110, 105, 140);
                    doc.text("CourseHub | Admin Report", 14, pageHeight - 7);
                    doc.text(`Page ${page} of ${totalPages}`, pageWidth - 14, pageHeight - 7, { align: "right" });
                }
            };

            const addSection = (heading, rows) => {
                const data = Array.isArray(rows) ? rows : [];
                doc.addPage();
                doc.setFont("helvetica", "bold");
                doc.setFontSize(18);
                doc.setTextColor(28, 25, 70);
                doc.text(heading, 14, 19);
                doc.setDrawColor(120, 56, 245);
                doc.setLineWidth(1.1);
                doc.line(14, 24, 62, 24);

                if (!data.length) {
                    doc.setFont("helvetica", "normal");
                    doc.setFontSize(11);
                    doc.setTextColor(120, 115, 145);
                    doc.text("No records available.", 14, 36);
                    return;
                }

                const columns = [...new Set(data.flatMap((row) =>
                    row && typeof row === "object" && !Array.isArray(row) ? Object.keys(row) : ["value"]
                ))];
                const body = data.map((row) => columns.map((key) =>
                    safeValue(key === "value" ? row : row?.[key])
                ));

                autoTable(doc, {
                    startY: 31,
                    head: [columns.map(titleCase)],
                    body,
                    theme: "grid",
                    styles: {
                        font: "helvetica",
                        fontSize: 8,
                        cellPadding: 2.5,
                        overflow: "linebreak",
                        textColor: [45, 43, 75],
                        lineColor: [229, 225, 242],
                        lineWidth: 0.15
                    },
                    headStyles: {
                        fillColor: [91, 33, 190],
                        textColor: [255, 255, 255],
                        fontStyle: "bold"
                    },
                    alternateRowStyles: { fillColor: [248, 246, 255] },
                    margin: { left: 14, right: 14, bottom: 17 },
                    didDrawPage: () => {
                        doc.setFontSize(8);
                    }
                });
            };

            // Teaching logs need a purpose-built layout. A single table with
            // every database column makes the columns too narrow to read.
            const addTeachingLogSection = (rows) => {
                const data = Array.isArray(rows) ? rows : [];
                doc.addPage();
                doc.setFont("helvetica", "bold");
                doc.setFontSize(18);
                doc.setTextColor(28, 25, 70);
                doc.text("Teaching Log Report", 14, 19);
                doc.setDrawColor(120, 56, 245);
                doc.setLineWidth(1.1);
                doc.line(14, 24, 62, 24);

                if (!data.length) {
                    doc.setFont("helvetica", "normal");
                    doc.setFontSize(11);
                    doc.setTextColor(120, 115, 145);
                    doc.text("No teaching log records available.", 14, 36);
                    return;
                }

                const value = (row, ...keys) => {
                    for (const key of keys) {
                        if (row?.[key] !== undefined && row?.[key] !== null && row?.[key] !== "") {
                            return safeValue(row[key]);
                        }
                    }
                    return "—";
                };

                const tableOptions = {
                    theme: "grid",
                    styles: {
                        font: "helvetica",
                        fontSize: 7,
                        cellPadding: 2,
                        overflow: "linebreak",
                        valign: "middle",
                        textColor: [45, 43, 75],
                        lineColor: [229, 225, 242],
                        lineWidth: 0.15
                    },
                    headStyles: {
                        fillColor: [91, 33, 190],
                        textColor: [255, 255, 255],
                        fontStyle: "bold",
                        fontSize: 7
                    },
                    alternateRowStyles: { fillColor: [248, 246, 255] },
                    margin: { left: 14, right: 14, bottom: 17 },
                    pageBreak: "auto",
                    rowPageBreak: "avoid"
                };

                doc.setFont("helvetica", "bold");
                doc.setFontSize(11);
                doc.setTextColor(40, 37, 78);
                doc.text("Schedule and Staff Details", 14, 34);
                autoTable(doc, {
                    ...tableOptions,
                    startY: 38,
                    head: [["Log ID", "Schedule ID", "Schedule Date", "Course", "Module", "Staff", "Staff Email"]],
                    body: data.map(row => [
                        value(row, "log_id"), value(row, "schedule_id"), value(row, "schedule_date"),
                        value(row, "course_name"), value(row, "module_name"),
                        value(row, "staff_name"), value(row, "staff_email")
                    ]),
                    columnStyles: {
                        0: { cellWidth: 13 }, 1: { cellWidth: 17 }, 2: { cellWidth: 25 },
                        3: { cellWidth: 39 }, 4: { cellWidth: 35 }, 5: { cellWidth: 35 },
                        6: { cellWidth: "auto" }
                    }
                });

                let nextY = doc.lastAutoTable.finalY + 10;
                if (nextY > pageHeight - 55) {
                    doc.addPage();
                    nextY = 20;
                }
                doc.setFont("helvetica", "bold");
                doc.setFontSize(11);
                doc.setTextColor(40, 37, 78);
                doc.text("Teaching Details", 14, nextY);
                autoTable(doc, {
                    ...tableOptions,
                    startY: nextY + 4,
                    head: [["Log ID", "Session Type", "Scheduled Start", "Scheduled End", "Actual Start", "Actual End", "Hours", "Topics Covered"]],
                    body: data.map(row => [
                        value(row, "log_id"), value(row, "session_type"), value(row, "start_time"),
                        value(row, "end_time"), value(row, "actual_start_time"),
                        value(row, "actual_end_time"), value(row, "hours_completed"),
                        value(row, "topics_covered")
                    ]),
                    columnStyles: {
                        0: { cellWidth: 13 }, 1: { cellWidth: 22 }, 2: { cellWidth: 23 },
                        3: { cellWidth: 23 }, 4: { cellWidth: 23 }, 5: { cellWidth: 23 },
                        6: { cellWidth: 16 }, 7: { cellWidth: "auto" }
                    }
                });

                nextY = doc.lastAutoTable.finalY + 10;
                if (nextY > pageHeight - 55) {
                    doc.addPage();
                    nextY = 20;
                }
                doc.setFont("helvetica", "bold");
                doc.setFontSize(11);
                doc.setTextColor(40, 37, 78);
                doc.text("Approval and Review Details", 14, nextY);
                autoTable(doc, {
                    ...tableOptions,
                    startY: nextY + 4,
                    head: [["Log ID", "Status", "Rejection Reason", "Reviewed By", "Reviewer Name", "Reviewed At", "Submitted At", "Updated At"]],
                    body: data.map(row => [
                        value(row, "log_id"), value(row, "status"), value(row, "rejection_reason"),
                        value(row, "reviewed_by"), value(row, "reviewer_name"),
                        value(row, "reviewed_at"), value(row, "submitted_at"), value(row, "updated_at")
                    ]),
                    columnStyles: {
                        0: { cellWidth: 13 }, 1: { cellWidth: 20 }, 2: { cellWidth: 42 },
                        3: { cellWidth: 20 }, 4: { cellWidth: 28 }, 5: { cellWidth: 32 },
                        6: { cellWidth: 32 }, 7: { cellWidth: "auto" }
                    }
                });
            };

            // Cover and overview page
            doc.setFillColor(248, 246, 255);
            doc.rect(0, 0, pageWidth, pageHeight, "F");
            doc.setFillColor(91, 33, 190);
            doc.roundedRect(14, 14, pageWidth - 28, 42, 5, 5, "F");
            doc.setFont("helvetica", "bold");
            doc.setFontSize(25);
            doc.setTextColor(255, 255, 255);
            doc.text("CourseHub", 24, 32);
            doc.setFontSize(12);
            doc.setFont("helvetica", "normal");
            doc.text("Administrator Report", 24, 44);

            doc.setTextColor(40, 37, 78);
            doc.setFont("helvetica", "bold");
            doc.setFontSize(17);
            doc.text("Report Overview", 14, 72);
            doc.setFont("helvetica", "normal");
            doc.setFontSize(9);
            doc.setTextColor(105, 100, 135);
            const generatedAt = report.generatedAt || response.generatedAt || new Date().toISOString();
            doc.text(`Generated: ${new Date(generatedAt).toLocaleString()}`, 14, 79);

            const overview = report.overview || {};
            const overviewEntries = Object.entries(overview);
            const overviewRows = overviewEntries.map(([key, value]) => [titleCase(key), safeValue(value)]);
            if (overviewRows.length) {
                autoTable(doc, {
                    startY: 87,
                    head: [["Metric", "Value"]],
                    body: overviewRows,
                    theme: "grid",
                    styles: { fontSize: 9, cellPadding: 3, textColor: [45, 43, 75], lineColor: [229, 225, 242] },
                    headStyles: { fillColor: [91, 33, 190], textColor: [255, 255, 255] },
                    alternateRowStyles: { fillColor: [248, 246, 255] },
                    margin: { left: 14, right: 14, bottom: 17 }
                });
            } else {
                doc.setFontSize(10);
                doc.text("Overview metrics are not available.", 14, 91);
            }

            addSection("Course-wise Report", report.courseReport?.data);
            addSection("Staff Performance Report", report.staffReport?.data);
            addSection("Module-wise Report", report.moduleReport?.data);
            addSection("Complete Schedule Report", report.scheduleReport?.data);
            addTeachingLogSection(report.teachingLogReport?.data);
            addSection("Monthly Schedule Report", report.monthlyScheduleReport);
            addSection("Monthly Teaching Hours Report", report.monthlyTeachingHoursReport);

            addFooter();
            const date = new Date().toISOString().slice(0, 10);
            doc.save(`CourseHub_Admin_Report_${date}.pdf`);
        } catch (error) {
            console.error("Generate report error:", error);
            window.alert(error?.response?.data?.message || error.message || "Unable to generate the report.");
        } finally {
            setGeneratingReport(false);
        }
    };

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

                        <button
                            type="button"
                            className="admin-generate-report-btn"
                            onClick={handleGenerateReport}
                            disabled={generatingReport}
                        >
                            {generatingReport ? (
                                <LoaderCircle size={19} className="admin-report-spinner" />
                            ) : (
                                <FileDown size={19} />
                            )}
                            <span>{generatingReport ? "Generating Report..." : "Generate Report"}</span>
                        </button>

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

                <Decoration />




            </div>


        </div>

    );

}