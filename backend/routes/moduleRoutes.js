const express = require("express");
const router = express.Router();

const db = require("../utils/db");

const {
    authenticate,
    authorizeRoles
} = require("../middleware/authMiddleware");

// Add Module
router.post(
    "/add",
    authenticate,
    authorizeRoles("admin"),
    async (req, res) => {

        try {
            const {
                course_id,
                module_name,
                description,
                planned_hours
            } = req.body;

            // Check required fields
            if (
                !course_id ||
                !module_name ||
                !planned_hours
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Required fields are missing"
                });
            }

            // Validate planned hours
            if (
                !Number.isFinite(Number(planned_hours)) ||
                Number(planned_hours) <= 0
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Planned hours must be greater than zero"
                });
            }

            // Check whether course exists
            const [courses] = await db.query(
                "SELECT course_id FROM courses WHERE course_id = ?",
                [course_id]
            );

            if (courses.length === 0) {
                return res.status(404).json({
                    success: false,
                    message: "Course not found"
                });
            }

            // Check duplicate module in the same course
            const [modules] = await db.query(
                `SELECT module_id FROM modules
                 WHERE course_id = ? AND module_name = ?`,
                [course_id, module_name]
            );

            if (modules.length > 0) {
                return res.status(409).json({
                    success: false,
                    message: "Module already exists in this course"
                });
            }

            // Insert module
            const [result] = await db.query(
                `INSERT INTO modules
                (course_id, module_name, description, planned_hours)
                VALUES (?, ?, ?, ?)`,
                [
                    course_id,
                    module_name,
                    description || null,
                    planned_hours
                ]
            );

            return res.status(201).json({
                success: true,
                message: "Module added successfully",
                module_id: result.insertId
            });

        } catch (error) {

            console.log(error);

            return res.status(500).json({
                success: false,
                message: "Failed to add module",
                error: error.message
            });
        }
    }
);

// Get all modules by course ID
router.get(
    "/course/:courseId",
    authenticate,
    authorizeRoles("admin","staff"),
    async (req, res) => {

        try {
            const { courseId } = req.params;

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

            // Get all modules of the course
            const [modules] = await db.query(
                `SELECT * FROM modules
                 WHERE course_id = ?
                 ORDER BY module_id ASC`,
                [courseId]
            );

            return res.status(200).json({
                success: true,
                message: "Modules fetched successfully",
                count: modules.length,
                modules: modules
            });

        } catch (error) {

            console.log(error);

            return res.status(500).json({
                success: false,
                message: "Failed to fetch modules",
                error: error.message
            });
        }
    }
);

// Get module details by module ID
router.get(
    "/:moduleId",
    authenticate,
    authorizeRoles("admin"),
    async (req, res) => {

        try {
            const { moduleId } = req.params;

            // Fetch module details
            const [modules] = await db.query(
                "SELECT * FROM modules WHERE module_id = ?",
                [moduleId]
            );

            // Check whether module exists
            if (modules.length === 0) {
                return res.status(404).json({
                    success: false,
                    message: "Module not found"
                });
            }

            return res.status(200).json({
                success: true,
                message: "Module fetched successfully",
                module: modules[0]
            });

        } catch (error) {

            console.log(error);

            return res.status(500).json({
                success: false,
                message: "Failed to fetch module",
                error: error.message
            });
        }
    }
);

// Update module by module ID
router.put(
    "/:moduleId",
    authenticate,
    authorizeRoles("admin"),
    async (req, res) => {

        try {
            const { moduleId } = req.params;

            const {
                module_name,
                description,
                planned_hours,
                status
            } = req.body;

            // Check required fields
            if (
                !module_name ||
                planned_hours === undefined ||
                !status
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Required fields are missing"
                });
            }

            // Validate planned hours
            if (
                !Number.isFinite(Number(planned_hours)) ||
                Number(planned_hours) <= 0
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Planned hours must be greater than zero"
                });
            }

            // Check whether module exists
            const [modules] = await db.query(
                "SELECT * FROM modules WHERE module_id = ?",
                [moduleId]
            );

            if (modules.length === 0) {
                return res.status(404).json({
                    success: false,
                    message: "Module not found"
                });
            }

            const courseId = modules[0].course_id;

            // Check duplicate module name in the same course
            const [existingModules] = await db.query(
                `SELECT module_id FROM modules
                 WHERE course_id = ?
                 AND module_name = ?
                 AND module_id != ?`,
                [courseId, module_name, moduleId]
            );

            if (existingModules.length > 0) {
                return res.status(409).json({
                    success: false,
                    message: "Module already exists in this course"
                });
            }

            // Update module
            await db.query(
                `UPDATE modules
                 SET module_name = ?,
                     description = ?,
                     planned_hours = ?,
                     status = ?
                 WHERE module_id = ?`,
                [
                    module_name,
                    description || null,
                    planned_hours,
                    status,
                    moduleId
                ]
            );

            return res.status(200).json({
                success: true,
                message: "Module updated successfully"
            });

        } catch (error) {

            console.log(error);

            return res.status(500).json({
                success: false,
                message: "Failed to update module",
                error: error.message
            });
        }
    }
);

// Delete module by module ID
// Delete module by module ID
router.delete(
    "/:moduleId",
    authenticate,
    authorizeRoles("admin"),
    async (req, res) => {

        const { moduleId } = req.params;
        let connection;

        try {

            // Get connection from pool
            connection = await db.getConnection();

            // Start transaction
            await connection.beginTransaction();

            // Check whether module exists
            const [modules] = await connection.query(
                "SELECT * FROM modules WHERE module_id = ?",
                [moduleId]
            );

            if (modules.length === 0) {
                await connection.rollback();

                return res.status(404).json({
                    success: false,
                    message: "Module not found"
                });
            }

            // Step 1: Delete related teaching logs
            await connection.query(
                `DELETE FROM teaching_logs
                 WHERE schedule_id IN (
                     SELECT schedule_id
                     FROM schedules
                     WHERE module_id = ?
                 )`,
                [moduleId]
            );

            // Step 2: Delete related schedules
            await connection.query(
                "DELETE FROM schedules WHERE module_id = ?",
                [moduleId]
            );

            // Step 3: Delete module
            await connection.query(
                "DELETE FROM modules WHERE module_id = ?",
                [moduleId]
            );

            // Save all changes permanently
            await connection.commit();

            return res.status(200).json({
                success: true,
                message: "Module and related records deleted successfully"
            });

        } catch (error) {

            // Undo all changes if any query fails
            if (connection) {
                await connection.rollback();
            }

            console.log(error);

            return res.status(500).json({
                success: false,
                message: "Failed to delete module",
                error: error.message
            });

        } finally {

            // Return connection to pool
            if (connection) {
                connection.release();
            }
        }
    }
);

module.exports = router;