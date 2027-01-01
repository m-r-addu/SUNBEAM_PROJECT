import { useState } from "react";
import {
    Settings,
    UserRound,
    Bell,
    ShieldCheck,
    Palette,
    Globe,
    BookOpen,
    CalendarDays,
    Mail,
    LockKeyhole,
    Save,
    Camera,
    Check,
    Moon,
    Sun,
    Monitor,
    ChevronRight
} from "lucide-react";

import Sidebar from "../../components/sidebar/sidebar";
import Decoration from "../../../../commoncomponents/footerdecoration/footerdecoration";

import "./settings.css";

export default function SettingsPage() {
    const [activeSection, setActiveSection] = useState("general");
    const [settings, setSettings] = useState({
        emailNotifications: true,
        weeklyReport: false,
        courseUpdates: true,
        twoFactor: false,
        compactView: false,
        language: "English",
        timezone: "Asia/Kolkata",
        theme: "light"
    });

    const [saved, setSaved] = useState(false);

    const updateSetting = (key, value) => {
        setSettings((previous) => ({ ...previous, [key]: value }));
        setSaved(false);
    };

    const handleSave = () => {
        // Static UI for now: no backend request or persistence.
        setSaved(true);
        window.setTimeout(() => setSaved(false), 2500);
    };

    const sections = [
        { id: "general", label: "General", description: "Language and appearance", icon: Globe },
        { id: "profile", label: "Profile", description: "Personal information", icon: UserRound },
        { id: "notifications", label: "Notifications", description: "Email and activity alerts", icon: Bell },
        { id: "security", label: "Security", description: "Account protection", icon: ShieldCheck },
        { id: "appearance", label: "Appearance", description: "Theme and layout", icon: Palette }
    ];

    return (
        <div className="admin-settings-layout">
            <Sidebar />

            <div className="admin-settings-right">
                <main className="ch-settings">
                    <svg
                        className="ch-settings-wave"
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

                    <header className="ch-settings-header">
                        <div className="ch-settings-heading">
                            <div className="ch-settings-title-icon">
                                <Settings size={27} strokeWidth={2.7} />
                            </div>
                            <div>
                                <h1>Settings</h1>
                                <p>Manage your account preferences and application settings.</p>
                            </div>
                        </div>
                        <button className="ch-settings-save" type="button" onClick={handleSave}>
                            {saved ? <Check size={17} /> : <Save size={17} />}
                            {saved ? "Saved" : "Save Changes"}
                        </button>
                    </header>

                    <div className="ch-settings-layout">
                        <aside className="ch-settings-nav">
                            <div className="ch-settings-nav-title">SETTINGS</div>
                            {sections.map((section) => {
                                const Icon = section.icon;
                                return (
                                    <button
                                        key={section.id}
                                        type="button"
                                        className={`ch-settings-nav-item ${activeSection === section.id ? "active" : ""}`}
                                        onClick={() => setActiveSection(section.id)}
                                    >
                                        <span className="ch-settings-nav-icon"><Icon size={18} /></span>
                                        <span className="ch-settings-nav-copy">
                                            <strong>{section.label}</strong>
                                            <small>{section.description}</small>
                                        </span>
                                        <ChevronRight size={16} className="ch-settings-nav-arrow" />
                                    </button>
                                );
                            })}
                        </aside>

                        <section className="ch-settings-content">
                            {activeSection === "general" && (
                                <>
                                    <div className="ch-settings-section-heading">
                                        <div>
                                            <h2>General Settings</h2>
                                            <p>Configure the basic preferences for your CourseHub workspace.</p>
                                        </div>
                                        <Globe size={22} />
                                    </div>

                                    <div className="ch-settings-group">
                                        <h3>Regional Preferences</h3>
                                        <div className="ch-settings-field-row">
                                            <div>
                                                <strong>Language</strong>
                                                <span>Choose the language used across the application.</span>
                                            </div>
                                            <select
                                                value={settings.language}
                                                onChange={(event) => updateSetting("language", event.target.value)}
                                            >
                                                <option>English</option>
                                                <option>Hindi</option>
                                                <option>Marathi</option>
                                            </select>
                                        </div>
                                        <div className="ch-settings-field-row">
                                            <div>
                                                <strong>Time Zone</strong>
                                                <span>Used for schedules, dates, and activity records.</span>
                                            </div>
                                            <select
                                                value={settings.timezone}
                                                onChange={(event) => updateSetting("timezone", event.target.value)}
                                            >
                                                <option value="Asia/Kolkata">India Standard Time (IST)</option>
                                                <option value="UTC">Coordinated Universal Time (UTC)</option>
                                                <option value="Europe/London">London</option>
                                                <option value="America/New_York">Eastern Time</option>
                                            </select>
                                        </div>
                                    </div>

                                    <div className="ch-settings-group">
                                        <h3>Quick Preferences</h3>
                                        <div className="ch-settings-toggle-row">
                                            <div className="ch-settings-option-icon"><Monitor size={18} /></div>
                                            <div className="ch-settings-option-copy">
                                                <strong>Compact View</strong>
                                                <span>Use a more compact layout to display more information.</span>
                                            </div>
                                            <button
                                                type="button"
                                                role="switch"
                                                aria-checked={settings.compactView}
                                                className={`ch-settings-switch ${settings.compactView ? "on" : ""}`}
                                                onClick={() => updateSetting("compactView", !settings.compactView)}
                                            ><span /></button>
                                        </div>
                                    </div>
                                </>
                            )}

                            {activeSection === "profile" && (
                                <>
                                    <div className="ch-settings-section-heading">
                                        <div>
                                            <h2>Profile Settings</h2>
                                            <p>View and manage your administrator profile information.</p>
                                        </div>
                                        <UserRound size={22} />
                                    </div>
                                    <div className="ch-settings-profile-card">
                                        <div className="ch-settings-profile-avatar">A</div>
                                        <div className="ch-settings-profile-info">
                                            <strong>Administrator</strong>
                                            <span>CourseHub Administrator</span>
                                            <small>Profile details are currently displayed as sample information.</small>
                                        </div>
                                        <button type="button" className="ch-settings-outline-btn" disabled>
                                            <Camera size={15} /> Edit Profile
                                        </button>
                                    </div>
                                    <div className="ch-settings-group">
                                        <h3>Personal Information</h3>
                                        <div className="ch-settings-form-grid">
                                            <label>Full Name<input value="Administrator" readOnly /></label>
                                            <label>Email Address<input value="admin@coursehub.com" readOnly /></label>
                                            <label>Role<input value="Administrator" readOnly /></label>
                                            <label>Account Status<input value="Active" readOnly /></label>
                                        </div>
                                        <p className="ch-settings-static-note">Profile editing will be connected to your account API later.</p>
                                    </div>
                                </>
                            )}

                            {activeSection === "notifications" && (
                                <>
                                    <div className="ch-settings-section-heading">
                                        <div>
                                            <h2>Notification Preferences</h2>
                                            <p>Choose which updates you would like to receive.</p>
                                        </div>
                                        <Bell size={22} />
                                    </div>
                                    <div className="ch-settings-group">
                                        <h3>Email Notifications</h3>
                                        <div className="ch-settings-toggle-row">
                                            <div className="ch-settings-option-icon"><Mail size={18} /></div>
                                            <div className="ch-settings-option-copy">
                                                <strong>Email Notifications</strong>
                                                <span>Receive important account and platform updates by email.</span>
                                            </div>
                                            <button type="button" role="switch" aria-checked={settings.emailNotifications}
                                                className={`ch-settings-switch ${settings.emailNotifications ? "on" : ""}`}
                                                onClick={() => updateSetting("emailNotifications", !settings.emailNotifications)}><span /></button>
                                        </div>
                                        <div className="ch-settings-toggle-row">
                                            <div className="ch-settings-option-icon"><BookOpenIcon /></div>
                                            <div className="ch-settings-option-copy">
                                                <strong>Course Updates</strong>
                                                <span>Get notified about course and module changes.</span>
                                            </div>
                                            <button type="button" role="switch" aria-checked={settings.courseUpdates}
                                                className={`ch-settings-switch ${settings.courseUpdates ? "on" : ""}`}
                                                onClick={() => updateSetting("courseUpdates", !settings.courseUpdates)}><span /></button>
                                        </div>
                                        <div className="ch-settings-toggle-row">
                                            <div className="ch-settings-option-icon"><CalendarIcon /></div>
                                            <div className="ch-settings-option-copy">
                                                <strong>Weekly Summary Report</strong>
                                                <span>Receive a weekly summary of teaching and course activity.</span>
                                            </div>
                                            <button type="button" role="switch" aria-checked={settings.weeklyReport}
                                                className={`ch-settings-switch ${settings.weeklyReport ? "on" : ""}`}
                                                onClick={() => updateSetting("weeklyReport", !settings.weeklyReport)}><span /></button>
                                        </div>
                                    </div>
                                </>
                            )}

                            {activeSection === "security" && (
                                <>
                                    <div className="ch-settings-section-heading">
                                        <div>
                                            <h2>Security Settings</h2>
                                            <p>Review the security options for your administrator account.</p>
                                        </div>
                                        <ShieldCheck size={22} />
                                    </div>
                                    <div className="ch-settings-security-card">
                                        <div className="ch-settings-security-icon"><LockKeyhole size={21} /></div>
                                        <div>
                                            <strong>Password</strong>
                                            <span>Keep your account secure by using a strong password.</span>
                                        </div>
                                        <button type="button" className="ch-settings-outline-btn" disabled>Change Password</button>
                                    </div>
                                    <div className="ch-settings-group">
                                        <h3>Account Protection</h3>
                                        <div className="ch-settings-toggle-row">
                                            <div className="ch-settings-option-icon"><ShieldCheck size={18} /></div>
                                            <div className="ch-settings-option-copy">
                                                <strong>Two-Factor Authentication</strong>
                                                <span>Add an extra verification step when signing in.</span>
                                            </div>
                                            <button type="button" role="switch" aria-checked={settings.twoFactor}
                                                className={`ch-settings-switch ${settings.twoFactor ? "on" : ""}`}
                                                onClick={() => updateSetting("twoFactor", !settings.twoFactor)}><span /></button>
                                        </div>
                                    </div>
                                    <div className="ch-settings-security-tip">
                                        <ShieldCheck size={18} />
                                        <span>Security actions are visual placeholders until authentication settings are connected to the backend.</span>
                                    </div>
                                </>
                            )}

                            {activeSection === "appearance" && (
                                <>
                                    <div className="ch-settings-section-heading">
                                        <div>
                                            <h2>Appearance</h2>
                                            <p>Choose how CourseHub looks on your device.</p>
                                        </div>
                                        <Palette size={22} />
                                    </div>
                                    <div className="ch-settings-group">
                                        <h3>Theme Preference</h3>
                                        <div className="ch-settings-theme-options">
                                            {[
                                                { id: "light", label: "Light", icon: Sun, detail: "Bright and clean" },
                                                { id: "dark", label: "Dark", icon: Moon, detail: "Comfortable in low light" },
                                                { id: "system", label: "System", icon: Monitor, detail: "Follow device settings" }
                                            ].map((theme) => {
                                                const Icon = theme.icon;
                                                return (
                                                    <button
                                                        key={theme.id}
                                                        type="button"
                                                        className={`ch-settings-theme-card ${settings.theme === theme.id ? "selected" : ""}`}
                                                        onClick={() => updateSetting("theme", theme.id)}
                                                    >
                                                        <span className="ch-settings-theme-preview"><Icon size={22} /></span>
                                                        <strong>{theme.label}</strong>
                                                        <small>{theme.detail}</small>
                                                        {settings.theme === theme.id && <span className="ch-settings-theme-check"><Check size={13} /></span>}
                                                    </button>
                                                );
                                            })}
                                        </div>
                                        <p className="ch-settings-static-note">Theme selection is a static preview and does not change the application-wide theme yet.</p>
                                    </div>
                                </>
                            )}
                        </section>
                    </div>
                </main>
                <Decoration />
            </div>
        </div>
    );
}

function BookOpenIcon() {
    return <BookOpen size={18} />;
}

function CalendarIcon() {
    return <CalendarDays size={18} />;
}
