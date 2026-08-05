const express = require("express");
const router  = express.Router();
const { 
  getMe, getAllUsers, getMyLevel, getMyCourses, getMyAttempts, 
  updateMyProfile, updateNotificationPrefs, updateAppPrefs,
  changePassword, getSessions, revokeSession,
  getStudyStats, uploadAvatar, getMyNotifications 
} = require("../controllers/user.controller");
const { getMyProgress, getStudentProgress } = require("../controllers/progress.controller");
const { protectRoute, requireAdmin } = require("../middleware/auth.middleware");

// Protected — any authenticated user
router.get("/me",           protectRoute, getMe);
router.get("/me/level",     protectRoute, getMyLevel);
router.get("/me/courses",   protectRoute, getMyCourses);
router.get("/me/progress",  protectRoute, getMyProgress);
router.get("/me/attempts",     protectRoute, getMyAttempts);
router.get("/me/study-stats",      protectRoute, getStudyStats);
router.get("/me/notifications",    protectRoute, getMyNotifications);
router.post("/me/avatar",          protectRoute, uploadAvatar);
router.patch("/me",                        protectRoute, updateMyProfile);
router.patch("/me/notification-prefs",     protectRoute, updateNotificationPrefs);
router.patch("/me/app-prefs",              protectRoute, updateAppPrefs);
router.post("/me/change-password",         protectRoute, changePassword);
router.get("/me/sessions",                 protectRoute, getSessions);
router.delete("/me/sessions/:id",          protectRoute, revokeSession);

// Protected — admins only
router.get("/",             protectRoute, requireAdmin, getAllUsers);
router.get("/:id/progress", protectRoute, requireAdmin, getStudentProgress);

module.exports = router;
