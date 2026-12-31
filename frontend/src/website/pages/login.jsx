import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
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

import Header from "../components/header";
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

        navigate("/");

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

        {/* Bottom Text */}

        <div className="login-bottom-text">

          <BookOpen size={17} />

          Learn. Build. Grow.

        </div>
        

      </div>
      <div className="features-decoration">

          <svg
            viewBox="0 0 1440 150"
            preserveAspectRatio="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
          >

            {/* Gradient */}

            <defs>
              <linearGradient id="featuresWaveGradient">
                <stop
                  offset="0%"
                  stopColor="#29108d"
                />
                <stop
                  offset="50%"
                  stopColor="#5421db"
                />
                <stop
                  offset="100%"
                  stopColor="#3510ad"
                />
              </linearGradient>
            </defs>


            {/* City Skyline */}

            <g fill="#d6cef8">

              {Array.from({ length: 36 }, (_, i) => {

                const x = i * 42;
                const y = 40 + (i * 17 % 50);
                const width = 24 + (i * 7 % 16);

                return (
                  <g key={i}>

                    <rect
                      x={x}
                      y={y}
                      width={width}
                      height={150 - y}
                    />

                    {i % 3 === 0 && (
                      <polygon
                        points={`${x - 3},${y}
                        ${x + width / 2},${y - 14}
                        ${x + width + 3},${y}`}
                      />
                    )}

                    {[0, 1, 2].map((j) => (
                      <g key={j} fill="#e9e3ff">

                        <rect
                          x={x + 5 + j * 7}
                          y={y + 10}
                          width="4"
                          height="7"
                        />

                        <rect
                          x={x + 5 + j * 7}
                          y={y + 24}
                          width="4"
                          height="7"
                        />

                      </g>
                    ))}

                  </g>
                );
              })}

            </g>


            {/* Light Lavender Wave */}

            <path
              d="M0 65 C180 20 280 120 480 90
                 S720 45 900 90
                 S1200 20 1440 75
                 V150 H0 Z"
              fill="#dfd8fc"
            />


            {/* Dark Purple Wave */}

            <path
              d="M0 95 C240 50 360 180 650 150
                 S1050 20 1440 150
                 V150 H0 Z"
              fill="url(#featuresWaveGradient)"
            />

          </svg>

        </div>
    </>
  );
}