const express = require("express");
const router  = express.Router();
const discussionController = require("../controllers/discussion.controller");
const { protectRoute } = require("../middleware/auth.middleware");

// Group Routes
router.post("/groups",          protectRoute, discussionController.createGroup);
router.get("/groups",           protectRoute, discussionController.getGroups);
router.get("/groups/recommended", protectRoute, discussionController.getRecommendedGroups);
router.get("/groups/available-topics", protectRoute, discussionController.getAvailableTopics);
router.get("/groups/:groupId",  protectRoute, discussionController.getGroupDetails);
router.post("/groups/:groupId/join", protectRoute, discussionController.joinGroup);

// Thread & Message Routes
router.get("/threads/:threadId", protectRoute, discussionController.getThread);
router.put("/threads/:threadId/draft", protectRoute, discussionController.updateDraft);
router.post("/threads/:threadId/finalize-draft", protectRoute, discussionController.finalizeDraft);
router.post("/threads/:threadId/messages", protectRoute, discussionController.postMessage);
router.post("/threads/finalize", protectRoute, discussionController.finalizeAnswer);

// Voting
router.post("/votes/toggle", protectRoute, discussionController.toggleVote);

// Suggested Questions
router.post("/suggestions", protectRoute, discussionController.suggestQuestion);
router.post("/suggestions/:suggestionId/approve", protectRoute, discussionController.approveQuestion);

// Resources
router.post("/resources/pin", protectRoute, discussionController.pinResource);

module.exports = router;
