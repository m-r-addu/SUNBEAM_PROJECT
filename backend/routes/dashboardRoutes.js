
const express = require("express");
const router = express.Router();

const db = require("../utils/db");

const {
    authenticate,
    authorizeRoles
} = require("../middleware/authMiddleware");

// ==========================================
// 1. ADMIN DASHBOARD API
// GET /api/dashboard/admin
// ==========================================

router.get(
    "/admin",
    authenticate,
    authorizeRoles("admin"),
    async (req, res) => {
        try {

            // Get staff and course statistics
            const [summary] = await db.query(`
                SELECT
                    (SELECT COUNT(*)
                     FROM users
                     WHERE role = 'staff'
                     AND status = 'active')
                     AS active_staff,

                    (SELECT COUNT(*)
                     FROM courses)
                     AS total_courses,

                    (SELECT COUNT(*)
                     FROM courses
                     WHERE status = 'ongoing')
                     AS ongoing_courses,

                    (SELECT COUNT(*)
                     FROM courses
                     WHERE status IN ('planned', 'upcoming'))
                     AS upcoming_courses,

                    (SELECT COUNT(*)
                     FROM courses
                     WHERE status = 'completed')
                     AS completed_courses,

                    (SELECT COUNT(*)
                     FROM schedules)
                     AS total_schedules,

                    (SELECT COUNT(*)
                     FROM schedules
                     WHERE status = 'completed')
                     AS completed_schedules
            `);

            // Get teaching log statistics
            const [logs] = await db.query(`
                SELECT
                    COUNT(*) AS total_logs,

                    COALESCE(SUM(
                        CASE
                            WHEN status = 'pending'
                            THEN 1
                            ELSE 0
                        END
                    ), 0) AS pending_logs,

                    COALESCE(SUM(
                        CASE
                            WHEN status = 'approved'
                            THEN 1
                            ELSE 0
                        END
                    ), 0) AS approved_logs,

                    COALESCE(SUM(
                        CASE
                            WHEN status = 'rejected'
                            THEN 1
                            ELSE 0
                        END
                    ), 0) AS rejected_logs,

                    COALESCE(SUM(
                        CASE
                            WHEN status = 'approved'
                            THEN hours_completed
                            ELSE 0
                        END
                    ), 0) AS total_approved_hours

                FROM teaching_logs
            `);

            return res.status(200).json({
                success: true,
                message: "Admin dashboard data fetched successfully",
                dashboard: {
                    ...summary[0],
                    ...logs[0]
                }
            });

        } catch (error) {

            console.error("Admin Dashboard Error:", error);

            return res.status(500).json({
                success: false,
                message: "Server error"
            });

        }
    }
);


// ==========================================
// 2. STAFF DASHBOARD API
// GET /api/dashboard/staff
// ==========================================

router.get(
    "/staff",
    authenticate,
    authorizeRoles("staff"),
    async (req, res) => {
        try {

            // Get logged-in staff ID from JWT
            const staffId = req.user.user_id;

            // Get schedule statistics for this staff member
            const [summary] = await db.query(`
                SELECT
                    COUNT(*) AS total_schedules,

                    SUM(CASE
                        WHEN schedule_date >= CURDATE()
                        AND status IN ('scheduled', 'rescheduled')
                        THEN 1
                        ELSE 0
                    END) AS upcoming_schedules,

                    SUM(CASE
                        WHEN status = 'completed'
                        THEN 1
                        ELSE 0
                    END) AS completed_schedules,

                    SUM(CASE
                        WHEN schedule_date < CURDATE()
                        AND status IN ('scheduled', 'rescheduled')
                        AND NOT EXISTS (
                            SELECT 1
                            FROM teaching_logs tl
                            WHERE tl.schedule_id = schedules.schedule_id
                        )
                        THEN 1
                        ELSE 0
                    END) AS missed_schedules

                FROM schedules
                WHERE staff_id = ?
            `, [staffId]);

            // Get teaching log statistics for this staff member
            const [logs] = await db.query(`
                SELECT
                    COUNT(*) AS total_teaching_logs,

                    SUM(CASE
                        WHEN status = 'pending' THEN 1
                        ELSE 0
                    END) AS pending_logs,

                    SUM(CASE
                        WHEN status = 'approved' THEN 1
                        ELSE 0
                    END) AS approved_logs,

                    SUM(CASE
                        WHEN status = 'rejected' THEN 1
                        ELSE 0
                    END) AS rejected_logs,

                    COALESCE(SUM(
                        CASE
                            WHEN status = 'approved'
                            THEN hours_completed
                            ELSE 0
                        END
                    ), 0) AS approved_hours

                FROM teaching_logs
                WHERE staff_id = ?
            `, [staffId]);

            return res.status(200).json({
                success: true,
                message: "Staff dashboard data fetched successfully",
                dashboard: {
                    ...summary[0],
                    ...logs[0]
                }
            });

        } catch (error) {
            console.error("Staff Dashboard Error:", error);

            return res.status(500).json({
                success: false,
                message: "Server error"
            });
        }
    }
);

module.exports = router;
