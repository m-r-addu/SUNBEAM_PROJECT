const express = require("express");
const router = express.Router();

const db = require("../utils/db");
const multer = require("multer");
const path = require("path");
const fs = require("fs");

const {
    authenticate,
    authorizeRoles
} = require("../middleware/authMiddleware");

// =====================================================
// TEACHING LOG ATTACHMENT UPLOAD CONFIGURATION
// =====================================================

const uploadDirectory = path.join(
    __dirname,
    "../uploads/teaching-logs"
);

if (!fs.existsSync(uploadDirectory)) {
    fs.mkdirSync(uploadDirectory, { recursive: true });
}

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, uploadDirectory);
    },
    filename: (req, file, cb) => {
        const extension = path.extname(file.originalname).toLowerCase();

        const uniqueName =
            `${Date.now()}-${Math.round(Math.random() * 1E9)}${extension}`;

        cb(null, uniqueName);
    }
});

const allowedExtensions = [
    ".pdf",
    ".jpg",
    ".jpeg",
    ".png",
    ".ppt",
    ".pptx",
    ".doc",
    ".docx"
];

const upload = multer({
    storage,

    fileFilter: (req, file, cb) => {
        const extension = path.extname(file.originalname).toLowerCase();

        if (allowedExtensions.includes(extension)) {
            return cb(null, true);
        }

        return cb(new Error("Unsupported attachment file type"));
    },

    limits: {
        fileSize: 20 * 1024 * 1024,
        files: 10
    }
});

