
const express = require("express");
const router = express.Router();

const db = require("../utils/db");

const {
    authenticate,
    authorizeRoles
} = require("../middleware/authMiddleware");


// =====================================================
// 1. ADD TEACHING LOG
// POST /api/logs/add
// Access: Staff only
// =====================================================

router.post(
    "/add",
    authenticate,
    authorizeRoles("staff"),
    async (req, res) => {

        const {
            scheduleId,
            topicsCovered,
            actualStartTime,
            actualEndTime,
            hoursCompleted,
            remarks
        } = req.body;

        // Get logged-in staff ID from JWT
        const staff_id = req.user.user_id;

        try {

            // Validate required fields
            if (
                !scheduleId ||
                !topicsCovered ||
                !actualStartTime ||
                !actualEndTime ||
                hoursCompleted === undefined ||
                hoursCompleted === null
            ) {
                return res.status(400).json({
                    success: false,
                    message: "All required fields must be provided"
                });
            }

            // Validate actual session timing
            if (actualStartTime >= actualEndTime) {
                return res.status(400).json({
                    success: false,
                    message: "Actual end time must be greater than actual start time"
                });
            }

            // Validate completed hours
            if (
                !Number.isFinite(Number(hoursCompleted)) ||
                Number(hoursCompleted) < 0
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Hours completed must be a valid non-negative number"
                });
            }

            // Check whether the schedule exists
            // and is assigned to the logged-in staff member
            const [schedules] = await db.query(
                `SELECT schedule_id
                 FROM schedules
                 WHERE schedule_id = ?
                 AND staff_id = ?`,
                [scheduleId, staff_id]
            );

            if (schedules.length === 0) {
                return res.status(404).json({
                    success: false,
                    message: "Schedule not found or not assigned to you"
                });
            }

            // Insert teaching log with pending status
            const [result] = await db.query(
                `INSERT INTO teaching_logs
                (
                    schedule_id,
                    staff_id,
                    topics_covered,
                    actual_start_time,
                    actual_end_time,
                    hours_completed,
                    remarks,
                    status
                )
                VALUES (?, ?, ?, ?, ?, ?, ?, 'pending')`,
                [
                    scheduleId,
                    staff_id,
                    topicsCovered,
                    actualStartTime,
                    actualEndTime,
                    hoursCompleted,
                    remarks || null
                ]
            );

            return res.status(201).json({
                success: true,
                message: "Teaching log submitted successfully",
                log_id: result.insertId,
                status: "pending"
            });

        } catch (error) {

            console.log(error);

            // Prevent duplicate logs for the same schedule
            if (error.code === "ER_DUP_ENTRY") {
                return res.status(409).json({
                    success: false,
                    message: "Teaching log already exists for this schedule"
                });
            }

            return res.status(500).json({
                success: false,
                message: "Failed to submit teaching log",
                error: error.message
            });
        }
    }
);


// =====================================================
// 2. GET MY TEACHING LOGS
// GET /api/logs/my
// Access: Staff only
// =====================================================

router.get(
    "/my",
    authenticate,
    authorizeRoles("staff"),
    async (req, res) => {

        // Get logged-in staff ID
        const staff_id = req.user.user_id;

        try {

            // Fetch teaching logs submitted by this staff member
            const [logs] = await db.query(
                `SELECT
                    tl.log_id,
                    tl.schedule_id,
                    tl.staff_id,
                    u.name AS staff_name,
                    tl.topics_covered,
                    tl.actual_start_time,
                    tl.actual_end_time,
                    tl.hours_completed,
                    tl.remarks,
                    tl.status,
                    tl.rejection_reason,
                    tl.reviewed_by,
                    tl.reviewed_at,
                    tl.submitted_at,
                    s.course_id,
                    c.course_name,
                    s.module_id,
                    m.module_name,
                    s.schedule_date,
                    s.start_time,
                    s.end_time,
                    s.session_type,
                    s.topic AS scheduled_topic

                 FROM teaching_logs tl

                 INNER JOIN schedules s
                    ON tl.schedule_id = s.schedule_id

                 INNER JOIN courses c
                    ON s.course_id = c.course_id

                 INNER JOIN modules m
                    ON s.module_id = m.module_id

                 INNER JOIN users u
                    ON tl.staff_id = u.user_id

                 WHERE tl.staff_id = ?

                 ORDER BY tl.submitted_at DESC`,
                [staff_id]
            );

            return res.status(200).json({
                success: true,
                count: logs.length,
                logs: logs
            });

        } catch (error) {

            console.log(error);

            return res.status(500).json({
                success: false,
                message: "Failed to fetch your teaching logs",
                error: error.message
            });
        }
    }
);


