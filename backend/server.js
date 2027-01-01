const express = require("express");
const dotenv = require("dotenv");
const cors = require("cors");

dotenv.config();

const db = require("./utils/db");
const authRoutes = require("./routes/authRoutes");

const {
    authenticate,
    authorizeRoles
} = require("./middleware/authMiddleware");

const app = express();

app.use(cors({
    origin: "http://localhost:5173"
}));

app.use(express.json());

// Test server
app.get("/test", (req, res) => {
    res.send("Server is running successfully");
});

// Test MySQL connection
app.get("/test-db", async (req, res) => {
    try {
        const [result] = await db.query("SELECT 1");

        res.status(200).json({
            success: true,
            message: "MySQL connected successfully",
            result
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            success: false,
            message: "MySQL connection failed"
        });
    }
});

// Authentication routes
app.use("/api/auth", authRoutes);
app.use("/api/staff", require("./routes/staffRoutes"));
app.use("/api/course", require("./routes/courseRoutes"));
app.use("/api/module", require("./routes/moduleRoutes"));
app.use("/api/schedule", require("./routes/scheduleRoutes"));
app.use("/api/report", require("./routes/reportRoutes"));

app.use("/api/logs",require("./routes/teachingLogRoutes"));
app.use("/api/dashboard",require("./routes/dashboardRoutes"));

// Any logged-in user
app.get("/api/profile", authenticate, async (req, res) => {
    try {
        const [users] = await db.query(
            `SELECT user_id, name, email, role
             FROM users
             WHERE user_id = ?`,
            [req.user.user_id]
        );

        if (users.length === 0) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        return res.status(200).json({
            success: true,
            user: users[0]
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Failed to fetch profile"
        });
    }
});

// Only admin
app.get(
    "/api/admin",
    authenticate,
    authorizeRoles("admin"),
    (req, res) => {
        res.json({
            success: true,
            message: "Welcome Admin"
        });
    }
);

// Only staff
app.get(
    "/api/staff",
    authenticate,
    authorizeRoles("staff"),
    (req, res) => {
        res.json({
            success: true,
            message: "Welcome Staff"
        });
    }
);

// Only reviewer
app.get(
    "/api/reviewer",
    authenticate,
    authorizeRoles("reviewer"),
    (req, res) => {
        res.json({
            success: true,
            message: "Welcome Reviewer"
        });
    }
);

// Admin and reviewer
app.get(
    "/api/reports",
    authenticate,
    authorizeRoles("admin", "reviewer"),
    (req, res) => {
        res.json({
            success: true,
            message: "Reports access granted"
        });
    }
);

// Start server
const PORT = process.env.PORT;

const startServer = async () => {
    try {
        // Check database connection
        await db.query("SELECT 1");

        console.log("MySQL connected successfully.");

        // Create default admin if not present

        app.listen(PORT, () => {
            console.log(`Server is running on port ${PORT}`);
        });

    } catch (error) {
        console.error("Server startup failed:", error.message);
        process.exit(1);
    }
};

startServer();