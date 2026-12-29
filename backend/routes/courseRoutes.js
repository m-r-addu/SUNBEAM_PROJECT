const express = require("express");
const router = express.Router();

const db = require("../utils/db");

const {
    authenticate,
    authorizeRoles
} = require("../middleware/authMiddleware");

// Add new course
router.post(
    "/add",
    authenticate,
    authorizeRoles("admin"),
    async (req, res) => {
        try {
            const {
                course_name,
                description,
                start_date,
                end_date,
                total_planned_hours
            } = req.body;

            // Check required fields
            if (
                !course_name ||
                !description ||
                !start_date ||
                !end_date ||
                total_planned_hours == null
            ) {
                return res.status(400).json({
                    success: false,
                    message: "All fields are required"
                });
            }

            // Check dates and planned hours
            if (
                end_date < start_date ||
                !Number.isFinite(Number(total_planned_hours)) ||
                Number(total_planned_hours) <= 0
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid dates or planned hours"
                });
            }

            // Check whether course already exists
            const [existingCourses] = await db.query(
                "SELECT course_id FROM courses WHERE course_name = ?",
                [course_name]
            );

            if (existingCourses.length > 0) {
                return res.status(409).json({
                    success: false,
                    message: "Course already exists"
                });
            }

            // Insert course into database
            const [result] = await db.query(
                `INSERT INTO courses
                (course_name, description, start_date, end_date,
                 total_planned_hours, status)
                VALUES (?, ?, ?, ?, ?, ?)`,
                [
                    course_name,
                    description,
                    start_date,
                    end_date,
                    total_planned_hours,
                    "active"
                ]
            );

            return res.status(201).json({
                success: true,
                message: "Course added successfully",
                course: {
                    course_id: result.insertId,
                    course_name,
                    description,
                    start_date,
                    end_date,
                    total_planned_hours,
                    status: "active"
                }
            });

        } catch (error) {
            return res.status(500).json({
                success: false,
                message: "Server error"
            });
        }
    }
);

router.get(
    "/all",
    authenticate,
    authorizeRoles("admin","staff"),
    async (req, res) => {
        try {
            const [courses] = await db.query(
                `SELECT
                    course_id,
                    course_name,
                    description,
                    start_date,
                    end_date,
                    total_planned_hours,
                    status
                 FROM courses`
            );

            return res.status(200).json({
                success: true,
                total: courses.length,
                courses: courses
            });

        } catch (error) {
            return res.status(500).json({
                success: false,
                message: "Server error"
            });
        }
    }
);

router.get(
    "/:courseId",
    authenticate,
    authorizeRoles("admin","staff"),
    async (req, res) => {
        try {
            const { courseId } = req.params;

            const [courses] = await db.query(
                `SELECT
                    course_id,
                    course_name,
                    description,
                    start_date,
                    end_date,
                    total_planned_hours,
                    status
                 FROM courses
                 WHERE course_id = ?`,
                [courseId]
            );

            // Check whether course exists
            if (courses.length === 0) {
                return res.status(404).json({
                    success: false,
                    message: "Course not found"
                });
            }

            return res.status(200).json({
                success: true,
                course: courses[0]
            });

        } catch (error) {
            return res.status(500).json({
                success: false,
                message: "Server error"
            });
        }
    }
);

router.put(
    "/:courseId",
    authenticate,
    authorizeRoles("admin"),
    async (req, res) => {
        try {
            const { courseId } = req.params;

            const {
                course_name,
                description,
                start_date,
                end_date,
                total_planned_hours,
                status
            } = req.body;

            // Check required fields
            if (
                !course_name ||
                !description ||
                !start_date ||
                !end_date ||
                total_planned_hours == null ||
                !status
            ) {
                return res.status(400).json({
                    success: false,
                    message: "All fields are required"
                });
            }

            // Validate dates and planned hours
            if (
                end_date < start_date ||
                !Number.isFinite(Number(total_planned_hours)) ||
                Number(total_planned_hours) <= 0
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid dates or planned hours"
                });
            }

            // Check whether course exists
            const [courses] = await db.query(
                "SELECT course_id FROM courses WHERE course_id = ?",
                [courseId]
            );

            if (courses.length === 0) {
                return res.status(404).json({
                    success: false,
                    message: "Course not found"
                });
            }

            // Check whether another course has the same name
            const [existingCourses] = await db.query(
                `SELECT course_id FROM courses
                 WHERE course_name = ? AND course_id != ?`,
                [course_name, courseId]
            );

            if (existingCourses.length > 0) {
                return res.status(409).json({
                    success: false,
                    message: "Course name already exists"
                });
            }

            // Update course
            await db.query(
                `UPDATE courses
                 SET course_name = ?,
                     description = ?,
                     start_date = ?,
                     end_date = ?,
                     total_planned_hours = ?,
                     status = ?
                 WHERE course_id = ?`,
                [
                    course_name,
                    description,
                    start_date,
                    end_date,
                    total_planned_hours,
                    status,
                    courseId
                ]
            );

            return res.status(200).json({
                success: true,
                message: "Course updated successfully"
            });

        } catch (error) {
            return res.status(500).json({
                success: false,
                message: "Server error"
            });
        }
    }
);

// Delete Course
router.delete(
  "/:courseId",
  authenticate,
  authorizeRoles("admin"),
  async (req, res) => {
    const { courseId } = req.params;
    let connection;

    try {
      connection = await db.getConnection();

      // Start transaction
      await connection.beginTransaction();

      // Check whether course exists
      const [courses] = await connection.query(
        "SELECT * FROM courses WHERE course_id = ?",
        [courseId]
      );

      if (courses.length === 0) {
        await connection.rollback();

        return res.status(404).json({
          success: false,
          message: "Course not found"
        });
      }

      // Step 1: Delete teaching logs
      await connection.query(
        `DELETE FROM teaching_logs
         WHERE schedule_id IN (
             SELECT schedule_id
             FROM schedules
             WHERE course_id = ?
         )`,
        [courseId]
      );

      // Step 2: Delete schedules
      await connection.query(
        "DELETE FROM schedules WHERE course_id = ?",
        [courseId]
      );

      // Step 3: Delete modules
      await connection.query(
        "DELETE FROM modules WHERE course_id = ?",
        [courseId]
      );

      // Step 4: Delete course
      await connection.query(
        "DELETE FROM courses WHERE course_id = ?",
        [courseId]
      );

      // Save all changes
      await connection.commit();

      return res.status(200).json({
        success: true,
        message: "Course and related records deleted successfully"
      });

    } catch (error) {

      if (connection) {
        await connection.rollback();
      }

      console.log(error);

      return res.status(500).json({
        success: false,
        message: "Failed to delete course",
        error: error.message
      });

    } finally {

      if (connection) {
        connection.release();
      }
    }
  }
);

module.exports = router;