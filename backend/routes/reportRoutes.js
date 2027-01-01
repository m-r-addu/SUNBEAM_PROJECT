const express = require("express");
const router = express.Router();

const db = require("../utils/db");

const {
    authenticate,
    authorizeRoles
} = require("../middleware/authMiddleware");


// =====================================================
// GENERATE COMPLETE ADMIN REPORT
// GET /api/report/admin
// Access: Admin only
// =====================================================

router.get(
    "/admin",
    authenticate,
    authorizeRoles("admin"),
    async (req, res) => {
        try {

            // ==========================================
            // 1. OVERALL DASHBOARD SUMMARY
            // ==========================================

            const [overview] = await db.query(`
                SELECT

                    (SELECT COUNT(*)
                     FROM users
                     WHERE role = 'staff')
                    AS total_staff,

                    (SELECT COUNT(*)
                     FROM users
                     WHERE role = 'staff'
                     AND status = 'active')
                    AS active_staff,

                    (SELECT COUNT(*)
                     FROM users
                     WHERE role = 'staff'
                     AND status = 'inactive')
                    AS inactive_staff,

                    (SELECT COUNT(*)
                     FROM courses)
                    AS total_courses,

                    (SELECT COUNT(*)
                     FROM courses
                     WHERE status = 'ongoing')
                    AS ongoing_courses,

                    (SELECT COUNT(*)
                     FROM courses
                     WHERE status = 'upcoming')
                    AS upcoming_courses,

                    (SELECT COUNT(*)
                     FROM courses
                     WHERE status = 'completed')
                    AS completed_courses,

                    (SELECT COUNT(*)
                     FROM modules)
                    AS total_modules,

                    (SELECT COUNT(*)
                     FROM schedules)
                    AS total_schedules,

                    (SELECT COUNT(*)
                     FROM schedules
                     WHERE status = 'scheduled')
                    AS scheduled_schedules,

                    (SELECT COUNT(*)
                     FROM schedules
                     WHERE status = 'completed')
                    AS completed_schedules,

                    (SELECT COUNT(*)
                     FROM schedules
                     WHERE status = 'cancelled')
                    AS cancelled_schedules,

                    (SELECT COUNT(*)
                     FROM schedules
                     WHERE status = 'missed')
                    AS missed_schedules,

                    (SELECT COUNT(*)
                     FROM teaching_logs)
                    AS total_logs,

                    (SELECT COUNT(*)
                     FROM teaching_logs
                     WHERE status = 'pending')
                    AS pending_logs,

                    (SELECT COUNT(*)
                     FROM teaching_logs
                     WHERE status = 'approved')
                    AS approved_logs,

                    (SELECT COUNT(*)
                     FROM teaching_logs
                     WHERE status = 'rejected')
                    AS rejected_logs,

                    (SELECT COALESCE(SUM(hours_completed), 0)
                     FROM teaching_logs
                     WHERE status = 'approved')
                    AS total_approved_hours,

                    (SELECT COALESCE(SUM(hours_completed), 0)
                     FROM teaching_logs
                     WHERE status = 'pending')
                    AS total_pending_hours,

                    (SELECT COALESCE(SUM(hours_completed), 0)
                     FROM teaching_logs
                     WHERE status = 'rejected')
                    AS total_rejected_hours
            `);


            // ==========================================
            // 2. COURSE-WISE REPORT
            // ==========================================

            const [courses] = await db.query(`
                SELECT
                    c.course_id,
                    c.course_name,
                    c.description,
                    c.start_date,
                    c.end_date,
                    c.total_planned_hours,
                    c.status,

                    (
                        SELECT COUNT(*)
                        FROM modules m
                        WHERE m.course_id = c.course_id
                    ) AS total_modules,

                    (
                        SELECT COUNT(*)
                        FROM schedules s
                        WHERE s.course_id = c.course_id
                    ) AS total_schedules,

                    (
                        SELECT COUNT(*)
                        FROM schedules s
                        WHERE s.course_id = c.course_id
                        AND s.status = 'completed'
                    ) AS completed_schedules,

                    (
                        SELECT COUNT(*)
                        FROM teaching_logs tl
                        INNER JOIN schedules s
                            ON tl.schedule_id = s.schedule_id
                        WHERE s.course_id = c.course_id
                    ) AS total_logs,

                    (
                        SELECT COUNT(*)
                        FROM teaching_logs tl
                        INNER JOIN schedules s
                            ON tl.schedule_id = s.schedule_id
                        WHERE s.course_id = c.course_id
                        AND tl.status = 'pending'
                    ) AS pending_logs,

                    (
                        SELECT COUNT(*)
                        FROM teaching_logs tl
                        INNER JOIN schedules s
                            ON tl.schedule_id = s.schedule_id
                        WHERE s.course_id = c.course_id
                        AND tl.status = 'approved'
                    ) AS approved_logs,

                    (
                        SELECT COUNT(*)
                        FROM teaching_logs tl
                        INNER JOIN schedules s
                            ON tl.schedule_id = s.schedule_id
                        WHERE s.course_id = c.course_id
                        AND tl.status = 'rejected'
                    ) AS rejected_logs,

                    (
                        SELECT COALESCE(SUM(tl.hours_completed), 0)
                        FROM teaching_logs tl
                        INNER JOIN schedules s
                            ON tl.schedule_id = s.schedule_id
                        WHERE s.course_id = c.course_id
                        AND tl.status = 'approved'
                    ) AS approved_hours

                FROM courses c
                ORDER BY c.course_id DESC
            `);


            // ==========================================
            // 3. STAFF-WISE PERFORMANCE REPORT
            // ==========================================

            const [staff] = await db.query(`
                SELECT
                    u.user_id AS staff_id,
                    u.name,
                    u.email,
                    u.phone,
                    u.designation,
                    u.status,

                    (
                        SELECT COUNT(*)
                        FROM schedules s
                        WHERE s.staff_id = u.user_id
                    ) AS total_schedules,

                    (
                        SELECT COUNT(*)
                        FROM schedules s
                        WHERE s.staff_id = u.user_id
                        AND s.status = 'completed'
                    ) AS completed_schedules,

                    (
                        SELECT COUNT(*)
                        FROM schedules s
                        WHERE s.staff_id = u.user_id
                        AND s.status = 'scheduled'
                    ) AS scheduled_schedules,

                    (
                        SELECT COUNT(*)
                        FROM schedules s
                        WHERE s.staff_id = u.user_id
                        AND s.status = 'cancelled'
                    ) AS cancelled_schedules,

                    (
                        SELECT COUNT(*)
                        FROM schedules s
                        WHERE s.staff_id = u.user_id
                        AND s.status = 'missed'
                    ) AS missed_schedules,

                    (
                        SELECT COUNT(*)
                        FROM teaching_logs tl
                        WHERE tl.staff_id = u.user_id
                    ) AS total_logs,

                    (
                        SELECT COUNT(*)
                        FROM teaching_logs tl
                        WHERE tl.staff_id = u.user_id
                        AND tl.status = 'pending'
                    ) AS pending_logs,

                    (
                        SELECT COUNT(*)
                        FROM teaching_logs tl
                        WHERE tl.staff_id = u.user_id
                        AND tl.status = 'approved'
                    ) AS approved_logs,

                    (
                        SELECT COUNT(*)
                        FROM teaching_logs tl
                        WHERE tl.staff_id = u.user_id
                        AND tl.status = 'rejected'
                    ) AS rejected_logs,

                    (
                        SELECT COALESCE(SUM(tl.hours_completed), 0)
                        FROM teaching_logs tl
                        WHERE tl.staff_id = u.user_id
                        AND tl.status = 'approved'
                    ) AS approved_hours

                FROM users u
                WHERE u.role = 'staff'
                ORDER BY u.user_id DESC
            `);


            // ==========================================
            // 4. MODULE-WISE REPORT
            // ==========================================

            const [modules] = await db.query(`
                SELECT
                    m.module_id,
                    m.module_name,
                    m.course_id,
                    c.course_name,
                    m.description,
                    m.planned_hours,
                    m.status,

                    (
                        SELECT COUNT(*)
                        FROM schedules s
                        WHERE s.module_id = m.module_id
                    ) AS total_schedules,

                    (
                        SELECT COUNT(*)
                        FROM schedules s
                        WHERE s.module_id = m.module_id
                        AND s.status = 'completed'
                    ) AS completed_schedules,

                    (
                        SELECT COALESCE(SUM(tl.hours_completed), 0)
                        FROM teaching_logs tl
                        INNER JOIN schedules s
                            ON tl.schedule_id = s.schedule_id
                        WHERE s.module_id = m.module_id
                        AND tl.status = 'approved'
                    ) AS approved_hours

                FROM modules m
                INNER JOIN courses c
                    ON m.course_id = c.course_id

                ORDER BY m.module_id DESC
            `);


            // ==========================================
            // 5. COMPLETE SCHEDULE REPORT
            // ==========================================

            const [schedules] = await db.query(`
                SELECT
                    s.schedule_id,
                    s.weekly_session_id,
                    s.course_id,
                    c.course_name,
                    s.module_id,
                    m.module_name,
                    s.staff_id,
                    u.name AS staff_name,
                    u.email AS staff_email,
                    s.schedule_date,
                    s.start_time,
                    s.end_time,
                    s.session_type,
                    s.topic,
                    s.status,
                    s.created_at

                FROM schedules s

                INNER JOIN courses c
                    ON s.course_id = c.course_id

                INNER JOIN modules m
                    ON s.module_id = m.module_id

                INNER JOIN users u
                    ON s.staff_id = u.user_id

                ORDER BY s.schedule_date DESC, s.start_time DESC
            `);


            // ==========================================
            // 6. COMPLETE TEACHING LOG REPORT
            // ==========================================

            const [teachingLogs] = await db.query(`
                SELECT
                    tl.log_id,
                    tl.schedule_id,
                    tl.staff_id,
                    u.name AS staff_name,
                    u.email AS staff_email,

                    s.course_id,
                    c.course_name,

                    s.module_id,
                    m.module_name,

                    s.schedule_date,
                    s.start_time,
                    s.end_time,
                    s.session_type,
                    s.topic AS scheduled_topic,

                    tl.topics_covered,
                    tl.actual_start_time,
                    tl.actual_end_time,
                    tl.hours_completed,
                    tl.remarks,
                    tl.status,
                    tl.rejection_reason,

                    tl.reviewed_by,
                    reviewer.name AS reviewer_name,
                    tl.reviewed_at,
                    tl.submitted_at,
                    tl.updated_at

                FROM teaching_logs tl

                INNER JOIN schedules s
                    ON tl.schedule_id = s.schedule_id

                INNER JOIN courses c
                    ON s.course_id = c.course_id

                INNER JOIN modules m
                    ON s.module_id = m.module_id

                INNER JOIN users u
                    ON tl.staff_id = u.user_id

                LEFT JOIN users reviewer
                    ON tl.reviewed_by = reviewer.user_id

                ORDER BY tl.submitted_at DESC
            `);


            // ==========================================
            // 7. MONTH-WISE SCHEDULE REPORT
            // ==========================================

            const [monthlySchedules] = await db.query(`
                SELECT
                    DATE_FORMAT(schedule_date, '%Y-%m') AS month,

                    COUNT(*) AS total_schedules,

                    SUM(
                        CASE WHEN status = 'completed'
                        THEN 1 ELSE 0 END
                    ) AS completed_schedules,

                    SUM(
                        CASE WHEN status = 'scheduled'
                        THEN 1 ELSE 0 END
                    ) AS scheduled_schedules,

                    SUM(
                        CASE WHEN status = 'cancelled'
                        THEN 1 ELSE 0 END
                    ) AS cancelled_schedules,

                    SUM(
                        CASE WHEN status = 'missed'
                        THEN 1 ELSE 0 END
                    ) AS missed_schedules

                FROM schedules

                GROUP BY DATE_FORMAT(schedule_date, '%Y-%m')

                ORDER BY month ASC
            `);


            // ==========================================
            // 8. MONTH-WISE TEACHING HOURS REPORT
            // ==========================================

            const [monthlyTeachingHours] = await db.query(`
                SELECT
                    DATE_FORMAT(tl.submitted_at, '%Y-%m') AS month,

                    COUNT(*) AS total_logs,

                    SUM(
                        CASE WHEN tl.status = 'approved'
                        THEN 1 ELSE 0 END
                    ) AS approved_logs,

                    SUM(
                        CASE WHEN tl.status = 'pending'
                        THEN 1 ELSE 0 END
                    ) AS pending_logs,

                    SUM(
                        CASE WHEN tl.status = 'rejected'
                        THEN 1 ELSE 0 END
                    ) AS rejected_logs,

                    COALESCE(SUM(
                        CASE WHEN tl.status = 'approved'
                        THEN tl.hours_completed ELSE 0 END
                    ), 0) AS approved_hours

                FROM teaching_logs tl

                GROUP BY DATE_FORMAT(tl.submitted_at, '%Y-%m')

                ORDER BY month ASC
            `);


            // ==========================================
            // 9. REPORT RESPONSE
            // ==========================================

            return res.status(200).json({
                success: true,
                message: "Admin report generated successfully",

                generatedAt: new Date(),

                report: {
                    overview: overview[0],

                    courseReport: {
                        total: courses.length,
                        data: courses
                    },

                    staffReport: {
                        total: staff.length,
                        data: staff
                    },

                    moduleReport: {
                        total: modules.length,
                        data: modules
                    },

                    scheduleReport: {
                        total: schedules.length,
                        data: schedules
                    },

                    teachingLogReport: {
                        total: teachingLogs.length,
                        data: teachingLogs
                    },

                    monthlyScheduleReport: monthlySchedules,

                    monthlyTeachingHoursReport: monthlyTeachingHours
                }
            });

        } catch (error) {

            console.error("Admin Report Error:", error);

            return res.status(500).json({
                success: false,
                message: "Failed to generate admin report",
                error: error.message
            });
        }
    }
);


// =====================================================
// EXPORT ROUTER
// =====================================================

module.exports = router;