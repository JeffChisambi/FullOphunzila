const pool = require("../models/db");

/** Score required to pass a lesson quiz and unlock the next lesson. */
const PASS_THRESHOLD = 80;

/* ─────────────────────────────────────────────────────────────────────────────
   Internal helpers
───────────────────────────────────────────────────────────────────────────── */

/**
 * Fetch the lesson immediately after `lessonId` in the same course,
 * ordered by lesson_order (ASC). Returns null if no further lesson exists.
 */
async function findNextLesson(courseId, currentLessonOrder) {
  const result = await pool.query(
    `SELECT * FROM lessons
     WHERE course_id = $1 AND lesson_order > $2
     ORDER BY lesson_order ASC
     LIMIT 1`,
    [courseId, currentLessonOrder]
  );
  return result.rows[0] || null;
}

/**
 * Fetch the first lesson of a course by lesson_order.
 * Returns null when a course has no lessons yet.
 */
async function findFirstLesson(courseId) {
  const result = await pool.query(
    `SELECT * FROM lessons
     WHERE course_id = $1
     ORDER BY lesson_order ASC
     LIMIT 1`,
    [courseId]
  );
  return result.rows[0] || null;
}

/**
 * Retrieve (or lazily create) a progress record for a student in a course.
 * On first access the current_lesson_id is set to the very first lesson.
 */
async function getOrInitProgress(userId, courseId) {
  // Try to load an existing record
  const existing = await pool.query(
    "SELECT * FROM progress WHERE user_id = $1 AND course_id = $2",
    [userId, courseId]
  );
  if (existing.rows.length > 0) return existing.rows[0];

  // First visit — set starting lesson to the first in the course
  const firstLesson = await findFirstLesson(courseId);

  const inserted = await pool.query(
    `INSERT INTO progress (user_id, course_id, current_lesson_id, completed_lessons)
     VALUES ($1, $2, $3, '[]')
     ON CONFLICT (user_id, course_id) DO NOTHING
     RETURNING *`,
    [userId, courseId, firstLesson ? firstLesson.id : null]
  );

  // Handle the rare race-condition where another request inserted first
  if (inserted.rows.length === 0) {
    const retry = await pool.query(
      "SELECT * FROM progress WHERE user_id = $1 AND course_id = $2",
      [userId, courseId]
    );
    return retry.rows[0];
  }
  return inserted.rows[0];
}

/* ─────────────────────────────────────────────────────────────────────────────
   Public service methods
───────────────────────────────────────────────────────────────────────────── */

/**
 * submitAttempt
 *
 * Records a quiz attempt for a lesson. If the student passes (score ≥ 80):
 *   1. Mark completed_lessons for this course
 *   2. Advance current_lesson_id to the next lesson in sequence
 *
 * Multiple attempts are always stored — only the latest passing attempt
 * triggers a progress update (idempotent: re-passing an already-completed
 * lesson never regresses the current position).
 *
 * @param {string} userId
 * @param {string} lessonId
 * @param {number} score — 0..100
 * @returns {{ attempt, progress, nextLesson, passed, alreadyCompleted }}
 */
async function submitAttempt(userId, lessonId, score) {
  const passed = score >= PASS_THRESHOLD;

  // 1. Persist the attempt regardless of pass/fail
  const attemptResult = await pool.query(
    `INSERT INTO attempts (user_id, lesson_id, score, passed)
     VALUES ($1, $2, $3, $4)
     RETURNING *`,
    [userId, lessonId, score, passed]
  );
  const attempt = attemptResult.rows[0];

  // 2. Get lesson details needed to update progress
  const lessonResult = await pool.query(
    "SELECT * FROM lessons WHERE id = $1",
    [lessonId]
  );
  const lesson = lessonResult.rows[0];

  // 3. Ensure a progress row exists for this course
  const progressRec = await getOrInitProgress(userId, lesson.course_id);

  // 4. Check if this lesson was already marked complete (no regression needed)
  const completedLessons = progressRec.completed_lessons || [];
  const alreadyCompleted = completedLessons.includes(lessonId);

  let nextLesson = null;
  let updatedProgress = progressRec;

  if (passed && !alreadyCompleted) {
    // Add this lesson to completedLessons
    const newCompleted = [...completedLessons, lessonId];

    // Find the next lesson in sequence
    nextLesson = await findNextLesson(lesson.course_id, lesson.lesson_order);

    // Advance current_lesson_id to the next lesson (null means course complete)
    const updated = await pool.query(
      `UPDATE progress
       SET completed_lessons = $1,
           current_lesson_id = $2,
           last_updated = NOW()
       WHERE user_id = $3 AND course_id = $4
       RETURNING *`,
      [JSON.stringify(newCompleted), nextLesson ? nextLesson.id : null, userId, lesson.course_id]
    );
    updatedProgress = updated.rows[0];
  } else if (passed && alreadyCompleted) {
    // Student re-passed an already-completed lesson — look up the live next lesson
    nextLesson = await findNextLesson(lesson.course_id, lesson.lesson_order);
  }

  return { attempt, progress: updatedProgress, nextLesson, passed, alreadyCompleted };
}

