const express = require("express");
const router  = express.Router();
const { getTopics, createTopic, updateTopic, deleteTopic } = require("../controllers/topics.controller");
const { protectRoute, requireAdmin } = require("../middleware/auth.middleware");

router.get("/",     protectRoute, getTopics);
router.post("/",    protectRoute, requireAdmin, createTopic);
router.put("/:id",  protectRoute, requireAdmin, updateTopic);
router.delete("/:id", protectRoute, requireAdmin, deleteTopic);

module.exports = router;
