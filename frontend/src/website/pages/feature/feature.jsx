
import Header from "../../components/header/header";

import {
  Rocket,
  Users,
  GraduationCap,
  BookOpen,
  CalendarDays,
  ClipboardList,
  ShieldCheck,
  TrendingUp,
  LayoutDashboard,
  LockKeyhole
} from "lucide-react";

import "./feature.css";

const features = [
  {
    title: "Staff Management",
    description:
      "Manage staff profiles, roles and teaching responsibilities efficiently.",
    icon: Users,
    color: "purple"
  },
  {
    title: "Course Management",
    description:
      "Create, update and organize courses in one centralized platform.",
    icon: GraduationCap,
    color: "blue"
  },
  {
    title: "Module Management",
    description:
      "Organize course modules, topics and planned teaching hours.",
    icon: BookOpen,
    color: "green"
  },
  {
    title: "Smart Scheduling",
    description:
      "Create daily and weekly schedules and assign teaching staff.",
    icon: CalendarDays,
    color: "orange"
  },
  {
    title: "Teaching Logs",
    description:
      "Record completed topics, teaching hours and daily remarks.",
    icon: ClipboardList,
    color: "purple"
  },
  {
    title: "Admin Verification",
    description:
      "Review, approve or reject teaching logs with appropriate remarks.",
    icon: ShieldCheck,
    color: "blue"
  },
  {
    title: "Reports & Analytics",
    description:
      "Monitor staff workload, course completion and teaching progress.",
    icon: TrendingUp,
    color: "green"
  },
  {
    title: "Smart Dashboard",
    description:
      "Access assigned schedules, teaching logs and important statistics.",
    icon: LayoutDashboard,
    color: "orange"
  },
  {
    title: "Secure Access",
    description:
      "Protect your information with secure admin and staff authentication.",
    icon: LockKeyhole,
    color: "purple"
  }
];

export default function Features() {
  return (
    <>
      <Header />

      <div className="features-page">

        {/* Heading Section */}

        <section className="features-hero">

          <div className="features-badge">
            <Rocket size={20} />

            <span>
              Powerful Features, Endless Possibilities
            </span>
          </div>

          <h1 className="features-title">
            Everything You Need to
            <br />
            <span>Manage Courses Smarter</span>
          </h1>

          <p className="features-description">
            Discover powerful tools to simplify course
            management, organize teaching schedules
            and track progress — all in one place.
          </p>

        </section>


        {/* Feature Cards */}

        <section className="features-container">

          {features.map((feature) => {

            const Icon = feature.icon;

            return (
              <div
                className="features-card"
                key={feature.title}
              >

                <div
                  className={`features-card-icon features-${feature.color}`}
                >
                  <Icon
                    size={30}
                    strokeWidth={2.3}
                  />
                </div>

                <div className="features-card-content">

                  <h3>{feature.title}</h3>

                  <p>{feature.description}</p>

                </div>

              </div>
            );
          })}

        </section>


        {/* Bottom Content */}

        <section className="features-bottom">

          <h2>
            One Platform. Complete Control.
          </h2>

          <p>
            Manage, track, verify and report with CourseHub.
          </p>

        </section>


        {/* Decorative Footer */}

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
