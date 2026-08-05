const pool = require("../models/db");
const { success, error } = require("../utils/response");

/* GET /schedule?month=YYYY-MM  OR  ?date=YYYY-MM-DD */
async function getSessions(req, res) {
  try {
    const userId = req.user.userId;
    const { month, date } = req.query;

    let whereClause = "WHERE s.user_id = $1";
    const params = [userId];

    if (date) {
      whereClause += " AND s.date = $2";
      params.push(date);
    } else if (month) {
      whereClause += " AND TO_CHAR(s.date, 'YYYY-MM') = $2";
      params.push(month);
    }

    const result = await pool.query(
      `SELECT s.*,
              c.title  AS course_title,
              l.title  AS lesson_title,
              l.lesson_order
       FROM schedule_sessions s
       LEFT JOIN courses c ON c.id = s.course_id
       LEFT JOIN lessons l ON l.id  = s.lesson_id
       ${whereClause}
       ORDER BY s.date ASC, s.time ASC`,
      params
    );

    return success(res, { sessions: result.rows });
  } catch (err) {
    console.error("getSessions error:", err.message);
    return error(res, "Could not retrieve schedule.", 500);
  }
}

/* POST /schedule */
async function createSession(req, res) {
  try {
    const userId = req.user.userId;
    const { courseId, lessonId, title, date, time } = req.body;

    if (!title || !title.trim()) return error(res, "title is required.");
    if (!date) return error(res, "date is required.");
    if (!time) return error(res, "time is required.");

    // Prevent overlapping sessions (same date + time)
    const overlap = await pool.query(
      "SELECT id FROM schedule_sessions WHERE user_id = $1 AND date = $2 AND time = $3",
      [userId, date, time]
    );
    if (overlap.rows.length > 0) {
      return error(res, "You already have a session scheduled at that time.");
    }

    const result = await pool.query(
      `INSERT INTO schedule_sessions (user_id, course_id, lesson_id, title, date, time)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING *`,
      [userId, courseId || null, lessonId || null, title.trim(), date, time]
    );

    return success(res, { session: result.rows[0] }, 201);
  } catch (err) {
    console.error("createSession error:", err.message);
    return error(res, "Could not create session.", 500);
  }
}

/* PUT /schedule/:id */
async function updateSession(req, res) {
  try {
    const userId = req.user.userId;
    const { id }   = req.params;
    const { status, date, time, snoozedUntil, title, courseId, lessonId } = req.body;

    const existing = await pool.query(
      "SELECT * FROM schedule_sessions WHERE id = $1 AND user_id = $2",
      [id, userId]
    );
    if (existing.rows.length === 0) return error(res, "Session not found.", 404);

    const s = existing.rows[0];
    const newStatus = status || s.status;
    const newDate   = date   || s.date;
    const newTime   = time   || s.time;
    const newTitle  = title  ? title.trim() : s.title;
    const newCourse = courseId !== undefined ? courseId : s.course_id;
    const newLesson = lessonId !== undefined ? lessonId : s.lesson_id;
    const newSnooze = snoozedUntil !== undefined ? snoozedUntil : s.snoozed_until;

    const result = await pool.query(
      `UPDATE schedule_sessions
       SET status = $1, date = $2, time = $3, snoozed_until = $4,
           title = $5, course_id = $6, lesson_id = $7
       WHERE id = $8 AND user_id = $9
       RETURNING *`,
      [newStatus, newDate, newTime, newSnooze, newTitle, newCourse, newLesson, id, userId]
    );

    return success(res, { session: result.rows[0] });
  } catch (err) {
    console.error("updateSession error:", err.message);
    return error(res, "Could not update session.", 500);
  }
}

/* DELETE /schedule/:id */
async function deleteSession(req, res) {
  try {
    const userId = req.user.userId;
    const { id }   = req.params;
    const result = await pool.query(
      "DELETE FROM schedule_sessions WHERE id = $1 AND user_id = $2 RETURNING id",
      [id, userId]
    );
    if (result.rows.length === 0) return error(res, "Session not found.", 404);
    return success(res, { message: "Session deleted." });
  } catch (err) {
    console.error("deleteSession error:", err.message);
    return error(res, "Could not delete session.", 500);
  }
}

/* POST /schedule/mark-missed  — mark overdue pending sessions as missed */
async function markMissed(req, res) {
  try {
    const userId = req.user.userId;
    const now    = new Date();
    const today  = now.toISOString().split("T")[0];
    const timeNow = now.toTimeString().slice(0, 5);

    const result = await pool.query(
      `UPDATE schedule_sessions
       SET status = 'missed'
       WHERE user_id = $1
         AND status  = 'pending'
         AND (date < $2 OR (date = $2 AND time < $3))
         AND (snoozed_until IS NULL OR snoozed_until < NOW())
       RETURNING id`,
      [userId, today, timeNow]
    );

    return success(res, { markedMissed: result.rows.length });
  } catch (err) {
    console.error("markMissed error:", err.message);
    return error(res, "Could not mark missed sessions.", 500);
  }
}

