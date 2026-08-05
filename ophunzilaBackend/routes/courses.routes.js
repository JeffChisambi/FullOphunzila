const express = require("express");
const router  = express.Router();
const {
  getAllCourses,
  getCourseById,
  createCourse,
  updateCourse,
  deleteCourse,
  publishCourse,
  selectCourse,
} = require("../controllers/courses.controller");
const { getLessonsByCourse, createLesson } = require("../controllers/lessons.controller");
const { protectRoute, requireAdmin } = require("../middleware/auth.middleware");

// Public (published courses only; getCourseById also checks internally)
router.get("/",    getAllCourses);
router.get("/:id", protectRoute, getCourseById);

// Admin only
router.post("/",               protectRoute, requireAdmin, createCourse);
router.put("/:id",             protectRoute, requireAdmin, updateCourse);
router.delete("/:id",          protectRoute, requireAdmin, deleteCourse);
router.patch("/:id/publish",   protectRoute, requireAdmin, publishCourse);

// Student — select / deselect a course
router.post("/:id/select", protectRoute, selectCourse);

// Lessons nested under a course
router.get("/:id/lessons",  protectRoute, getLessonsByCourse);
router.post("/:id/lessons", protectRoute, requireAdmin, createLesson);

module.exports = router;
