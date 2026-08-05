const express = require("express");
const router  = express.Router();
const { getSubtopics, createSubtopic, updateSubtopic, deleteSubtopic } = require("../controllers/subtopics.controller");
const {
  getSubtopicExperiments,
  attachExperiment,
  updateSubtopicExperiment,
  detachExperiment,
} = require("../controllers/experiments.controller");
const { protectRoute, requireAdmin } = require("../middleware/auth.middleware");

router.get("/",       protectRoute, getSubtopics);
router.post("/",      protectRoute, requireAdmin, createSubtopic);
router.put("/:id",    protectRoute, requireAdmin, updateSubtopic);
router.delete("/:id", protectRoute, requireAdmin, deleteSubtopic);

router.get("/:id/experiments",                   protectRoute, getSubtopicExperiments);
router.post("/:id/experiments",                  protectRoute, requireAdmin, attachExperiment);
router.put("/:id/experiments/:experimentId",     protectRoute, requireAdmin, updateSubtopicExperiment);
router.delete("/:id/experiments/:experimentId",  protectRoute, requireAdmin, detachExperiment);

module.exports = router;
