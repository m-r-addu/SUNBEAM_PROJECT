import { useEffect, useMemo, useState } from "react";
import {
    CalendarRange, Plus, Search, Eye, Pencil, Trash2, X,
    BookOpen, Clock3, Users, CalendarDays, CheckCircle2,
    AlertCircle, GraduationCap
} from "lucide-react";

import Sidebar from "../../components/sidebar/sidebar";
import Decoration from "../../../../commoncomponents/footerdecoration/footerdecoration";
import { getAllCourses } from "../../../../services/admin/courseService";
import { getModulesByCourse } from "../../../../services/admin/moduleService";
import { getAllStaff } from "../../../../services/admin/staffService";
import {
    getAllWeeklySchedules,
    getWeeklyScheduleById,
    addWeeklySchedule,
    updateWeeklySchedule,
    deleteWeeklySchedule
} from "../../../../services/admin/weeklyScheduleService";

import "./weeklySchedule.css";

const DAYS = ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"];

const emptySession = () => ({
    staffIds: [],
    startTime: "",
    endTime: "",
    sessionType: "theory",
    topic: ""
});

const initialForm = {
    courseId: "",
    moduleId: "",
    startDate: "",
    endDate: "",
    workingDays: ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday"],
    sessions: [emptySession()]
};

const unwrapList = (response, key) => {
    if (Array.isArray(response)) return response;
    if (Array.isArray(response?.[key])) return response[key];
    if (Array.isArray(response?.data)) return response.data;
    if (Array.isArray(response?.data?.[key])) return response.data[key];
    return [];
};

const dateLabel = (value) => {
    if (!value) return "—";
    const date = new Date(`${String(value).slice(0, 10)}T00:00:00`);
    return Number.isNaN(date.getTime())
        ? value
        : date.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
};

const timeLabel = (value) => {
    if (!value) return "—";
    const [h, m] = String(value).slice(0, 5).split(":").map(Number);
    const date = new Date();
    date.setHours(h, m, 0, 0);
    return date.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", hour12: true });
};

