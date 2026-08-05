const pool = require("../models/db");
const { success, error } = require("../utils/response");

/* ─────────────────────────────────────────
   Helper — fetch all content for a lesson
   and reshape into { video, reading, audio }
───────────────────────────────────────── */
async function fetchContentMap(lessonId) {
  const result = await pool.query(
    "SELECT * FROM lesson_content WHERE lesson_id = $1",
    [lessonId]
  );
  const map = { video: null, reading: null, audio: null };
  for (const row of result.rows) {
    map[row.type] = row;
  }
  return map;
}

/* ─────────────────────────────────────────
   GET /courses/:id/lessons
   Returns all lessons for a course in order.
───────────────────────────────────────── */
async function getLessonsByCourse(req, res) {
  try {
    const { id: courseId } = req.params;

    // Verify course exists (and is published for non-admins)
    const isAdmin = req.user && req.user.role === "admin";
    const courseCheck = await pool.query(
      "SELECT id, is_published FROM courses WHERE id = $1",
      [courseId]
    );
    if (courseCheck.rows.length === 0) {
      return error(res, "Course not found.", 404);
    }
    if (!courseCheck.rows[0].is_published && !isAdmin) {
      return error(res, "Course not found.", 404);
    }

    const result = await pool.query(
      `SELECT * FROM lessons
       WHERE course_id = $1
       ORDER BY lesson_order ASC, created_at ASC`,
      [courseId]
    );

    return success(res, { lessons: result.rows });
  } catch (err) {
    console.error("getLessonsByCourse error:", err.message);
    return error(res, "Could not retrieve lessons.", 500);
  }
}

/* ─────────────────────────────────────────
   GET /lessons/:id
   Returns lesson details + all content modes.
───────────────────────────────────────── */
async function getLessonById(req, res) {
  try {
    const { id } = req.params;

    const result = await pool.query(
      `SELECT l.*, c.title AS course_title, c.is_published,
              lv.name AS level_name
       FROM lessons l
       JOIN courses c ON c.id = l.course_id
       JOIN levels  lv ON lv.id = c.level_id
       WHERE l.id = $1`,
      [id]
    );

    if (result.rows.length === 0) {
      return error(res, "Lesson not found.", 404);
    }

    const lesson = result.rows[0];
    const isAdmin = req.user && req.user.role === "admin";

    if (!lesson.is_published && !isAdmin) {
      return error(res, "Lesson not found.", 404);
    }

    const content = await fetchContentMap(id);

    // Remove internal field before sending
    const { is_published, ...lessonData } = lesson;

    return success(res, { lesson: lessonData, content });
  } catch (err) {
    console.error("getLessonById error:", err.message);
    return error(res, "Could not retrieve lesson.", 500);
  }
}

/* ─────────────────────────────────────────
   POST /courses/:id/lessons  (admin only)
───────────────────────────────────────── */
async function createLesson(req, res) {
  try {
    const { id: courseId } = req.params;
    const { title, description, order } = req.body;

    if (!title || title.trim().length < 2) {
      return error(res, "Lesson title must be at least 2 characters.");
    }

    // Verify course exists
    const courseCheck = await pool.query(
      "SELECT id FROM courses WHERE id = $1",
      [courseId]
    );
    if (courseCheck.rows.length === 0) {
      return error(res, "Course not found.", 404);
    }

    // Auto-assign next order if not provided
    let lessonOrder = parseInt(order, 10);
    if (isNaN(lessonOrder)) {
      const maxOrder = await pool.query(
        "SELECT COALESCE(MAX(lesson_order), 0) AS max_order FROM lessons WHERE course_id = $1",
        [courseId]
      );
      lessonOrder = parseInt(maxOrder.rows[0].max_order, 10) + 1;
    }

    const result = await pool.query(
      `INSERT INTO lessons (title, description, course_id, lesson_order)
       VALUES ($1, $2, $3, $4)
       RETURNING *`,
      [title.trim(), description || null, courseId, lessonOrder]
    );

    return success(res, { lesson: result.rows[0] }, 201);
  } catch (err) {
    console.error("createLesson error:", err.message);
    return error(res, "Could not create lesson.", 500);
  }
}

/* ─────────────────────────────────────────
   PUT /lessons/:id  (admin only)
───────────────────────────────────────── */
async function updateLesson(req, res) {
  try {
    const { id } = req.params;
    const { title, description, order } = req.body;

    const existing = await pool.query(
      "SELECT * FROM lessons WHERE id = $1",
      [id]
    );
    if (existing.rows.length === 0) {
      return error(res, "Lesson not found.", 404);
    }

    const lesson       = existing.rows[0];
    const newTitle     = title       ? title.trim()         : lesson.title;
    const newDesc      = description !== undefined           ? description : lesson.description;
    const newOrder     = order !== undefined && !isNaN(parseInt(order, 10))
                         ? parseInt(order, 10)
                         : lesson.lesson_order;

    const result = await pool.query(
      `UPDATE lessons
       SET title = $1, description = $2, lesson_order = $3
       WHERE id = $4
       RETURNING *`,
      [newTitle, newDesc, newOrder, id]
    );

    return success(res, { lesson: result.rows[0] });
  } catch (err) {
    console.error("updateLesson error:", err.message);
    return error(res, "Could not update lesson.", 500);
  }
}

