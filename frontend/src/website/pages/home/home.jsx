import Header from "../../components/header/header";
import { Link } from "react-router-dom";
import homeBookImg from "../../../assets/homebookimg.png";
import {
  Rocket,
  ArrowRight,
  Play,
  TrendingUp,
  Users,
  Trophy,
  GraduationCap
} from "lucide-react";

import "./home.css";

const features = [
  {
    title: "Expert-Led Courses",
    description: "Learn from industry experts and professionals.",
    icon: Play,
    color: "purple"
  },
  {
    title: "Track Progress",
    description: "Monitor your learning with detailed insights.",
    icon: TrendingUp,
    color: "blue"
  },
  {
    title: "Join a Community",
    description: "Be part of a growing learning community.",
    icon: Users,
    color: "green"
  },
  {
    title: "Get Certified",
    description: "Earn certificates to showcase your skills.",
    icon: Trophy,
    color: "orange"
  }
];

export default function Home() {
  return (
    <>
      <Header />

      <div className="home-page">

        {/* Hero Section */}
        <section className="home-hero">

          {/* Left Content */}
          <div className="hero-content">

            <div className="hero-badge">
              <Rocket size={20} />
              <span>Build Your Skills, Shape Your Future</span>
            </div>

            <h1 className="hero-title">
              Learn Without
              <br />
              Limits with
              <br />
              <span>CourseTool</span>
            </h1>

            <p className="hero-description">
              Access high-quality courses, track your progress,
              and unlock new opportunities in your career.
            </p>


          </div>

          {/* Right Illustration */}
          <div className="hero-visual">

            <div className="hero-image-background"></div>

            <img
              src={homeBookImg}
              alt="Online learning and education"
              className="hero-image"
              onError={(event) => {
                event.currentTarget.style.display = "none";
              }}
            />

            {/* Placeholder until your image is added */}
            <div className="hero-image-placeholder">
              <GraduationCap size={100} />
              <span>Learn. Grow. Succeed.</span>
            </div>

          </div>
        </section>


        {/* Features Section */}
        <section className="home-features">

          {features.map((feature) => {
            const Icon = feature.icon;

            return (
              <div
                className="home-feature-card"
                key={feature.title}
              >

                <div
                  className={`feature-icon feature-${feature.color}`}
                >
                  <Icon
                    size={30}
                    strokeWidth={2.3}
                    fill={
                      feature.title === "Expert-Led Courses"
                        ? "currentColor"
                        : "none"
                    }
                  />
                </div>

                <div className="feature-content">
                  <h3>{feature.title}</h3>
                  <p>{feature.description}</p>
                </div>

              </div>
            );
          })}

        </section>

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

      </div>
    </>
  );
}