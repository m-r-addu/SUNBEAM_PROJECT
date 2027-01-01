import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import Decoration from "../../../commoncomponents/footerdecoration/footerdecoration";
import {
  GraduationCap,
  BookOpen,
  Rocket,
  Mail,
  LockKeyhole,
  Eye,
  EyeOff,
  ArrowRight,
  Sparkles,
  CircleCheck,
  LoaderCircle
} from "lucide-react";

import Header from "../../components/header/header";
import "./login.css";

export default function Login() {

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const navigate = useNavigate();

  const handleLogin = async (event) => {
    event.preventDefault();

    setError("");
    setLoading(true);

    try {
      const response = await fetch(
        "http://localhost:4444/api/auth/login",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            email,
            password
          })
        }
      );

      const data = await response.json();

      if (response.ok && data.success) {

        localStorage.setItem("token", data.token);

        navigate("/app", { replace: true });

      } else {

        setError(data.message || "Login failed");

      }

    } catch (error) {

      setError("Unable to connect to server");

    } finally {

      setLoading(false);

    }
  };

  return (
    <>
      <Header />

      <div className="login-page">

        <div className="login-container">

          {/* Left Illustration Section */}

          <div className="login-visual">

            <div className="login-visual-badge">
              <Sparkles size={17} />
              Your learning journey starts here
            </div>

            <h1>
              Learn More.
              <br />
              Achieve More.
              <br />
              <span>Become More.</span>
            </h1>

            <p>
              Build your skills, explore new opportunities,
              and take the next step toward your future.
            </p>

            {/* Educational Illustration */}

            <div className="login-illustration">

              <div className="login-illustration-circle"></div>

              <div className="login-illustration-main">
                <GraduationCap
                  size={125}
                  strokeWidth={1.5}
                />
              </div>

              <div className="login-floating-icon login-book">
                <BookOpen size={30} />
              </div>

              <div className="login-floating-icon login-rocket">
                <Rocket size={30} />
              </div>

              <div className="login-floating-icon login-check">
                <CircleCheck size={30} />
              </div>

              <div className="login-illustration-label">
                <Sparkles size={17} />
                Keep learning, keep growing!
              </div>

            </div>

          </div>


          {/* Right Login Card */}

          <div className="login-card">

            <div className="login-card-header">

              <div className="login-card-icon">
                <GraduationCap size={32} />
              </div>

              <h2>Welcome Back!</h2>

              <p>
                Sign in to continue your learning journey.
              </p>

            </div>

            <form
              className="login-form"
              onSubmit={handleLogin}
            >

              {/* Email */}

              <div className="login-input-group">

                <label htmlFor="login-email">
                  Email Address
                </label>

                <div className="login-input-wrapper">

                  <Mail size={20} />

                  <input
                    id="login-email"
                    type="email"
                    placeholder="Enter your email"
                    value={email}
                    onChange={(e) =>
                      setEmail(e.target.value)
                    }
                    autoComplete="email"
                    required
                  />

                </div>

              </div>


              {/* Password */}

              <div className="login-input-group">

                <label htmlFor="login-password">
                  Password
                </label>

                <div className="login-input-wrapper">

                  <LockKeyhole size={20} />

                  <input
                    id="login-password"
                    type={
                      showPassword
                        ? "text"
                        : "password"
                    }
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) =>
                      setPassword(e.target.value)
                    }
                    autoComplete="current-password"
                    required
                  />

                  <button
                    type="button"
                    className="login-password-toggle"
                    onClick={() =>
                      setShowPassword(!showPassword)
                    }
                    aria-label={
                      showPassword
                        ? "Hide password"
                        : "Show password"
                    }
                  >
                    {showPassword ? (
                      <EyeOff size={20} />
                    ) : (
                      <Eye size={20} />
                    )}
                  </button>

                </div>

              </div>


              {/* Error Message */}

              {error && (
                <div
                  className="login-error"
                  role="alert"
                >
                  {error}
                </div>
              )}


              {/* Login Button */}

              <button
                type="submit"
                className="login-submit-btn"
                disabled={loading}
              >

                {loading ? (
                  <>
                    <LoaderCircle
                      size={21}
                      className="login-spinner"
                    />
                    Signing in...
                  </>
                ) : (
                  <>
                    Sign In
                    <ArrowRight size={21} />
                  </>
                )}

              </button>

            </form>


            {/* Register Link */}

            <div className="login-register">

              Don't have an account?

              <Link to="/register">
                Create Account
              </Link>

            </div>

          </div>

        </div>


      </div>
      <Decoration/>
    </>
  );
}