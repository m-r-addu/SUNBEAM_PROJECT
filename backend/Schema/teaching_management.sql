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
 status ENUM('planned','active','completed','cancelled') DEFAULT 'planned',
 CHECK (end_date >= start_date),
 CHECK (total_planned_hours >= 0)
) ENGINE=InnoDB;

CREATE TABLE modules (
 module_id INT PRIMARY KEY AUTO_INCREMENT,
 course_id INT NOT NULL,
 module_name VARCHAR(150) NOT NULL,
 description TEXT,
 planned_hours DECIMAL(8,2) NOT NULL,
 status ENUM('pending','in_progress','completed') DEFAULT 'pending',
 CONSTRAINT fk_module_course FOREIGN KEY(course_id) REFERENCES courses(course_id),
 CHECK (planned_hours >= 0)
) ENGINE=InnoDB;

CREATE TABLE schedules (
 schedule_id INT PRIMARY KEY AUTO_INCREMENT,
 course_id INT NOT NULL,
 module_id INT NOT NULL,
 staff_id INT NOT NULL,
 schedule_date DATE NOT NULL,
 start_time TIME NOT NULL,
 end_time TIME NOT NULL,
 session_type ENUM('lecture','practical','tutorial','lab','workshop') NOT NULL,
 topic VARCHAR(255),
 status ENUM('scheduled','completed','cancelled','rescheduled') DEFAULT 'scheduled',
 created_by INT NOT NULL,
 created_at TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
 CONSTRAINT fk_schedule_course FOREIGN KEY(course_id) REFERENCES courses(course_id),
 CONSTRAINT fk_schedule_module FOREIGN KEY(module_id) REFERENCES modules(module_id),
 CONSTRAINT fk_schedule_staff FOREIGN KEY(staff_id) REFERENCES users(user_id),
 CONSTRAINT fk_schedule_creator FOREIGN KEY(created_by) REFERENCES users(user_id),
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

-- DEMO DATA: replace placeholder passwords with bcrypt hashes before login.
INSERT INTO users (user_id,name,email,password,phone,designation,role,status) VALUES
(1,'Admin User','admin@example.com','$2b$10$j4UH0l3xz0umXoiNdvytDO1IqQeYa7MlLEkkEzEHFOUfMFljbuM06','9876543210','System Administrator','admin','active'),
(2,'Rahul Patil','rahul@example.com','REPLACE_WITH_BCRYPT_HASH','9876543211','Assistant Professor','staff','active'),
(3,'Priya Shah','priya@example.com','REPLACE_WITH_BCRYPT_HASH','9876543212','Head of Department','reviewer','active');

INSERT INTO courses (course_id,course_name,description,start_date,end_date,total_planned_hours,status) VALUES
(1,'Database Engineering','Relational databases and SQL','2026-01-05','2026-05-30',60,'active'),
(2,'Machine Learning','Machine learning fundamentals','2026-01-05','2026-05-30',60,'active'),
(3,'Deep Learning','Neural networks','2026-01-05','2026-05-30',60,'active'),
(4,'Computer Networks','Networking fundamentals','2026-01-05','2026-05-30',60,'active'),
(5,'Operating Systems','Process and memory management','2026-01-05','2026-05-30',60,'active'),
(6,'Data Structures','Arrays, trees and graphs','2026-01-05','2026-05-30',60,'active'),
(7,'Web Development','Frontend and backend development','2026-01-05','2026-05-30',60,'active'),
(8,'Software Engineering','Software design and testing','2026-01-05','2026-05-30',60,'active'),
(9,'Cloud Computing','Cloud services and deployment','2026-01-05','2026-05-30',60,'active'),
(10,'Cyber Security','Security fundamentals','2026-01-05','2026-05-30',60,'active');

INSERT INTO modules (module_id,course_id,module_name,description,planned_hours,status) VALUES
(1,1,'SQL Fundamentals','DDL and DML',20,'completed'),
(2,2,'Regression','Linear and logistic regression',20,'completed'),
(3,3,'Neural Networks','Artificial neural networks',20,'completed'),
(4,4,'Transport Layer','TCP and UDP',20,'completed'),
(5,5,'Process Management','Processes and scheduling',20,'completed'),
(6,6,'Arrays and Strings','Array and string operations',20,'completed'),
(7,7,'JavaScript Basics','Variables and functions',20,'completed'),
(8,8,'Software Testing','Testing techniques',20,'completed'),
(9,9,'Cloud Basics','Cloud service models',20,'completed'),
(10,10,'Network Security','Security threats and defenses',20,'completed');

INSERT INTO schedules (schedule_id,course_id,module_id,staff_id,schedule_date,start_time,end_time,session_type,topic,status,created_by) VALUES
(1,1,1,2,'2026-02-02','09:00:00','10:00:00','lecture','SQL DDL','completed',1),
(2,2,2,2,'2026-02-03','09:00:00','10:00:00','lecture','Linear Regression','completed',1),
(3,3,3,2,'2026-02-04','09:00:00','10:00:00','lecture','Neural Network Basics','completed',1),
(4,4,4,2,'2026-02-05','09:00:00','10:00:00','lecture','TCP and UDP','completed',1),
(5,5,5,2,'2026-02-06','09:00:00','10:00:00','lecture','Process Scheduling','completed',1),
(6,6,6,2,'2026-02-09','09:00:00','10:00:00','practical','Array Operations','completed',1),
(7,7,7,2,'2026-02-10','09:00:00','10:00:00','practical','JavaScript Functions','completed',1),
(8,8,8,2,'2026-02-11','09:00:00','10:00:00','lecture','Unit Testing','completed',1),
(9,9,9,2,'2026-02-12','09:00:00','10:00:00','lecture','Cloud Service Models','completed',1),
(10,10,10,2,'2026-02-13','09:00:00','10:00:00','lecture','Network Threats','completed',1);

INSERT INTO teaching_logs (log_id,schedule_id,staff_id,topics_covered,actual_start_time,actual_end_time,hours_completed,remarks,status,reviewed_by,rejection_reason,reviewed_at,submitted_at) VALUES
(1,1,2,'CREATE, ALTER and DROP','09:00:00','10:00:00',1.00,'Session completed','approved',3,NULL,'2026-02-02 12:00:00','2026-02-02 10:30:00'),
(2,2,2,'Linear regression and examples','09:00:00','10:00:00',1.00,'Session completed','approved',3,NULL,'2026-02-03 12:00:00','2026-02-03 10:30:00'),
(3,3,2,'Neurons and activation functions','09:00:00','10:00:00',1.00,'Session completed','approved',3,NULL,'2026-02-04 12:00:00','2026-02-04 10:30:00'),
(4,4,2,'TCP and UDP differences','09:00:00','10:00:00',1.00,'Session completed','approved',3,NULL,'2026-02-05 12:00:00','2026-02-05 10:30:00'),
(5,5,2,'FCFS and SJF scheduling','09:00:00','10:00:00',1.00,'Session completed','approved',3,NULL,'2026-02-06 12:00:00','2026-02-06 10:30:00'),
(6,6,2,'Array traversal and insertion','09:00:00','10:00:00',1.00,'Practical completed','approved',3,NULL,'2026-02-09 12:00:00','2026-02-09 10:30:00'),
(7,7,2,'Functions and arrow functions','09:00:00','10:00:00',1.00,'Practical completed','approved',3,NULL,'2026-02-10 12:00:00','2026-02-10 10:30:00'),
(8,8,2,'Unit testing and assertions','09:00:00','10:00:00',1.00,'Session completed','approved',3,NULL,'2026-02-11 12:00:00','2026-02-11 10:30:00'),
(9,9,2,'IaaS, PaaS and SaaS','09:00:00','10:00:00',1.00,'Session completed','pending',NULL,NULL,NULL,'2026-02-12 10:30:00'),
(10,10,2,'Malware and phishing','09:00:00','10:00:00',1.00,'Needs additional details','rejected',3,'Please include the practical examples.','2026-02-13 12:00:00','2026-02-13 10:30:00');
