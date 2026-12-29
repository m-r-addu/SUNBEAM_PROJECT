const express = require("express");
const router = express.Router();

const db = require("../utils/db");

const {
    authenticate,
    authorizeRoles
} = require("../middleware/authMiddleware");

router.post(
    "/add",
    authenticate,
    authorizeRoles("admin"),
    async (req, res) => {

        const {
            course_id,
            module_id,
            staff_id,
            schedule_date,
            start_time,
            end_time,
            session_type,
            topic
        } = req.body;

        const created_by = req.user.user_id;

        try {

            // Validate required fields
            if (
                !course_id ||
                !module_id ||
                !staff_id ||
                !schedule_date ||
                !start_time ||
                !end_time ||
                !session_type ||
                !topic
            ) {
                return res.status(400).json({
                    success: false,
                    message: "All fields are required"
                });
            }

            // Validate session timing
            if (start_time >= end_time) {
                return res.status(400).json({
                    success: false,
                    message:
                        "End time must be greater than start time"
                });
            }

            // Check whether course exists
            const [courses] = await db.query(
                `SELECT course_id
                 FROM courses
                 WHERE course_id = ?`,
                [course_id]
            );

            if (courses.length === 0) {
                return res.status(404).json({
                    success: false,
                    message: "Course not found"
                });
            }

            // Check whether module belongs to the course
            const [modules] = await db.query(
                `SELECT module_id
                 FROM modules
                 WHERE module_id = ?
                 AND course_id = ?`,
                [module_id, course_id]
            );

            if (modules.length === 0) {
                return res.status(404).json({
                    success: false,
                    message:
                        "Module not found in the selected course"
                });
            }

            // Check whether active staff exists
            const [staff] = await db.query(
                `SELECT user_id
                 FROM users
                 WHERE user_id = ?
                 AND role = 'staff'
                 AND status = 'active'`,
                [staff_id]
            );

            if (staff.length === 0) {
                return res.status(404).json({
                    success: false,
                    message: "Active staff member not found"
                });
            }

            // Check staff timing conflict
            const [existingSchedules] = await db.query(
                `SELECT schedule_id
                 FROM schedules
                 WHERE staff_id = ?
                 AND schedule_date = ?
                 AND start_time < ?
                 AND end_time > ?`,
                [
                    staff_id,
                    schedule_date,
                    end_time,
                    start_time
                ]
            );

            if (existingSchedules.length > 0) {
                return res.status(409).json({
                    success: false,
                    message:
                        "Staff already has a schedule during this time"
                });
            }

            // Insert schedule
            const [result] = await db.query(
                `INSERT INTO schedules
                (
                    course_id,
                    module_id,
                    staff_id,
                    schedule_date,
                    start_time,
                    end_time,
                    session_type,
                    topic,
                    created_by
                )
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
                [
                    course_id,
                    module_id,
                    staff_id,
                    schedule_date,
                    start_time,
                    end_time,
                    session_type,
                    topic,
                    created_by
                ]
            );

            return res.status(201).json({
                success: true,
                message: "Schedule added successfully",
                schedule_id: result.insertId
            });

        } catch (error) {

            console.log(error);

            return res.status(500).json({
                success: false,
                message: "Failed to add schedule",
                error: error.message
            });
        }
    }
);

router.get(
    "/all",
    authenticate,
    authorizeRoles("admin"),
    async (req, res) => {

        try {

            const [schedules] = await db.query(
                `SELECT
                    s.schedule_id,
                    s.course_id,
                    c.course_name,
                    s.module_id,
                    m.module_name,
                    s.staff_id,
                    u.name AS staff_name,
                    s.schedule_date,
                    s.start_time,
                    s.end_time,
                    s.session_type,
                    s.topic,
                    s.status,
                    s.created_by,
                    s.created_at

                FROM schedules s

                INNER JOIN courses c
                    ON s.course_id = c.course_id

                INNER JOIN modules m
                    ON s.module_id = m.module_id

                INNER JOIN users u
                    ON s.staff_id = u.user_id

                ORDER BY s.schedule_date ASC,
                         s.start_time ASC`
            );

            return res.status(200).json({
                success: true,
                count: schedules.length,
                schedules: schedules
            });

        } catch (error) {

            console.log(error);

            return res.status(500).json({
                success: false,
                message: "Failed to fetch schedules",
                error: error.message
            });
        }
    }
);

router.get(
    "/my",
    authenticate,
    authorizeRoles("staff"),
    async (req, res) => {

        const staff_id = req.user.user_id;

        try {

            const [schedules] = await db.query(
                `SELECT
                    s.schedule_id,
                    s.course_id,
                    c.course_name,
                    s.module_id,
                    m.module_name,
                    s.staff_id,
                    u.name AS staff_name,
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

                WHERE s.staff_id = ?

                ORDER BY s.schedule_date ASC,
                         s.start_time ASC`,
                [staff_id]
            );

            return res.status(200).json({
                success: true,
                count: schedules.length,
                schedules: schedules
            });

        } catch (error) {

            console.log(error);

            return res.status(500).json({
                success: false,
                message: "Failed to fetch assigned schedules",
                error: error.message
            });
        }
    }
);

router.get(
    "/:scheduleId",
    authenticate,
    authorizeRoles("admin", "staff"),
    async (req, res) => {

        const { scheduleId } = req.params;

        const userId = req.user.user_id;
        const role = req.user.role;

        try {

            // Fetch selected schedule
            const [schedules] = await db.query(
                `SELECT
                    s.schedule_id,
                    s.course_id,
                    c.course_name,
                    s.module_id,
                    m.module_name,
                    s.staff_id,
                    u.name AS staff_name,
                    s.schedule_date,
                    s.start_time,
                    s.end_time,
                    s.session_type,
                    s.topic,
                    s.status,
                    s.created_by,
                    s.created_at

                FROM schedules s

                INNER JOIN courses c
                    ON s.course_id = c.course_id

                INNER JOIN modules m
                    ON s.module_id = m.module_id

                INNER JOIN users u
                    ON s.staff_id = u.user_id

                WHERE s.schedule_id = ?`,
                [scheduleId]
            );

            // Check whether schedule exists
            if (schedules.length === 0) {
                return res.status(404).json({
                    success: false,
                    message: "Schedule not found"
                });
            }

            const schedule = schedules[0];

            // Staff can access only their own schedules
            if (
                role === "staff" &&
                schedule.staff_id !== userId
            ) {
                return res.status(403).json({
                    success: false,
                    message:
                        "Access denied. This schedule is not assigned to you"
                });
            }

            // Admin can access any schedule
            return res.status(200).json({
                success: true,
                schedule: schedule
            });

        } catch (error) {

            console.log(error);

            return res.status(500).json({
                success: false,
                message: "Failed to fetch schedule",
                error: error.message
            });
        }
    }
);

router.put(
    "/:scheduleId",
    authenticate,
    authorizeRoles("admin"),
    async (req, res) => {

        const { scheduleId } = req.params;

        const {
            course_id,
            module_id,
            staff_id,
            schedule_date,
            start_time,
            end_time,
            session_type,
            topic,
            status
        } = req.body;

        try {

            // Validate required fields
            if (
                !course_id ||
                !module_id ||
                !staff_id ||
                !schedule_date ||
                !start_time ||
                !end_time ||
                !session_type ||
                !topic
            ) {
                return res.status(400).json({
                    success: false,
                    message: "All required fields must be provided"
                });
            }

            // Validate session timing
            if (start_time >= end_time) {
                return res.status(400).json({
                    success: false,
                    message:
                        "End time must be greater than start time"
                });
            }

            // Check whether schedule exists
            const [schedules] = await db.query(
                `SELECT schedule_id
                 FROM schedules
                 WHERE schedule_id = ?`,
                [scheduleId]
            );

            if (schedules.length === 0) {
                return res.status(404).json({
                    success: false,
                    message: "Schedule not found"
                });
            }

            // Check whether course exists
            const [courses] = await db.query(
                `SELECT course_id
                 FROM courses
                 WHERE course_id = ?`,
                [course_id]
            );

            if (courses.length === 0) {
                return res.status(404).json({
                    success: false,
                    message: "Course not found"
                });
            }

            // Check whether module belongs to the course
            const [modules] = await db.query(
                `SELECT module_id
                 FROM modules
                 WHERE module_id = ?
                 AND course_id = ?`,
                [module_id, course_id]
            );

            if (modules.length === 0) {
                return res.status(400).json({
                    success: false,
                    message:
                        "Module does not belong to the selected course"
                });
            }

            // Check whether active staff exists
            const [staff] = await db.query(
                `SELECT user_id
                 FROM users
                 WHERE user_id = ?
                 AND role = 'staff'
                 AND status = 'active'`,
                [staff_id]
            );

            if (staff.length === 0) {
                return res.status(404).json({
                    success: false,
                    message: "Active staff member not found"
                });
            }

            // Check staff timing conflict
            // Exclude the current schedule
            const [existingSchedules] = await db.query(
                `SELECT schedule_id
                 FROM schedules
                 WHERE staff_id = ?
                 AND schedule_date = ?
                 AND start_time < ?
                 AND end_time > ?
                 AND schedule_id != ?`,
                [
                    staff_id,
                    schedule_date,
                    end_time,
                    start_time,
                    scheduleId
                ]
            );

            if (existingSchedules.length > 0) {
                return res.status(409).json({
                    success: false,
                    message:
                        "Staff already has another schedule during this time"
                });
            }

            // Update schedule
            const [result] = await db.query(
                `UPDATE schedules
                 SET course_id = ?,
                     module_id = ?,
                     staff_id = ?,
                     schedule_date = ?,
                     start_time = ?,
                     end_time = ?,
                     session_type = ?,
                     topic = ?,
                     status = COALESCE(?, status)
                 WHERE schedule_id = ?`,
                [
                    course_id,
                    module_id,
                    staff_id,
                    schedule_date,
                    start_time,
                    end_time,
                    session_type,
                    topic,
                    status || null,
                    scheduleId
                ]
            );

            // Protect against concurrent deletion
            if (result.affectedRows === 0) {
                return res.status(404).json({
                    success: false,
                    message: "Schedule not found"
                });
            }

            return res.status(200).json({
                success: true,
                message: "Schedule updated successfully"
            });

        } catch (error) {

            console.log(error);

            return res.status(500).json({
                success: false,
                message: "Failed to update schedule",
                error: error.message
            });
        }
    }
);

router.delete(
    "/:scheduleId",
    authenticate,
    authorizeRoles("admin"),
    async (req, res) => {

        const { scheduleId } = req.params;

        try {

            // Check whether schedule exists
            const [schedules] = await db.query(
                "SELECT * FROM schedules WHERE schedule_id = ?",
                [scheduleId]
            );

            if (schedules.length === 0) {
                return res.status(404).json({
                    success: false,
                    message: "Schedule not found"
                });
            }

            // Delete only the schedule
            await db.query(
                "DELETE FROM schedules WHERE schedule_id = ?",
                [scheduleId]
            );

            return res.status(200).json({
                success: true,
                message: "Schedule deleted successfully"
            });

        } catch (error) {

            console.log(error);

            // Foreign key constraint error
            if (error.code === "ER_ROW_IS_REFERENCED_2") {
                return res.status(409).json({
                    success: false,
                    message:
                        "Cannot delete schedule because dependent teaching logs or weekly plans exist. Delete them first."
                });
            }

            return res.status(500).json({
                success: false,
                message: "Failed to delete schedule",
                error: error.message
            });
        }
    }
);

module.exports = router;