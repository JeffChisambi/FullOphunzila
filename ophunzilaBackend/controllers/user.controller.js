const bcrypt = require("bcryptjs");
const pool = require("../models/db");
const { success, error } = require("../utils/response");

/** Strip password from user record before sending to client. */
function sanitizeUser(user) {
  const { password, ...safe } = user;
  return safe;
}

/* ─────────────────────────────────────────
   GET /users/me
   Returns the currently authenticated user.
───────────────────────────────────────── */
async function getMe(req, res) {
  try {
    const result = await pool.query(
      `SELECT u.*, l.name AS enrolled_level
       FROM users u
       LEFT JOIN LATERAL (
         SELECT level_id FROM enrollments
         WHERE user_id = u.id
         ORDER BY created_at DESC
         LIMIT 1
       ) e ON true
       LEFT JOIN levels l ON l.id = e.level_id
       WHERE u.id = $1`,
      [req.user.userId]
    );

    if (result.rows.length === 0) {
      return error(res, "User not found.", 404);
    }

    return success(res, { user: sanitizeUser(result.rows[0]) });
  } catch (err) {
    console.error("getMe error:", err.message);
    return error(res, "Could not retrieve user data.", 500);
  }
}

/* ─────────────────────────────────────────
   GET /users  (admin only)
   Returns a paginated list of all users.
───────────────────────────────────────── */
async function getAllUsers(req, res) {
  try {
    const page  = Math.max(1, parseInt(req.query.page,  10) || 1);
    const limit = Math.min(100, parseInt(req.query.limit, 10) || 20);
    const offset = (page - 1) * limit;

    const [usersResult, countResult] = await Promise.all([
      pool.query(
        "SELECT id, name, email, role, is_verified, created_at FROM users WHERE deleted_at IS NULL ORDER BY created_at DESC LIMIT $1 OFFSET $2",
        [limit, offset]
      ),
      pool.query("SELECT COUNT(*) FROM users WHERE deleted_at IS NULL"),
    ]);

    return success(res, {
      users: usersResult.rows,
      pagination: {
        total: parseInt(countResult.rows[0].count, 10),
        page,
        limit,
        pages: Math.ceil(countResult.rows[0].count / limit),
      },
    });
  } catch (err) {
    console.error("getAllUsers error:", err.message);
    return error(res, "Could not retrieve users.", 500);
  }
}

/* ─────────────────────────────────────────
   GET /users/me/level
   Returns the level the current user is enrolled in.
───────────────────────────────────────── */
async function getMyLevel(req, res) {
  try {
    const result = await pool.query(
      `SELECT e.id AS enrollment_id, e.created_at AS enrolled_at,
              l.id, l.name, l.created_at
       FROM enrollments e
       JOIN levels l ON l.id = e.level_id
       WHERE e.user_id = $1
       ORDER BY e.created_at DESC
       LIMIT 1`,
      [req.user.userId]
    );

    if (result.rows.length === 0) {
      return success(res, { level: null });
    }

    return success(res, { level: result.rows[0] });
  } catch (err) {
    console.error("getMyLevel error:", err.message);
    return error(res, "Could not retrieve enrollment.", 500);
  }
}

/* ─────────────────────────────────────────
   GET /users/me/courses
   Returns all courses the current user has selected.
───────────────────────────────────────── */
async function getMyCourses(req, res) {
  try {
    const result = await pool.query(
      `SELECT c.*, l.name AS level_name, ss.created_at AS selected_at
       FROM subject_selections ss
       JOIN courses c ON c.id = ss.course_id
       JOIN levels  l ON l.id = c.level_id
       WHERE ss.user_id = $1
       ORDER BY c.title ASC`,
      [req.user.userId]
    );

    return success(res, { courses: result.rows });
  } catch (err) {
    console.error("getMyCourses error:", err.message);
    return error(res, "Could not retrieve selected courses.", 500);
  }
}

/* ─────────────────────────────────────────
   PATCH /users/me
   Updates the current user's profile fields.
───────────────────────────────────────── */
async function updateMyProfile(req, res) {
  try {
    const { name, email, school, grade, language } = req.body;

    if (!name || typeof name !== "string" || name.trim().length === 0) {
      return error(res, "Name is required.", 400);
    }

    // If email is changing, check for duplicates
    if (email && email.toLowerCase() !== req.user.email) {
      const existing = await pool.query(
        "SELECT id FROM users WHERE email = $1 AND id != $2 AND deleted_at IS NULL",
        [email.toLowerCase(), req.user.userId]
      );
      if (existing.rows.length > 0) {
        return error(res, "This email is already in use by another account.", 409);
      }
    }

    const result = await pool.query(
      `UPDATE users
       SET name       = $1,
           email      = $2,
           school     = $3,
           grade      = $4,
           language   = $5,
           updated_at = NOW()
       WHERE id = $6
       RETURNING *`,
      [
        name.trim(), 
        (email || req.user.email).toLowerCase(), 
        (school || "").trim(), 
        (grade || "").trim(), 
        (language || "English").trim(), 
        req.user.userId
      ]
    );

    if (result.rows.length === 0) {
      return error(res, "User not found.", 404);
    }

    return success(res, { user: sanitizeUser(result.rows[0]) });
  } catch (err) {
    console.error("updateMyProfile error:", err.message);
    return error(res, "Could not update profile.", 500);
  }
}

