# Course Management System – code explanations

**Important:** The source files in this folder are copied exactly as they were in the supplied project. No JavaScript or SQL logic has been edited. Explanations are kept in this separate file so the original code remains unchanged.

## Folder structure

- `server.js` – creates the Express application, enables JSON request parsing, registers API routes, defines basic test/profile/role-check endpoints, checks the database connection, and starts the server.
- `utils/db.js` – creates and exports the MySQL connection pool. Other route files import this pool to run SQL queries.
- `middleware/authMiddleware.js` – reads the Bearer token from the request, verifies the JWT, attaches decoded user information to `req.user`, and checks role permissions.
- `routes/authRoutes.js` – contains the login endpoint. It finds a user by email, compares the submitted password with the stored bcrypt hash, and returns a signed JWT after successful login.
- `routes/staffRoutes.js` – contains admin-protected endpoints to add, list, view, update, deactivate, and activate staff accounts.
- `routes/courseRoutes.js` – contains endpoints for creating, listing, viewing, updating, and deleting courses.
- `routes/moduleRoutes.js` – contains endpoints for creating, listing, viewing, updating, and deleting course modules.
- `routes/scheduleRoutes.js` – contains endpoints for creating, listing, viewing, updating, and deleting daily schedules, including staff access to assigned schedules.
- `Schema/teaching_management.sql` – SQL script defining the `teaching_management` database and its tables, relationships, constraints, and sample data statements.
- `.env` – local environment configuration. Keep credentials private; do not publish this file or share its contents.
- `.env.demo.example` – example environment-variable configuration.
- `package.json` / `package-lock.json` – project dependencies and their locked versions.

## Important notes about what the current source actually does

These are observations, not edits:

1. In `server.js`, the schedule route registration is commented out, so the schedule endpoints are not mounted by the server as currently written.
2. `staffRoutes.js` protects staff-management endpoints with `authenticate` and `authorizeRoles("admin")`. A staff token cannot create another staff account.
3. `authRoutes.js` is the login route mounted under `/api/auth`; its login endpoint is `POST /api/auth/login`.
4. The SQL file contains a malformed `status status ENUM(...)` declaration in the `schedules` table and an incomplete users INSERT statement. These are preserved exactly; they have not been corrected here.
5. The SQL sample schedule rows refer to course, module, staff, and reviewer IDs that are not all created by the preceding sample inserts. Those statements are also preserved exactly.
6. The current route files may not implement every endpoint described in the separate API documentation. This bundle represents the supplied source code, not a claim that it is complete or tested.

## How to read the route handlers

Most route handlers follow this sequence:

1. Register an HTTP method and URL path (for example, `router.post(...)`).
2. Run authentication middleware, and sometimes role authorization middleware.
3. Read URL parameters from `req.params` and JSON fields from `req.body`.
4. Validate required values.
5. Run parameterized SQL using `db.query(...)`; `?` placeholders are filled by the values array.
6. Return a JSON response with an HTTP status code.
7. Catch unexpected errors and return an error response.

## Running reminder

Use the existing `.env` values locally and make sure the configured database exists. Do not run the SQL script against a database containing important data unless you have a backup and understand the effects. The files are supplied as-is and have not been changed or tested as part of this explanatory copy.