export default function WeeklySchedule() {
    const [weeklySchedules, setWeeklySchedules] = useState([]);
    const [courses, setCourses] = useState([]);
    const [modules, setModules] = useState([]);
    const [staff, setStaff] = useState([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [search, setSearch] = useState("");
    const [modal, setModal] = useState(null);
    const [selected, setSelected] = useState(null);
    const [form, setForm] = useState(initialForm);
    const [toast, setToast] = useState(null);

    const notify = (type, message) => setToast({ type, message });

    useEffect(() => {
        if (!toast) return undefined;
        const timer = setTimeout(() => setToast(null), 3500);
        return () => clearTimeout(timer);
    }, [toast]);

    const fetchWeeklySchedules = async () => {
        try {
            setLoading(true);
            const response = await getAllWeeklySchedules();
            setWeeklySchedules(unwrapList(response, "data"));
        } catch (error) {
            setWeeklySchedules([]);
            notify("error", error.response?.data?.message || "Unable to load weekly schedules.");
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
            setCourses(unwrapList(courseResponse, "courses"));
            setStaff(unwrapList(staffResponse, "staff").filter(item => item.status === "active"));
        } catch (error) {
            notify("error", error.response?.data?.message || "Unable to load courses or staff.");
        }
    };

    useEffect(() => {
        fetchWeeklySchedules();
        fetchReferenceData();
    }, []);

    const loadModules = async (courseId) => {
        if (!courseId) {
            setModules([]);
            return;
        }
        try {
            const response = await getModulesByCourse(Number(courseId));
            setModules(unwrapList(response, "modules"));
        } catch (error) {
            setModules([]);
            notify("error", error.response?.data?.message || "Unable to load modules.");
        }
    };

    const filteredSchedules = useMemo(() => {
        const term = search.trim().toLowerCase();
        return weeklySchedules.filter(item => {
            const courseName = courses.find(c => Number(c.course_id) === Number(item.courseId))?.course_name || "";
            const moduleName = modules.find(m => Number(m.module_id) === Number(item.moduleId))?.module_name || "";
            return !term ||
                courseName.toLowerCase().includes(term) ||
                moduleName.toLowerCase().includes(term) ||
                (item.sessions || []).some(s =>
                    (s.topic || "").toLowerCase().includes(term) ||
                    (s.staffNames || []).some(name => name.toLowerCase().includes(term))
                );
        });
    }, [weeklySchedules, courses, modules, search]);

    const totalSessions = weeklySchedules.reduce((sum, item) => sum + (item.sessions?.length || 0), 0);
    const totalAssignments = weeklySchedules.reduce(
        (sum, item) => sum + (item.sessions || []).reduce((n, session) => n + (session.staffIds?.length || 0), 0), 0
    );

    const updateSession = (index, field, value) => {
        setForm(previous => ({
            ...previous,
            sessions: previous.sessions.map((session, i) =>
                i === index ? { ...session, [field]: value } : session
            )
        }));
    };

    const toggleWorkingDay = (day) => {
        setForm(previous => ({
            ...previous,
            workingDays: previous.workingDays.includes(day)
                ? previous.workingDays.filter(item => item !== day)
                : [...previous.workingDays, day]
        }));
    };

    const toggleSessionStaff = (sessionIndex, staffId) => {
        const id = Number(staffId);
        setForm(previous => ({
            ...previous,
            sessions: previous.sessions.map((session, index) => {
                if (index !== sessionIndex) return session;
                const exists = session.staffIds.includes(id);
                return {
                    ...session,
                    staffIds: exists
                        ? session.staffIds.filter(value => value !== id)
                        : [...session.staffIds, id]
                };
            })
        }));
    };

    const closeModal = () => {
        if (saving) return;
        setModal(null);
        setSelected(null);
        setForm(initialForm);
        setModules([]);
    };

    const openAdd = () => {
        setSelected(null);
        setForm(initialForm);
        setModules([]);
        setModal("add");
    };

    const openEdit = async (item) => {
        try {
            setSaving(true);
            const response = await getWeeklyScheduleById(item.weeklyScheduleId);
            const detail = response.data || response.weeklySchedule || response;
            await loadModules(String(detail.courseId));
            setSelected(detail);
            setForm({
                courseId: String(detail.courseId || ""),
                moduleId: String(detail.moduleId || ""),
                startDate: String(detail.startDate || "").slice(0, 10),
                endDate: String(detail.endDate || "").slice(0, 10),
                workingDays: detail.workingDays || [],
                sessions: (detail.weeklySessions || detail.sessions || []).map(session => ({
                    staffIds: (session.staffIds || []).map(Number),
                    startTime: String(session.startTime || "").slice(0, 5),
                    endTime: String(session.endTime || "").slice(0, 5),
                    sessionType: session.sessionType || "theory",
                    topic: session.topic || ""
                }))
            });
            setModal("edit");
        } catch (error) {
            notify("error", error.response?.data?.message || "Unable to load weekly schedule.");
        } finally {
            setSaving(false);
        }
    };

    const openView = async (item) => {
        try {
            setSaving(true);
            const response = await getWeeklyScheduleById(item.weeklyScheduleId);
            setSelected(response.data || response.weeklySchedule || response);
            setModal("view");
        } catch (error) {
            notify("error", error.response?.data?.message || "Unable to load weekly schedule details.");
        } finally {
            setSaving(false);
        }
    };

    const handleCourseChange = async (event) => {
        const courseId = event.target.value;
        setForm(previous => ({ ...previous, courseId, moduleId: "" }));
        await loadModules(courseId);
    };

    const handleSubmit = async (event) => {
        event.preventDefault();

        if (!form.courseId || !form.moduleId || !form.startDate || !form.endDate) {
            notify("error", "Please complete all required schedule fields.");
            return;
        }
        if (form.startDate > form.endDate) {
            notify("error", "End date must be on or after start date.");
            return;
        }
        if (!form.workingDays.length) {
            notify("error", "Select at least one working day.");
            return;
        }
        if (!form.sessions.length) {
            notify("error", "Add at least one session.");
            return;
        }
        for (const session of form.sessions) {
            if (!session.staffIds.length || !session.startTime || !session.endTime || !session.topic.trim()) {
                notify("error", "Each session needs staff, start time, end time and topic.");
                return;
            }
            if (session.startTime >= session.endTime) {
                notify("error", "Each session's end time must be later than its start time.");
                return;
            }
        }

        const payload = {
            courseId: Number(form.courseId),
            moduleId: Number(form.moduleId),
            startDate: form.startDate,
            endDate: form.endDate,
            workingDays: form.workingDays,
            sessions: form.sessions.map(session => ({
                staffIds: session.staffIds.map(Number),
                startTime: session.startTime,
                endTime: session.endTime,
                sessionType: session.sessionType,
                topic: session.topic.trim()
            }))
        };

        try {
            setSaving(true);
            const response = modal === "edit"
                ? await updateWeeklySchedule(selected.weeklyScheduleId, payload)
                : await addWeeklySchedule(payload);

            setModal(null);
            setSelected(null);
            setForm(initialForm);
            await fetchWeeklySchedules();
            notify("success", response.message || (modal === "edit"
                ? "Weekly schedule updated successfully."
                : "Weekly schedule created successfully."));
        } catch (error) {
            notify("error", error.response?.data?.message || "Unable to save weekly schedule.");
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async () => {
        try {
            setSaving(true);
            const response = await deleteWeeklySchedule(selected.weeklyScheduleId);
            setModal(null);
            setSelected(null);
            await fetchWeeklySchedules();
            notify("success", response.message || "Weekly schedule deleted successfully.");
        } catch (error) {
            notify("error", error.response?.data?.message || "Unable to delete weekly schedule.");
        } finally {
            setSaving(false);
        }
    };

    const getCourseName = item =>
        courses.find(course => Number(course.course_id) === Number(item.courseId))?.course_name || `Course #${item.courseId}`;

    const getModuleName = item =>
        modules.find(module => Number(module.module_id) === Number(item.moduleId))?.module_name || `Module #${item.moduleId}`;

    return (
        <div className="admin-weekly-layout">
            <Sidebar />
            <div className="admin-weekly-right">
                <main className="ch-weekly">
                    <svg className="admin-weekly-wave" viewBox="0 0 1200 420" preserveAspectRatio="none" aria-hidden="true">
                        <path d="M1200 0H800C690 10 640 80 520 105C390 135 290 90 180 140C100 175 45 225 0 250V0Z" fill="#eae5ff"/>
                        <path d="M1200 0H930C830 15 765 85 640 105C520 125 435 115 340 145C250 175 180 220 120 260C260 180 340 180 460 175C650 170 750 95 880 70C1000 45 1090 60 1200 35Z" fill="#eae5ff" opacity=".65"/>
                    </svg>

                    <header className="ch-weekly-header">
                        <div className="ch-weekly-heading">
                            <div className="ch-weekly-title-icon"><CalendarRange size={26} strokeWidth={2.7}/></div>
                            <div>
                                <h1>Weekly Schedule</h1>
                            </div>
                        </div>
                        <button className="ch-weekly-primary-btn" onClick={openAdd} type="button">
                            <Plus size={19}/> Create Weekly Schedule
                        </button>
                    </header>

                    <section className="ch-weekly-stats">
                        <div className="ch-weekly-stat-card"><div className="ch-weekly-stat-icon purple"><CalendarRange size={23}/></div><div><span>Weekly Plans</span><strong>{weeklySchedules.length}</strong></div></div>
                        <div className="ch-weekly-stat-card"><div className="ch-weekly-stat-icon blue"><BookOpen size={23}/></div><div><span>Session Types</span><strong>{totalSessions}</strong></div></div>
                        <div className="ch-weekly-stat-card"><div className="ch-weekly-stat-icon green"><Users size={23}/></div><div><span>Staff Assignments</span><strong>{totalAssignments}</strong></div></div>
                    </section>

                    <section className="ch-weekly-panel">
                        <div className="ch-weekly-panel-header">
                            <div><h2>Weekly Plans</h2><p>Manage recurring schedules and their generated daily sessions.</p></div>
                            <span className="ch-weekly-count">{filteredSchedules.length} Plans</span>
                        </div>
                        <div className="ch-weekly-search">
                            <Search size={18}/>
                            <input value={search} onChange={event => setSearch(event.target.value)} placeholder="Search course, module, session topic or staff..."/>
                        </div>

                        <div className="ch-weekly-table-wrap">
                            <table className="ch-weekly-table">
                                <thead><tr><th>Course / Module</th><th>Date Range</th><th>Working Days</th><th>Sessions</th><th>Staff Assignments</th><th>Actions</th></tr></thead>
                                <tbody>
                                    {loading ? (
                                        <tr><td colSpan="6" className="ch-weekly-empty">Loading weekly schedules...</td></tr>
                                    ) : filteredSchedules.length === 0 ? (
                                        <tr><td colSpan="6"><div className="ch-weekly-empty"><CalendarRange size={30}/><h3>No weekly schedules found</h3><p>Create a weekly plan to generate daily schedules.</p></div></td></tr>
                                    ) : filteredSchedules.map(item => (
                                        <tr key={item.weeklyScheduleId}>
                                            <td><div className="ch-weekly-course"><strong>{getCourseName(item)}</strong><small>Module ID: {item.moduleId}</small></div></td>
                                            <td><div className="ch-weekly-date"><strong>{dateLabel(item.startDate)}</strong><small>to {dateLabel(item.endDate)}</small></div></td>
                                            <td><div className="ch-weekly-day-pills">{(item.workingDays || []).map(day => <span key={day}>{day.slice(0,3)}</span>)}</div></td>
                                            <td><strong className="ch-weekly-number">{item.sessions?.length || 0}</strong></td>
                                            <td><strong className="ch-weekly-number">{(item.sessions || []).reduce((sum, session) => sum + (session.staffIds?.length || 0), 0)}</strong></td>
                                            <td><div className="ch-weekly-actions">
                                                <button title="View" onClick={() => openView(item)}><Eye size={17}/></button>
                                                <button title="Edit" onClick={() => openEdit(item)}><Pencil size={16}/></button>
                                                <button title="Delete" className="delete" onClick={() => {setSelected(item); setModal("delete");}}><Trash2 size={16}/></button>
                                            </div></td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </section>
                </main>

                <Decoration/>

                {(modal === "add" || modal === "edit") && (
                    <div className="ch-weekly-overlay" onClick={closeModal}>
                        <div className="ch-weekly-modal" onClick={event => event.stopPropagation()}>
                            <div className="ch-weekly-modal-header">
                                <div><h2>{modal === "add" ? "Create Weekly Schedule" : "Edit Weekly Schedule"}</h2><p>Set the date range, working days and recurring sessions.</p></div>
                                <button className="ch-weekly-close" onClick={closeModal} type="button"><X size={20}/></button>
                            </div>
                            <form onSubmit={handleSubmit}>
                                <div className="ch-weekly-form-grid">
                                    <div className="ch-weekly-field">
                                        <label>Course *</label>
                                        <select value={form.courseId} onChange={handleCourseChange} required>
                                            <option value="">Select course</option>
                                            {courses.map(course => <option key={course.course_id} value={course.course_id}>{course.course_name}</option>)}
                                        </select>
                                    </div>
                                    <div className="ch-weekly-field">
                                        <label>Module *</label>
                                        <select value={form.moduleId} onChange={event => setForm(previous => ({...previous, moduleId: event.target.value}))} disabled={!form.courseId} required>
                                            <option value="">Select module</option>
                                            {modules.map(module => <option key={module.module_id} value={module.module_id}>{module.module_name}</option>)}
                                        </select>
                                    </div>
                                    <div className="ch-weekly-field">
                                        <label>Start Date *</label>
                                        <input type="date" value={form.startDate} onChange={event => setForm(previous => ({...previous, startDate: event.target.value}))} required/>
                                    </div>
                                    <div className="ch-weekly-field">
                                        <label>End Date *</label>
                                        <input type="date" min={form.startDate || undefined} value={form.endDate} onChange={event => setForm(previous => ({...previous, endDate: event.target.value}))} required/>
                                    </div>
                                    <div className="ch-weekly-field full">
                                        <label>Working Days *</label>
                                        <div className="ch-weekly-days">
                                            {DAYS.map(day => (
                                                <button type="button" key={day} className={form.workingDays.includes(day) ? "selected" : ""} onClick={() => toggleWorkingDay(day)}>
                                                    {day.slice(0,3)}
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                </div>

                                <div className="ch-weekly-sessions-heading">
                                    <div><h3>Recurring Sessions</h3><p>Each session is generated on every selected working day.</p></div>
                                    <button type="button" className="ch-weekly-add-session" onClick={() => setForm(previous => ({...previous, sessions: [...previous.sessions, emptySession()]}))}><Plus size={15}/> Add Session</button>
                                </div>

                                <div className="ch-weekly-session-list">
                                    {form.sessions.map((session, index) => (
                                        <section className="ch-weekly-session-card" key={index}>
                                            <div className="ch-weekly-session-card-head">
                                                <strong>Session {index + 1}</strong>
                                                {form.sessions.length > 1 && <button type="button" title="Remove session" onClick={() => setForm(previous => ({...previous, sessions: previous.sessions.filter((_, i) => i !== index)}))}><Trash2 size={16}/></button>}
                                            </div>
                                            <div className="ch-weekly-form-grid">
                                                <div className="ch-weekly-field">
                                                    <label>Start Time *</label>
                                                    <input type="time" value={session.startTime} onChange={event => updateSession(index, "startTime", event.target.value)} required/>
                                                </div>
                                                <div className="ch-weekly-field">
                                                    <label>End Time *</label>
                                                    <input type="time" value={session.endTime} onChange={event => updateSession(index, "endTime", event.target.value)} required/>
                                                </div>
                                                <div className="ch-weekly-field">
                                                    <label>Session Type *</label>
                                                    <select value={session.sessionType} onChange={event => updateSession(index, "sessionType", event.target.value)}>
                                                        <option value="theory">Theory</option>
                                                        <option value="practical">Practical</option>
                                                        <option value="lab">Lab</option>
                                                    </select>
                                                </div>
                                                <div className="ch-weekly-field">
                                                    <label>Topic *</label>
                                                    <input value={session.topic} onChange={event => updateSession(index, "topic", event.target.value)} maxLength={255} placeholder="Enter session topic" required/>
                                                </div>
                                                <div className="ch-weekly-field full">
                                                    <label>Assign Staff *</label>
                                                    <div className="ch-weekly-staff-grid">
                                                        {staff.map(member => (
                                                            <label key={member.user_id} className={session.staffIds.includes(Number(member.user_id)) ? "selected" : ""}>
                                                                <input type="checkbox" checked={session.staffIds.includes(Number(member.user_id))} onChange={() => toggleSessionStaff(index, member.user_id)}/>
                                                                <span><strong>{member.name}</strong><small>{member.designation || member.email}</small></span>
                                                            </label>
                                                        ))}
                                                        {!staff.length && <p>No active staff members available.</p>}
                                                    </div>
                                                </div>
                                            </div>
                                        </section>
                                    ))}
                                </div>

                                <div className="ch-weekly-modal-actions">
                                    <button type="button" className="ch-weekly-cancel" onClick={closeModal} disabled={saving}>Cancel</button>
                                    <button type="submit" className="ch-weekly-save" disabled={saving}>{saving ? "Saving..." : modal === "edit" ? "Update Weekly Schedule" : "Create Weekly Schedule"}</button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}

                {modal === "view" && selected && (
                    <div className="ch-weekly-overlay" onClick={closeModal}>
                        <div className="ch-weekly-modal ch-weekly-view-modal" onClick={event => event.stopPropagation()}>
                            <div className="ch-weekly-modal-header"><div><h2>Weekly Schedule Details</h2><p>Recurring schedule overview.</p></div><button className="ch-weekly-close" onClick={closeModal}><X size={20}/></button></div>
                            <div className="ch-weekly-view-summary">
                                <div><GraduationCap size={18}/><span><small>Course ID</small><strong>{selected.courseId}</strong></span></div>
                                <div><BookOpen size={18}/><span><small>Module ID</small><strong>{selected.moduleId}</strong></span></div>
                                <div><CalendarDays size={18}/><span><small>Date Range</small><strong>{dateLabel(selected.startDate)} – {dateLabel(selected.endDate)}</strong></span></div>
                            </div>
                            <h3 className="ch-weekly-view-subtitle">Working Days</h3>
                            <div className="ch-weekly-day-pills view">{(selected.workingDays || []).map(day => <span key={day}>{day}</span>)}</div>
                            <h3 className="ch-weekly-view-subtitle">Sessions</h3>
                            {(selected.weeklySessions || selected.sessions || []).map((session, index) => (
                                <div className="ch-weekly-view-session" key={session.weeklySessionId || index}>
                                    <strong>{index + 1}. {session.topic}</strong>
                                    <span>{timeLabel(session.startTime)} – {timeLabel(session.endTime)} · {session.sessionType}</span>
                                    <small>Staff: {(session.staffNames || []).join(", ") || "—"}</small>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {modal === "delete" && selected && (
                    <div className="ch-weekly-overlay" onClick={closeModal}>
                        <div className="ch-weekly-modal ch-weekly-delete-modal" onClick={event => event.stopPropagation()}>
                            <div className="ch-weekly-delete-icon"><AlertCircle size={27}/></div>
                            <h2>Delete Weekly Schedule?</h2>
                            <p>This will also remove its generated daily schedules. This action cannot be undone.</p>
                            <div className="ch-weekly-modal-actions">
                                <button className="ch-weekly-cancel" onClick={closeModal} disabled={saving}>Cancel</button>
                                <button className="ch-weekly-delete-btn" onClick={handleDelete} disabled={saving}>{saving ? "Deleting..." : "Delete Weekly Schedule"}</button>
                            </div>
                        </div>
                    </div>
                )}

                {toast && (
                    <div className={`ch-weekly-toast ${toast.type}`}>
                        {toast.type === "success" ? <CheckCircle2 size={19}/> : <AlertCircle size={19}/>}
                        <span>{toast.message}</span>
                        <button onClick={() => setToast(null)}><X size={16}/></button>
                    </div>
                )}
            </div>
        </div>
    );
}
