
import { useState } from "react";
import Header from "../../components/header/header";
import {
  Search,
  Star,
  LayoutGrid,
  Code2,
  Palette,
  Database,
  Brain,
  Smartphone,
  MoreHorizontal,
  Clock,
  ChartNoAxesColumnIncreasing,
  ArrowRight,
  ChevronRight,
  ChevronLeft,
  Laptop,
  ShieldCheck,
  Cloud,
  X,
} from "lucide-react";

import "./courses.css";

// Course categories
const categories = [
  { name: "All Courses", icon: LayoutGrid },
  { name: "Development", icon: Code2 },
  { name: "Design", icon: Palette },
  { name: "Data Science", icon: Database },
  { name: "AI & Machine Learning", icon: Brain },
  { name: "Mobile Development", icon: Smartphone },
  { name: "Others", icon: MoreHorizontal },
];

// Course information
const courseData = [
  {
    id: 1,
    title: "Web Development Bootcamp",
    description:
      "Learn modern web development with HTML, CSS, JavaScript and React.",
    category: "Development",
    duration: "40h",
    level: "Beginner",
    rating: "4.8",
    reviews: "12k",
    badge: "Popular",
    badgeColor: "#7c3aed",
    icon: Laptop,
    color: "#4338ca",
  },
  {
    id: 2,
    title: "UI/UX Design Masterclass",
    description:
      "Design beautiful and user-friendly interfaces for web and mobile.",
    category: "Design",
    duration: "30h",
    level: "Beginner",
    rating: "4.7",
    reviews: "8k",
    badge: "New",
    badgeColor: "#3b82f6",
    icon: Palette,
    color: "#f59e0b",
  },
  {
    id: 3,
    title: "Data Science with Python",
    description:
      "Analyze data, find insights and build real-world projects.",
    category: "Data Science",
    duration: "50h",
    level: "Intermediate",
    rating: "4.9",
    reviews: "15k",
    badge: "Trending",
    badgeColor: "#10b981",
    icon: Database,
    color: "#2563eb",
  },
  {
    id: 4,
    title: "Machine Learning Basics",
    description:
      "Understand ML algorithms and build intelligent systems.",
    category: "AI & Machine Learning",
    duration: "45h",
    level: "Intermediate",
    rating: "4.9",
    reviews: "20k",
    badge: "Best Seller",
    badgeColor: "#f97316",
    icon: Brain,
    color: "#6d28d9",
  },
  {
    id: 5,
    title: "React JS Development",
    description:
      "Build modern and interactive web applications using React.",
    category: "Development",
    duration: "35h",
    level: "Beginner",
    rating: "4.8",
    reviews: "9k",
    badge: "Popular",
    badgeColor: "#7c3aed",
    icon: Code2,
    color: "#0891b2",
  },
  {
    id: 6,
    title: "Android App Development",
    description:
      "Learn to create professional Android mobile applications.",
    category: "Mobile Development",
    duration: "60h",
    level: "Intermediate",
    rating: "4.7",
    reviews: "6k",
    badge: "New",
    badgeColor: "#3b82f6",
    icon: Smartphone,
    color: "#16a34a",
  },
  {
    id: 7,
    title: "Cyber Security Fundamentals",
    description:
      "Learn network security, ethical hacking and cyber defence.",
    category: "Others",
    duration: "45h",
    level: "Beginner",
    rating: "4.9",
    reviews: "10k",
    badge: "Trending",
    badgeColor: "#10b981",
    icon: ShieldCheck,
    color: "#4f46e5",
  },
  {
    id: 8,
    title: "Cloud Computing",
    description:
      "Understand cloud infrastructure and deployment services.",
    category: "Others",
    duration: "40h",
    level: "Intermediate",
    rating: "4.8",
    reviews: "7k",
    badge: "Popular",
    badgeColor: "#7c3aed",
    icon: Cloud,
    color: "#0284c7",
  },
  {
    id: 9,
    title: "Node JS and Express",
    description:
      "Build backend applications and REST APIs using Node JS.",
    category: "Development",
    duration: "40h",
    level: "Intermediate",
    rating: "4.8",
    reviews: "8k",
    badge: "Popular",
    badgeColor: "#7c3aed",
    icon: Code2,
    color: "#16a34a",
  },
  {
    id: 10,
    title: "MySQL Database Masterclass",
    description:
      "Learn SQL queries, database design and data management.",
    category: "Data Science",
    duration: "30h",
    level: "Beginner",
    rating: "4.7",
    reviews: "5k",
    badge: "New",
    badgeColor: "#3b82f6",
    icon: Database,
    color: "#2563eb",
  },
  {
    id: 11,
    title: "Artificial Intelligence",
    description:
      "Explore artificial intelligence and modern AI applications.",
    category: "AI & Machine Learning",
    duration: "55h",
    level: "Intermediate",
    rating: "4.9",
    reviews: "11k",
    badge: "Trending",
    badgeColor: "#10b981",
    icon: Brain,
    color: "#9333ea",
  },
  {
    id: 12,
    title: "Graphic Design Essentials",
    description:
      "Learn visual design, typography and creative design tools.",
    category: "Design",
    duration: "25h",
    level: "Beginner",
    rating: "4.7",
    reviews: "4k",
    badge: "New",
    badgeColor: "#3b82f6",
    icon: Palette,
    color: "#db2777",
  },
];

