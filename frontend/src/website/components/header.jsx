import { useState } from "react";
import { NavLink, Link } from "react-router-dom";
import {
  GraduationCap,
  Sun,
  Moon,
  Menu,
  X
} from "lucide-react";

import "./Header.css";

const navLinks = [
  { name: "Home", path: "/" },
  { name: "Courses", path: "/courses" },
  { name: "About", path: "/about" },
  { name: "Features", path: "/features" },
  { name: "Contact", path: "/contact" }
];

function Header() {
  const [darkMode, setDarkMode] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  const toggleTheme = () => {
    setDarkMode(!darkMode);
    document.documentElement.classList.toggle("dark");
  };

  return (
    <header className="header">
      <div className="header-container">

        {/* Logo */}
        <Link to="/" className="header-logo">
          <GraduationCap size={42} strokeWidth={2.5} />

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
          </div>
        </nav>

        {/* Desktop Actions */}
        <div className="header-actions">

          <button
            type="button"
            className="theme-btn"
            onClick={toggleTheme}
            aria-label="Toggle theme"
          >
            {darkMode ? <Moon size={24} /> : <Sun size={24} />}
          </button>

          <Link to="/login" className="login-btn">
            Login
          </Link>

          <Link to="/register" className="register-btn">
            Register
          </Link>
        </div>

        {/* Mobile Menu Button */}
        <button
          type="button"
          className="menu-btn"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          aria-expanded={menuOpen}
          aria-controls="main-navigation"
        >
          {menuOpen ? <X size={28} /> : <Menu size={28} />}
        </button>

      </div>
    </header>
  );
}

export default Header;