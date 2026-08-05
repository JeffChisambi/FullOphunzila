const express  = require("express");
const router   = express.Router();
const { getAllLevels, getLevelById, createLevel, updateLevel, deleteLevel } = require("../controllers/levels.controller");
const { enrollInLevel } = require("../controllers/enrollment.controller");
const { protectRoute, requireAdmin } = require("../middleware/auth.middleware");

router.get("/",    getAllLevels);
router.get("/:id", getLevelById);

router.post("/",    protectRoute, requireAdmin, createLevel);
router.put("/:id",  protectRoute, requireAdmin, updateLevel);
router.delete("/:id", protectRoute, requireAdmin, deleteLevel);

router.post("/:id/enroll", protectRoute, enrollInLevel);

module.exports = router;
