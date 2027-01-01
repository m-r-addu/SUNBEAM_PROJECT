import { useEffect, useMemo, useState } from "react";
import {
    BookOpenText,
    Plus,
    Search,
    RefreshCw,
    Clock,
    CheckCircle2,
    XCircle,
    FileText,
    Download,
    X,
    GraduationCap,
    CalendarDays,
    Timer,
    BookOpen,
    MessageSquareText
} from "lucide-react";

import Sidebar from "../../components/sidebar/sidebar";
import Decoration from "../../../../commoncomponents/footerdecoration/footerdecoration";

import {
    getMyTeachingLogs,
    addTeachingLog,
    downloadTeachingLogAttachment,
    updateTeachingLog
} from "../../../../services/staff/teachingLogService";

import { getMySchedules } from "../../../../services/staff/scheduleService";
import "./teachingLogs.css";

const initialForm = {
    scheduleId: "",
    topicsCovered: "",
    actualStartTime: "",
    actualEndTime: "",
    hoursCompleted: "",
    remarks: ""
};

const readArray = (response, key) => {
    if (Array.isArray(response)) return response;
    if (Array.isArray(response?.[key])) return response[key];
    if (Array.isArray(response?.data?.[key])) return response.data[key];
    if (Array.isArray(response?.data)) return response.data;
    return [];
};

const formatDate = (date) => {
    if (!date) return "N/A";
    const parsed = new Date(date);
    if (Number.isNaN(parsed.getTime())) return "N/A";

    return parsed.toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric"
    });
};

const formatTime = (time) => {
    if (!time) return "N/A";
    const [hours, minutes] = String(time).split(":");
    const date = new Date();
    date.setHours(Number(hours), Number(minutes), 0);

    return date.toLocaleTimeString("en-IN", {
        hour: "2-digit",
        minute: "2-digit"
    });
};

const getStatusIcon = (status) => {
    if (status === "approved") return <CheckCircle2 size={15} />;
    if (status === "rejected") return <XCircle size={15} />;
    return <Clock size={15} />;
};

