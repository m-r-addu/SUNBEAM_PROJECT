import { useEffect, useMemo, useState } from "react";

import Sidebar from "../../components/sidebar/sidebar";
import Decoration from "../../../../commoncomponents/footerdecoration/footerdecoration";

import {
    getAllStaff,
    getStaffById,
    addStaff,
    updateStaff,
    deactivateStaff,
    activateStaff
} from "../../../../services/admin/staffService";

import {
    Users,
    UserPlus,
    Search,
    Eye,
    Pencil,
    UserX,
    UserCheck,
    X,
    Mail,
    Phone,
    BriefcaseBusiness,
    CheckCircle2,
    AlertCircle,
    UsersRound,
    UserRoundCheck,
    UserRoundX
} from "lucide-react";

import "./staff.css";


const initialForm = {
    name: "",
    email: "",
    password: "",
    phone: "",
    designation: "",
    status: "active"
};


export default function Staff() {

    /* ================= STATE ================= */

    const [staff, setStaff] = useState([]);

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("all");

    const [modal, setModal] = useState(null);
    const [selectedStaff, setSelectedStaff] = useState(null);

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


    /* ================= FETCH STAFF ================= */

    const fetchStaff = async () => {

        try {

            setLoading(true);

            const data = await getAllStaff();

            setStaff(Array.isArray(data.staff) ? data.staff : []);

        } catch (error) {

            setStaff([]);

            showMessage(
                "error",
                error.response?.data?.message ||
                error.message ||
                "Failed to fetch staff"
            );

        } finally {

            setLoading(false);
        }
    };


    useEffect(() => {
        fetchStaff();
    }, []);


    /* ================= STATISTICS ================= */

    const totalStaff = staff.length;

    const activeStaff = staff.filter(
        member => member.status === "active"
    ).length;

    const inactiveStaff = staff.filter(
        member => member.status === "inactive"
    ).length;


    /* ================= FILTER STAFF ================= */

    const filteredStaff = useMemo(() => {

        return staff.filter(member => {

            const searchValue = search.toLowerCase();

            const matchesSearch =
                (member.name || "").toLowerCase().includes(searchValue) ||
                (member.email || "").toLowerCase().includes(searchValue) ||
                (member.phone || "").toLowerCase().includes(searchValue) ||
                (member.designation || "").toLowerCase().includes(searchValue);

            const matchesStatus =
                statusFilter === "all" ||
                member.status === statusFilter;

            return matchesSearch && matchesStatus;

        });

    }, [staff, search, statusFilter]);


    /* ================= ADD STAFF ================= */

    const openAdd = () => {

        setForm(initialForm);
        setSelectedStaff(null);
        setModal("add");

    };


    /* ================= VIEW STAFF ================= */

    const viewStaff = async (staffId) => {

        try {

            setSaving(true);

            const data = await getStaffById(staffId);

            setSelectedStaff(data.staff);
            setModal("view");

        } catch (error) {

            showMessage(
                "error",
                error.response?.data?.message ||
                error.message ||
                "Failed to fetch staff details"
            );

        } finally {

            setSaving(false);
        }
    };


    /* ================= EDIT STAFF ================= */

    const openEdit = (member) => {

        setSelectedStaff(member);

        setForm({
            name: member.name || "",
            email: member.email || "",
            password: "",
            phone: member.phone || "",
            designation: member.designation || "",
            status: member.status || "active"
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


    /* ================= CREATE / UPDATE STAFF ================= */

    const handleSubmit = async (event) => {

        event.preventDefault();

        if (
            !form.name.trim() ||
            !form.email.trim() ||
            !form.phone.trim() ||
            !form.designation.trim()
        ) {

            showMessage("error", "Please fill in all required fields");
            return;
        }

        if (modal === "add" && !form.password.trim()) {

            showMessage("error", "Password is required");
            return;
        }

        try {

            setSaving(true);

            const staffData = {
                name: form.name.trim(),
                email: form.email.trim(),
                phone: form.phone.trim(),
                designation: form.designation.trim()
            };

            if (modal === "add") {

                staffData.password = form.password;

                const data = await addStaff(staffData);

                setModal(null);
                setForm(initialForm);

                await fetchStaff();

                showMessage(
                    "success",
                    data.message || "Staff added successfully"
                );

            } else {

                staffData.status = form.status;

                const data = await updateStaff(
                    selectedStaff.user_id,
                    staffData
                );

                setModal(null);
                setForm(initialForm);

                await fetchStaff();

                showMessage(
                    "success",
                    data.message || "Staff updated successfully"
                );
            }

        } catch (error) {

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


    /* ================= ACTIVATE / DEACTIVATE ================= */

    const changeStaffStatus = async (member) => {

        try {

            setSaving(true);

            const isActive = member.status === "active";

            const data = isActive
                ? await deactivateStaff(member.user_id)
                : await activateStaff(member.user_id);

            await fetchStaff();

            showMessage(
                "success",
                data.message ||
                (isActive
                    ? "Staff deactivated successfully"
                    : "Staff activated successfully")
            );

        } catch (error) {

            showMessage(
                "error",
                error.response?.data?.message ||
                error.message ||
                "Unable to update staff status"
            );

        } finally {

            setSaving(false);
        }
    };


    /* ================= CLOSE MODAL ================= */

    const closeModal = () => {

        if (!saving) {
            setModal(null);
            setSelectedStaff(null);
            setForm(initialForm);
        }

    };


    /* ================= RETURN ================= */

    return (
        <div className="admin-staff-layout">

            <Sidebar />

            <div className="admin-staff-right">

                <main className="ch-staff">

                    {/* Background wave */}
                    <svg
                        className="admin-staff-wave"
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


                    {/* PAGE HEADER */}

                    <div className="ch-staff-header">

                        <div className="ch-staff-heading">

                            <div className="ch-staff-title-icon">
                                <Users size={26} strokeWidth={2.8} />
                            </div>

                            <div>
                                <h1>Staff Management</h1>
                            </div>

                        </div>


                        <button
                            className="ch-staff-primary-btn"
                            onClick={openAdd}
                        >
                            <UserPlus size={19} />
                            Add Staff
                        </button>

                    </div>


                    {/* STATISTICS */}

                    <section className="ch-staff-stats">

                        <div className="ch-staff-stat-card">

                            <div className="ch-staff-stat-icon purple">
                                <UsersRound size={24} />
                            </div>

                            <div>
                                <span>Total Staff</span>
                                <h2>{totalStaff}</h2>
                            </div>

                        </div>


                        <div className="ch-staff-stat-card">

                            <div className="ch-staff-stat-icon green">
                                <UserRoundCheck size={24} />
                            </div>

                            <div>
                                <span>Active Staff</span>
                                <h2>{activeStaff}</h2>
                            </div>

                        </div>


                        <div className="ch-staff-stat-card">

                            <div className="ch-staff-stat-icon orange">
                                <UserRoundX size={24} />
                            </div>

                            <div>
                                <span>Inactive Staff</span>
                                <h2>{inactiveStaff}</h2>
                            </div>

                        </div>

                    </section>


                    {/* STAFF PANEL */}

                    <section className="ch-staff-panel">

                        <div className="ch-staff-panel-header">

                            <div>
                                <h2>Teaching Staff</h2>
                                <p>View, update and manage staff accounts.</p>
                            </div>

                            <span className="ch-staff-count">
                                <Users size={16} />
                                {filteredStaff.length} Staff
                            </span>

                        </div>


                        {/* SEARCH AND FILTER */}

                        <div className="ch-staff-filters">

                            <div className="ch-staff-search">

                                <Search size={19} />

                                <input
                                    type="text"
                                    placeholder="Search by name, email, phone or designation..."
                                    value={search}
                                    onChange={event => setSearch(event.target.value)}
                                />

                            </div>


                            <select
                                value={statusFilter}
                                onChange={event => setStatusFilter(event.target.value)}
                            >
                                <option value="all">All Status</option>
                                <option value="active">Active</option>
                                <option value="inactive">Inactive</option>
                            </select>

                        </div>


                        {/* TABLE */}

                        <div className="ch-staff-table-wrapper">

                            <table className="ch-staff-table">

                                <thead>
                                    <tr>
                                        <th>Staff Member</th>
                                        <th>Contact</th>
                                        <th>Designation</th>
                                        <th>Status</th>
                                        <th>Actions</th>
                                    </tr>
                                </thead>


                                <tbody>

                                    {loading ? (

                                        <tr>
                                            <td colSpan="5" className="ch-staff-empty">
                                                <div className="ch-staff-spinner" />
                                                Loading staff...
                                            </td>
                                        </tr>

                                    ) : filteredStaff.length === 0 ? (

                                        <tr>
                                            <td colSpan="5">
                                                <div className="ch-staff-empty">
                                                    <Users size={30} />
                                                    <h3>No staff found</h3>
                                                    <p>Try changing your search or status filter.</p>
                                                </div>
                                            </td>
                                        </tr>

                                    ) : (

                                        filteredStaff.map(member => (

                                            <tr key={member.user_id}>

                                                <td>
                                                    <div className="ch-staff-member">

                                                        <div className="ch-staff-avatar">
                                                            {member.name?.trim()?.charAt(0)?.toUpperCase() || "S"}
                                                        </div>

                                                        <div>
                                                            <strong>{member.name}</strong>
                                                            <small>Staff ID: #{member.user_id}</small>
                                                        </div>

                                                    </div>
                                                </td>


                                                <td>
                                                    <div className="ch-staff-contact">
                                                        <span>
                                                            <Mail size={14} />
                                                            {member.email}
                                                        </span>

                                                        <span>
                                                            <Phone size={14} />
                                                            {member.phone}
                                                        </span>
                                                    </div>
                                                </td>


                                                <td>
                                                    <span className="ch-staff-designation">
                                                        <BriefcaseBusiness size={15} />
                                                        {member.designation}
                                                    </span>
                                                </td>


                                                <td>
                                                    <span className={`ch-staff-status ${member.status}`}>
                                                        <i />
                                                        {member.status}
                                                    </span>
                                                </td>


                                                <td>
                                                    <div className="ch-staff-actions">

                                                        <button
                                                            type="button"
                                                            title="View Staff"
                                                            onClick={() => viewStaff(member.user_id)}
                                                        >
                                                            <Eye size={18} />
                                                        </button>


                                                        <button
                                                            type="button"
                                                            title="Edit Staff"
                                                            onClick={() => openEdit(member)}
                                                        >
                                                            <Pencil size={17} />
                                                        </button>


                                                        <button
                                                            type="button"
                                                            className={member.status === "active" ? "deactivate" : "activate"}
                                                            title={member.status === "active" ? "Deactivate Staff" : "Activate Staff"}
                                                            onClick={() => changeStaffStatus(member)}
                                                            disabled={saving}
                                                        >
                                                            {member.status === "active"
                                                                ? <UserX size={17} />
                                                                : <UserCheck size={17} />
                                                            }
                                                        </button>

                                                    </div>
                                                </td>

                                            </tr>

                                        ))

                                    )}

                                </tbody>

                            </table>

                        </div>

                    </section>


                </main>
                <Decoration/>
                

                {/* ADD / EDIT MODAL */}

                {(modal === "add" || modal === "edit") && (

                    <div className="ch-staff-modal-overlay" onClick={closeModal}>

                        <div
                            className="ch-staff-modal"
                            onClick={event => event.stopPropagation()}
                        >

                            <div className="ch-staff-modal-header">

                                <div>
                                    <h2>
                                        {modal === "add" ? "Add New Staff" : "Edit Staff"}
                                    </h2>

                                    <p>
                                        {modal === "add"
                                            ? "Enter the details to create a staff account."
                                            : "Update the selected staff member's details."}
                                    </p>
                                </div>

                                <button
                                    type="button"
                                    className="ch-staff-close"
                                    onClick={closeModal}
                                >
                                    <X size={20} />
                                </button>

                            </div>


                            <form onSubmit={handleSubmit}>

                                <div className="ch-staff-form-group">
                                    <label>Full Name *</label>
                                    <input
                                        type="text"
                                        name="name"
                                        value={form.name}
                                        onChange={handleChange}
                                        placeholder="Enter full name"
                                        required
                                    />
                                </div>


                                <div className="ch-staff-form-group">
                                    <label>Email Address *</label>
                                    <input
                                        type="email"
                                        name="email"
                                        value={form.email}
                                        onChange={handleChange}
                                        placeholder="Enter email address"
                                        required
                                    />
                                </div>


                                {modal === "add" && (
                                    <div className="ch-staff-form-group">
                                        <label>Password *</label>
                                        <input
                                            type="password"
                                            name="password"
                                            value={form.password}
                                            onChange={handleChange}
                                            placeholder="Create staff password"
                                            minLength="6"
                                            required
                                        />
                                    </div>
                                )}


                                <div className="ch-staff-form-row">

                                    <div className="ch-staff-form-group">
                                        <label>Phone Number *</label>
                                        <input
                                            type="tel"
                                            name="phone"
                                            value={form.phone}
                                            onChange={handleChange}
                                            placeholder="Enter phone number"
                                            required
                                        />
                                    </div>


                                    <div className="ch-staff-form-group">
                                        <label>Designation *</label>
                                        <input
                                            type="text"
                                            name="designation"
                                            value={form.designation}
                                            onChange={handleChange}
                                            placeholder="e.g. Assistant Professor"
                                            required
                                        />
                                    </div>

                                </div>


                                {modal === "edit" && (
                                    <div className="ch-staff-form-group">
                                        <label>Account Status</label>
                                        <select
                                            name="status"
                                            value={form.status}
                                            onChange={handleChange}
                                        >
                                            <option value="active">Active</option>
                                            <option value="inactive">Inactive</option>
                                        </select>
                                    </div>
                                )}


                                <div className="ch-staff-modal-actions">

                                    <button
                                        type="button"
                                        className="ch-staff-cancel-btn"
                                        onClick={closeModal}
                                        disabled={saving}
                                    >
                                        Cancel
                                    </button>

                                    <button
                                        type="submit"
                                        className="ch-staff-save-btn"
                                        disabled={saving}
                                    >
                                        {saving
                                            ? "Saving..."
                                            : modal === "add"
                                                ? "Create Staff"
                                                : "Save Changes"}
                                    </button>

                                </div>

                            </form>

                        </div>

                    </div>

                )}


                {/* VIEW MODAL */}

                {modal === "view" && selectedStaff && (

                    <div className="ch-staff-modal-overlay" onClick={closeModal}>

                        <div
                            className="ch-staff-modal ch-staff-view-modal"
                            onClick={event => event.stopPropagation()}
                        >

                            <div className="ch-staff-modal-header">

                                <div>
                                    <h2>Staff Details</h2>
                                    <p>Complete information about this staff account.</p>
                                </div>

                                <button
                                    type="button"
                                    className="ch-staff-close"
                                    onClick={closeModal}
                                >
                                    <X size={20} />
                                </button>

                            </div>


                            <div className="ch-staff-view-profile">

                                <div className="ch-staff-view-avatar">
                                    {selectedStaff.name?.trim()?.charAt(0)?.toUpperCase() || "S"}
                                </div>

                                <h3>{selectedStaff.name}</h3>
                                <span>{selectedStaff.designation}</span>

                                <span className={`ch-staff-status ${selectedStaff.status}`}>
                                    <i />
                                    {selectedStaff.status}
                                </span>

                            </div>


                            <div className="ch-staff-view-details">

                                <div>
                                    <Mail size={17} />
                                    <span>
                                        <small>Email Address</small>
                                        <strong>{selectedStaff.email}</strong>
                                    </span>
                                </div>

                                <div>
                                    <Phone size={17} />
                                    <span>
                                        <small>Phone Number</small>
                                        <strong>{selectedStaff.phone}</strong>
                                    </span>
                                </div>

                                <div>
                                    <BriefcaseBusiness size={17} />
                                    <span>
                                        <small>Designation</small>
                                        <strong>{selectedStaff.designation}</strong>
                                    </span>
                                </div>

                                <div>
                                    <Users size={17} />
                                    <span>
                                        <small>Staff ID</small>
                                        <strong>#{selectedStaff.user_id}</strong>
                                    </span>
                                </div>

                            </div>

                        </div>

                    </div>

                )}


                {/* TOAST */}

                {message && (

                    <div className={`ch-staff-toast ${message.type}`}>

                        <div className="ch-staff-toast-icon">
                            {message.type === "success"
                                ? <CheckCircle2 size={20} />
                                : <AlertCircle size={20} />
                            }
                        </div>

                        <span className="ch-staff-toast-text">
                            {message.text}
                        </span>

                        <button
                            type="button"
                            className="ch-staff-toast-close"
                            onClick={() => setMessage(null)}
                        >
                            <X size={17} />
                        </button>

                    </div>

                )}

            </div>

            

        </div>
    );

}
