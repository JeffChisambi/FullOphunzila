const express = require("express");
const router  = express.Router();
const { getQuizByLesson, getAllQuizzes, createOrUpdateQuiz, addQuestion, deleteQuestion, eliteQuizBuild } = require("../controllers/quizzes.controller");
const { protectRoute, requireAdmin } = require("../middleware/auth.middleware");

router.get("/all",                         protectRoute, getAllQuizzes);
router.get("/:lessonId",                   protectRoute, getQuizByLesson);
router.post("/:lessonId/elite-build",      protectRoute, requireAdmin, eliteQuizBuild);
router.post("/",                           protectRoute, requireAdmin, createOrUpdateQuiz);
router.post("/:quizId/questions",          protectRoute, requireAdmin, addQuestion);
router.delete("/questions/:questionId",    protectRoute, requireAdmin, deleteQuestion);

module.exports = router;