// =====================================================
// 3. GET ALL TEACHING LOGS
// GET /api/logs/all
// Access: Admin only
// =====================================================

router.get(
    "/all",
    authenticate,
    authorizeRoles("admin"),
    async (req, res) => {

        try {

            // Fetch teaching logs submitted by all staff members
            const [logs] = await db.query(
                `SELECT
                    tl.log_id,
                    tl.schedule_id,
                    tl.staff_id,
                    u.name AS staff_name,
                    u.email AS staff_email,
                    tl.topics_covered,
                    tl.actual_start_time,
                    tl.actual_end_time,
                    tl.hours_completed,
                    tl.remarks,
                    tl.status,
                    tl.rejection_reason,
                    tl.reviewed_by,
                    tl.reviewed_at,
                    tl.submitted_at,
                    s.course_id,
                    c.course_name,
                    s.module_id,
                    m.module_name,
                    s.schedule_date,
                    s.start_time,
                    s.end_time,
                    s.session_type,
                    s.topic AS scheduled_topic

                 FROM teaching_logs tl

                 INNER JOIN schedules s
                    ON tl.schedule_id = s.schedule_id

                 INNER JOIN courses c
                    ON s.course_id = c.course_id

                 INNER JOIN modules m
                    ON s.module_id = m.module_id

                 INNER JOIN users u
                    ON tl.staff_id = u.user_id

                 ORDER BY tl.submitted_at DESC`
            );

            return res.status(200).json({
                success: true,
                count: logs.length,
                logs: logs
            });

        } catch (error) {

            console.log(error);

            return res.status(500).json({
                success: false,
                message: "Failed to fetch all teaching logs",
                error: error.message
            });
        }
    }
);


// =====================================================
// 4. GET TEACHING LOG BY ID
// GET /api/logs/:logId
// Access: Admin and Staff (own logs only)
// =====================================================

router.get(
    "/:logId",
    authenticate,
    authorizeRoles("admin", "staff"),
    async (req, res) => {

        const { logId } = req.params;

        const userId = req.user.user_id;
        const role = req.user.role;

        try {

            // Fetch selected teaching log
            const [logs] = await db.query(
                `SELECT
                    tl.*,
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
                    s.topic AS scheduled_topic

                 FROM teaching_logs tl

                 INNER JOIN schedules s
                    ON tl.schedule_id = s.schedule_id

                 INNER JOIN courses c
                    ON s.course_id = c.course_id

                 INNER JOIN modules m
                    ON s.module_id = m.module_id

                 INNER JOIN users u
                    ON tl.staff_id = u.user_id

                 WHERE tl.log_id = ?`,
                [logId]
            );

            // Check whether teaching log exists
            if (logs.length === 0) {
                return res.status(404).json({
                    success: false,
                    message: "Teaching log not found"
                });
            }

            const log = logs[0];

            // Staff can access only their own logs
            if (
                role === "staff" &&
                Number(log.staff_id) !== Number(userId)
            ) {
                return res.status(403).json({
                    success: false,
                    message: "Access denied. This teaching log does not belong to you"
                });
            }

            // Admin can access any teaching log
            return res.status(200).json({
                success: true,
                log: log
            });

        } catch (error) {

            console.log(error);

            return res.status(500).json({
                success: false,
                message: "Failed to fetch teaching log",
                error: error.message
            });
        }
    }
);


// =====================================================
// 5. UPDATE TEACHING LOG
// PUT /api/logs/:logId
// Access: Staff (own pending or rejected logs only)
// =====================================================

