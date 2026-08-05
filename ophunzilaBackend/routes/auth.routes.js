const express = require("express");
const router  = express.Router();
const { register, login, logout } = require("../controllers/auth.controller");
const { protectRoute } = require("../middleware/auth.middleware");

// Public routes
router.post("/register", register);
router.post("/login",    login);

// Protected — client just clears its token, server acknowledges
router.post("/logout", protectRoute, logout);

module.exports = router;
