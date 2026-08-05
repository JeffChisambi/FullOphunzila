const express = require("express");
const router = express.Router();
const { protectRoute } = require("../middleware/auth.middleware");
const { chatWithTutor, speak } = require("../controllers/ai-tutor.controller");

router.post("/chat", protectRoute, chatWithTutor);
router.post("/speak", protectRoute, speak);

module.exports = router;
