const pool = require("../models/db");
const { success, error } = require("../utils/response");

/* ─────────────────────────────────────────
   POST /levels/:id/enroll
   Enroll the authenticated user in a level.
   Replaces any existing enrollment (one level at a time).
───────────────────────────────────────── */
async function enrollInLevel(req, res) {
  try {
    const { id: levelId } = req.params;
    const userId = req.user.userId;

    // Verify level exists
    const levelCheck = await pool.query(
      "SELECT id, name FROM levels WHERE id = $1",
      [levelId]
    );
    if (levelCheck.rows.length === 0) {
      return error(res, "Level not found.", 404);
    }

    const level = levelCheck.rows[0];

    // Check if already enrolled in this level
    const existing = await pool.query(
      "SELECT id FROM enrollments WHERE user_id = $1 AND level_id = $2",
      [userId, levelId]
    );
    if (existing.rows.length > 0) {
      return error(res, `You are already enrolled in ${level.name}.`, 409);
    }

    // Insert enrollment
    const result = await pool.query(
      "INSERT INTO enrollments (user_id, level_id) VALUES ($1, $2) RETURNING *",
      [userId, levelId]
    );

    // Return enrollment + all published subjects under this level
    const courses = await pool.query(
      `SELECT * FROM courses
       WHERE level_id = $1 AND is_published = TRUE
       ORDER BY title ASC`,
      [levelId]
    );

    return success(
      res,
      {
        enrollment: result.rows[0],
        level,
        available_courses: courses.rows,
      },
      201
    );
  } catch (err) {
    console.error("enrollInLevel error:", err.message);
    return error(res, "Enrollment failed. Please try again.", 500);
  }
}

module.exports = { enrollInLevel };
