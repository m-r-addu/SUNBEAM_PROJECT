import { useEffect, useMemo, useState } from "react";
import {
    ClipboardCheck,
    Search,
    Eye,
    X,
    CheckCircle2,
    AlertCircle,
    XCircle,
    ShieldCheck
} from "lucide-react";

import Sidebar from "../../components/sidebar/sidebar";
import Decoration from "../../../../commoncomponents/footerdecoration/footerdecoration";

import {
    getAllTeachingLogs,
    getTeachingLogById,
    reviewTeachingLog
} from "../../../../services/admin/teachingLogService";

import "./teachingLogs.css";

const readLogs = (response) => {
    if (Array.isArray(response)) return response;
    if (Array.isArray(response?.logs)) return response.logs;
    if (Array.isArray(response?.data?.logs)) return response.data.logs;
    if (Array.isArray(response?.data)) return response.data;
    return [];
};

const formatDate = (value) => {
    if (!value) return "—";
    const date = new Date(`${String(value).slice(0, 10)}T00:00:00`);
    if (Number.isNaN(date.getTime())) return String(value);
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

const formatHours = (value) => `${Number(value || 0).toFixed(2)} hrs`;

const getErrorMessage = (error, fallback) =>
    error?.response?.data?.message || error?.message || fallback;

export default function TeachingLogs() {
    const [logs, setLogs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [reviewing, setReviewing] = useState(false);
    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("all");
    const [modal, setModal] = useState(null);
    const [selectedLog, setSelectedLog] = useState(null);
    const [rejectionReason, setRejectionReason] = useState("");
    const [toast, setToast] = useState(null);

    const showToast = (type, message) => setToast({ type, message });

    useEffect(() => {
        if (!toast) return undefined;
        const timer = setTimeout(() => setToast(null), 3500);
        return () => clearTimeout(timer);
    }, [toast]);

    const fetchLogs = async () => {
        try {
            setLoading(true);
            const response = await getAllTeachingLogs();
            setLogs(readLogs(response));
        } catch (error) {
            setLogs([]);
            showToast("error", getErrorMessage(error, "Unable to load teaching logs."));
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchLogs();
    }, []);

    const filteredLogs = useMemo(() => {
        const term = search.trim().toLowerCase();

        return logs.filter((log) => {
            const matchesStatus =
                statusFilter === "all" || log.status === statusFilter;

            const searchable = [
                log.staff_name,
                log.staff_email,
                log.course_name,
                log.module_name,
                log.scheduled_topic,
                log.topics_covered,
                log.log_id
            ].join(" ").toLowerCase();

            return matchesStatus && (!term || searchable.includes(term));
        });
    }, [logs, search, statusFilter]);

    const totalCount = logs.length;
    const pendingCount = logs.filter((log) => log.status === "pending").length;
    const approvedCount = logs.filter((log) => log.status === "approved").length;
    const rejectedCount = logs.filter((log) => log.status === "rejected").length;
    const approvedHours = logs
        .filter((log) => log.status === "approved")
        .reduce((sum, log) => sum + Number(log.hours_completed || 0), 0);

    const openDetails = async (log) => {
        try {
            const response = await getTeachingLogById(log.log_id);
            setSelectedLog(response?.log || response?.data?.log || response?.data || log);
        } catch {
            setSelectedLog(log);
        }
        setModal("view");
    };

    const handleReview = async (status) => {
        if (!selectedLog) return;

        if (status === "rejected" && !rejectionReason.trim()) {
            showToast("error", "Please enter a rejection reason.");
            return;
        }

        try {
            setReviewing(true);
            await reviewTeachingLog(selectedLog.log_id, {
                status,
                rejectionReason: status === "rejected" ? rejectionReason.trim() : ""
            });

            showToast(
                "success",
                status === "approved"
                    ? "Teaching log approved successfully."
                    : "Teaching log rejected successfully."
            );

            setModal(null);
            setSelectedLog(null);
            setRejectionReason("");
            await fetchLogs();
        } catch (error) {
            showToast("error", getErrorMessage(error, "Unable to review teaching log."));
        } finally {
            setReviewing(false);
        }
    };

    const openReject = (log) => {
        setSelectedLog(log);
        setRejectionReason("");
        setModal("reject");
    };

    return (
        <div className="admin-logs-layout">
            <Sidebar />

            <div className="admin-logs-right">
                <main className="ch-logs">
                    <svg
                        className="ch-logs-wave"
                        viewBox="0 0 1440 420"
                        preserveAspectRatio="none"
                        aria-hidden="true"
                    >
                        <path
                            d="M0,0 H1440 V245 C1190,350 1000,270 780,315 C510,370 260,285 0,365 Z"
                            fill="#eee8ff"
                        />
                        <path
                            d="M0,0 H1440 V175 C1190,265 980,210 760,250 C480,305 250,220 0,300 Z"
                            fill="#f5f1ff"
                            opacity=".9"
                        />
                    </svg>

                    <header className="ch-logs-header">
                        <div className="ch-logs-heading">
                            <div className="ch-logs-title-icon">
                                <ClipboardCheck size={27} strokeWidth={2.7} />
                            </div>
                            <div>
                                <h1>Teaching Logs</h1>
                            </div>
                        </div>
                    </header>

                    <section className="ch-logs-stats">
                        <div className="ch-logs-stat-card">
                            <div className="ch-logs-stat-icon purple"><ClipboardCheck size={22} /></div>
                            <div><span>Total Logs</span><strong>{totalCount}</strong></div>
                        </div>
                        <div className="ch-logs-stat-card">
                            <div className="ch-logs-stat-icon orange"><AlertCircle size={22} /></div>
                            <div><span>Pending Review</span><strong>{pendingCount}</strong></div>
                        </div>
                        <div className="ch-logs-stat-card">
                            <div className="ch-logs-stat-icon green"><CheckCircle2 size={22} /></div>
                            <div><span>Approved</span><strong>{approvedCount}</strong></div>
                        </div>
                        <div className="ch-logs-stat-card">
                            <div className="ch-logs-stat-icon red"><XCircle size={22} /></div>
                            <div><span>Rejected</span><strong>{rejectedCount}</strong></div>
                        </div>
                    </section>

                    <section className="ch-logs-panel">
                        <div className="ch-logs-panel-top">
                            <div>
                                <h2>Submitted Teaching Logs</h2>
                                <p>{filteredLogs.length} teaching log{filteredLogs.length === 1 ? "" : "s"} found</p>
                            </div>
                            <div className="ch-logs-filters">
                                <div className="ch-logs-search">
                                    <Search size={17} />
                                    <input
                                        type="text"
                                        placeholder="Search staff, course, topic..."
                                        value={search}
                                        onChange={(event) => setSearch(event.target.value)}
                                    />
                                </div>
                                <select
                                    value={statusFilter}
                                    onChange={(event) => setStatusFilter(event.target.value)}
                                    aria-label="Filter teaching logs by status"
                                >
                                    <option value="all">All Status</option>
                                    <option value="pending">Pending</option>
                                    <option value="approved">Approved</option>
                                    <option value="rejected">Rejected</option>
                                </select>
                            </div>
                        </div>

                        <div className="ch-logs-table-wrap">
                            <table className="ch-logs-table">
                                <thead>
                                    <tr>
                                        <th>Staff Member</th>
                                        <th>Course / Module</th>
                                        <th>Schedule Date</th>
                                        <th>Actual Hours</th>
                                        <th>Submitted</th>
                                        <th>Status</th>
                                        <th>Action</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {loading ? (
                                        <tr><td colSpan="7" className="ch-logs-empty">Loading teaching logs...</td></tr>
                                    ) : filteredLogs.length === 0 ? (
                                        <tr>
                                            <td colSpan="7" className="ch-logs-empty">
                                                <ClipboardCheck size={30} />
                                                <strong>No teaching logs found</strong>
                                                <span>Submitted logs will appear here.</span>
                                            </td>
                                        </tr>
                                    ) : filteredLogs.map((log) => (
                                        <tr key={log.log_id}>
                                            <td>
                                                <div className="ch-logs-staff">
                                                    <div className="ch-logs-avatar">
                                                        {(log.staff_name || "S").trim().charAt(0).toUpperCase()}
                                                    </div>
                                                    <div>
                                                        <strong>{log.staff_name || "—"}</strong>
                                                        <span>{log.staff_email || `Staff ID: ${log.staff_id}`}</span>
                                                    </div>
                                                </div>
                                            </td>
                                            <td>
                                                <div className="ch-logs-course">
                                                    <strong>{log.course_name || "—"}</strong>
                                                    <span>{log.module_name || "—"}</span>
                                                </div>
                                            </td>
                                            <td>{formatDate(log.schedule_date)}</td>
                                            <td><strong>{formatHours(log.hours_completed)}</strong></td>
                                            <td>{formatDate(log.submitted_at)}</td>
                                            <td>
                                                <span className={`ch-logs-status ${log.status || "pending"}`}>
                                                    {log.status || "pending"}
                                                </span>
                                            </td>
                                            <td>
                                                <div className="ch-logs-actions">
                                                    <button
                                                        className="ch-logs-icon-btn view"
                                                        type="button"
                                                        title="View details"
                                                        onClick={() => openDetails(log)}
                                                    >
                                                        <Eye size={17} />
                                                    </button>
                                                    {log.status === "pending" && (
                                                        <>
                                                            <button
                                                                className="ch-logs-icon-btn approve"
                                                                type="button"
                                                                title="Approve log"
                                                                onClick={() => {
                                                                    setSelectedLog(log);
                                                                    setModal("view");
                                                                }}
                                                            >
                                                                <CheckCircle2 size={17} />
                                                            </button>
                                                            <button
                                                                className="ch-logs-icon-btn reject"
                                                                type="button"
                                                                title="Reject log"
                                                                onClick={() => openReject(log)}
                                                            >
                                                                <XCircle size={17} />
                                                            </button>
                                                        </>
                                                    )}
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </section>
                </main>
                <Decoration />
            </div>

            {modal === "view" && selectedLog && (
                <div className="ch-logs-overlay" onMouseDown={(event) => {
                    if (event.target === event.currentTarget) setModal(null);
                }}>
                    <div className="ch-logs-modal">
                        <div className="ch-logs-modal-head">
                            <div>
                                <span>TEACHING LOG DETAILS</span>
                                <h2>Log #{selectedLog.log_id}</h2>
                            </div>
                            <button type="button" className="ch-logs-close" onClick={() => setModal(null)}>
                                <X size={20} />
                            </button>
                        </div>

                        <div className="ch-logs-detail-grid">
                            <div><span>Staff Member</span><strong>{selectedLog.staff_name || "—"}</strong></div>
                            <div><span>Email</span><strong>{selectedLog.staff_email || "—"}</strong></div>
                            <div><span>Course</span><strong>{selectedLog.course_name || "—"}</strong></div>
                            <div><span>Module</span><strong>{selectedLog.module_name || "—"}</strong></div>
                            <div><span>Schedule Date</span><strong>{formatDate(selectedLog.schedule_date)}</strong></div>
                            <div><span>Session Type</span><strong>{selectedLog.session_type || "—"}</strong></div>
                            <div><span>Scheduled Time</span><strong>{formatTime(selectedLog.start_time)} – {formatTime(selectedLog.end_time)}</strong></div>
                            <div><span>Actual Time</span><strong>{formatTime(selectedLog.actual_start_time)} – {formatTime(selectedLog.actual_end_time)}</strong></div>
                            <div><span>Hours Completed</span><strong>{formatHours(selectedLog.hours_completed)}</strong></div>
                            <div><span>Status</span><strong className={`ch-logs-status ${selectedLog.status}`}>{selectedLog.status}</strong></div>
                        </div>

                        <div className="ch-logs-detail-block">
                            <span>Scheduled Topic</span>
                            <p>{selectedLog.scheduled_topic || "—"}</p>
                        </div>
                        <div className="ch-logs-detail-block">
                            <span>Topics Covered</span>
                            <p>{selectedLog.topics_covered || "—"}</p>
                        </div>
                        <div className="ch-logs-detail-block">
                            <span>Staff Remarks</span>
                            <p>{selectedLog.remarks || "No remarks provided."}</p>
                        </div>
                        {selectedLog.status === "rejected" && selectedLog.rejection_reason && (
                            <div className="ch-logs-detail-block rejection">
                                <span>Rejection Reason</span>
                                <p>{selectedLog.rejection_reason}</p>
                            </div>
                        )}

                        {selectedLog.status === "pending" && (
                            <div className="ch-logs-modal-actions">
                                <button
                                    type="button"
                                    className="ch-logs-reject-btn"
                                    onClick={() => {
                                        setRejectionReason("");
                                        setModal("reject");
                                    }}
                                >
                                    <XCircle size={17} /> Reject
                                </button>
                                <button
                                    type="button"
                                    className="ch-logs-approve-btn"
                                    disabled={reviewing}
                                    onClick={() => handleReview("approved")}
                                >
                                    <CheckCircle2 size={17} />
                                    {reviewing ? "Processing..." : "Approve Log"}
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            )}

            {modal === "reject" && selectedLog && (
                <div className="ch-logs-overlay" onMouseDown={(event) => {
                    if (event.target === event.currentTarget) setModal(null);
                }}>
                    <div className="ch-logs-modal ch-logs-reject-modal">
                        <div className="ch-logs-modal-head">
                            <div>
                                <span>REVIEW TEACHING LOG</span>
                                <h2>Reject Log #{selectedLog.log_id}</h2>
                            </div>
                            <button type="button" className="ch-logs-close" onClick={() => setModal(null)}>
                                <X size={20} />
                            </button>
                        </div>
                        <p className="ch-logs-reject-copy">
                            Provide a clear reason so the staff member knows what needs to be corrected.
                        </p>
                        <label htmlFor="ch-log-rejection-reason">Rejection Reason <em>*</em></label>
                        <textarea
                            id="ch-log-rejection-reason"
                            rows="5"
                            placeholder="Enter the reason for rejecting this teaching log..."
                            value={rejectionReason}
                            onChange={(event) => setRejectionReason(event.target.value)}
                        />
                        <div className="ch-logs-modal-actions">
                            <button
                                type="button"
                                className="ch-logs-cancel-btn"
                                onClick={() => setModal(null)}
                                disabled={reviewing}
                            >
                                Cancel
                            </button>
                            <button
                                type="button"
                                className="ch-logs-reject-btn"
                                onClick={() => handleReview("rejected")}
                                disabled={reviewing || !rejectionReason.trim()}
                            >
                                <XCircle size={17} />
                                {reviewing ? "Submitting..." : "Confirm Rejection"}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {toast && (
                <div className={`ch-logs-toast ${toast.type}`}>
                    {toast.type === "success" ? <CheckCircle2 size={18} /> : <AlertCircle size={18} />}
                    <span>{toast.message}</span>
                    <button type="button" onClick={() => setToast(null)}><X size={16} /></button>
                </div>
            )}
        </div>
    );
}
