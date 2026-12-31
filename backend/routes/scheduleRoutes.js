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

//----------------------------------------------------------------//

// starting weekly schedule api testing 
//start

router.post(
    "/weekly/add",
    authenticate,
    authorizeRoles("admin"),
    async (req, res) => {

        const {
            courseId,
            moduleId,
            startDate,
            endDate,
            workingDays,
            sessions
        } = req.body;

        const createdBy = req.user.user_id;

        const validDays = [
            "monday",
            "tuesday",
            "wednesday",
            "thursday",
            "friday",
            "saturday",
            "sunday"
        ];

        let connection;
        let transactionStarted = false;

        try {

            // 1. Validate required fields
            if (
                !courseId ||
                !moduleId ||
                !startDate ||
                !endDate ||
                !Array.isArray(workingDays) ||
                !Array.isArray(sessions) ||
                workingDays.length === 0 ||
                sessions.length === 0
            ) {
                return res.status(400).json({
                    success: false,
                    message: "All fields are required"
                });
            }

            // 2. Validate working days
            if (
                workingDays.some(
                    day => !validDays.includes(day)
                ) ||
                new Set(workingDays).size !==
                workingDays.length
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid or duplicate working days"
                });
            }

            // 3. Validate dates
            const isValidDate = value => {

                if (
                    typeof value !== "string" ||
                    !/^\d{4}-\d{2}-\d{2}$/.test(value)
                ) {
                    return false;
                }

                const date = new Date(
                    value + "T00:00:00Z"
                );

                return (
                    !Number.isNaN(date.getTime()) &&
                    date.toISOString().slice(0, 10) === value
                );
            };

            if (
                !isValidDate(startDate) ||
                !isValidDate(endDate) ||
                startDate > endDate
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid date range"
                });
            }

            // 4. Validate sessions
            const isValidTime = value =>
                typeof value === "string" &&
                /^([01]\d|2[0-3]):[0-5]\d(:[0-5]\d)?$/.test(value);

            for (const session of sessions) {

                if (
                    !session ||
                    !Array.isArray(session.staffIds) ||
                    session.staffIds.length === 0 ||
                    new Set(session.staffIds).size !==
                    session.staffIds.length ||
                    !session.staffIds.every(
                        id => Number.isInteger(id) && id > 0
                    ) ||
                    !isValidTime(session.startTime) ||
                    !isValidTime(session.endTime) ||
                    !["theory", "practical", "lab"].includes(
                        session.sessionType
                    ) ||
                    typeof session.topic !== "string" ||
                    !session.topic.trim() ||
                    session.topic.length > 255
                ) {
                    return res.status(400).json({
                        success: false,
                        message: "Invalid session data"
                    });
                }

                const startTime =
                    session.startTime.length === 5
                        ? session.startTime + ":00"
                        : session.startTime;

                const endTime =
                    session.endTime.length === 5
                        ? session.endTime + ":00"
                        : session.endTime;

                if (startTime >= endTime) {
                    return res.status(400).json({
                        success: false,
                        message: "Invalid session timing"
                    });
                }
            }

            // 5. Start transaction
            connection = await db.getConnection();

            await connection.beginTransaction();

            transactionStarted = true;

            // 6. Validate course and module
            const [modules] = await connection.query(
                `SELECT module_id
                 FROM modules
                 WHERE module_id = ?
                 AND course_id = ?`,
                [moduleId, courseId]
            );

            if (modules.length === 0) {
                throw new Error(
                    "Module not found in the selected course"
                );
            }

            // 7. Validate and lock all assigned staff
            const staffIds = [
                ...new Set(
                    sessions.flatMap(
                        session => session.staffIds
                    )
                )
            ];

            const [staff] = await connection.query(
                `SELECT user_id
                 FROM users
                 WHERE user_id IN (?)
                 AND role = 'staff'
                 AND status = 'active'
                 ORDER BY user_id
                 FOR UPDATE`,
                [staffIds]
            );

            if (staff.length !== staffIds.length) {
                throw new Error(
                    "One or more staff members are inactive or invalid"
                );
            }

            // 8. Insert weekly schedule
            const [weeklyResult] = await connection.query(
                `INSERT INTO weekly_schedules
                (
                    course_id,
                    module_id,
                    start_date,
                    end_date
                )
                VALUES (?, ?, ?, ?)`,
                [
                    courseId,
                    moduleId,
                    startDate,
                    endDate
                ]
            );

            const weeklyScheduleId =
                weeklyResult.insertId;

            // 9. Insert working days
            for (const day of workingDays) {

                await connection.query(
                    `INSERT INTO weekly_schedule_days
                    (
                        weekly_schedule_id,
                        day_of_week
                    )
                    VALUES (?, ?)`,
                    [weeklyScheduleId, day]
                );
            }

            // 10. Insert weekly sessions and staff
            const storedSessions = [];

            for (const session of sessions) {

                const [sessionResult] =
                    await connection.query(
                        `INSERT INTO weekly_schedule_sessions
                        (
                            weekly_schedule_id,
                            start_time,
                            end_time,
                            session_type,
                            topic
                        )
                        VALUES (?, ?, ?, ?, ?)`,
                        [
                            weeklyScheduleId,
                            session.startTime,
                            session.endTime,
                            session.sessionType,
                            session.topic.trim()
                        ]
                    );

                const weeklySessionId =
                    sessionResult.insertId;

                // Preserve the generated session ID
                storedSessions.push({
                    ...session,
                    weeklySessionId
                });

                // Insert assigned staff
                for (const staffId of session.staffIds) {

                    await connection.query(
                        `INSERT INTO weekly_session_staff
                        (
                            weekly_session_id,
                            staff_id
                        )
                        VALUES (?, ?)`,
                        [
                            weeklySessionId,
                            staffId
                        ]
                    );
                }
            }

            // 11. Automatically generate daily schedules
            let generatedSchedules = 0;

            const currentDate = new Date(
                startDate + "T00:00:00Z"
            );

            const lastDate = new Date(
                endDate + "T00:00:00Z"
            );

            while (currentDate <= lastDate) {

                const dayName = validDays[
                    (currentDate.getUTCDay() + 6) % 7
                ];

                const scheduleDate =
                    currentDate.toISOString().slice(0, 10);

                // Generate only on selected working days
                if (workingDays.includes(dayName)) {

                    for (const session of storedSessions) {

                        for (const staffId of session.staffIds) {

                            // Check existing timing conflicts
                            const [conflicts] =
                                await connection.query(
                                    `SELECT schedule_id
                                     FROM schedules
                                     WHERE staff_id = ?
                                     AND schedule_date = ?
                                     AND status != 'cancelled'
                                     AND start_time < ?
                                     AND end_time > ?`,
                                    [
                                        staffId,
                                        scheduleDate,
                                        session.endTime,
                                        session.startTime
                                    ]
                                );

                            if (conflicts.length > 0) {
                                throw new Error(
                                    `Staff ${staffId} has a timing conflict on ${scheduleDate}`
                                );
                            }

                            // Insert daily schedule
                            await connection.query(
                                `INSERT INTO schedules
                                (
                                    weekly_session_id,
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
                                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
                                [
                                    session.weeklySessionId,
                                    courseId,
                                    moduleId,
                                    staffId,
                                    scheduleDate,
                                    session.startTime,
                                    session.endTime,
                                    session.sessionType,
                                    session.topic.trim(),
                                    createdBy
                                ]
                            );

                            generatedSchedules++;
                        }
                    }
                }

                // Move to next date
                currentDate.setUTCDate(
                    currentDate.getUTCDate() + 1
                );
            }

            // 12. Check generated schedules
            if (generatedSchedules === 0) {
                throw new Error(
                    "No working dates found in the selected date range"
                );
            }

            // 13. Commit all records
            await connection.commit();

            transactionStarted = false;

            return res.status(201).json({
                success: true,
                message:
                    "Weekly schedule created successfully",
                weeklyScheduleId,
                generatedSchedules
            });

        } catch (error) {

            // Rollback if anything fails
            if (connection && transactionStarted) {
                await connection.rollback();
            }

            console.log(error);

            return res.status(
                error.code ? 500 : 400
            ).json({
                success: false,
                message: error.code
                    ? "Failed to create weekly schedule"
                    : error.message
            });

        } finally {

            if (connection) {
                connection.release();
            }
        }
    }
);

router.get(
    "/weekly/all",
    authenticate,
    authorizeRoles("admin"),
    async (req, res) => {

        try {

            // Get all weekly schedules
            const [weeklySchedules] = await db.query(
                `SELECT
                    weekly_schedule_id,
                    course_id,
                    module_id,
                    DATE_FORMAT(start_date, '%Y-%m-%d') AS start_date,
                    DATE_FORMAT(end_date, '%Y-%m-%d') AS end_date,
                    created_at,
                    updated_at
                FROM weekly_schedules
                ORDER BY weekly_schedule_id DESC`
            );

            // Get all working days
            const [workingDays] = await db.query(
                `SELECT
                    weekly_schedule_id,
                    day_of_week
                FROM weekly_schedule_days
                ORDER BY FIELD(
                    day_of_week,
                    'monday',
                    'tuesday',
                    'wednesday',
                    'thursday',
                    'friday',
                    'saturday',
                    'sunday'
                )`
            );

            // Get all weekly sessions
            const [sessions] = await db.query(
                `SELECT
                    weekly_session_id,
                    weekly_schedule_id,
                    start_time,
                    end_time,
                    session_type,
                    topic
                FROM weekly_schedule_sessions
                ORDER BY start_time`
            );

            // Get all session staff
            const [sessionStaff] = await db.query(
                `SELECT
                    wss.weekly_session_id,
                    u.user_id AS staff_id,
                    u.name AS staff_name
                FROM weekly_session_staff wss
                JOIN users u
                    ON wss.staff_id = u.user_id`
            );

            // Organize weekly schedules
            const data = weeklySchedules.map(schedule => {

                const scheduleDays = workingDays
                    .filter(
                        day =>
                            day.weekly_schedule_id ===
                            schedule.weekly_schedule_id
                    )
                    .map(day => day.day_of_week);

                const scheduleSessions = sessions
                    .filter(
                        session =>
                            session.weekly_schedule_id ===
                            schedule.weekly_schedule_id
                    )
                    .map(session => {

                        const staff = sessionStaff.filter(
                            member =>
                                member.weekly_session_id ===
                                session.weekly_session_id
                        );

                        return {
                            weeklySessionId:
                                session.weekly_session_id,

                            startTime: session.start_time,

                            endTime: session.end_time,

                            sessionType:
                                session.session_type,

                            topic: session.topic,

                            staffIds: staff.map(
                                member => member.staff_id
                            ),

                            staffNames: staff.map(
                                member => member.staff_name
                            )
                        };
                    });

                return {
                    weeklyScheduleId:
                        schedule.weekly_schedule_id,

                    courseId: schedule.course_id,

                    moduleId: schedule.module_id,

                    startDate: schedule.start_date,

                    endDate: schedule.end_date,

                    workingDays: scheduleDays,

                    sessions: scheduleSessions,

                    createdAt: schedule.created_at,

                    updatedAt: schedule.updated_at
                };
            });

            return res.status(200).json({
                success: true,
                total: data.length,
                data
            });

        } catch (error) {

            console.log(error);

            return res.status(500).json({
                success: false,
                message: "Failed to fetch weekly schedules"
            });
        }
    }
);

router.get(
  "/weekly/:weeklyScheduleId",
  authenticate,
  authorizeRoles("admin"),
  async (req, res) => {
    try {
      const { weeklyScheduleId } = req.params;

      if (
        !Number.isInteger(Number(weeklyScheduleId)) ||
        Number(weeklyScheduleId) <= 0
      ) {
        return res.status(400).json({
          message: "Invalid weekly schedule ID"
        });
      }

      // 1. Get weekly schedule
      const [weeklyRows] = await db.query(
        `SELECT *
         FROM weekly_schedules
         WHERE weekly_schedule_id = ?`,
        [weeklyScheduleId]
      );

      if (weeklyRows.length === 0) {
        return res.status(404).json({
          message: "Weekly schedule not found"
        });
      }

      const weekly = weeklyRows[0];

      // 2. Get working days
      const [days] = await db.query(
        `SELECT day_of_week
         FROM weekly_schedule_days
         WHERE weekly_schedule_id = ?
         ORDER BY FIELD(
           day_of_week,
           'monday',
           'tuesday',
           'wednesday',
           'thursday',
           'friday',
           'saturday',
           'sunday'
         )`,
        [weeklyScheduleId]
      );

      // 3. Get weekly sessions
      const [sessions] = await db.query(
        `SELECT *
         FROM weekly_schedule_sessions
         WHERE weekly_schedule_id = ?
         ORDER BY start_time`,
        [weeklyScheduleId]
      );

      // 4. Get assigned staff
      const [staff] = await db.query(
        `SELECT
           wss.weekly_session_id,
           u.user_id,
           u.name
         FROM weekly_session_staff wss
         JOIN weekly_schedule_sessions ws
           ON wss.weekly_session_id = ws.weekly_session_id
         JOIN users u
           ON wss.staff_id = u.user_id
         WHERE ws.weekly_schedule_id = ?
         ORDER BY u.user_id`,
        [weeklyScheduleId]
      );

      // Attach staff to their weekly sessions
      const weeklySessions = sessions.map(session => ({
        weeklySessionId: session.weekly_session_id,
        startTime: session.start_time,
        endTime: session.end_time,
        sessionType: session.session_type,
        topic: session.topic,

        assignedStaff: staff
          .filter(
            member =>
              member.weekly_session_id ===
              session.weekly_session_id
          )
          .map(member => ({
            staffId: member.user_id,
            name: member.name
          }))
      }));

      // 5. Get generated daily schedules
      const [dailySchedules] = await db.query(
        `SELECT
           s.schedule_id,
           s.weekly_session_id,
           s.schedule_date,
           s.start_time,
           s.end_time,
           s.session_type,
           s.topic,
           s.status,
           u.user_id AS staff_id,
           u.name AS staff_name
         FROM schedules s
         JOIN weekly_schedule_sessions ws
           ON s.weekly_session_id = ws.weekly_session_id
         JOIN users u
           ON s.staff_id = u.user_id
         WHERE ws.weekly_schedule_id = ?
         ORDER BY
           s.schedule_date,
           s.start_time,
           s.schedule_id`,
        [weeklyScheduleId]
      );

      // 6. Final response
      return res.status(200).json({
        message: "Weekly schedule fetched successfully",

        data: {
          weeklyScheduleId: weekly.weekly_schedule_id,
          courseId: weekly.course_id,
          moduleId: weekly.module_id,
          startDate: weekly.start_date,
          endDate: weekly.end_date,

          workingDays: days.map(day => day.day_of_week),

          weeklySessions,

          totalDailySchedules: dailySchedules.length,

          dailySchedules: dailySchedules.map(schedule => ({
            scheduleId: schedule.schedule_id,
            weeklySessionId: schedule.weekly_session_id,
            scheduleDate: schedule.schedule_date,
            startTime: schedule.start_time,
            endTime: schedule.end_time,
            sessionType: schedule.session_type,
            topic: schedule.topic,
            status: schedule.status,

            staff: {
              staffId: schedule.staff_id,
              name: schedule.staff_name
            }
          }))
        }
      });

    } catch (error) {
      console.error("Get weekly schedule error:", error);

      return res.status(500).json({
        message: "Internal server error"
      });
    }
  }
);

router.put(
  "/weekly/:weeklyScheduleId",
  authenticate,
  authorizeRoles("admin"),
  async (req, res) => {
    const connection = await db.getConnection();

    try {
      const { weeklyScheduleId } = req.params;

      const {
        courseId,
        moduleId,
        startDate,
        endDate,
        workingDays,
        sessions
      } = req.body;

      const createdBy = req.user.user_id;

      // 1. Validate weekly schedule ID
      if (
        !Number.isInteger(Number(weeklyScheduleId)) ||
        Number(weeklyScheduleId) <= 0
      ) {
        return res.status(400).json({
          message: "Invalid weekly schedule ID"
        });
      }

      // 2. Validate required fields
      if (
        !courseId ||
        !moduleId ||
        !startDate ||
        !endDate ||
        !Array.isArray(workingDays) ||
        !Array.isArray(sessions) ||
        workingDays.length === 0 ||
        sessions.length === 0
      ) {
        return res.status(400).json({
          message: "All fields are required"
        });
      }

      const validDays = [
        "monday",
        "tuesday",
        "wednesday",
        "thursday",
        "friday",
        "saturday",
        "sunday"
      ];

      if (
        workingDays.some(day => !validDays.includes(day)) ||
        new Set(workingDays).size !== workingDays.length
      ) {
        return res.status(400).json({
          message: "Invalid or duplicate working days"
        });
      }

      const isValidDate = value => {
        if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;

        const date = new Date(`${value}T00:00:00Z`);

        return (
          !Number.isNaN(date.getTime()) &&
          date.toISOString().slice(0, 10) === value
        );
      };

      if (
        !isValidDate(startDate) ||
        !isValidDate(endDate) ||
        startDate > endDate
      ) {
        return res.status(400).json({
          message: "Invalid date range"
        });
      }

      const validTime = time =>
        typeof time === "string" &&
        /^([01]\d|2[0-3]):[0-5]\d(:[0-5]\d)?$/.test(time);

      const normalizeTime = time =>
        time.length === 5 ? `${time}:00` : time;

      // 3. Validate sessions
      for (const session of sessions) {
        if (
          !Array.isArray(session.staffIds) ||
          session.staffIds.length === 0 ||
          session.staffIds.some(
            id => !Number.isInteger(Number(id)) || Number(id) <= 0
          ) ||
          new Set(session.staffIds.map(Number)).size !==
            session.staffIds.length ||
          !validTime(session.startTime) ||
          !validTime(session.endTime) ||
          normalizeTime(session.startTime) >=
            normalizeTime(session.endTime) ||
          !["theory", "practical", "lab"].includes(session.sessionType) ||
          typeof session.topic !== "string" ||
          !session.topic.trim() ||
          session.topic.length > 255
        ) {
          return res.status(400).json({
            message: "Invalid session details"
          });
        }
      }

      await connection.beginTransaction();

      // 4. Check existing weekly schedule
      const [weeklyRows] = await connection.query(
        `SELECT weekly_schedule_id
         FROM weekly_schedules
         WHERE weekly_schedule_id = ?
         FOR UPDATE`,
        [weeklyScheduleId]
      );

      if (weeklyRows.length === 0) {
        await connection.rollback();

        return res.status(404).json({
          message: "Weekly schedule not found"
        });
      }

      // 5. Validate course and module relationship
      const [moduleRows] = await connection.query(
        `SELECT module_id
         FROM modules
         WHERE module_id = ?
         AND course_id = ?`,
        [moduleId, courseId]
      );

      if (moduleRows.length === 0) {
        await connection.rollback();

        return res.status(400).json({
          message: "Invalid course or module"
        });
      }

      // 6. Validate all assigned staff
      const staffIds = [
        ...new Set(
          sessions.flatMap(session =>
            session.staffIds.map(Number)
          )
        )
      ];

      const [staffRows] = await connection.query(
        `SELECT user_id
         FROM users
         WHERE user_id IN (?)
         AND role = 'staff'
         AND status = 'active'`,
        [staffIds]
      );

      if (staffRows.length !== staffIds.length) {
        await connection.rollback();

        return res.status(400).json({
          message: "One or more staff members are invalid or inactive"
        });
      }

      // 7. Delete old generated daily schedules
      await connection.query(
        `DELETE s
         FROM schedules s
         JOIN weekly_schedule_sessions ws
           ON s.weekly_session_id = ws.weekly_session_id
         WHERE ws.weekly_schedule_id = ?`,
        [weeklyScheduleId]
      );

      // 8. Delete old weekly sessions
      // Assigned staff are deleted through ON DELETE CASCADE
      await connection.query(
        `DELETE FROM weekly_schedule_sessions
         WHERE weekly_schedule_id = ?`,
        [weeklyScheduleId]
      );

      // 9. Delete old working days
      await connection.query(
        `DELETE FROM weekly_schedule_days
         WHERE weekly_schedule_id = ?`,
        [weeklyScheduleId]
      );

      // 10. Update weekly schedule
      await connection.query(
        `UPDATE weekly_schedules
         SET course_id = ?,
             module_id = ?,
             start_date = ?,
             end_date = ?
         WHERE weekly_schedule_id = ?`,
        [
          courseId,
          moduleId,
          startDate,
          endDate,
          weeklyScheduleId
        ]
      );

      // 11. Insert updated working days
      for (const day of workingDays) {
        await connection.query(
          `INSERT INTO weekly_schedule_days
           (weekly_schedule_id, day_of_week)
           VALUES (?, ?)`,
          [weeklyScheduleId, day]
        );
      }

      // 12. Insert updated weekly sessions and staff
      const storedSessions = [];

      for (const session of sessions) {
        const [result] = await connection.query(
          `INSERT INTO weekly_schedule_sessions
           (
             weekly_schedule_id,
             start_time,
             end_time,
             session_type,
             topic
           )
           VALUES (?, ?, ?, ?, ?)`,
          [
            weeklyScheduleId,
            session.startTime,
            session.endTime,
            session.sessionType,
            session.topic.trim()
          ]
        );

        const weeklySessionId = result.insertId;

        for (const staffId of session.staffIds) {
          await connection.query(
            `INSERT INTO weekly_session_staff
             (weekly_session_id, staff_id)
             VALUES (?, ?)`,
            [weeklySessionId, staffId]
          );
        }

        storedSessions.push({
          weeklySessionId,
          ...session
        });
      }

      // 13. Regenerate daily schedules
      const currentDate = new Date(`${startDate}T00:00:00Z`);
      const lastDate = new Date(`${endDate}T00:00:00Z`);

      let totalDailySchedules = 0;

      while (currentDate <= lastDate) {
        const dayName = validDays[
          (currentDate.getUTCDay() + 6) % 7
        ];

        const scheduleDate = currentDate
          .toISOString()
          .split("T")[0];

        if (workingDays.includes(dayName)) {
          for (const session of storedSessions) {
            for (const staffId of session.staffIds) {
              // Check staff timing conflict
              const [conflicts] = await connection.query(
                `SELECT schedule_id
                 FROM schedules
                 WHERE staff_id = ?
                 AND schedule_date = ?
                 AND status = 'scheduled'
                 AND start_time < ?
                 AND end_time > ?
                 FOR UPDATE`,
                [
                  staffId,
                  scheduleDate,
                  session.endTime,
                  session.startTime
                ]
              );

              if (conflicts.length > 0) {
                await connection.rollback();

                return res.status(409).json({
                  message: "Staff schedule conflict",
                  staffId,
                  scheduleDate,
                  startTime: session.startTime,
                  endTime: session.endTime
                });
              }

              await connection.query(
                `INSERT INTO schedules
                 (
                   weekly_session_id,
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
                 VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
                [
                  session.weeklySessionId,
                  courseId,
                  moduleId,
                  staffId,
                  scheduleDate,
                  session.startTime,
                  session.endTime,
                  session.sessionType,
                  session.topic.trim(),
                  createdBy
                ]
              );

              totalDailySchedules++;
            }
          }
        }

        currentDate.setUTCDate(
          currentDate.getUTCDate() + 1
        );
      }

      // 14. Commit complete update
      await connection.commit();

      return res.status(200).json({
        message:
          "Weekly schedule updated and daily sessions regenerated successfully",
        data: {
          weeklyScheduleId: Number(weeklyScheduleId),
          totalDailySchedules
        }
      });

    } catch (error) {
      await connection.rollback();

      console.error("Update weekly schedule error:", error);

      if (error.code === "ER_ROW_IS_REFERENCED_2") {
        return res.status(409).json({
          message:
            "Cannot regenerate schedules because existing schedules are referenced by other records"
        });
      }

      return res.status(500).json({
        message: "Internal server error"
      });

    } finally {
      connection.release();
    }
  }
);

