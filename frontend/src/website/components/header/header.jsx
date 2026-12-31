import { useState, useEffect, useRef } from "react";

import {
  NavLink,
  Link,
  useLocation,
  useNavigate
} from "react-router-dom";

import {
  GraduationCap,
  Menu,
  X,
  User,
  LayoutDashboard,
  Settings,
  LogOut,
  ChevronDown,
  ChevronRight,
  Mail
} from "lucide-react";

import "./header.css";


const navLinks = [
  { name: "Home", path: "/" },
  { name: "Courses", path: "/courses" },
  { name: "About", path: "/about" },
  { name: "Features", path: "/features" },
  { name: "Contact", path: "/contact" }
];


function Header() {

  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const [menuOpen, setMenuOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const profileRef = useRef(null);

  const location = useLocation();
  const navigate = useNavigate();


  /* =====================================
     CHECK AUTHENTICATION
  ===================================== */

  useEffect(() => {

    const controller = new AbortController();

    const checkAuthentication = async () => {

      const token = localStorage.getItem("token");

      if (!token) {
        setUser(null);
        setLoading(false);
        return;
      }

      try {

        const response = await fetch(
          "http://localhost:4444/api/profile",
          {
            method: "GET",

            headers: {
              Authorization: `Bearer ${token}`
            },

            signal: controller.signal
          }
        );

        const data = await response.json();

        if (response.ok && data.success) {

          setUser(data.user);

        } else {

          if (response.status === 401) {
            localStorage.removeItem("token");
          }

          setUser(null);
        }

      } catch (error) {

        if (error.name !== "AbortError") {
          console.error(
            "Authentication check failed:",
            error
          );

          setUser(null);
        }

      } finally {

        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    checkAuthentication();

    return () => controller.abort();

  }, [location.pathname]);


  /* =====================================
     CLOSE DROPDOWN ON OUTSIDE CLICK
  ===================================== */

  useEffect(() => {

    const handleOutsideClick = (event) => {

      if (
        profileRef.current &&
        !profileRef.current.contains(event.target)
      ) {
        setProfileOpen(false);
      }
    };

    document.addEventListener(
      "mousedown",
      handleOutsideClick
    );

    return () => {
      document.removeEventListener(
        "mousedown",
        handleOutsideClick
      );
    };

  }, []);


  /* =====================================
     GET FIRST LETTER OF EMAIL
  ===================================== */

  const getInitial = () => {
    return user?.email?.charAt(0).toUpperCase() || "?";
  };


  /* =====================================
     LOGOUT
  ===================================== */

  const handleLogout = () => {

    localStorage.removeItem("token");

    setUser(null);
    setProfileOpen(false);
    setMenuOpen(false);

    navigate("/");
  };


  /* =====================================
     AUTH ACTIONS
  ===================================== */

  const renderAuthActions = () => {

    if (loading) {
      return null;
    }

    /* Logged-in User */

    if (user) {

      return (
        <div
          className="profile-wrapper"
          ref={profileRef}
        >

          {/* Avatar */}

          <button
            type="button"
            className="profile-button"
            onClick={() => setProfileOpen(!profileOpen)}
            aria-label="Open profile menu"
            aria-expanded={profileOpen}
          >

            <div className="profile-avatar">
              {getInitial()}
            </div>

            <ChevronDown size={17} />

          </button>


          {/* Profile Dropdown */}

          {profileOpen && (
            <div className="profile-dropdown">

              {/* Account Header */}

              <div className="profile-account">

                <div className="profile-account-top">

                  <div className="profile-account-avatar">
                    {getInitial()}
                  </div>

                  <div className="profile-account-text">

                    <span className="profile-account-title">
                      Your account
                    </span>

                    <span className="profile-account-subtitle">
                      Manage your learning journey
                    </span>

                  </div>

                </div>

                <div className="profile-account-email">
                  <Mail size={15} />
                  <span>{user.email}</span>
                </div>

              </div>


              {/* Dashboard */}

              <Link
                to="/app/dashboard"
                className="profile-menu-item"
                onClick={() => {
                  setProfileOpen(false);
                  setMenuOpen(false);
                }}
              >

                <span className="profile-menu-icon">
                  <LayoutDashboard size={19} />
                </span>

                <span className="profile-menu-text">
                  My Dashboard
                </span>

                <ChevronRight
                  size={17}
                  className="profile-menu-arrow"
                />

              </Link>


              {/* Profile */}

              <Link
                to="/app/profile"
                className="profile-menu-item"
                onClick={() => {
                  setProfileOpen(false);
                  setMenuOpen(false);
                }}
              >

                <span className="profile-menu-icon">
                  <User size={19} />
                </span>

                <span className="profile-menu-text">
                  My Profile
                </span>

                <ChevronRight
                  size={17}
                  className="profile-menu-arrow"
                />

              </Link>


              {/* Settings */}

              <Link
                to="/app/settings"
                className="profile-menu-item"
                onClick={() => {
                  setProfileOpen(false);
                  setMenuOpen(false);
                }}
              >

                <span className="profile-menu-icon">
                  <Settings size={19} />
                </span>

                <span className="profile-menu-text">
                  Settings
                </span>

                <ChevronRight
                  size={17}
                  className="profile-menu-arrow"
                />

              </Link>


              {/* Divider */}

              <div className="profile-divider"></div>


              {/* Logout */}

              <button
                type="button"
                className="profile-menu-item logout-item"
                onClick={handleLogout}
              >

                <span className="profile-menu-icon">
                  <LogOut size={19} />
                </span>

                <span className="profile-menu-text">
                  Logout
                </span>

              </button>


              {/* Footer */}

              <div className="profile-footer">
                Learn. Build. Grow.
              </div>

            </div>
          )}

        </div>
      );
    }


    /* Guest User */

    return (

      <>

        <Link
          to="/login"
          className="login-btn"
          onClick={() => setMenuOpen(false)}
        >
          Login
        </Link>

        <Link
          to="/register"
          className="register-btn"
          onClick={() => setMenuOpen(false)}
        >
          Register
        </Link>

      </>
    );
  };


  /* =====================================
     HEADER
  ===================================== */

  return (

    <header className="header">

      <div className="header-container">

        {/* Logo */}

        <Link
          to="/"
          className="header-logo"
        >

          <GraduationCap
            size={42}
            strokeWidth={2.5}
          />

          <span>
            Course<span className="logo-highlight">Tool</span>
          </span>

        </Link>


        {/* Navigation */}

        <nav
          id="main-navigation"
          className={`header-nav ${menuOpen ? "open" : ""}`}
        >

          {navLinks.map((link) => (

            <NavLink
              key={link.path}
              to={link.path}
              end={link.path === "/"}
              onClick={() => setMenuOpen(false)}
              className={({ isActive }) =>
                `nav-link ${isActive ? "active" : ""}`
              }
            >
              {link.name}
            </NavLink>

          ))}


          {/* Mobile Actions */}

          <div className="mobile-actions">
            {renderAuthActions()}
          </div>

        </nav>


        {/* Desktop Actions */}

        <div className="header-actions">
          {renderAuthActions()}
        </div>


        {/* Mobile Menu Button */}

        <button
          type="button"
          className="menu-btn"
          onClick={() => {
            setMenuOpen(!menuOpen);
            setProfileOpen(false);
          }}
          aria-label={
            menuOpen ? "Close menu" : "Open menu"
          }
          aria-expanded={menuOpen}
          aria-controls="main-navigation"
        >

          {menuOpen
            ? <X size={28} />
            : <Menu size={28} />
          }

        </button>

      </div>

    </header>
  );
}

export default Header;