function TeachingLogs() {
    const [logs, setLogs] = useState([]);
    const [schedules, setSchedules] = useState([]);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [downloadingId, setDownloadingId] = useState(null);

    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("all");

    const [showModal, setShowModal] = useState(false);
    const [selectedLog, setSelectedLog] = useState(null);
    const [form, setForm] = useState(initialForm);

    const [error, setError] = useState("");
    const [message, setMessage] = useState("");

    const loadData = async () => {
        try {
            setLoading(true);
            setError("");

            const [logResponse, scheduleResponse] = await Promise.all([
                getMyTeachingLogs(),
                getMySchedules()
            ]);

            setLogs(readArray(logResponse, "logs"));
            setSchedules(readArray(scheduleResponse, "schedules"));
        } catch (err) {
            setError(
                err.response?.data?.message ||
                err.message ||
                "Failed to load teaching logs."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadData();
    }, []);

    const availableSchedules = useMemo(() => {
        const submittedIds = new Set(
            logs.map((log) => Number(log.schedule_id))
        );

        const rejectedIds = new Set(
            logs
                .filter((log) => log.status === "rejected")
                .map((log) => Number(log.schedule_id))
        );

        return schedules.filter((schedule) => {
            const scheduleId = Number(schedule.schedule_id);

            // Show new scheduled sessions
            const isNewSchedule =
                schedule.status === "scheduled" &&
                !submittedIds.has(scheduleId);

            // Also show schedules whose teaching logs were rejected
            const isRejectedSchedule = rejectedIds.has(scheduleId);

            return isNewSchedule || isRejectedSchedule;
        });
    }, [schedules, logs]);

    const filteredLogs = useMemo(() => {
        return logs.filter((log) => {
            const searchText = [
                log.course_name,
                log.module_name,
                log.topics_covered,
                log.topic,
                log.scheduled_topic
            ].join(" ").toLowerCase();

            return (
                searchText.includes(search.toLowerCase()) &&
                (statusFilter === "all" || log.status === statusFilter)
            );
        });
    }, [logs, search, statusFilter]);

    const stats = useMemo(() => ({
        total: logs.length,
        pending: logs.filter((log) => log.status === "pending").length,
        approved: logs.filter((log) => log.status === "approved").length,
        rejected: logs.filter((log) => log.status === "rejected").length,
        hours: logs
            .filter((log) => log.status === "approved")
            .reduce((sum, log) => sum + Number(log.hours_completed || 0), 0)
    }), [logs]);

    const openAddModal = () => {
        setForm(initialForm);
        setError("");
        setShowModal(true);
    };

    const closeModal = () => {
        if (submitting) return;
        setShowModal(false);
        setForm(initialForm);
        setError("");
    };

    const handleChange = (event) => {
        const { name, value } = event.target;
        setForm((previous) => ({ ...previous, [name]: value }));
    };

    const handleSubmit = async (event) => {
        event.preventDefault();

        if (!form.scheduleId) {
            setError("Please select a schedule.");
            return;
        }

        if (
            !form.topicsCovered.trim() ||
            !form.actualStartTime ||
            !form.actualEndTime ||
            form.hoursCompleted === ""
        ) {
            setError("Please fill in all required fields.");
            return;
        }

        if (form.actualStartTime >= form.actualEndTime) {
            setError("Actual end time must be greater than start time.");
            return;
        }

        if (
            !Number.isFinite(Number(form.hoursCompleted)) ||
            Number(form.hoursCompleted) <= 0
        ) {
            setError("Enter valid completed hours greater than zero.");
            return;
        }

        setSubmitting(true);
        setError("");
        setMessage("");

        try {
            // Check whether this schedule already has a rejected log
            const rejectedLog = logs.find(
                (log) =>
                    Number(log.schedule_id) === Number(form.scheduleId) &&
                    log.status === "rejected"
            );

            const logData = {
                topicsCovered: form.topicsCovered.trim(),
                actualStartTime: form.actualStartTime,
                actualEndTime: form.actualEndTime,
                hoursCompleted: Number(form.hoursCompleted),
                remarks: form.remarks.trim()
            };

            let response;

            if (rejectedLog) {
                // Update existing rejected teaching log
                response = await updateTeachingLog(
                    rejectedLog.log_id,
                    logData
                );
            } else {
                // Create a new teaching log
                response = await addTeachingLog({
                    scheduleId: Number(form.scheduleId),
                    ...logData
                });
            }

            if (!response?.success) {
                throw new Error(
                    response?.message || "Failed to submit teaching log."
                );
            }

            setShowModal(false);
            setForm(initialForm);

            setMessage(
                rejectedLog
                    ? "Rejected teaching log resubmitted successfully."
                    : "Teaching log submitted successfully."
            );

            await loadData();

        } catch (err) {
            setError(
                err.response?.data?.message ||
                err.message ||
                "Failed to submit teaching log."
            );
        } finally {
            setSubmitting(false);
        }
    };

    const handleDownload = async (logId, attachment) => {
        try {
            setDownloadingId(attachment.attachment_id);
            setError("");

            const blob = await downloadTeachingLogAttachment(
                logId,
                attachment.attachment_id
            );

            const url = window.URL.createObjectURL(blob);
            const link = document.createElement("a");
            link.href = url;
            link.download = attachment.file_name || "attachment";
            document.body.appendChild(link);
            link.click();
            link.remove();
            window.URL.revokeObjectURL(url);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to download attachment."
            );
        } finally {
            setDownloadingId(null);
        }
    };

    return (
        <div className="staff-logs-layout">
            <Sidebar />

            <div className="staff-logs-right">
                <main className="staff-logs-main">
                    <svg
                        className="staff-logs-wave"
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

                    <div className="staff-logs-content">
                        <header className="staff-logs-header">
                            <div className="staff-logs-heading">
                                <div className="staff-logs-heading-icon">
                                    <BookOpenText size={26} strokeWidth={2.8} />
                                </div>
                                <div>
                                    <h1>Teaching <span>Logs</span></h1>
                                </div>
                            </div>

                            <button
                                className="staff-logs-primary-btn"
                                onClick={openAddModal}
                            >
                                <Plus size={18} />
                                Add Teaching Log
                            </button>
                        </header>

                        {message && (
                            <div className="staff-logs-alert success">
                                <CheckCircle2 size={18} />
                                <span>{message}</span>
                                <button onClick={() => setMessage("")} aria-label="Dismiss">
                                    <X size={16} />
                                </button>
                            </div>
                        )}

                        {error && !showModal && (
                            <div className="staff-logs-alert error">
                                <span>{error}</span>
                                <button onClick={() => setError("")} aria-label="Dismiss">
                                    <X size={16} />
                                </button>
                            </div>
                        )}

                        <section className="staff-logs-stats">
                            <div className="staff-log-stat">
                                <div className="staff-log-stat-icon purple"><FileText size={25} /></div>
                                <div className="staff-log-stat-info">
                                    <p>Total Logs</p>
                                    <h2>{loading ? "—" : stats.total}</h2>
                                </div>
                            </div>

                            <div className="staff-log-stat">
                                <div className="staff-log-stat-icon orange"><Clock size={25} /></div>
                                <div className="staff-log-stat-info">
                                    <p>Pending</p>
                                    <h2>{loading ? "—" : stats.pending}</h2>
                                </div>
                            </div>

                            <div className="staff-log-stat">
                                <div className="staff-log-stat-icon green"><CheckCircle2 size={25} /></div>
                                <div className="staff-log-stat-info">
                                    <p>Approved</p>
                                    <h2>{loading ? "—" : stats.approved}</h2>
                                </div>
                            </div>

                            <div className="staff-log-stat">
                                <div className="staff-log-stat-icon red"><XCircle size={25} /></div>
                                <div className="staff-log-stat-info">
                                    <p>Rejected</p>
                                    <h2>{loading ? "—" : stats.rejected}</h2>
                                </div>
                            </div>

                            <div className="staff-log-stat">
                                <div className="staff-log-stat-icon blue"><GraduationCap size={25} /></div>
                                <div className="staff-log-stat-info">
                                    <p>Approved Hours</p>
                                    <h2>{loading ? "—" : stats.hours.toFixed(2)}</h2>
                                </div>
                            </div>
                        </section>

                        <section className="staff-logs-panel">
                            <div className="staff-logs-panel-header">
                                <div>
                                    <h2>My Teaching Logs</h2>
                                    <p>View and track your submitted teaching records.</p>
                                </div>

                                <button
                                    className="staff-logs-refresh"
                                    onClick={loadData}
                                    disabled={loading}
                                >
                                    <RefreshCw size={16} />
                                    Refresh
                                </button>
                            </div>

                            <div className="staff-logs-filters">
                                <div className="staff-logs-search">
                                    <Search size={18} />
                                    <input
                                        type="text"
                                        placeholder="Search course, module or topic..."
                                        value={search}
                                        onChange={(event) => setSearch(event.target.value)}
                                    />
                                </div>

                                <select
                                    value={statusFilter}
                                    onChange={(event) => setStatusFilter(event.target.value)}
                                >
                                    <option value="all">All Statuses</option>
                                    <option value="pending">Pending</option>
                                    <option value="approved">Approved</option>
                                    <option value="rejected">Rejected</option>
                                </select>
                            </div>

                            {loading ? (
                                <div className="staff-logs-empty">
                                    <RefreshCw size={27} className="staff-logs-loading-icon" />
                                    <p>Loading teaching logs...</p>
                                </div>
                            ) : filteredLogs.length === 0 ? (
                                <div className="staff-logs-empty">
                                    <FileText size={42} />
                                    <h3>No teaching logs found</h3>
                                    <p>Your submitted teaching records will appear here.</p>
                                </div>
                            ) : (
                                <div className="staff-logs-table-wrap">
                                    <table className="staff-logs-table">
                                        <thead>
                                            <tr>
                                                <th>Course / Module</th>
                                                <th>Schedule Date</th>
                                                <th>Topics Covered</th>
                                                <th>Hours</th>
                                                <th>Status</th>
                                                <th>Details</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {filteredLogs.map((log) => (
                                                <tr key={log.log_id}>
                                                    <td>
                                                        <strong>{log.course_name || "N/A"}</strong>
                                                        <small>{log.module_name || "N/A"}</small>
                                                    </td>
                                                    <td>{formatDate(log.schedule_date)}</td>
                                                    <td className="staff-log-topic-cell">
                                                        {log.topics_covered || "—"}
                                                    </td>
                                                    <td>{Number(log.hours_completed || 0).toFixed(2)}</td>
                                                    <td>
                                                        <span className={`staff-log-status ${log.status}`}>
                                                            {getStatusIcon(log.status)}
                                                            {log.status}
                                                        </span>
                                                    </td>
                                                    <td>
                                                        <button
                                                            className="staff-log-view-btn"
                                                            onClick={() => setSelectedLog(log)}
                                                        >
                                                            View Details
                                                        </button>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            )}
                        </section>
                    </div>
                </main>

                <Decoration />
            </div>

            {showModal && (
                <div
                    className="staff-log-modal-overlay"
                    onMouseDown={(event) => {
                        if (event.target === event.currentTarget) closeModal();
                    }}
                >
                    <div className="staff-log-modal">
                        <div className="staff-log-modal-header">
                            <div>
                                <h2>Create Teaching Log</h2>
                                <p>Record the class you have conducted.</p>
                            </div>
                            <button onClick={closeModal} disabled={submitting} aria-label="Close">
                                <X />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit}>
                            {error && <div className="staff-logs-alert error">{error}</div>}

                            <label>
                                Select Schedule *
                                <select
                                    name="scheduleId"
                                    value={form.scheduleId}
                                    onChange={handleChange}
                                    required
                                >
                                    <option value="">Choose scheduled class</option>
                                    {availableSchedules.map((schedule) => (
                                        <option
                                            key={schedule.schedule_id}
                                            value={schedule.schedule_id}
                                        >
                                            {schedule.course_name} - {schedule.module_name}
                                            {" | "}
                                            {formatDate(schedule.schedule_date)}
                                            {" | "}
                                            {schedule.topic}
                                        </option>
                                    ))}
                                </select>
                            </label>

                            {availableSchedules.length === 0 && (
                                <p className="staff-log-help">
                                    No eligible scheduled sessions are available.
                                </p>
                            )}

                            <label>
                                Topics Covered *
                                <textarea
                                    name="topicsCovered"
                                    value={form.topicsCovered}
                                    onChange={handleChange}
                                    placeholder="Describe the topics covered during the class..."
                                    required
                                />
                            </label>

                            <div className="staff-log-form-grid">
                                <label>
                                    Actual Start Time *
                                    <input
                                        type="time"
                                        name="actualStartTime"
                                        value={form.actualStartTime}
                                        onChange={handleChange}
                                        required
                                    />
                                </label>
                                <label>
                                    Actual End Time *
                                    <input
                                        type="time"
                                        name="actualEndTime"
                                        value={form.actualEndTime}
                                        onChange={handleChange}
                                        required
                                    />
                                </label>
                                <label>
                                    Hours Completed *
                                    <input
                                        type="number"
                                        name="hoursCompleted"
                                        min="0.01"
                                        step="0.01"
                                        value={form.hoursCompleted}
                                        onChange={handleChange}
                                        placeholder="Example: 2"
                                        required
                                    />
                                </label>
                            </div>

                            <label>
                                Remarks
                                <textarea
                                    name="remarks"
                                    value={form.remarks}
                                    onChange={handleChange}
                                    placeholder="Additional remarks..."
                                />
                            </label>

                            <div className="staff-log-modal-actions">
                                <button
                                    type="button"
                                    className="staff-log-cancel-btn"
                                    onClick={closeModal}
                                    disabled={submitting}
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="staff-logs-primary-btn"
                                    disabled={submitting || availableSchedules.length === 0}
                                >
                                    {submitting ? "Submitting..." : "Submit Teaching Log"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {selectedLog && (
                <div
                    className="staff-log-modal-overlay"
                    onMouseDown={(event) => {
                        if (event.target === event.currentTarget) setSelectedLog(null);
                    }}
                >
                    <div className="staff-log-modal staff-log-details-modal">
                        <div className="staff-log-details-hero">
                            <div className="staff-log-details-hero-top">
                                <div className="staff-log-details-icon">
                                    <BookOpenText size={25} />
                                </div>
                                <button
                                    className="staff-log-details-close"
                                    onClick={() => setSelectedLog(null)}
                                    aria-label="Close details"
                                >
                                    <X size={19} />
                                </button>
                            </div>

                            <div className="staff-log-details-title">
                                <span>TEACHING ACTIVITY RECORD</span>
                                <h2>{selectedLog.course_name || "Teaching Log"}</h2>
                                <p>{selectedLog.module_name || "Module details unavailable"}</p>
                            </div>

                            <span className={`staff-log-status ${selectedLog.status}`}>
                                {getStatusIcon(selectedLog.status)}
                                {selectedLog.status}
                            </span>
                        </div>

                        <div className="staff-log-detail-content">
                            <div className="staff-log-detail-section-title">
                                <span>Session overview</span>
                                <small>Log #{selectedLog.log_id}</small>
                            </div>

                            <div className="staff-log-detail-grid">
                                <div className="staff-log-detail-card">
                                    <span className="staff-log-detail-card-icon purple">
                                        <CalendarDays size={18} />
                                    </span>
                                    <div>
                                        <small>Schedule date</small>
                                        <strong>{formatDate(selectedLog.schedule_date)}</strong>
                                    </div>
                                </div>

                                <div className="staff-log-detail-card">
                                    <span className="staff-log-detail-card-icon blue">
                                        <Clock size={18} />
                                    </span>
                                    <div>
                                        <small>Actual class time</small>
                                        <strong>
                                            {formatTime(selectedLog.actual_start_time)}
                                            {" – "}
                                            {formatTime(selectedLog.actual_end_time)}
                                        </strong>
                                    </div>
                                </div>

                                <div className="staff-log-detail-card">
                                    <span className="staff-log-detail-card-icon green">
                                        <Timer size={18} />
                                    </span>
                                    <div>
                                        <small>Hours completed</small>
                                        <strong>{Number(selectedLog.hours_completed || 0).toFixed(2)} hrs</strong>
                                    </div>
                                </div>

                                <div className="staff-log-detail-card">
                                    <span className="staff-log-detail-card-icon orange">
                                        <BookOpen size={18} />
                                    </span>
                                    <div>
                                        <small>Module</small>
                                        <strong>{selectedLog.module_name || "N/A"}</strong>
                                    </div>
                                </div>
                            </div>

                            <section className="staff-log-detail-block">
                                <div className="staff-log-detail-block-heading">
                                    <BookOpenText size={18} />
                                    <h3>Topics covered</h3>
                                </div>
                                <p>{selectedLog.topics_covered || "No topics recorded."}</p>
                            </section>

                            {selectedLog.remarks && (
                                <section className="staff-log-detail-block">
                                    <div className="staff-log-detail-block-heading">
                                        <MessageSquareText size={18} />
                                        <h3>Remarks</h3>
                                    </div>
                                    <p>{selectedLog.remarks}</p>
                                </section>
                            )}

                            {selectedLog.rejection_reason && (
                                <section className="staff-log-rejection">
                                    <div className="staff-log-detail-block-heading">
                                        <XCircle size={18} />
                                        <h3>Admin's rejection reason</h3>
                                    </div>
                                    <p>{selectedLog.rejection_reason}</p>
                                </section>
                            )}

                            <section className="staff-log-detail-attachments">
                                <div className="staff-log-detail-section-title">
                                    <span>Attachments</span>
                                    <small>{selectedLog.attachments?.length || 0} files</small>
                                </div>

                                {selectedLog.attachments?.length > 0 ? (
                                    <div className="staff-log-attachment-list">
                                        {selectedLog.attachments.map((attachment) => (
                                            <div
                                                className="staff-log-attachment"
                                                key={attachment.attachment_id}
                                            >
                                                <span className="staff-log-attachment-icon">
                                                    <FileText size={19} />
                                                </span>
                                                <span className="staff-log-attachment-name">
                                                    <strong>{attachment.file_name}</strong>
                                                    <small>
                                                        {attachment.file_type || "Teaching material"}
                                                    </small>
                                                </span>
                                                <button
                                                    onClick={() => handleDownload(selectedLog.log_id, attachment)}
                                                    disabled={downloadingId === attachment.attachment_id}
                                                >
                                                    <Download size={16} />
                                                    {downloadingId === attachment.attachment_id
                                                        ? "Downloading..."
                                                        : "Download"}
                                                </button>
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <div className="staff-log-no-attachments">
                                        <FileText size={22} />
                                        <span>No attachments were added to this teaching log.</span>
                                    </div>
                                )}
                            </section>

                            <div className="staff-log-details-footer">
                                <span>CourseHub · Staff Teaching Records</span>
                                <button onClick={() => setSelectedLog(null)}>Close Details</button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

export default TeachingLogs;