/* ─────────────────────────────────────────
   GET /users/me/attempts
   Returns all quiz attempts for the current user,
   joined with lesson and course info.
───────────────────────────────────────── */
async function getMyAttempts(req, res) {
  try {
    const result = await pool.query(
      `SELECT
         a.id,
         a.score,
         a.passed,
         a.completed_at,
         l.id           AS lesson_id,
         l.title        AS lesson_title,
         l.lesson_order,
         c.id           AS course_id,
         c.title        AS course_title,
         lv.name        AS level_name
       FROM attempts a
       JOIN lessons l  ON l.id  = a.lesson_id
       JOIN courses c  ON c.id  = l.course_id
       JOIN levels  lv ON lv.id = c.level_id
       WHERE a.user_id = $1
       ORDER BY a.completed_at DESC
       LIMIT 100`,
      [req.user.userId]
    );

    const attempts = result.rows;
    const totalAttempts  = attempts.length;
    const passedAttempts = attempts.filter(a => a.passed).length;
    const avgScore = totalAttempts > 0
      ? Math.round(attempts.reduce((sum, a) => sum + a.score, 0) / totalAttempts)
      : 0;

    return success(res, { attempts, totalAttempts, passedAttempts, avgScore });
  } catch (err) {
    console.error("getMyAttempts error:", err.message);
    return error(res, "Could not retrieve attempts.", 500);
  }
}

/* ─────────────────────────────────────────
   GET /users/me/study-stats?months=6
   Returns monthly study + exam hour estimates
   derived from quiz attempt timestamps.
   Study hours  = attempts × 2.0  (estimated pre-quiz study time)
   Exam hours   = attempts × 0.5  (estimated time per quiz attempt)
───────────────────────────────────────── */
async function getStudyStats(req, res) {
  try {
    const months = Math.min(12, Math.max(1, parseInt(req.query.months, 10) || 6));
    const userId = req.user.userId;

    const result = await pool.query(
      `SELECT
         TO_CHAR(DATE_TRUNC('month', completed_at), 'Mon') AS month,
         EXTRACT(YEAR  FROM completed_at)::int             AS year,
         EXTRACT(MONTH FROM completed_at)::int             AS month_num,
         COUNT(*)::int                                     AS attempts
       FROM attempts
       WHERE user_id    = $1
         AND completed_at >= DATE_TRUNC('month', NOW()) - ($2 - 1) * INTERVAL '1 month'
       GROUP BY DATE_TRUNC('month', completed_at),
                EXTRACT(YEAR  FROM completed_at),
                EXTRACT(MONTH FROM completed_at)
       ORDER BY year ASC, month_num ASC`,
      [userId, months]
    );

    const stats = result.rows.map(row => ({
      month:  row.month,
      study:  Math.round(row.attempts * 2.0 * 10) / 10,
      exams:  Math.round(row.attempts * 0.5 * 10) / 10,
    }));

    return success(res, { stats, months });
  } catch (err) {
    console.error("getStudyStats error:", err.message);
    return error(res, "Could not retrieve study statistics.", 500);
  }
}

/* ─────────────────────────────────────────
   PATCH /users/me/notification-prefs
   Saves the user's notification preference toggles.
───────────────────────────────────────── */
async function updateNotificationPrefs(req, res) {
  try {
    const allowed = ["newLessons", "quizReminders", "aiUpdates", "weeklyReport", "announcements"];
    const incoming = req.body || {};

    const prefs = {};
    for (const key of allowed) {
      prefs[key] = incoming[key] === true || incoming[key] === false ? incoming[key] : true;
    }

    const result = await pool.query(
      `UPDATE users SET notification_prefs = $1::jsonb, updated_at = NOW() WHERE id = $2 RETURNING notification_prefs`,
      [JSON.stringify(prefs), req.user.userId]
    );

    if (result.rows.length === 0) {
      return error(res, "User not found.", 404);
    }

    return success(res, { notification_prefs: result.rows[0].notification_prefs });
  } catch (err) {
    console.error("updateNotificationPrefs error:", err.message);
    return error(res, "Could not update notification preferences.", 500);
  }
}

