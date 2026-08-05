const pool = require("../models/db");
const { success, error } = require("../utils/response");

/* ─────────────────────────────────────────
   GET /courses?levelId=
   Returns published courses, optionally filtered by level.
───────────────────────────────────────── */
async function getAllCourses(req, res) {
  try {
    const { levelId } = req.query;

    let query;
    let params;

    if (levelId) {
      query = `
        SELECT c.*, l.name AS level_name
        FROM courses c
        JOIN levels l ON l.id = c.level_id
        WHERE c.level_id = $1 AND c.is_published = TRUE
        ORDER BY c.title ASC
      `;
      params = [levelId];
    } else {
      query = `
        SELECT c.*, l.name AS level_name
        FROM courses c
        JOIN levels l ON l.id = c.level_id
        WHERE c.is_published = TRUE
        ORDER BY l.name ASC, c.title ASC
      `;
      params = [];
    }

    const result = await pool.query(query, params);
    return success(res, { courses: result.rows });
  } catch (err) {
    console.error("getAllCourses error:", err.message);
    return error(res, "Could not retrieve courses.", 500);
  }
}

/* ─────────────────────────────────────────
   GET /courses/:id
   Returns a single course (published or admin).
───────────────────────────────────────── */
async function getCourseById(req, res) {
  try {
    const { id } = req.params;

    const result = await pool.query(
      `SELECT c.*, l.name AS level_name
       FROM courses c
       JOIN levels l ON l.id = c.level_id
       WHERE c.id = $1`,
      [id]
    );

    if (result.rows.length === 0) {
      return error(res, "Course not found.", 404);
    }

    const course = result.rows[0];

    // Non-admin users can only see published courses
    const isAdmin = req.user && req.user.role === "admin";
    if (!course.is_published && !isAdmin) {
      return error(res, "Course not found.", 404);
    }

    return success(res, { course });
  } catch (err) {
    console.error("getCourseById error:", err.message);
    return error(res, "Could not retrieve course.", 500);
  }
}

/* ─────────────────────────────────────────
   POST /courses  (admin only)
───────────────────────────────────────── */
async function createCourse(req, res) {
  try {
    const { title, description, levelId } = req.body;

    if (!title || title.trim().length < 2) {
      return error(res, "Course title must be at least 2 characters.");
    }
    if (!levelId) {
      return error(res, "levelId is required.");
    }

    // Verify level exists
    const levelCheck = await pool.query(
      "SELECT id FROM levels WHERE id = $1",
      [levelId]
    );
    if (levelCheck.rows.length === 0) {
      return error(res, "The specified level does not exist.", 404);
    }

    const result = await pool.query(
      `INSERT INTO courses (title, description, level_id, created_by, is_published)
       VALUES ($1, $2, $3, $4, TRUE)
       RETURNING *`,
      [title.trim(), description || null, levelId, req.user.userId]
    );

    return success(res, { course: result.rows[0] }, 201);
  } catch (err) {
    console.error("createCourse error:", err.message);
    return error(res, "Could not create course.", 500);
  }
}

/* ─────────────────────────────────────────
   PUT /courses/:id  (admin only)
───────────────────────────────────────── */
async function updateCourse(req, res) {
  try {
    const { id } = req.params;
    const { title, description, levelId } = req.body;

    const existing = await pool.query(
      "SELECT * FROM courses WHERE id = $1",
      [id]
    );
    if (existing.rows.length === 0) {
      return error(res, "Course not found.", 404);
    }

    const course = existing.rows[0];

    const newTitle      = title       ? title.trim()   : course.title;
    const newDesc       = description !== undefined     ? description : course.description;
    const newLevelId    = levelId     || course.level_id;

    // Verify new level exists if changed
    if (levelId && levelId !== course.level_id) {
      const levelCheck = await pool.query(
        "SELECT id FROM levels WHERE id = $1",
        [levelId]
      );
      if (levelCheck.rows.length === 0) {
        return error(res, "The specified level does not exist.", 404);
      }
    }

    const result = await pool.query(
      `UPDATE courses
       SET title = $1, description = $2, level_id = $3
       WHERE id = $4
       RETURNING *`,
      [newTitle, newDesc, newLevelId, id]
    );

    return success(res, { course: result.rows[0] });
  } catch (err) {
    console.error("updateCourse error:", err.message);
    return error(res, "Could not update course.", 500);
  }
}

