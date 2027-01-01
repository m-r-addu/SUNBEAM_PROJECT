-- MySQL 8.0+ | Teaching Management System
-- Fresh database: run this script once.
CREATE DATABASE IF NOT EXISTS teaching_management CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE teaching_management;

CREATE TABLE users (
 user_id INT PRIMARY KEY AUTO_INCREMENT,
 name VARCHAR(100) NOT NULL,
 email VARCHAR(100) NOT NULL UNIQUE,
 password VARCHAR(255) NOT NULL,
 phone VARCHAR(15),
 designation VARCHAR(100),
 role ENUM('admin','staff','reviewer') DEFAULT 'staff',
 status ENUM('active','inactive') DEFAULT 'active'
) ENGINE=InnoDB;

CREATE TABLE courses (
 course_id INT PRIMARY KEY AUTO_INCREMENT,
 course_name VARCHAR(150) NOT NULL,
 description TEXT,
 start_date DATE NOT NULL,
 end_date DATE NOT NULL,
 total_planned_hours DECIMAL(8,2) NOT NULL,
 status ENUM('upcoming','ongoing','completed') DEFAULT 'upcoming',
 CHECK (end_date >= start_date),
 CHECK (total_planned_hours >= 0)
) ENGINE=InnoDB;

CREATE TABLE modules (
 module_id INT PRIMARY KEY AUTO_INCREMENT,
 course_id INT NOT NULL,
 module_name VARCHAR(150) NOT NULL,
 description TEXT,
 planned_hours DECIMAL(8,2) NOT NULL,
 status ENUM('upcoming','ongoing','completed') DEFAULT 'upcoming',
 CONSTRAINT fk_module_course FOREIGN KEY(course_id) REFERENCES courses(course_id),
 CHECK (planned_hours >= 0)
) ENGINE=InnoDB;

-- 1. Weekly Schedules
CREATE TABLE weekly_schedules (
    weekly_schedule_id INT PRIMARY KEY AUTO_INCREMENT,

    course_id INT NOT NULL,
    module_id INT NOT NULL,

    start_date DATE NOT NULL,
    end_date DATE NOT NULL,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP,

    FOREIGN KEY (course_id) REFERENCES courses(course_id),
    FOREIGN KEY (module_id) REFERENCES modules(module_id),

    CHECK (end_date >= start_date)
);

-- 2. Weekly Schedule Working Days
CREATE TABLE weekly_schedule_days (
    weekly_schedule_id INT NOT NULL,

    day_of_week ENUM(
        'monday',
        'tuesday',
        'wednesday',
        'thursday',
        'friday',
        'saturday',
        'sunday'
    ) NOT NULL,

    PRIMARY KEY (weekly_schedule_id, day_of_week),

    FOREIGN KEY (weekly_schedule_id)
        REFERENCES weekly_schedules(weekly_schedule_id)
        ON DELETE CASCADE
);

-- 3. Weekly Schedule Sessions
CREATE TABLE weekly_schedule_sessions (
    weekly_session_id INT PRIMARY KEY AUTO_INCREMENT,

    weekly_schedule_id INT NOT NULL,

    start_time TIME NOT NULL,
    end_time TIME NOT NULL,

    session_type ENUM('theory', 'lab') NOT NULL,

    topic VARCHAR(255) NOT NULL,

    FOREIGN KEY (weekly_schedule_id)
        REFERENCES weekly_schedules(weekly_schedule_id)
        ON DELETE CASCADE,

    CHECK (end_time > start_time)
);

-- 4. Weekly Session Staff
CREATE TABLE weekly_session_staff (
    weekly_session_id INT NOT NULL,
    staff_id INT NOT NULL,

    PRIMARY KEY (weekly_session_id, staff_id),

    FOREIGN KEY (weekly_session_id)
        REFERENCES weekly_schedule_sessions(weekly_session_id)
        ON DELETE CASCADE,

    FOREIGN KEY (staff_id)
        REFERENCES users(user_id)
);