router.put(
    "/:logId",
    authenticate,
    authorizeRoles("staff"),
    async (req, res) => {

        const { logId } = req.params;

        const {
            topicsCovered,
            actualStartTime,
            actualEndTime,
            hoursCompleted,
            remarks
        } = req.body;

        const staff_id = req.user.user_id;

        try {

            // Validate required fields
            if (
                !topicsCovered ||
                !actualStartTime ||
                !actualEndTime ||
                hoursCompleted === undefined ||
                hoursCompleted === null
            ) {
                return res.status(400).json({
                    success: false,
                    message: "All required fields must be provided"
                });
            }

            // Validate actual session timing
            if (actualStartTime >= actualEndTime) {
                return res.status(400).json({
                    success: false,
                    message: "Actual end time must be greater than actual start time"
                });
            }

            // Validate completed hours
            if (
                !Number.isFinite(Number(hoursCompleted)) ||
                Number(hoursCompleted) < 0
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Hours completed must be a valid non-negative number"
                });
            }

            // Check whether log exists and belongs to staff
            const [logs] = await db.query(
                `SELECT log_id, status
                 FROM teaching_logs
                 WHERE log_id = ?
                 AND staff_id = ?`,
                [logId, staff_id]
            );

            if (logs.length === 0) {
                return res.status(404).json({
                    success: false,
                    message: "Teaching log not found or not owned by you"
                });
            }

            const log = logs[0];

            // Approved logs cannot be edited
            if (
                log.status !== "pending" &&
                log.status !== "rejected"
            ) {
                return res.status(403).json({
                    success: false,
                    message: "Only pending or rejected teaching logs can be updated"
                });
            }

            // Update teaching log
            // Reset status to pending after editing
            // Clear previous review information
            await db.query(
                `UPDATE teaching_logs
                 SET topics_covered = ?,
                     actual_start_time = ?,
                     actual_end_time = ?,
                     hours_completed = ?,
                     remarks = ?,
                     status = 'pending',
                     reviewed_by = NULL,
                     rejection_reason = NULL,
                     reviewed_at = NULL
                 WHERE log_id = ?
                 AND staff_id = ?`,
                [
                    topicsCovered,
                    actualStartTime,
                    actualEndTime,
                    hoursCompleted,
                    remarks || null,
                    logId,
                    staff_id
                ]
            );

            return res.status(200).json({
                success: true,
                message: "Teaching log updated successfully and set to pending"
            });

        } catch (error) {

            console.log(error);

            return res.status(500).json({
                success: false,
                message: "Failed to update teaching log",
                error: error.message
            });
        }
    }
);


// =====================================================
// 6. DELETE TEACHING LOG
// DELETE /api/logs/:logId
// Access: Staff (own pending or rejected logs only)
// =====================================================

router.delete(
    "/:logId",
    authenticate,
    authorizeRoles("staff"),
    async (req, res) => {

        const { logId } = req.params;

        const staff_id = req.user.user_id;

        try {

            // Check whether log exists and belongs to staff
            const [logs] = await db.query(
                `SELECT log_id, status
                 FROM teaching_logs
                 WHERE log_id = ?
                 AND staff_id = ?`,
                [logId, staff_id]
            );

            if (logs.length === 0) {
                return res.status(404).json({
                    success: false,
                    message: "Teaching log not found or not owned by you"
                });
            }

            const log = logs[0];

            // Approved logs cannot be deleted
            if (
                log.status !== "pending" &&
                log.status !== "rejected"
            ) {
                return res.status(403).json({
                    success: false,
                    message: "Only pending or rejected teaching logs can be deleted"
                });
            }

            // Delete teaching log
            await db.query(
                `DELETE FROM teaching_logs
                 WHERE log_id = ?
                 AND staff_id = ?`,
                [logId, staff_id]
            );

            return res.status(200).json({
                success: true,
                message: "Teaching log deleted successfully"
            });

        } catch (error) {

            console.log(error);

            return res.status(500).json({
                success: false,
                message: "Failed to delete teaching log",
                error: error.message
            });
        }
    }
);


// =====================================================
// 7. REVIEW TEACHING LOG
// PUT /api/logs/:logId/review
// Access: Admin only
// =====================================================