const removeUploadedFiles = (files = []) => {
    files.forEach(file => {
        if (file && fs.existsSync(file.path)) {
            fs.unlinkSync(file.path);
        }
    });
};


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

        const staff_id = req.user.user_id;

        let connection;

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
                Number(hoursCompleted) <= 0
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Hours completed must be a valid positive number"
                });
            }

            connection = await db.getConnection();

            await connection.beginTransaction();

            // Check schedule ownership and lock the schedule
            const [schedules] = await connection.query(
                `SELECT schedule_id, status
                 FROM schedules
                 WHERE schedule_id = ?
                 AND staff_id = ?
                 FOR UPDATE`,
                [scheduleId, staff_id]
            );

            if (schedules.length === 0) {

                await connection.rollback();

                return res.status(404).json({
                    success: false,
                    message: "Schedule not found or not assigned to you"
                });
            }

            // Only scheduled sessions can receive a new log
            if (schedules[0].status !== "scheduled") {

                await connection.rollback();

                return res.status(400).json({
                    success: false,
                    message: "Teaching log can only be created for scheduled sessions"
                });
            }

            // Create teaching log
            const [result] = await connection.query(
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

            // Mark this schedule as completed
            await connection.query(
                `UPDATE schedules
                 SET status = 'completed'
                 WHERE schedule_id = ?
                 AND staff_id = ?`,
                [scheduleId, staff_id]
            );

            await connection.commit();

            return res.status(201).json({
                success: true,
                message: "Teaching log submitted and schedule marked completed",
                log_id: result.insertId,
                status: "pending",
                schedule_status: "completed"
            });

        } catch (error) {

            if (connection) {
                await connection.rollback();
            }

            console.log(error);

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

        } finally {

            if (connection) {
                connection.release();
            }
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

        const staff_id = req.user.user_id;

        try {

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

            for (const log of logs) {

                const [attachments] = await db.query(
                    `SELECT
                        attachment_id,
                        log_id,
                        file_name,
                        file_path,
                        file_type,
                        file_size,
                        uploaded_at
                     FROM teaching_log_attachments
                     WHERE log_id = ?
                     ORDER BY uploaded_at DESC`,
                    [log.log_id]
                );

                log.attachments = attachments;
            }

            return res.status(200).json({
                success: true,
                count: logs.length,
                logs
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

            for (const log of logs) {

                const [attachments] = await db.query(
                    `SELECT
                        attachment_id,
                        log_id,
                        file_name,
                        file_path,
                        file_type,
                        file_size,
                        uploaded_at
                     FROM teaching_log_attachments
                     WHERE log_id = ?
                     ORDER BY uploaded_at DESC`,
                    [log.log_id]
                );

                log.attachments = attachments;
            }

            return res.status(200).json({
                success: true,
                count: logs.length,
                logs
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
// 4. UPLOAD TEACHING LOG ATTACHMENTS
// POST /api/logs/:logId/attachments
// Access: Staff only
// =====================================================

router.post(
    "/:logId/attachments",
    authenticate,
    authorizeRoles("staff"),

    (req, res, next) => {

        upload.array("attachments", 10)(req, res, error => {

            if (error) {
                return res.status(400).json({
                    success: false,
                    message: error.message || "Attachment upload failed"
                });
            }

            next();
        });
    },

    async (req, res) => {

        const { logId } = req.params;
        const staff_id = req.user.user_id;

        try {

            if (!req.files || req.files.length === 0) {
                return res.status(400).json({
                    success: false,
                    message: "Please select at least one attachment"
                });
            }

            const [logs] = await db.query(
                `SELECT log_id, status
                 FROM teaching_logs
                 WHERE log_id = ?
                 AND staff_id = ?`,
                [logId, staff_id]
            );

            if (logs.length === 0) {

                removeUploadedFiles(req.files);

                return res.status(404).json({
                    success: false,
                    message: "Teaching log not found or not owned by you"
                });
            }

            if (logs[0].status !== "approved") {
                removeUploadedFiles(req.files);

                return res.status(403).json({
                    success: false,
                    message: "Attachments can only be managed for approved teaching logs"
                });
            }

            const values = req.files.map(file => [
                logId,
                file.originalname,
                `uploads/teaching-logs/${file.filename}`,
                file.mimetype,
                file.size
            ]);

            await db.query(
                `INSERT INTO teaching_log_attachments
                    (log_id, file_name, file_path, file_type, file_size)
                 VALUES ?`,
                [values]
            );

            const [attachments] = await db.query(
                `SELECT
                    attachment_id,
                    log_id,
                    file_name,
                    file_path,
                    file_type,
                    file_size,
                    uploaded_at
                 FROM teaching_log_attachments
                 WHERE log_id = ?
                 ORDER BY uploaded_at DESC`,
                [logId]
            );

            return res.status(201).json({
                success: true,
                message: "Teaching log attachments uploaded successfully",
                count: req.files.length,
                attachments
            });

        } catch (error) {

            console.log(error);

            removeUploadedFiles(req.files);

            return res.status(500).json({
                success: false,
                message: "Failed to upload teaching log attachments",
                error: error.message
            });
        }
    }
);


// =====================================================
// 5. DOWNLOAD TEACHING LOG ATTACHMENT
// GET /api/logs/:logId/attachments/:attachmentId
// Access: Admin and Staff (own logs only)
// =====================================================

router.get(
    "/:logId/attachments/:attachmentId",
    authenticate,
    authorizeRoles("admin", "staff"),
    async (req, res) => {

        const { logId, attachmentId } = req.params;

        const userId = req.user.user_id;
        const role = req.user.role;

        try {

            const [rows] = await db.query(
                `SELECT
                    a.attachment_id,
                    a.file_name,
                    a.file_path,
                    a.file_type,
                    tl.staff_id

                 FROM teaching_log_attachments a

                 INNER JOIN teaching_logs tl
                    ON a.log_id = tl.log_id

                 WHERE a.attachment_id = ?
                 AND a.log_id = ?`,
                [attachmentId, logId]
            );

            if (rows.length === 0) {
                return res.status(404).json({
                    success: false,
                    message: "Attachment not found"
                });
            }

            const attachment = rows[0];

            if (
                role === "staff" &&
                Number(attachment.staff_id) !== Number(userId)
            ) {
                return res.status(403).json({
                    success: false,
                    message: "Access denied"
                });
            }

            const absolutePath = path.resolve(
                __dirname,
                "..",
                attachment.file_path
            );

            if (
                !absolutePath.startsWith(
                    path.resolve(uploadDirectory) + path.sep
                )
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid attachment path"
                });
            }

            if (!fs.existsSync(absolutePath)) {
                return res.status(404).json({
                    success: false,
                    message: "Attachment file is missing from storage"
                });
            }

            res.setHeader("Content-Type", attachment.file_type);

            return res.download(
                absolutePath,
                attachment.file_name
            );

        } catch (error) {

            console.log(error);

            return res.status(500).json({
                success: false,
                message: "Failed to retrieve attachment",
                error: error.message
            });
        }
    }
);


// =====================================================
// 6. DELETE TEACHING LOG ATTACHMENT
// DELETE /api/logs/:logId/attachments/:attachmentId
// Access: Staff only
// =====================================================

router.delete(
    "/:logId/attachments/:attachmentId",
    authenticate,
    authorizeRoles("staff"),
    async (req, res) => {

        const { logId, attachmentId } = req.params;
        const staff_id = req.user.user_id;

        try {

            const [rows] = await db.query(
                `SELECT
                    a.attachment_id,
                    a.file_path,
                    tl.status

                 FROM teaching_log_attachments a

                 INNER JOIN teaching_logs tl
                    ON a.log_id = tl.log_id

                 WHERE a.attachment_id = ?
                 AND a.log_id = ?
                 AND tl.staff_id = ?`,
                [attachmentId, logId, staff_id]
            );

            if (rows.length === 0) {
                return res.status(404).json({
                    success: false,
                    message: "Attachment not found or not owned by you"
                });
            }

            if (rows[0].status !== "approved") {
                return res.status(403).json({
                    success: false,
                    message: "Attachments can only be managed for approved teaching logs"
                });
            }

            await db.query(
                `DELETE FROM teaching_log_attachments
                 WHERE attachment_id = ?
                 AND log_id = ?`,
                [attachmentId, logId]
            );

            const absolutePath = path.resolve(
                __dirname,
                "..",
                rows[0].file_path
            );

            if (
                absolutePath.startsWith(
                    path.resolve(uploadDirectory) + path.sep
                ) &&
                fs.existsSync(absolutePath)
            ) {
                fs.unlinkSync(absolutePath);
            }

            return res.status(200).json({
                success: true,
                message: "Attachment deleted successfully"
            });

        } catch (error) {

            console.log(error);

            return res.status(500).json({
                success: false,
                message: "Failed to delete attachment",
                error: error.message
            });
        }
    }
);


// =====================================================
// 7. GET TEACHING LOG BY ID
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

            if (logs.length === 0) {
                return res.status(404).json({
                    success: false,
                    message: "Teaching log not found"
                });
            }

            const log = logs[0];

            if (
                role === "staff" &&
                Number(log.staff_id) !== Number(userId)
            ) {
                return res.status(403).json({
                    success: false,
                    message: "Access denied. This teaching log does not belong to you"
                });
            }

            const [attachments] = await db.query(
                `SELECT
                    attachment_id,
                    log_id,
                    file_name,
                    file_path,
                    file_type,
                    file_size,
                    uploaded_at
                 FROM teaching_log_attachments
                 WHERE log_id = ?
                 ORDER BY uploaded_at DESC`,
                [logId]
            );

            log.attachments = attachments;

            return res.status(200).json({
                success: true,
                log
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
// 8. UPDATE TEACHING LOG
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

            if (actualStartTime >= actualEndTime) {
                return res.status(400).json({
                    success: false,
                    message: "Actual end time must be greater than actual start time"
                });
            }

            if (
                !Number.isFinite(Number(hoursCompleted)) ||
                Number(hoursCompleted) < 0
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Hours completed must be a valid non-negative number"
                });
            }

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

            if (
                log.status !== "pending" &&
                log.status !== "rejected"
            ) {
                return res.status(403).json({
                    success: false,
                    message: "Only pending or rejected teaching logs can be updated"
                });
            }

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
// 9. DELETE TEACHING LOG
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

            if (
                log.status !== "pending" &&
                log.status !== "rejected"
            ) {
                return res.status(403).json({
                    success: false,
                    message: "Only pending or rejected teaching logs can be deleted"
                });
            }

            const [attachments] = await db.query(
                `SELECT file_path
                 FROM teaching_log_attachments
                 WHERE log_id = ?`,
                [logId]
            );

            await db.query(
                `DELETE FROM teaching_logs
                 WHERE log_id = ?
                 AND staff_id = ?`,
                [logId, staff_id]
            );

            attachments.forEach(attachment => {

                const absolutePath = path.join(
                    __dirname,
                    "..",
                    attachment.file_path
                );

                if (fs.existsSync(absolutePath)) {
                    fs.unlinkSync(absolutePath);
                }
            });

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
// 10. REVIEW TEACHING LOG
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

        const reviewed_by = req.user.user_id;

        if (
            status !== "approved" &&
            status !== "rejected"
        ) {
            return res.status(400).json({
                success: false,
                message: "Status must be approved or rejected"
            });
        }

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

            connection = await db.getConnection();

            await connection.beginTransaction();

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

            if (log.status !== "pending") {

                await connection.rollback();

                return res.status(400).json({
                    success: false,
                    message: "Only pending teaching logs can be reviewed"
                });
            }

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
                    status === "rejected"
                        ? rejectionReason.trim()
                        : null,
                    logId
                ]
            );

            if (status === "approved") {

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