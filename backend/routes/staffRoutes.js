const express = require("express");
const router = express.Router();

const db = require("../utils/db");
const bcrypt = require("bcrypt");

const {
    authenticate,
    authorizeRoles
} = require("../middleware/authMiddleware");

router.post(
    "/add",
    authenticate,
    authorizeRoles("admin"),
    async (req, res) => {
        try {
            const {
                name,
                email,
                password,
                phone,
                designation
            } = req.body;

            // Check required fields
            if (!name || !email || !password || !phone || !designation) {
                return res.status(400).json({
                    success: false,
                    message: "All fields are required"
                });
            }

            // Check whether email already exists
            const [existingUsers] = await db.query(
                "SELECT user_id FROM users WHERE email = ?",
                [email]
            );

            if (existingUsers.length > 0) {
                return res.status(409).json({
                    success: false,
                    message: "Email already exists"
                });
            }

            // Encrypt password
            const hashedPassword = await bcrypt.hash(password, 10);

            // Insert staff into users table
            const [result] = await db.query(
                `INSERT INTO users
                (name, email, password, phone, designation, role, status)
                VALUES (?, ?, ?, ?, ?, ?, ?)`,
                [
                    name,
                    email,
                    hashedPassword,
                    phone,
                    designation,
                    "staff",
                    "active"
                ]
            );

            return res.status(201).json({
                success: true,
                message: "Staff added successfully",
                user: {
                    user_id: result.insertId,
                    name: name,
                    email: email,
                    phone: phone,
                    designation: designation,
                    role: "staff",
                    status: "active"
                }
            });

        } catch (error) {
            if (error.code === "ER_DUP_ENTRY") {
                return res.status(409).json({
                    success: false,
                    message: "Email already exists"
                });
            }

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
    authorizeRoles("admin"),
    async (req, res) => {
        try {
            const [staff] = await db.query(
                `SELECT
                    user_id,
                    name,
                    email,
                    phone,
                    designation,
                    role,
                    status
                FROM users
                WHERE role = ?`,
                ["staff"]
            );

            return res.status(200).json({
                success: true,
                total: staff.length,
                staff: staff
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
    "/:staffId",
    authenticate,
    authorizeRoles("admin"),
    async (req, res) => {
        try {
            const { staffId } = req.params;

            const [staff] = await db.query(
                `SELECT
                    user_id,
                    name,
                    email,
                    phone,
                    designation,
                    role,
                    status
                FROM users
                WHERE user_id = ? AND role = ?`,
                [staffId, "staff"]
            );

            if (staff.length === 0) {
                return res.status(404).json({
                    success: false,
                    message: "Staff not found"
                });
            }

            return res.status(200).json({
                success: true,
                staff: staff[0]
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
    "/update/:staffId",
    authenticate,
    authorizeRoles("admin"),
    async (req, res) => {
        try {
            const { staffId } = req.params;

            const {
                name,
                email,
                phone,
                designation,
                status
            } = req.body;

            // Check required fields
            if (!name || !email || !phone || !designation || !status) {
                return res.status(400).json({
                    success: false,
                    message: "All fields are required"
                });
            }

            // Check whether staff exists
            const [staff] = await db.query(
                "SELECT user_id FROM users WHERE user_id = ? AND role = ?",
                [staffId, "staff"]
            );

            if (staff.length === 0) {
                return res.status(404).json({
                    success: false,
                    message: "Staff not found"
                });
            }

            // Check whether email belongs to another user
            const [existingUsers] = await db.query(
                "SELECT user_id FROM users WHERE email = ? AND user_id != ?",
                [email, staffId]
            );

            if (existingUsers.length > 0) {
                return res.status(409).json({
                    success: false,
                    message: "Email already exists"
                });
            }

            // Update staff details
            await db.query(
                `UPDATE users
                 SET name = ?, email = ?, phone = ?,
                     designation = ?, status = ?
                 WHERE user_id = ? AND role = ?`,
                [
                    name,
                    email,
                    phone,
                    designation,
                    status,
                    staffId,
                    "staff"
                ]
            );

            return res.status(200).json({
                success: true,
                message: "Staff updated successfully"
            });

        } catch (error) {
            if (error.code === "ER_DUP_ENTRY") {
                return res.status(409).json({
                    success: false,
                    message: "Email already exists"
                });
            }

            return res.status(500).json({
                success: false,
                message: "Server error"
            });
        }
    }
);

router.put(
    "/deactivate/:staffId",
    authenticate,
    authorizeRoles("admin"),
    async (req, res) => {
        try {
            const { staffId } = req.params;

            const [result] = await db.query(
                `UPDATE users
                 SET status = ?
                 WHERE user_id = ? AND role = ?`,
                ["inactive", staffId, "staff"]
            );

            if (result.affectedRows === 0) {
                return res.status(404).json({
                    success: false,
                    message: "Staff not found"
                });
            }

            return res.status(200).json({
                success: true,
                message: "Staff deactivated successfully"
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
    "/activate/:staffId",
    authenticate,
    authorizeRoles("admin"),
    async (req, res) => {
        try {
            const { staffId } = req.params;

            const [result] = await db.query(
                `UPDATE users
                 SET status = ?
                 WHERE user_id = ? AND role = ?`,
                ["active", staffId, "staff"]
            );

            if (result.affectedRows === 0) {
                return res.status(404).json({
                    success: false,
                    message: "Staff not found"
                });
            }

            return res.status(200).json({
                success: true,
                message: "Staff activated successfully"
            });

        } catch (error) {
            return res.status(500).json({
                success: false,
                message: "Server error"
            });
        }
    }
);

module.exports = router;