const express = require("express");
const router  = express.Router();
const {
  getLessonById,
  updateLesson,
  deleteLesson,
  addLessonContent,
  getLessonContent,
  getLessonContext,
} = require("../controllers/lessons.controller");
const { submitAttempt, getNextLesson } = require("../controllers/progress.controller");
const { protectRoute, requireAdmin } = require("../middleware/auth.middleware");

// Any authenticated user
router.get("/:id",         protectRoute, getLessonById);
router.get("/:id/content", protectRoute, getLessonContent);
router.get("/:id/context", protectRoute, getLessonContext);
router.get("/:id/next",    protectRoute, getNextLesson);

// Student — submit a quiz attempt for a lesson
router.post("/:id/attempts", protectRoute, submitAttempt);

// Admin only
router.put("/:id",          protectRoute, requireAdmin, updateLesson);
router.delete("/:id",       protectRoute, requireAdmin, deleteLesson);
router.post("/:id/content", protectRoute, requireAdmin, addLessonContent);

module.exports = router;
