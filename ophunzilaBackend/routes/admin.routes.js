const express = require("express");
const router  = express.Router();
const {
  getStats, getAllCoursesAdmin, getStudents, getStudentById,
  getPayments, verifyPayment, getNotifications, createNotification,
  softDeleteUser, restoreUser, saveExperimentLayout
} = require("../controllers/admin.controller");
const { eliteBuild, previewSubtopic, refineBlock } = require("../controllers/elite-builder.controller");
const { protectRoute, requireAdmin } = require("../middleware/auth.middleware");

const guard = [protectRoute, requireAdmin];

router.get("/stats",               ...guard, getStats);
router.get("/courses",             ...guard, getAllCoursesAdmin);
router.get("/students",            ...guard, getStudents);
router.get("/students/:id",        ...guard, getStudentById);
router.delete("/users/:id",        ...guard, softDeleteUser);
router.post("/users/:id/restore",  ...guard, restoreUser);
router.get("/payments",            ...guard, getPayments);
router.put("/payments/:id/verify", ...guard, verifyPayment);
router.get("/notifications",             ...guard, getNotifications);
router.post("/notifications",            ...guard, createNotification);
router.post("/experiments/save-layout",              ...guard, saveExperimentLayout);
router.post("/lessons/:lessonId/elite-build",         ...guard, eliteBuild);
router.post("/lessons/:lessonId/elite-build/preview", ...guard, previewSubtopic);
router.post("/lessons/:lessonId/refine-block",        ...guard, refineBlock);

module.exports = router;
