const { success, error } = require("../utils/response");
const progressService    = require("../services/progress.service");

/* ─────────────────────────────────────────
   POST /lessons/:id/attempts
   Submit a quiz score for a lesson.
   Body: { score: 0-100 }
   (When the quiz module is implemented, `score`
    will be calculated server-side from `answers`.)
───────────────────────────────────────── */
async function submitAttempt(req, res) {
  try {
    const { id: lessonId } = req.params;
    const userId = req.user.userId;
    const { score } = req.body;

    // Validate score
    if (score === undefined || score === null) {
      return error(res, "score (0–100) is required.");
    }
    const numericScore = parseInt(score, 10);
    if (isNaN(numericScore) || numericScore < 0 || numericScore > 100) {
      return error(res, "score must be an integer between 0 and 100.");
    }

    const result = await progressService.submitAttempt(userId, lessonId, numericScore);

    return success(
      res,
      {
        attempt:          result.attempt,
        passed:           result.passed,
        score:            numericScore,
        passThreshold:    progressService.PASS_THRESHOLD,
        alreadyCompleted: result.alreadyCompleted,
        progress:         result.progress,
        nextLesson:       result.nextLesson,
        message: result.passed
          ? result.alreadyCompleted
            ? "You have already passed this lesson."
            : "Lesson passed! Next lesson unlocked."
          : `Score too low. You need at least ${progressService.PASS_THRESHOLD}% to pass.`,
      },
      201
    );
  } catch (err) {
    console.error("submitAttempt error:", err.message);
    return error(res, "Could not record attempt.", 500);
  }
}

/* ─────────────────────────────────────────
   GET /lessons/:id/next
   Returns the next lesson the student can
   access based on their progress.
───────────────────────────────────────── */
async function getNextLesson(req, res) {
  try {
    const { id: lessonId } = req.params;
    const userId = req.user.userId;

    const result = await progressService.getNextLesson(userId, lessonId);

    if (!result) {
      return error(res, "Lesson not found.", 404);
    }

    const statusCode = result.unlocked ? 200 : 403;
    return res.status(statusCode).json({
      success: result.unlocked,
      data: {
        unlocked:   result.unlocked,
        nextLesson: result.nextLesson,
        message:    result.message,
      },
    });
  } catch (err) {
    console.error("getNextLesson error:", err.message);
    return error(res, "Could not determine next lesson.", 500);
  }
}

/* ─────────────────────────────────────────
   GET /users/me/progress?courseId=
   Returns the authenticated student's
   full progress snapshot for a course.
───────────────────────────────────────── */
async function getMyProgress(req, res) {
  try {
    const userId   = req.user.userId;
    const { courseId } = req.query;

    if (!courseId) {
      return error(res, "courseId query parameter is required.");
    }

    const data = await progressService.getUserProgress(userId, courseId);

    return success(res, {
      currentLesson:    data.currentLesson,
      nextLesson:       data.nextLesson,
      completedLessons: data.completedLessons,
      courseComplete:   data.courseComplete,
      totalLessons:     data.totalLessons,
      stats:            data.stats,
      progress:         data.progress,
    });
  } catch (err) {
    console.error("getMyProgress error:", err.message);
    return error(res, "Could not retrieve progress.", 500);
  }
}

/* ─────────────────────────────────────────
   GET /users/:id/progress  (admin only)
   Returns full progress + all attempts
   for a specific student.
───────────────────────────────────────── */
async function getStudentProgress(req, res) {
  try {
    const { id: studentId } = req.params;

    const data = await progressService.getStudentProgressForAdmin(studentId);

    return success(res, {
      progressRecords: data.progressRecords,
      attempts:        data.attempts,
    });
  } catch (err) {
    console.error("getStudentProgress error:", err.message);
    return error(res, "Could not retrieve student progress.", 500);
  }
}

module.exports = { submitAttempt, getNextLesson, getMyProgress, getStudentProgress };