export default function Courses() {
  const [search, setSearch] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [activeCategory, setActiveCategory] =
    useState("All Courses");
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedCourse, setSelectedCourse] = useState(null);

  const coursesPerPage = 4;

  // Search and category filtering
  const filteredCourses = courseData.filter((course) => {
    const matchesCategory =
      activeCategory === "All Courses" ||
      course.category === activeCategory;

    const matchesSearch =
      `${course.title} ${course.description} ${course.category}`
        .toLowerCase()
        .includes(searchQuery.toLowerCase().trim());

    return matchesCategory && matchesSearch;
  });

  // Pagination
  const totalPages = Math.ceil(
    filteredCourses.length / coursesPerPage
  );

  const startIndex = (currentPage - 1) * coursesPerPage;

  const visibleCourses = filteredCourses.slice(
    startIndex,
    startIndex + coursesPerPage
  );

  // Search button functionality
  function handleSearch(event) {
    event.preventDefault();
    setSearchQuery(search);
    setCurrentPage(1);
  }

  // Category button functionality
  function handleCategory(category) {
    setActiveCategory(category);
    setCurrentPage(1);
  }

  return (<><Header/>
    <div className="ch-courses-page">
      

      {/* Hero Section */}
      <section className="ch-hero">

        <div className="ch-hero-label">
          <Star size={19} fill="currentColor" />
          Explore. Learn. Grow.
        </div>

        <h1>Our Courses</h1>

        <h2>Start Your Learning Journey</h2>

        <p>
          Discover a wide range of high-quality courses designed to
          <br />
          help you build skills and achieve your goals.
        </p>

        {/* Search Bar */}
        <form
          className="ch-search"
          onSubmit={handleSearch}
        >
          <Search size={24} />

          <input
            type="text"
            placeholder="Search for courses..."
            aria-label="Search for courses"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          <button type="submit">Search</button>
        </form>

      </section>

      <section className="ch-course-container">

        {/* Category Filters */}
        <div className="ch-categories">

          {categories.map((category) => {
            const Icon = category.icon;

            return (
              <button
                key={category.name}
                className={`ch-category-btn ${
                  activeCategory === category.name
                    ? "active"
                    : ""
                }`}
                onClick={() =>
                  handleCategory(category.name)
                }
              >
                <Icon size={21} />
                {category.name}
              </button>
            );
          })}

        </div>

        {/* Course Cards */}
        <div className="ch-course-grid">

          {visibleCourses.map((course) => {
            const CourseIcon = course.icon;

            return (
              <article
                className="ch-course-card"
                key={course.id}
              >

                {/* Course Image Area */}
                <div className="ch-course-image">

                  <span
                    className="ch-course-badge"
                    style={{
                      backgroundColor: course.badgeColor,
                    }}
                  >
                    {course.badge}
                  </span>

                  <div className="ch-course-rating">
                    <Star
                      size={15}
                      fill="#f59e0b"
                      color="#f59e0b"
                    />
                    {course.rating} ({course.reviews})
                  </div>

                  <div className="ch-image-blob"></div>

                  <div
                    className="ch-course-icon"
                    style={{ color: course.color }}
                  >
                    <CourseIcon
                      size={95}
                      strokeWidth={1.7}
                    />
                  </div>

                </div>

                {/* Course Content */}
                <div className="ch-course-body">

                  <h3>{course.title}</h3>

                  <p>{course.description}</p>

                  <div className="ch-card-bottom">

                    <div className="ch-course-info">

                      <span>
                        <Clock size={16} />
                        {course.duration}
                      </span>

                      <span>
                        <ChartNoAxesColumnIncreasing
                          size={16}
                        />
                        {course.level}
                      </span>

                    </div>

                    <button
                      className="ch-view-btn"
                      onClick={() =>
                        setSelectedCourse(course)
                      }
                    >
                      View Course
                      <ArrowRight size={15} />
                    </button>

                  </div>

                </div>

              </article>
            );
          })}

        </div>

        {/* No Courses Found */}
        {filteredCourses.length === 0 && (
          <div className="ch-empty">
            <Search size={45} />
            <h3>No courses found</h3>
            <p>Try searching for another course.</p>
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="ch-pagination">

            {currentPage > 1 && (
              <button
                aria-label="Previous page"
                onClick={() =>
                  setCurrentPage(currentPage - 1)
                }
              >
                <ChevronLeft size={20} />
              </button>
            )}

            {Array.from(
              { length: totalPages },
              (_, index) => (
                <button
                  key={index}
                  className={
                    currentPage === index + 1
                      ? "active"
                      : ""
                  }
                  onClick={() =>
                    setCurrentPage(index + 1)
                  }
                >
                  {index + 1}
                </button>
              )
            )}

            {currentPage < totalPages && (
              <button
                aria-label="Next page"
                onClick={() =>
                  setCurrentPage(currentPage + 1)
                }
              >
                <ChevronRight size={20} />
              </button>
            )}

          </div>
        )}

      </section>

      {/* Bottom Wave Design */}
      <div className="ch-bottom-wave">
        <svg
          viewBox="0 0 1440 120"
          preserveAspectRatio="none"
        >
          <path
            fill="#ddd6fe"
            d="M0,45 C240,-40 380,130 720,70
               C1000,0 1200,-20 1440,60 L1440,120 L0,120 Z"
          />

          <path
            fill="#5b21e6"
            d="M0,85 C250,-20 480,180 800,90
               C1080,-10 1250,60 1440,100 L1440,120 L0,120 Z"
          />
        </svg>
      </div>

      {/* Course Details Popup */}
      {selectedCourse && (
        <div
          className="ch-modal-overlay"
          onClick={() => setSelectedCourse(null)}
        >
          <div
            className="ch-modal"
            role="dialog"
            aria-modal="true"
            aria-label="Course details"
            onClick={(e) => e.stopPropagation()}
          >

            <button
              className="ch-close-btn"
              aria-label="Close course details"
              onClick={() => setSelectedCourse(null)}
            >
              <X size={24} />
            </button>

            <h2>{selectedCourse.title}</h2>

            <p>{selectedCourse.description}</p>

            <p>
              <strong>Category: </strong>
              {selectedCourse.category}
            </p>

            <p>
              <strong>Duration: </strong>
              {selectedCourse.duration}
            </p>

            <p>
              <strong>Level: </strong>
              {selectedCourse.level}
            </p>

            <p>
              <strong>Rating: </strong>
              ⭐ {selectedCourse.rating}
            </p>

          </div>
        </div>
      )}

    </div></>
  );
}