/* ─────────────────────────────────────────
   DELETE /lessons/:id  (admin only)
───────────────────────────────────────── */
async function deleteLesson(req, res) {
  try {
    const { id } = req.params;

    const result = await pool.query(
      "DELETE FROM lessons WHERE id = $1 RETURNING id",
      [id]
    );

    if (result.rows.length === 0) {
      return error(res, "Lesson not found.", 404);
    }

    return success(res, { message: "Lesson deleted successfully." });
  } catch (err) {
    console.error("deleteLesson error:", err.message);
    return error(res, "Could not delete lesson.", 500);
  }
}

/* ─────────────────────────────────────────
   POST /lessons/:id/content  (admin only)
   Creates or replaces content for a given type.
───────────────────────────────────────── */
async function addLessonContent(req, res) {
  try {
    const { id: lessonId } = req.params;
    const { type, contentUrl, textContent } = req.body;

    const VALID_TYPES = ["video", "reading", "audio"];
    if (!type || !VALID_TYPES.includes(type)) {
      return error(res, `type must be one of: ${VALID_TYPES.join(", ")}.`);
    }

    // Validate fields per type
    if ((type === "video" || type === "audio") && !contentUrl) {
      return error(res, `contentUrl is required for type "${type}".`);
    }
    if (type === "reading" && !textContent) {
      return error(res, "textContent is required for type \"reading\".");
    }

    // Verify lesson exists
    const lessonCheck = await pool.query(
      "SELECT id FROM lessons WHERE id = $1",
      [lessonId]
    );
    if (lessonCheck.rows.length === 0) {
      return error(res, "Lesson not found.", 404);
    }

    // Upsert — replace if same type already exists
    const result = await pool.query(
      `INSERT INTO lesson_content (lesson_id, type, content_url, text_content)
       VALUES ($1, $2, $3, $4)
       ON CONFLICT (lesson_id, type)
       DO UPDATE SET content_url = EXCLUDED.content_url,
                     text_content = EXCLUDED.text_content
       RETURNING *`,
      [lessonId, type, contentUrl || null, textContent || null]
    );

    return success(res, { content: result.rows[0] }, 201);
  } catch (err) {
    console.error("addLessonContent error:", err.message);
    return error(res, "Could not save lesson content.", 500);
  }
}

/* ─────────────────────────────────────────
   GET /lessons/:id/content
   Returns all content modes for a lesson.
───────────────────────────────────────── */
async function getLessonContent(req, res) {
  try {
    const { id: lessonId } = req.params;

    const lessonCheck = await pool.query(
      "SELECT id FROM lessons WHERE id = $1",
      [lessonId]
    );
    if (lessonCheck.rows.length === 0) {
      return error(res, "Lesson not found.", 404);
    }

    const content = await fetchContentMap(lessonId);
    return success(res, { content });
  } catch (err) {
    console.error("getLessonContent error:", err.message);
    return error(res, "Could not retrieve lesson content.", 500);
  }
}

/* ─────────────────────────────────────────
   GET /lessons/:id/context
   Returns structured data for the AI Tutor.
───────────────────────────────────────── */
async function getLessonContext(req, res) {
  try {
    const { id } = req.params;

    const result = await pool.query(
      `SELECT l.id, l.title, l.description, l.lesson_order,
              c.id AS course_id, c.title AS course_title,
              lv.id AS level_id, lv.name AS level_name
       FROM lessons l
       JOIN courses c  ON c.id = l.course_id
       JOIN levels  lv ON lv.id = c.level_id
       WHERE l.id = $1`,
      [id]
    );

    if (result.rows.length === 0) {
      return error(res, "Lesson not found.", 404);
    }

    const meta    = result.rows[0];
    const content = await fetchContentMap(id);

    // Extract the primary text for AI consumption
    const textContent = content.reading ? content.reading.text_content : null;

    // Build a short summary from description or first 300 chars of reading text
    const summary =
      meta.description ||
      (textContent ? textContent.slice(0, 300).trim() + (textContent.length > 300 ? "…" : "") : null) ||
      null;

    return success(res, {
      lessonId:    meta.id,
      title:       meta.title,
      description: meta.description,
      summary,
      textContent,
      metadata: {
        lessonOrder: meta.lesson_order,
        courseId:    meta.course_id,
        courseTitle: meta.course_title,
        levelId:     meta.level_id,
        levelName:   meta.level_name,
        hasVideo:    content.video   !== null,
        hasReading:  content.reading !== null,
        hasAudio:    content.audio   !== null,
      },
    });
  } catch (err) {
    console.error("getLessonContext error:", err.message);
    return error(res, "Could not retrieve lesson context.", 500);
  }
}

module.exports = {
  getLessonsByCourse,
  getLessonById,
  createLesson,
  updateLesson,
  deleteLesson,
  addLessonContent,
  getLessonContent,
  getLessonContext,
};