CREATE TABLE schedules (

    schedule_id INT PRIMARY KEY AUTO_INCREMENT,

    weekly_session_id INT NULL,

    course_id INT NOT NULL,

    module_id INT NOT NULL,

    staff_id INT NOT NULL,

    schedule_date DATE NOT NULL,

    start_time TIME NOT NULL,

    end_time TIME NOT NULL,

    session_type ENUM(
        'theory',
        'practical',
        'lab'
    ) NOT NULL,

    topic VARCHAR(255),

    status ENUM(
        'scheduled',
        'completed',
        'cancelled',
        'missed'
    ) DEFAULT 'scheduled',

    created_by INT NOT NULL,

    created_at TIMESTAMP NULL
        DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_schedule_weekly_session
        FOREIGN KEY (weekly_session_id)
        REFERENCES weekly_schedule_sessions(weekly_session_id),

    CONSTRAINT fk_schedule_course
        FOREIGN KEY (course_id)
        REFERENCES courses(course_id),

    CONSTRAINT fk_schedule_module
        FOREIGN KEY (module_id)
        REFERENCES modules(module_id),

    CONSTRAINT fk_schedule_staff
        FOREIGN KEY (staff_id)
        REFERENCES users(user_id),

    CONSTRAINT fk_schedule_creator
        FOREIGN KEY (created_by)
        REFERENCES users(user_id),

    CHECK (end_time > start_time)

) ENGINE=InnoDB;

CREATE TABLE teaching_logs (
 log_id INT PRIMARY KEY AUTO_INCREMENT,
 schedule_id INT NOT NULL UNIQUE,
 staff_id INT NOT NULL,
 topics_covered TEXT NOT NULL,
 actual_start_time TIME NOT NULL,
 actual_end_time TIME NOT NULL,
 hours_completed DECIMAL(5,2) NOT NULL,
 remarks TEXT,
 status ENUM('pending','approved','rejected') DEFAULT 'pending',
 reviewed_by INT,
 rejection_reason TEXT,
 reviewed_at TIMESTAMP NULL DEFAULT NULL,
 submitted_at TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
 updated_at TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
 CONSTRAINT fk_log_schedule FOREIGN KEY(schedule_id) REFERENCES schedules(schedule_id),
 CONSTRAINT fk_log_staff FOREIGN KEY(staff_id) REFERENCES users(user_id),
 CONSTRAINT fk_log_reviewer FOREIGN KEY(reviewed_by) REFERENCES users(user_id),
 CHECK (actual_end_time > actual_start_time),
 CHECK (hours_completed >= 0)
) ENGINE=InnoDB;

CREATE TABLE teaching_log_attachments (
    attachment_id INT PRIMARY KEY AUTO_INCREMENT,

    log_id INT NOT NULL,

    file_name VARCHAR(255) NOT NULL,
    file_path VARCHAR(500) NOT NULL,
    file_type VARCHAR(100) NOT NULL,
    file_size BIGINT NOT NULL,

    uploaded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_attachment_teaching_log
        FOREIGN KEY (log_id)
        REFERENCES teaching_logs(log_id)
        ON DELETE CASCADE
);

-- DEMO DATA: replace placeholder passwords with bcrypt hashes before login.
INSERT INTO users (user_id,name,email,password,phone,designation,role,status) VALUES
(1,'Admin User','admin@example.com','$2b$10$j4UH0l3xz0umXoiNdvytDO1IqQeYa7MlLEkkEzEHFOUfMFljbuM06','9876543210','System Administrator','admin','active');

INSERT INTO courses
(
    course_name,
    description,
    start_date,
    end_date,
    total_planned_hours
)
VALUES
(
    'Artificial Intelligence',
    'Introduction to Artificial Intelligence',
    '2026-01-05',
    '2026-05-30',
    60
),
(
    'Machine Learning',
    'Introduction to Machine Learning algorithms and applications',
    '2026-01-05',
    '2026-05-30',
    60
),
(
    'Web Development',
    'Frontend and backend web development using modern technologies',
    '2026-01-05',
    '2026-05-30',
    80
),
(
    'Database Engineering',
    'Introduction to DBMS, SQL, database design and transactions',
    '2026-01-05',
    '2026-05-30',
    50
),
(
    'Data Structures and Algorithms',
    'Introduction to data structures, algorithms and problem solving',
    '2026-01-05',
    '2026-05-30',
    70
);

INSERT INTO modules
(
    course_id,
    module_name,
    description,
    planned_hours
)
VALUES
(
    1,
    'Introduction to Artificial Intelligence',
    'Fundamentals, history and applications of Artificial Intelligence',
    10
),
(
    2,
    'Supervised Learning',
    'Introduction to regression, classification and supervised learning algorithms',
    12
),
(
    3,
    'HTML and CSS',
    'Fundamentals of HTML, CSS and responsive web design',
    15
),
(
    4,
    'Introduction to DBMS',
    'Database concepts, database architecture and data models',
    10
),
(
    5,
    'Arrays and Strings',
    'Array operations, string manipulation and problem solving',
    12
);