const pool = require("../models/db");
const { success, error } = require("../utils/response");
const fsp  = require("fs").promises;
const path = require("path");

const EXPERIMENTS_DIR = path.join(__dirname, "../../src/pages/experiments");

/* ─────────────────────────────────────────
   GET /admin/stats
───────────────────────────────────────── */
async function getStats(_req, res) {
  try {
    const result = await pool.query(`
      SELECT
        (SELECT COUNT(*) FROM users WHERE role = 'student' AND deleted_at IS NULL)::int AS total_students,
        (SELECT COUNT(*) FROM courses)::int                      AS total_subjects,
        (SELECT COUNT(*) FROM lessons)::int                      AS total_lessons,
        (SELECT COUNT(*) FROM enrollments e JOIN users u ON u.id = e.user_id WHERE u.deleted_at IS NULL)::int AS active_enrollments
    `);
    return success(res, result.rows[0]);
  } catch (err) {
    console.error("getStats error:", err.message);
    return error(res, "Could not retrieve stats.", 500);
  }
}

/* ─────────────────────────────────────────
   GET /admin/courses  (all, including unpublished)
───────────────────────────────────────── */
async function getAllCoursesAdmin(req, res) {
  try {
    const { levelId } = req.query;
    let query, params;

    if (levelId) {
      query = `
        SELECT c.*, l.name AS level_name,
               (SELECT COUNT(*) FROM lessons WHERE course_id = c.id)::int AS lesson_count
        FROM courses c
        JOIN levels l ON l.id = c.level_id
        WHERE c.level_id = $1
        ORDER BY c.title ASC
      `;
      params = [levelId];
    } else {
      query = `
        SELECT c.*, l.name AS level_name,
               (SELECT COUNT(*) FROM lessons WHERE course_id = c.id)::int AS lesson_count
        FROM courses c
        JOIN levels l ON l.id = c.level_id
        ORDER BY l.name ASC, c.title ASC
      `;
      params = [];
    }

    const result = await pool.query(query, params);
    return success(res, { courses: result.rows });
  } catch (err) {
    console.error("getAllCoursesAdmin error:", err.message);
    return error(res, "Could not retrieve courses.", 500);
  }
}

/* ─────────────────────────────────────────
   GET /admin/students
───────────────────────────────────────── */
async function getStudents(req, res) {
  try {
      const { status } = req.query;
      const isDeleted = status === "deleted";
      
      const result = await pool.query(`
      SELECT u.id, u.name, u.email, u.role, u.is_verified, u.created_at, u.deleted_at,
             l.name AS enrolled_level,
             (SELECT COUNT(*) FROM subject_selections WHERE user_id = u.id)::int AS selected_courses
      FROM users u
      LEFT JOIN LATERAL (
        SELECT level_id FROM enrollments WHERE user_id = u.id ORDER BY created_at DESC LIMIT 1
      ) e ON true
      LEFT JOIN levels l ON l.id = e.level_id
      WHERE u.role = 'student' AND (u.deleted_at IS NULL = $1)
      ORDER BY u.created_at DESC
    `, [!isDeleted]);
    return success(res, { students: result.rows });
  } catch (err) {
    console.error("getStudents error:", err.message);
    return error(res, "Could not retrieve students.", 500);
  }
}

/* ─────────────────────────────────────────
   GET /admin/students/:id
───────────────────────────────────────── */
async function getStudentById(req, res) {
  try {
    const { id } = req.params;
    const [userResult, coursesResult, attemptsResult] = await Promise.all([
      pool.query(`
        SELECT u.id, u.name, u.email, u.role, u.is_verified, u.created_at, u.deleted_at,
               l.name AS enrolled_level
        FROM users u
        LEFT JOIN LATERAL (
          SELECT level_id FROM enrollments WHERE user_id = u.id ORDER BY created_at DESC LIMIT 1
        ) e ON true
        LEFT JOIN levels l ON l.id = e.level_id
        WHERE u.id = $1
      `, [id]),
      pool.query(`
        SELECT c.title, c.is_published, l.name AS level_name
        FROM subject_selections ss
        JOIN courses c ON c.id = ss.course_id
        JOIN levels  l ON l.id = c.level_id
        WHERE ss.user_id = $1
        ORDER BY c.title ASC
      `, [id]),
      pool.query(`
        SELECT COUNT(*)::int AS total, SUM(CASE WHEN passed THEN 1 ELSE 0 END)::int AS passed,
               ROUND(AVG(score))::int AS avg_score
        FROM attempts WHERE user_id = $1
      `, [id]),
    ]);
    if (userResult.rows.length === 0) return error(res, "Student not found.", 404);
    return success(res, {
      student: userResult.rows[0],
      courses: coursesResult.rows,
      attempts: attemptsResult.rows[0],
    });
  } catch (err) {
    console.error("getStudentById error:", err.message);
    return error(res, "Could not retrieve student.", 500);
  }
}

/* ─────────────────────────────────────────
   GET /admin/payments
───────────────────────────────────────── */
async function getPayments(_req, res) {
  try {
    const result = await pool.query(`
      SELECT p.*, u.name AS user_name, u.email AS user_email
      FROM payments p
      JOIN users u ON u.id = p.user_id
      ORDER BY p.created_at DESC
    `);
    return success(res, { payments: result.rows });
  } catch (err) {
    console.error("getPayments error:", err.message);
    return error(res, "Could not retrieve payments.", 500);
  }
}