router.put(
    "/:logId/review",
    authenticate,
    authorizeRoles("admin"),
    async (req, res) => {

        const { logId } = req.params;

        const {
            status,
            rejectionReason
        } = req.body;

        // Get logged-in admin ID
        const reviewed_by = req.user.user_id;

        // Validate review status
        if (
            status !== "approved" &&
            status !== "rejected"
        ) {
            return res.status(400).json({
                success: false,
                message: "Status must be approved or rejected"
            });
        }

        // Rejection reason is mandatory for rejected logs
        if (
            status === "rejected" &&
            (!rejectionReason || !rejectionReason.trim())
        ) {
            return res.status(400).json({
                success: false,
                message: "Rejection reason is required"
            });
        }

        let connection;

        try {

            // Get database connection for transaction
            connection = await db.getConnection();

            await connection.beginTransaction();

            // Check whether teaching log exists
            const [logs] = await connection.query(
                `SELECT
                    tl.log_id,
                    tl.status,
                    tl.schedule_id,
                    s.course_id,
                    s.module_id,
                    s.schedule_date,
                    s.start_time,
                    s.end_time,
                    s.session_type,
                    s.topic

                 FROM teaching_logs tl

                 INNER JOIN schedules s
                    ON tl.schedule_id = s.schedule_id

                 WHERE tl.log_id = ?
                 FOR UPDATE`,
                [logId]
            );

            if (logs.length === 0) {

                await connection.rollback();

                return res.status(404).json({
                    success: false,
                    message: "Teaching log not found"
                });
            }

            const log = logs[0];

            // Only pending logs can be reviewed
            if (log.status !== "pending") {

                await connection.rollback();

                return res.status(400).json({
                    success: false,
                    message: "Only pending teaching logs can be reviewed"
                });
            }

            // Update teaching log review details
            await connection.query(
                `UPDATE teaching_logs
                 SET status = ?,
                     reviewed_by = ?,
                     rejection_reason = ?,
                     reviewed_at = CURRENT_TIMESTAMP
                 WHERE log_id = ?`,
                [
                    status,
                    reviewed_by,
                    status === "rejected" ? rejectionReason.trim() : null,
                    logId
                ]
            );

            // When approved, check whether all staff assigned
            // to the same session have submitted approved logs.
            if (status === "approved") {

                // Find all schedules matching this shared session
                const [sessionCounts] = await connection.query(
                    `SELECT
                        COUNT(s.schedule_id) AS total_sessions,
                        SUM(
                            CASE
                                WHEN tl.status = 'approved' THEN 1
                                ELSE 0
                            END
                        ) AS approved_logs

                     FROM schedules s

                     LEFT JOIN teaching_logs tl
                        ON s.schedule_id = tl.schedule_id

                     WHERE s.course_id = ?
                     AND s.module_id = ?
                     AND s.schedule_date = ?
                     AND s.start_time = ?
                     AND s.end_time = ?
                     AND s.session_type = ?
                     AND s.topic <=> ?`,
                    [
                        log.course_id,
                        log.module_id,
                        log.schedule_date,
                        log.start_time,
                        log.end_time,
                        log.session_type,
                        log.topic
                    ]
                );

                const totalSessions =
                    Number(sessionCounts[0].total_sessions);

                const approvedLogs =
                    Number(sessionCounts[0].approved_logs || 0);

                // Mark matching daily sessions completed
                // only when every assigned staff member's log is approved
                if (
                    totalSessions > 0 &&
                    totalSessions === approvedLogs
                ) {

                    await connection.query(
                        `UPDATE schedules
                         SET status = 'completed'
                         WHERE course_id = ?
                         AND module_id = ?
                         AND schedule_date = ?
                         AND start_time = ?
                         AND end_time = ?
                         AND session_type = ?
                         AND topic <=> ?`,
                        [
                            log.course_id,
                            log.module_id,
                            log.schedule_date,
                            log.start_time,
                            log.end_time,
                            log.session_type,
                            log.topic
                        ]
                    );
                }
            }

            await connection.commit();

            return res.status(200).json({
                success: true,
                message: status === "approved"
                    ? "Teaching log approved successfully"
                    : "Teaching log rejected successfully"
            });

        } catch (error) {

            console.log(error);

            if (connection) {
                await connection.rollback();
            }

            return res.status(500).json({
                success: false,
                message: "Failed to review teaching log",
                error: error.message
            });

        } finally {

            // Release database connection
            if (connection) {
                connection.release();
            }
        }
    }
);


// =====================================================
// EXPORT ROUTER
// =====================================================

module.exports = router;
