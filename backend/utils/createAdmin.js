const bcrypt = require("bcrypt");
const db = require("./db");

const createAdmin = async () => {
    try {
        const name = process.env.ADMIN_NAME;
        const email = process.env.ADMIN_EMAIL;
        const password = process.env.ADMIN_PASSWORD;

        // Check required environment variables
        if (!name || !email || !password) {
            throw new Error("Admin configuration is missing.");
        }

        // Check whether admin already exists
        const [users] = await db.query(
            "SELECT user_id FROM users WHERE email = ?",
            [email]
        );

        if (users.length > 0) {
            console.log("Admin already exists.");
            return;
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 10);

        // Insert admin
        await db.query(
            `INSERT INTO users (name, email, password, role)
             VALUES (?, ?, ?, ?)`,
            [name, email, hashedPassword, "admin"]
        );

        console.log("Default admin created successfully.");

    } catch (error) {
        console.error("Admin creation failed:", error.message);
        throw error;
    }
};

module.exports = createAdmin;