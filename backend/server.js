const express = require("express");
const dotenv = require("dotenv");

dotenv.config();

const db = require("./utils/db");
const authRoutes = require("./routes/authRoutes");

const {
    authenticate,
    authorizeRoles
} = require("./middleware/authMiddleware");

const app = express();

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
app.use("/api/logs", require("./routes/teachingLogRoutes"));
app.use("/api/dashboard", require("./routes/dashboardRoutes"));
app.use("/api/schedule/weekly",require("./routes/weeklyScheduleRoutes"));

// Any logged-in user
app.get("/api/profile", authenticate, (req, res) => {
    res.json({
        success: true,
        message: "Authenticated successfully",
        user: req.user
    });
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