/* ─────────────────────────────────────────
   PUT /admin/payments/:id/verify
───────────────────────────────────────── */
async function verifyPayment(req, res) {
  try {
    const { id } = req.params;
    const result = await pool.query(
      "UPDATE payments SET status = 'verified' WHERE id = $1 RETURNING *",
      [id]
    );
    if (result.rows.length === 0) return error(res, "Payment not found.", 404);
    return success(res, { payment: result.rows[0] });
  } catch (err) {
    console.error("verifyPayment error:", err.message);
    return error(res, "Could not verify payment.", 500);
  }
}

/* ─────────────────────────────────────────
   GET /admin/notifications
───────────────────────────────────────── */
async function getNotifications(_req, res) {
  try {
    const result = await pool.query(`
      SELECT n.*, u.name AS created_by_name
      FROM notifications n
      LEFT JOIN users u ON u.id = n.created_by
      ORDER BY n.created_at DESC
    `);
    return success(res, { notifications: result.rows });
  } catch (err) {
    console.error("getNotifications error:", err.message);
    return error(res, "Could not retrieve notifications.", 500);
  }
}

/* ─────────────────────────────────────────
   POST /admin/notifications
───────────────────────────────────────── */
async function createNotification(req, res) {
  try {
    const { title, message, target = "all" } = req.body;
    if (!title || title.trim().length < 2) return error(res, "Title must be at least 2 characters.");
    if (!message || message.trim().length < 5) return error(res, "Message must be at least 5 characters.");
    const result = await pool.query(
      "INSERT INTO notifications (title, message, target, created_by) VALUES ($1, $2, $3, $4) RETURNING *",
      [title.trim(), message.trim(), target, req.user.userId]
    );
    return success(res, { notification: result.rows[0] }, 201);
  } catch (err) {
    console.error("createNotification error:", err.message);
    return error(res, "Could not create notification.", 500);
  }
}

/* ─────────────────────────────────────────
   DELETE /admin/users/:id  (Soft Delete)
───────────────────────────────────────── */
async function softDeleteUser(req, res) {
  const targetUserId = req.params.id;
  const adminId = req.user.userId;

  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    
    // Update user to soft-deleted
    const result = await client.query(`
      UPDATE users 
      SET deleted_at = NOW() 
      WHERE id = $1 AND deleted_at IS NULL
      RETURNING id
    `, [targetUserId]);

    if (result.rowCount === 0) throw new Error("User not found or already deleted.");

    // Insert Audit Log
    await client.query(`
      INSERT INTO audit_logs (admin_id, target_user_id, action_type)
      VALUES ($1, $2, 'DELETE')
    `, [adminId, targetUserId]);

    await client.query("COMMIT");
    return success(res, { message: "User soft-deleted successfully." });
  } catch (err) {
    await client.query("ROLLBACK");
    console.error("softDeleteUser error:", err.message);
    return error(res, err.message, 500);
  } finally {
    client.release();
  }
}

/* ─────────────────────────────────────────
   POST /admin/users/:id/restore
───────────────────────────────────────── */
async function restoreUser(req, res) {
  const targetUserId = req.params.id;
  const adminId = req.user.userId;

  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    
    // Remove soft-delete flag
    const result = await client.query(`
      UPDATE users 
      SET deleted_at = NULL 
      WHERE id = $1 AND deleted_at IS NOT NULL
      RETURNING id
    `, [targetUserId]);

    if (result.rowCount === 0) throw new Error("User not found or not deleted.");

    // Insert Audit Log
    await client.query(`
      INSERT INTO audit_logs (admin_id, target_user_id, action_type)
      VALUES ($1, $2, 'RESTORE')
    `, [adminId, targetUserId]);

    await client.query("COMMIT");
    return success(res, { message: "User restored successfully." });
  } catch (err) {
    await client.query("ROLLBACK");
    console.error("restoreUser error:", err.message);
    return error(res, err.message, 500);
  } finally {
    client.release();
  }
}

/* ─────────────────────────────────────────
   POST /admin/experiments/save-layout
   Writes updated SVG transform coordinates
   directly into the experiment source file.
───────────────────────────────────────── */
async function saveExperimentLayout(req, res) {
  try {
    const { experimentFile, replacements } = req.body;

    // Security: only .jsx or .tsx filenames, no path traversal
    if (!experimentFile || !/^[a-zA-Z0-9_-]+\.(jsx|tsx)$/.test(experimentFile)) {
      return error(res, "Invalid experiment file name.", 400);
    }
    if (!Array.isArray(replacements) || replacements.length === 0) {
      return error(res, "No replacements provided.", 400);
    }

    const filePath = path.join(EXPERIMENTS_DIR, experimentFile);
    let content;
    try {
      content = await fsp.readFile(filePath, "utf8");
    } catch {
      return error(res, `Experiment file not found: ${experimentFile}`, 404);
    }

    let changeCount = 0;

    for (const { from, to } of replacements) {
      if (!from || !to) continue;
      if (content.includes(from)) {
        content = content.split(from).join(to); // replace all occurrences
        changeCount++;
      }
    }

    if (changeCount === 0) {
      return error(res, "No matching transforms found in the source file. The file may have been manually edited.", 422);
    }

    await fsp.writeFile(filePath, content, "utf8");
    return success(res, { message: `Saved ${changeCount} component(s). Vite HMR will hot-reload automatically.`, changeCount });
  } catch (err) {
    console.error("saveExperimentLayout error:", err.message);
    return error(res, "Failed to save layout.", 500);
  }
}

module.exports = {
  getStats, getAllCoursesAdmin, getStudents, getStudentById,
  getPayments, verifyPayment, getNotifications, createNotification,
  softDeleteUser, restoreUser, saveExperimentLayout
};