/* ─────────────────────────────────────────
   POST /users/me/avatar
   Uploads a base64-encoded profile photo (max 2 MB).
───────────────────────────────────────── */
async function uploadAvatar(req, res) {
  try {
    const { imageData } = req.body;

    if (!imageData) {
      return error(res, "Image data is required.", 400);
    }

    if (!/^data:image\/(jpeg|jpg|png|webp|gif);base64,/.test(imageData)) {
      return error(res, "Invalid image format. Use JPEG, PNG, WebP, or GIF.", 400);
    }

    const base64Part = imageData.split(",")[1] || "";
    const sizeBytes  = Math.ceil(base64Part.length * 0.75);
    const maxBytes   = 2 * 1024 * 1024; // 2 MB
    if (sizeBytes > maxBytes) {
      return error(res, "Image too large. Maximum file size is 2 MB.", 400);
    }

    const result = await pool.query(
      "UPDATE users SET avatar_url = $1, updated_at = NOW() WHERE id = $2 RETURNING *",
      [imageData, req.user.userId]
    );

    if (result.rows.length === 0) {
      return error(res, "User not found.", 404);
    }

    return success(res, { user: sanitizeUser(result.rows[0]) });
  } catch (err) {
    console.error("uploadAvatar error:", err.message);
    return error(res, "Could not upload avatar.", 500);
  }
}

/* ─────────────────────────────────────────
   GET /users/me/notifications
   Returns notifications targeting all students or this specific user.
───────────────────────────────────────── */
async function getMyNotifications(req, res) {
  try {
    const result = await pool.query(
      `SELECT id, title, message, target, created_at
       FROM notifications
       WHERE target = 'all' OR target = $1
       ORDER BY created_at DESC`,
      [req.user.userId]
    );
    return success(res, { notifications: result.rows });
  } catch (err) {
    console.error("getMyNotifications error:", err.message);
    return error(res, "Could not retrieve notifications.", 500);
  }
}

/* ─────────────────────────────────────────
   POST /users/me/change-password
───────────────────────────────────────── */
async function changePassword(req, res) {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return error(res, "Both current and new passwords are required.", 400);
    }
    if (newPassword.length < 6) {
      return error(res, "New password must be at least 6 characters long.", 400);
    }

    // Get current user password
    const result = await pool.query("SELECT password FROM users WHERE id = $1", [req.user.userId]);
    if (result.rows.length === 0) return error(res, "User not found.", 404);

    const user = result.rows[0];

    // Verify current
    const match = await bcrypt.compare(currentPassword, user.password);
    if (!match) return error(res, "Incorrect current password.", 401);

    // Hash new
    const hashed = await bcrypt.hash(newPassword, 12);
    await pool.query("UPDATE users SET password = $1, updated_at = NOW() WHERE id = $2", [hashed, req.user.userId]);

    return success(res, { message: "Password updated successfully." });
  } catch (err) {
    console.error("changePassword error:", err.message);
    return error(res, "Could not change password.", 500);
  }
}

/* ─────────────────────────────────────────
   PATCH /users/me/app-prefs
───────────────────────────────────────── */
async function updateAppPrefs(req, res) {
  try {
    const incoming = req.body || {};
    // Allowed keys: fontSize, reduceMotion, highContrast
    const allowed = ["fontSize", "reduceMotion", "highContrast"];
    
    // Fetch current prefs first to merge
    const currentResult = await pool.query("SELECT app_prefs FROM users WHERE id = $1", [req.user.userId]);
    const currentPrefs = currentResult.rows[0]?.app_prefs || {};

    const newPrefs = { ...currentPrefs };
    for (const key of allowed) {
      if (incoming[key] !== undefined) {
        newPrefs[key] = incoming[key];
      }
    }

    const result = await pool.query(
      "UPDATE users SET app_prefs = $1::jsonb, updated_at = NOW() WHERE id = $2 RETURNING app_prefs",
      [JSON.stringify(newPrefs), req.user.userId]
    );

    return success(res, { app_prefs: result.rows[0].app_prefs });
  } catch (err) {
    console.error("updateAppPrefs error:", err.message);
    return error(res, "Could not update app preferences.", 500);
  }
}

/* ─────────────────────────────────────────
   GET /users/me/sessions
───────────────────────────────────────── */
async function getSessions(req, res) {
  try {
    const result = await pool.query(
      "SELECT id, device_name, os, location, last_active, created_at FROM user_sessions WHERE user_id = $1 ORDER BY last_active DESC",
      [req.user.userId]
    );
    return success(res, { sessions: result.rows });
  } catch (err) {
    console.error("getSessions error:", err.message);
    return error(res, "Could not retrieve sessions.", 500);
  }
}

/* ─────────────────────────────────────────
   DELETE /users/me/sessions/:id
───────────────────────────────────────── */
async function revokeSession(req, res) {
  try {
    await pool.query("DELETE FROM user_sessions WHERE id = $1 AND user_id = $2", [req.params.id, req.user.userId]);
    return success(res, { message: "Session revoked." });
  } catch (err) {
    console.error("revokeSession error:", err.message);
    return error(res, "Could not revoke session.", 500);
  }
}

module.exports = { 
  getMe, getAllUsers, getMyLevel, getMyCourses, getMyAttempts, 
  updateMyProfile, updateNotificationPrefs, updateAppPrefs, 
  changePassword, getSessions, revokeSession,
  getStudyStats, uploadAvatar, getMyNotifications 
};