/**
 * getUserProgress
 *
 * Returns a student's full progress snapshot for a given course:
 *   - currentLesson  — the lesson they should be working on now
 *   - nextLesson     — the one after current (null if course complete)
 *   - completedLessons — array of lesson IDs already passed
 *   - stats          — attempt counts and highest score for the course
 *
 * @param {string} userId
 * @param {string} courseId
 */
async function getUserProgress(userId, courseId) {
  // Get or initialise the progress record
  const progressRec = await getOrInitProgress(userId, courseId);

  // Fetch current lesson details
  let currentLesson = null;
  let nextLesson    = null;

  if (progressRec.current_lesson_id) {
    const cur = await pool.query(
      "SELECT * FROM lessons WHERE id = $1",
      [progressRec.current_lesson_id]
    );
    currentLesson = cur.rows[0] || null;

    if (currentLesson) {
      nextLesson = await findNextLesson(courseId, currentLesson.lesson_order);
    }
  }

  // Aggregate attempt stats for this course (across all its lessons)
  const [statsResult, totalLessonsResult] = await Promise.all([
    pool.query(
      `SELECT COUNT(*)             AS total_attempts,
              COUNT(*) FILTER (WHERE a.passed = TRUE) AS passed_attempts,
              COALESCE(MAX(a.score), 0) AS highest_score,
              COALESCE(AVG(a.score), 0) AS avg_score
       FROM attempts a
       JOIN lessons  l ON l.id = a.lesson_id
       WHERE a.user_id = $1 AND l.course_id = $2`,
      [userId, courseId]
    ),
    pool.query(
      "SELECT COUNT(*) AS total FROM lessons WHERE course_id = $1",
      [courseId]
    ),
  ]);
  const stats = statsResult.rows[0];
  const totalLessons = parseInt(totalLessonsResult.rows[0].total, 10);

  return {
    progress: progressRec,
    currentLesson,
    nextLesson,
    completedLessons: progressRec.completed_lessons || [],
    courseComplete: progressRec.current_lesson_id === null &&
                   (progressRec.completed_lessons || []).length > 0,
    totalLessons,
    stats: {
      totalAttempts:  parseInt(stats.total_attempts, 10),
      passedAttempts: parseInt(stats.passed_attempts, 10),
      highestScore:   parseInt(stats.highest_score, 10),
      avgScore:       Math.round(parseFloat(stats.avg_score)),
    },
  };
}

/**
 * getNextLesson
 *
 * Determines what lesson a student can access after the given lessonId.
 * Enforces the unlock rule: the student must have at least one passing
 * attempt on `lessonId` before the next lesson is returned.
 *
 * @param {string} userId
 * @param {string} lessonId
 * @returns {{ unlocked: boolean, nextLesson, message }}
 */
async function getNextLesson(userId, lessonId) {
  // Load lesson metadata
  const lessonResult = await pool.query(
    "SELECT * FROM lessons WHERE id = $1",
    [lessonId]
  );
  if (lessonResult.rows.length === 0) return null;
  const lesson = lessonResult.rows[0];

  // Check whether the student has a passing attempt for this lesson
  const passCheck = await pool.query(
    `SELECT id FROM attempts
     WHERE user_id = $1 AND lesson_id = $2 AND passed = TRUE
     LIMIT 1`,
    [userId, lessonId]
  );
  const hasPassed = passCheck.rows.length > 0;

  if (!hasPassed) {
    return {
      unlocked: false,
      nextLesson: null,
      message: `You need a score of ${PASS_THRESHOLD}% or higher to unlock the next lesson.`,
    };
  }

  const nextLesson = await findNextLesson(lesson.course_id, lesson.lesson_order);

  if (!nextLesson) {
    return {
      unlocked: true,
      nextLesson: null,
      message: "Congratulations! You have completed all lessons in this course.",
    };
  }

  return {
    unlocked: true,
    nextLesson,
    message: "Next lesson unlocked.",
  };
}

/**
 * getStudentProgressForAdmin
 *
 * Returns full progress across all courses for a given student (admin view).
 *
 * @param {string} studentId
 */
async function getStudentProgressForAdmin(studentId) {
  const progressRows = await pool.query(
    `SELECT p.*,
            c.title AS course_title,
            l.name  AS level_name,
            l2.title AS current_lesson_title
     FROM progress p
     JOIN courses c  ON c.id = p.course_id
     JOIN levels  l  ON l.id = c.level_id
     LEFT JOIN lessons l2 ON l2.id = p.current_lesson_id
     WHERE p.user_id = $1
     ORDER BY p.last_updated DESC`,
    [studentId]
  );

  const attemptRows = await pool.query(
    `SELECT a.*, l.title AS lesson_title, l.course_id
     FROM attempts a
     JOIN lessons l ON l.id = a.lesson_id
     WHERE a.user_id = $1
     ORDER BY a.completed_at DESC`,
    [studentId]
  );

  return {
    progressRecords: progressRows.rows,
    attempts: attemptRows.rows,
  };
}

module.exports = {
  PASS_THRESHOLD,
  submitAttempt,
  getUserProgress,
  getNextLesson,
  getStudentProgressForAdmin,
};
