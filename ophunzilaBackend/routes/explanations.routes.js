const express = require("express");
const router  = express.Router();
const {
  getExplanations, createExplanation, updateExplanation,
  deleteExplanation, getLessonStructure,
} = require("../controllers/explanations.controller");
const { protectRoute, requireAdmin } = require("../middleware/auth.middleware");

router.get("/lesson/:lessonId/structure", protectRoute, getLessonStructure);
router.get("/",       protectRoute, getExplanations);
router.post("/",      protectRoute, requireAdmin, createExplanation);
router.put("/:id",    protectRoute, requireAdmin, updateExplanation);
router.delete("/:id", protectRoute, requireAdmin, deleteExplanation);

module.exports = router;