router.delete(
  "/weekly/:weeklyScheduleId",
  authenticate,
  authorizeRoles("admin"),
  async (req, res) => {
    let connection;

    try {
      const { weeklyScheduleId } = req.params;

      // 1. Validate weekly schedule ID
      if (
        !Number.isInteger(Number(weeklyScheduleId)) ||
        Number(weeklyScheduleId) <= 0
      ) {
        return res.status(400).json({
          message: "Invalid weekly schedule ID"
        });
      }

      connection = await db.getConnection();

      await connection.beginTransaction();

      // 2. Check weekly schedule
      const [weeklyRows] = await connection.query(
        `SELECT weekly_schedule_id
         FROM weekly_schedules
         WHERE weekly_schedule_id = ?
         FOR UPDATE`,
        [weeklyScheduleId]
      );

      if (weeklyRows.length === 0) {
        await connection.rollback();

        return res.status(404).json({
          message: "Weekly schedule not found"
        });
      }

      // 3. Delete generated daily schedules
      const [dailyResult] = await connection.query(
        `DELETE s
         FROM schedules s
         INNER JOIN weekly_schedule_sessions ws
           ON s.weekly_session_id = ws.weekly_session_id
         WHERE ws.weekly_schedule_id = ?`,
        [weeklyScheduleId]
      );

      // 4. Delete weekly schedule
      // Working days, weekly sessions and staff assignments
      // will be deleted automatically through ON DELETE CASCADE
      await connection.query(
        `DELETE FROM weekly_schedules
         WHERE weekly_schedule_id = ?`,
        [weeklyScheduleId]
      );

      // 5. Commit transaction
      await connection.commit();

      return res.status(200).json({
        message:
          "Weekly schedule and its generated daily sessions deleted successfully",
        data: {
          weeklyScheduleId: Number(weeklyScheduleId),
          deletedDailySchedules: dailyResult.affectedRows
        }
      });

    } catch (error) {
      if (connection) {
        await connection.rollback();
      }

      console.error("Delete weekly schedule error:", error);

      if (error.code === "ER_ROW_IS_REFERENCED_2") {
        return res.status(409).json({
          message:
            "Cannot delete weekly schedule because its daily schedules are referenced by other records"
        });
      }

      return res.status(500).json({
        message: "Internal server error"
      });

    } finally {
      if (connection) {
        connection.release();
      }
    }
  }
);

module.exports = router;