const express = require("express");
const router  = express.Router();
const {
  getSessions, createSession, updateSession, deleteSession,
  markMissed, smartGenerate, getStats, clearSchedule,
} = require("../controllers/schedule.controller");
const { protectRoute } = require("../middleware/auth.middleware");

router.get("/",                protectRoute, getSessions);
router.get("/stats",           protectRoute, getStats);
router.post("/",               protectRoute, createSession);
router.post("/mark-missed",    protectRoute, markMissed);
router.post("/smart-generate", protectRoute, smartGenerate);
router.put("/:id",             protectRoute, updateSession);
router.delete("/clear-all",      protectRoute, clearSchedule);
router.delete("/:id",            protectRoute, deleteSession);

module.exports = router;
