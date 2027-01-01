import { NavLink, useNavigate } from "react-router-dom";

import {
  GraduationCap,
  LayoutGrid,
  BookOpen,
  Puzzle,
  Users,
  CalendarDays,
  CalendarRange,
  ClipboardList,
  Settings,
  LogOut
} from "lucide-react";

import "./sidebar.css";

export default function Sidebar() {

  const navigate = useNavigate();

  const menuItems = [
    {
      title: "Dashboard",
      path: "/app/admin/dashboard",
      icon: LayoutGrid
    },
    {
      title: "Courses",
      path: "/app/admin/courses",
      icon: BookOpen
    },
    {
      title: "Modules",
      path: "/app/admin/modules",
      icon: Puzzle
    },
    {
      title: "Staff Management",
      path: "/app/admin/staff",
      icon: Users
    },
    {
      title: "Daily Schedule",
      path: "/app/admin/daily-schedule",
      icon: CalendarDays
    },
    {
      title: "Weekly Schedule",
      path: "/app/admin/weekly-schedule",
      icon: CalendarRange
    },
    {
      title: "Teaching Logs",
      path: "/app/admin/teaching-logs",
      icon: ClipboardList
    },
    {
      title: "Settings",
      path: "/app/admin/settings",
      icon: Settings
    }
  ];

  const handleLogout = () => {

    localStorage.removeItem("token");

    navigate("/", {
      replace: true
    });

  };

  return (

    <aside className="admin-sidebar">

      {/* Logo */}

      <div className="admin-sidebar-logo">

        <GraduationCap
          size={42}
          strokeWidth={2.5}
        />

        <h2>
          Course<span>Tool</span>
        </h2>

      </div>

      {/* Navigation */}

      <nav className="admin-sidebar-nav">

        {menuItems.map((item) => {

          const Icon = item.icon;

          return (

            <NavLink
              key={item.title}
              to={item.path}
              title={item.title}
              className={({ isActive }) =>
                isActive
                  ? "admin-sidebar-link active"
                  : "admin-sidebar-link"
              }
            >

              <Icon
                size={23}
                strokeWidth={2.2}
              />

              <span>{item.title}</span>

            </NavLink>

          );

        })}

        {/* Logout */}

        <div className="admin-sidebar-divider"></div>

        <button
          type="button"
          className="admin-sidebar-link admin-sidebar-logout"
          onClick={handleLogout}
          title="Logout"
        >

          <LogOut
            size={23}
            strokeWidth={2.2}
          />

          <span>Logout</span>

        </button>

      </nav>

      {/* Fixed Bottom Decoration */}

      <div
        className="ch-sidebar-decoration"
        aria-hidden="true"
      >

        <svg
          className="ch-sidebar-decoration-svg"
          viewBox="0 0 260 170"
          preserveAspectRatio="none"
        >

          {/* Rounded Lavender Wave */}

          <path
            d="M0 0
       C100 0 160 150 260 150
       L260 170
       L0 170
       Z"
            fill="#e6ddff"
          />

          {/* Educational Decoration */}

          <g
            fill="none"
            stroke="#c9b5ff"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >

            {/* Bottom Book */}

            <path
              d="M20 143 H91 Q95 143 95 147 V154 H24
                   Q20 154 20 150 Z"
            />

            <path
              d="M25 147 H89"
            />

            {/* Middle Book */}

            <path
              d="M28 131 H83 Q87 131 87 135 V143 H32
                   Q28 143 28 139 Z"
            />

            <path
              d="M34 135 H81"
            />

            {/* Top Book */}

            <path
              d="M35 119 H78 Q82 119 82 123 V131 H39
                   Q35 131 35 127 Z"
            />

            <path
              d="M41 123 H76"
            />

            {/* Graduation Hat */}

            <path
              d="M30 104 L58 89 L86 104 L58 119 Z"
              fill="#e6ddff"
            />

            <path
              d="M40 110 V119 Q58 131 76 119 V110"
              fill="#e6ddff"
            />

            <path
              d="M86 104 V125"
            />

            {/* Sparkle */}

            <path
              d="M104 91 V105"
            />

            <path
              d="M97 98 H111"
            />

            <path
              d="M100 94 L108 102"
            />

            <path
              d="M108 94 L100 102"
            />

            {/* Small Sparkle */}

            <path
              d="M119 110 V118"
            />

            <path
              d="M115 114 H123"
            />

          </g>

        </svg>

      </div>

    </aside>

  );

}