const tutorEngine = require("../services/tutor-engine.service");

/* POST /schedule/smart-generate — auto-create sessions using AI */
async function smartGenerate(req, res) {
  try {
    const userId = req.user.userId;
    const { sessionsPerWeek = 1, weeksAhead = 4 } = req.body;

    // 1. Get enrolled courses
    const coursesResult = await pool.query(
      `SELECT c.id, c.title
       FROM courses c
       JOIN subject_selections ss ON ss.course_id = c.id
       WHERE ss.user_id = $1 AND c.is_published = TRUE
       ORDER BY c.title ASC`,
      [userId]
    );
    const courses = coursesResult.rows;
    
    if (courses.length === 0) {
      return error(res, "No enrolled courses found. Please enroll in subjects first.");
    }

    // 2. Generate AI Schedule
    console.log(`Generating AI schedule for User ${userId}...`);
    const aiSessions = await tutorEngine.generateSmartSchedule({
      courses,
      sessionsPerWeek,
      weeksAhead
    });

    const start = new Date();
    start.setHours(0, 0, 0, 0);

    const createdSessions = [];
    
    // 3. Save AI-suggested sessions to database
    for (const s of aiSessions) {
      const sessionDate = new Date(start);
      sessionDate.setDate(start.getDate() + (s.dayOffset || 0));
      
      const dateStr = sessionDate.toISOString().split("T")[0];
      const timeStr = s.time || "08:00";

      const result = await pool.query(
        `INSERT INTO schedule_sessions (user_id, course_id, title, date, time)
         VALUES ($1, $2, $3, $4, $5)
         ON CONFLICT DO NOTHING
         RETURNING *`,
        [userId, s.courseId || null, s.title || "Study", dateStr, timeStr]
      );
      
      if (result.rows.length > 0) {
        createdSessions.push(result.rows[0]);
      }
    }

    console.log(`AI Schedule generated: ${createdSessions.length} sessions created.`);
    return success(res, { created: createdSessions.length, sessions: createdSessions });
  } catch (err) {
    console.error("smartGenerate error:", err.message);
    return error(res, "AI was unable to generate your schedule. Please try again later.", 500);
  }
}

/* GET /schedule/stats — streak and completion stats */
async function getStats(req, res) {
  try {
    const userId = req.user.userId;
    const today  = new Date().toISOString().split("T")[0];

    const statsResult = await pool.query(
      `SELECT
         COUNT(*) FILTER (WHERE status = 'completed') AS completed,
         COUNT(*) FILTER (WHERE status = 'pending')   AS pending,
         COUNT(*) FILTER (WHERE status = 'missed')    AS missed,
         COUNT(*) AS total
       FROM schedule_sessions
       WHERE user_id = $1
         AND date >= NOW() - INTERVAL '30 days'`,
      [userId]
    );
    const stats = statsResult.rows[0];

    // Calculate streak: consecutive days with at least 1 completed session
    const streakResult = await pool.query(
      `SELECT DISTINCT date FROM schedule_sessions
       WHERE user_id = $1 AND status = 'completed'
       ORDER BY date DESC`,
      [userId]
    );
    let streak = 0;
    const completedDates = streakResult.rows.map(r => r.date.toISOString().split("T")[0]);
    let checkDate = new Date();
    while (true) {
      const dateStr = checkDate.toISOString().split("T")[0];
      if (completedDates.includes(dateStr)) {
        streak++;
        checkDate.setDate(checkDate.getDate() - 1);
      } else {
        break;
      }
    }

    return success(res, {
      completed: parseInt(stats.completed, 10),
      pending:   parseInt(stats.pending, 10),
      missed:    parseInt(stats.missed, 10),
      total:     parseInt(stats.total, 10),
      streak,
    });
  } catch (err) {
    console.error("getStats error:", err.message);
    return error(res, "Could not retrieve stats.", 500);
  }
}

/* DELETE /schedule — clear all sessions for the current user */
async function clearSchedule(req, res) {
  try {
    const userId = req.user.userId;
    await pool.query("DELETE FROM schedule_sessions WHERE user_id = $1", [userId]);
    return success(res, { message: "Schedule cleared successfully." });
  } catch (err) {
    console.error("clearSchedule error:", err.message);
    return error(res, "Could not clear schedule.", 500);
  }
}

module.exports = {
  getSessions, createSession, updateSession, deleteSession,
  markMissed, smartGenerate, getStats, clearSchedule,
};