/* ─────────────────────────────────────────
   DELETE /courses/:id  (admin only)
───────────────────────────────────────── */
async function deleteCourse(req, res) {
  try {
    const { id } = req.params;

    const result = await pool.query(
      "DELETE FROM courses WHERE id = $1 RETURNING id",
      [id]
    );

    if (result.rows.length === 0) {
      return error(res, "Course not found.", 404);
    }

    return success(res, { message: "Course deleted successfully." });
  } catch (err) {
    console.error("deleteCourse error:", err.message);
    return error(res, "Could not delete course.", 500);
  }
}

/* ─────────────────────────────────────────
   PATCH /courses/:id/publish  (admin only)
   Toggles the published state of a course.
───────────────────────────────────────── */
async function publishCourse(req, res) {
  try {
    const { id } = req.params;
    const { isPublished } = req.body;

    if (typeof isPublished !== "boolean") {
      return error(res, "isPublished (boolean) is required.");
    }

    const result = await pool.query(
      "UPDATE courses SET is_published = $1 WHERE id = $2 RETURNING *",
      [isPublished, id]
    );

    if (result.rows.length === 0) {
      return error(res, "Course not found.", 404);
    }

    return success(res, { course: result.rows[0] });
  } catch (err) {
    console.error("publishCourse error:", err.message);
    return error(res, "Could not update course publish state.", 500);
  }
}

/* ─────────────────────────────────────────
   POST /courses/:id/select  (student)
   Selects or deselects a course for the authenticated user.
───────────────────────────────────────── */
async function selectCourse(req, res) {
  try {
    const { id: courseId } = req.params;
    const userId = req.user.userId;
    const requestedSelected = req.body?.selected;

    // Verify course exists and is published
    const courseCheck = await pool.query(
      "SELECT id, level_id FROM courses WHERE id = $1 AND is_published = TRUE",
      [courseId]
    );
    if (courseCheck.rows.length === 0) {
      return error(res, "Course not found.", 404);
    }

    const levelId = courseCheck.rows[0].level_id;

    // Ensure user is enrolled in the course's level
    const enrollment = await pool.query(
      "SELECT id FROM enrollments WHERE user_id = $1 AND level_id = $2",
      [userId, levelId]
    );
    if (enrollment.rows.length === 0) {
      await pool.query(
        "INSERT INTO enrollments (user_id, level_id) VALUES ($1, $2)",
        [userId, levelId]
      );
    }

    // Toggle when no explicit state is provided. When `selected` is passed,
    // treat the endpoint as idempotent so onboarding and dashboards can
    // safely re-submit the intended enrollment state.
    const existing = await pool.query(
      "SELECT id FROM subject_selections WHERE user_id = $1 AND course_id = $2",
      [userId, courseId]
    );
    const isSelected = existing.rows.length > 0;

    if (typeof requestedSelected === "boolean") {
      if (requestedSelected && isSelected) {
        return success(res, { message: "Course already selected.", selected: true });
      }

      if (!requestedSelected && !isSelected) {
        return success(res, { message: "Course already deselected.", selected: false });
      }

      if (!requestedSelected) {
        await pool.query(
          "DELETE FROM subject_selections WHERE user_id = $1 AND course_id = $2",
          [userId, courseId]
        );
        return success(res, { message: "Course deselected.", selected: false });
      }
    }

    if (isSelected) {
      await pool.query(
        "DELETE FROM subject_selections WHERE user_id = $1 AND course_id = $2",
        [userId, courseId]
      );
      return success(res, { message: "Course deselected.", selected: false });
    }

    const result = await pool.query(
      "INSERT INTO subject_selections (user_id, course_id) VALUES ($1, $2) RETURNING *",
      [userId, courseId]
    );

    return success(res, { selection: result.rows[0], selected: true }, 201);
  } catch (err) {
    console.error("selectCourse error:", err.message);
    return error(res, "Could not update course selection.", 500);
  }
}

module.exports = {
  getAllCourses,
  getCourseById,
  createCourse,
  updateCourse,
  deleteCourse,
  publishCourse,
  selectCourse,
};
