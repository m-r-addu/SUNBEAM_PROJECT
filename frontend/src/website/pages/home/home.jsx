import Header from "../../components/header/header";
import { Link } from "react-router-dom";
import homeBookImg from "../../../assets/homebookimg.png";
import Decoration from "../../../commoncomponents/footerdecoration/footerdecoration";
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
            <div className="hero-actions">

              <Link to="/register" className="hero-primary-btn">
                <ArrowRight size={22} />
                Get Started Free
              </Link>

            </div>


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

        <Decoration/>

      </div>
    </>
  );
}