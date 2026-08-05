const pool = require("../models/db");
const { emitToGroup, emitToThread } = require("../services/socket.service");

const discussionController = {
  // --- Group Management ---
  createGroup: async (req, res) => {
    const { topic_id, name, deadline, max_members, daily_start_time, daily_end_time } = req.body;
    const userId = req.user.userId;

    try {
      // Basic input validation
      if (!topic_id || !name || !name.trim()) {
        return res.status(400).json({ success: false, message: "topic_id and name are required." });
      }
      const maxMembersNum = parseInt(max_members, 10);
      if (isNaN(maxMembersNum) || maxMembersNum < 2 || maxMembersNum > 50) {
        return res.status(400).json({ success: false, message: "max_members must be between 2 and 50." });
      }

      // Check if user has completed the lesson for this topic
      const topicInfoRes = await pool.query("SELECT lesson_id FROM discussion_topics WHERE id = $1", [topic_id]);
      if (topicInfoRes.rows.length === 0) return res.status(404).json({ success: false, message: "Topic not found." });
      
      const lessonId = topicInfoRes.rows[0].lesson_id;
      const progressRes = await pool.query(
        `SELECT 1 FROM attempts WHERE user_id = $1 AND lesson_id = $2 AND passed = TRUE
         UNION
         SELECT 1 FROM progress WHERE user_id = $1 AND completed_lessons @> jsonb_build_array($2::text)`,
        [userId, lessonId]
      );

      if (progressRes.rows.length === 0) {
        return res.status(403).json({ success: false, message: "You must complete the associated lesson before creating a discussion for this topic." });
      }

      // 1. Create the group
      // Get the first subtopic of the topic to set as active
      const firstSubtopicRes = await pool.query(
        "SELECT id FROM discussion_subtopics WHERE topic_id = $1 ORDER BY order_index ASC LIMIT 1",
        [topic_id]
      );

      if (firstSubtopicRes.rows.length === 0) {
        return res.status(400).json({ success: false, message: "Selected topic has no subtopics." });
      }

      const activeSubtopicId = firstSubtopicRes.rows[0].id;

      const groupRes = await pool.query(
        `INSERT INTO discussion_groups (topic_id, name, creator_id, deadline, max_members, daily_start_time, daily_end_time, active_subtopic_id)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING *`,
        [topic_id, name, userId, deadline, max_members, daily_start_time, daily_end_time, activeSubtopicId]
      );

      const group = groupRes.rows[0];

      // 2. Add creator as a member with 'creator' role
      await pool.query(
        "INSERT INTO discussion_group_members (group_id, user_id, role) VALUES ($1, $2, $3)",
        [group.id, userId, 'creator']
      );

      // 3. Initialize threads for all questions in ALL subtopics (or just active one?)
      // The requirement says "Only one subtopic can be active at a time", but questions are core.
      // Let's initialize threads for ALL predefined questions so progress can be tracked easily.
      const questionsRes = await pool.query(
        "SELECT q.id FROM discussion_questions q JOIN discussion_subtopics s ON q.subtopic_id = s.id WHERE s.topic_id = $1",
        [topic_id]
      );

      for (const q of questionsRes.rows) {
        await pool.query(
          "INSERT INTO discussion_threads (group_id, question_id) VALUES ($1, $2)",
          [group.id, q.id]
        );
      }

      res.status(201).json({ success: true, data: group });
    } catch (err) {
      console.error("Create group error:", err.message);
      res.status(500).json({ success: false, message: "Internal server error." });
    }
  },

  joinGroup: async (req, res) => {
    const { groupId } = req.params;
    const userId = req.user.userId;

    try {
      const groupRes = await pool.query("SELECT * FROM discussion_groups WHERE id = $1", [groupId]);
      if (groupRes.rows.length === 0) return res.status(404).json({ success: false, message: "Group not found." });

      const group = groupRes.rows[0];
      if (group.status === 'Archived') return res.status(400).json({ success: false, message: "Cannot join an archived group." });

      const membersCountRes = await pool.query("SELECT COUNT(*) FROM discussion_group_members WHERE group_id = $1", [groupId]);
      if (parseInt(membersCountRes.rows[0].count, 10) >= group.max_members) {
        return res.status(400).json({ success: false, message: "Group is full." });
      }

      await pool.query(
        "INSERT INTO discussion_group_members (group_id, user_id) VALUES ($1, $2) ON CONFLICT DO NOTHING",
        [groupId, userId]
      );

      res.json({ success: true, message: "Joined group successfully." });
    } catch (err) {
      console.error("Join group error:", err.message);
      res.status(500).json({ success: false, message: "Internal server error." });
    }
  },

  getGroups: async (req, res) => {
    const userId = req.user.userId;
    try {
      const groupsRes = await pool.query(
        `SELECT g.*, t.title as topic_title, t.subject,
                (SELECT COUNT(*) FROM discussion_group_members WHERE group_id = g.id) as current_members
         FROM discussion_groups g
         JOIN discussion_topics t ON g.topic_id = t.id
         JOIN discussion_group_members gm ON g.id = gm.group_id
         WHERE gm.user_id = $1
         ORDER BY g.created_at DESC`,
        [userId]
      );
      res.json({ success: true, data: groupsRes.rows });
    } catch (err) {
      console.error("Get groups error:", err.message);
      res.status(500).json({ success: false, message: "Internal server error." });
    }
  },

  getRecommendedGroups: async (req, res) => {
    const userId = req.user.userId;
    try {
      // 1. Get user's completed lessons
      const completedRes = await pool.query(
        `SELECT DISTINCT lesson_id FROM attempts WHERE user_id = $1 AND passed = TRUE
         UNION
         SELECT DISTINCT jsonb_array_elements_text(completed_lessons)::uuid FROM progress WHERE user_id = $1`,
        [userId]
      );
      const completedLessonIds = completedRes.rows.map(r => r.lesson_id);

      if (completedLessonIds.length === 0) {
        return res.json({ success: true, data: [] });
      }

      // 2. Find groups related to these lessons that user hasn't joined
      const recommendedRes = await pool.query(
        `SELECT g.*, t.title as topic_title, t.subject, l.title as lesson_title,
                (SELECT COUNT(*) FROM discussion_group_members WHERE group_id = g.id) as current_members
         FROM discussion_groups g
         JOIN discussion_topics t ON g.topic_id = t.id
         JOIN lessons l ON t.lesson_id = l.id
         WHERE t.lesson_id = ANY($1)
         AND g.status = 'Active'
         AND NOT EXISTS (SELECT 1 FROM discussion_group_members WHERE group_id = g.id AND user_id = $2)
         ORDER BY g.created_at DESC
         LIMIT 6`,
        [completedLessonIds, userId]
      );

      const recommendations = recommendedRes.rows.map(g => ({
        ...g,
        recommendation_reason: `Recommended because you completed: ${g.lesson_title}. This group explores advanced applications of the same concept.`
      }));

      res.json({ success: true, data: recommendations });
    } catch (err) {
      console.error("Get recommendations error:", err.message);
      res.status(500).json({ success: false, message: "Internal server error." });
    }
  },

  getAvailableTopics: async (req, res) => {
    const userId = req.user.userId;
    try {
      const completedRes = await pool.query(
        `SELECT DISTINCT lesson_id AS lesson_id FROM attempts WHERE user_id = $1 AND passed = TRUE
         UNION
         SELECT DISTINCT jsonb_array_elements_text(completed_lessons)::uuid AS lesson_id FROM progress WHERE user_id = $1`,
        [userId]
      );
      const completedLessonIds = completedRes.rows.map(r => r.lesson_id);

      const topicsRes = await pool.query(
        "SELECT t.*, l.title as lesson_title FROM discussion_topics t JOIN lessons l ON t.lesson_id = l.id WHERE t.lesson_id = ANY($1)",
        [completedLessonIds]
      );

      res.json({ success: true, data: topicsRes.rows });
    } catch (err) {
      console.error("Get available topics error:", err.message);
      res.status(500).json({ success: false, message: "Internal server error." });
    }
  },

  getGroupDetails: async (req, res) => {
    const { groupId } = req.params;
    try {
      // 1. Group info
      const groupRes = await pool.query(
        `SELECT g.*, t.title as topic_title, t.subject
         FROM discussion_groups g
         JOIN discussion_topics t ON g.topic_id = t.id
         WHERE g.id = $1`,
        [groupId]
      );
      if (groupRes.rows.length === 0) return res.status(404).json({ success: false, message: "Group not found." });

      const group = groupRes.rows[0];

      // 2. Subtopics and their questions with thread status
      const subtopicsRes = await pool.query(
        `SELECT s.*, 
                (SELECT json_agg(json_build_object(
                  'id', q.id,
                  'text', q.text,
                  'status', dt.status,
                  'thread_id', dt.id
                ) ORDER BY q.order_index) FROM discussion_questions q LEFT JOIN discussion_threads dt ON dt.group_id = $1 AND dt.question_id = q.id WHERE q.subtopic_id = s.id) as questions,
                (SELECT json_agg(json_build_object(
                  'id', dr.id,
                  'title', dr.title,
                  'url', dr.url,
                  'type', dr.type
                )) FROM discussion_resources dr WHERE dr.subtopic_id = s.id) as resources
         FROM discussion_subtopics s
         WHERE s.topic_id = $2
         ORDER BY s.order_index ASC`,
        [groupId, group.topic_id]
      );

      // 3. Members
      const membersRes = await pool.query(
        `SELECT u.id, u.name, u.avatar_url, gm.role
         FROM discussion_group_members gm
         JOIN users u ON gm.user_id = u.id
         WHERE gm.group_id = $1`,
        [groupId]
      );

      res.json({ success: true, data: { ...group, subtopics: subtopicsRes.rows, members: membersRes.rows, next_action: calculateNextAction(group, subtopicsRes.rows, req.user.userId, membersRes.rows) } });
    } catch (err) {
      console.error("Get group details error:", err.message);
      res.status(500).json({ success: false, message: "Internal server error." });
    }
  },

  // --- Discussion Threads ---
  getThread: async (req, res) => {
    const { threadId } = req.params;
    try {
      const threadRes = await pool.query(
        `SELECT dt.*, q.text as question_text, s.title as subtopic_title
         FROM discussion_threads dt
         JOIN discussion_questions q ON dt.question_id = q.id
         JOIN discussion_subtopics s ON q.subtopic_id = s.id
         WHERE dt.id = $1`,
        [threadId]
      );
      if (threadRes.rows.length === 0) return res.status(404).json({ success: false, message: "Thread not found." });

      const messagesRes = await pool.query(
        `SELECT m.*, u.name as user_name, u.avatar_url,
                (SELECT COUNT(*) FROM discussion_votes WHERE target_id = m.id AND target_type = 'message') as vote_count,
                EXISTS(SELECT 1 FROM discussion_votes WHERE target_id = m.id AND target_type = 'message' AND user_id = $2) as has_voted
         FROM discussion_messages m
         JOIN users u ON m.user_id = u.id
         WHERE m.thread_id = $1
         ORDER BY m.created_at ASC`,
        [threadId, req.user.userId]
      );

      const contributorsRes = await pool.query(
        `SELECT u.name, u.avatar_url
         FROM discussion_draft_contributors dc
         JOIN users u ON dc.user_id = u.id
         WHERE dc.thread_id = $1`,
        [threadId]
      );

      res.json({ success: true, data: { ...threadRes.rows[0], messages: messagesRes.rows, contributors: contributorsRes.rows } });
    } catch (err) {
      console.error("Get thread error:", err.message);
      res.status(500).json({ success: false, message: "Internal server error." });
    }
  },

  updateDraft: async (req, res) => {
    const { threadId } = req.params;
    const { content } = req.body;
    const userId = req.user.userId;

    try {
      // 1. Check if group is active
      const threadInfoRes = await pool.query(
        "SELECT status FROM discussion_groups g JOIN discussion_threads t ON g.id = t.group_id WHERE t.id = $1",
        [threadId]
      );
      if (threadInfoRes.rows.length === 0) {
        return res.status(404).json({ success: false, message: "Thread not found." });
      }
      if (threadInfoRes.rows[0].status === 'Archived') {
        return res.status(403).json({ success: false, message: "Group is archived." });
      }

      // 2. Update draft
      await pool.query("UPDATE discussion_threads SET draft_content = $1 WHERE id = $2", [content, threadId]);

      // 3. Mark user as contributor
      await pool.query(
        "INSERT INTO discussion_draft_contributors (thread_id, user_id) VALUES ($1, $2) ON CONFLICT DO NOTHING",
        [threadId, userId]
      );

      // Get user info
      const userRes = await pool.query("SELECT name, avatar_url FROM users WHERE id = $1", [userId]);

      // Emit real-time event
      emitToThread(threadId, "draft_updated", { 
        content, 
        contributor: { name: userRes.rows[0].name, avatar_url: userRes.rows[0].avatar_url } 
      });

      res.json({ success: true, message: "Draft updated." });
    } catch (err) {
      console.error("Update draft error:", err.message);
      res.status(500).json({ success: false, message: "Internal server error." });
    }
  },

  finalizeDraft: async (req, res) => {
    const { threadId } = req.params;
    const userId = req.user.userId;

    try {
      // 1. Verify moderator/creator role
      const threadInfoRes = await pool.query("SELECT group_id, draft_content FROM discussion_threads WHERE id = $1", [threadId]);
      if (threadInfoRes.rows.length === 0) {
        return res.status(404).json({ success: false, message: "Thread not found." });
      }
      const { group_id, draft_content } = threadInfoRes.rows[0];

      const memberRes = await pool.query("SELECT role FROM discussion_group_members WHERE group_id = $1 AND user_id = $2", [group_id, userId]);
      if (memberRes.rows.length === 0 || !['moderator', 'creator'].includes(memberRes.rows[0].role)) {
        return res.status(403).json({ success: false, message: "Permission denied." });
      }

      if (!draft_content.trim()) return res.status(400).json({ success: false, message: "Draft cannot be empty when finalizing." });

      // 2. Finalize
      await pool.query(
        "UPDATE discussion_threads SET final_answer_text = draft_content, status = 'Finalized' WHERE id = $1",
        [threadId]
      );

      // Emit real-time event
      emitToThread(threadId, "question_finalized", { threadId, content: draft_content });

      // 3. Progression
      await handleProgression(group_id);

      res.json({ success: true, message: "Collaborative answer finalized." });
    } catch (err) {
      console.error("Finalize draft error:", err.message);
      res.status(500).json({ success: false, message: "Internal server error." });
    }
  },

  postMessage: async (req, res) => {
    const { threadId } = req.params;
    const { content, is_proposed_answer, attachment_url, attachment_type } = req.body;
    const userId = req.user.userId;

    try {
      // 1. Verify thread and group status
      const groupRes = await pool.query(
        "SELECT g.status FROM discussion_groups g JOIN discussion_threads t ON g.id = t.group_id WHERE t.id = $1",
        [threadId]
      );
      
      if (groupRes.rows.length === 0) {
        return res.status(404).json({ success: false, message: "Thread or associated group not found." });
      }

      if (groupRes.rows[0].status === 'Archived') {
        return res.status(403).json({ success: false, message: "Discussion is read-only because the group is archived." });
      }

      const messageRes = await pool.query(
        `INSERT INTO discussion_messages 
         (thread_id, user_id, content, is_proposed_answer, attachment_url, attachment_type) 
         VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
        [threadId, userId, content, is_proposed_answer || false, attachment_url || null, attachment_type || null]
      );

      const newMessage = messageRes.rows[0];
      
      // Get user info for immediate display
      const userRes = await pool.query("SELECT name, avatar_url FROM users WHERE id = $1", [userId]);
      const messageWithUser = { ...newMessage, user_name: userRes.rows[0].name, avatar_url: userRes.rows[0].avatar_url };

      // Emit real-time event
      emitToThread(threadId, "new_message", messageWithUser);

      // If proposed answer, update thread status
      if (is_proposed_answer) {
        await pool.query(
          "UPDATE discussion_threads SET status = 'Proposed Answer' WHERE id = $1 AND status IN ('Unanswered', 'In Discussion')",
          [threadId]
        );
      } else {
        await pool.query(
          "UPDATE discussion_threads SET status = 'In Discussion' WHERE id = $1 AND status = 'Unanswered'",
          [threadId]
        );
      }

      res.status(201).json({ success: true, data: messageRes.rows[0] });
    } catch (err) {
      console.error("Post message error:", err.message);
      res.status(500).json({ success: false, message: "Internal server error." });
    }
  },

  finalizeAnswer: async (req, res) => {
    const { threadId, messageId } = req.body;
    const userId = req.user.userId;

    try {
      // 1. Verify user role (moderator or creator)
      const threadInfoRes = await pool.query(
        "SELECT group_id, question_id FROM discussion_threads WHERE id = $1",
        [threadId]
      );
      if (threadInfoRes.rows.length === 0) return res.status(404).json({ success: false, message: "Thread not found." });
      const { group_id, question_id } = threadInfoRes.rows[0];

      const memberRes = await pool.query(
        "SELECT role FROM discussion_group_members WHERE group_id = $1 AND user_id = $2",
        [group_id, userId]
      );
      if (memberRes.rows.length === 0 || !['moderator', 'creator'].includes(memberRes.rows[0].role)) {
        return res.status(403).json({ success: false, message: "Only moderators or the creator can finalize answers." });
      }

      // 2. Update message and thread
      await pool.query("UPDATE discussion_messages SET is_final_answer = TRUE WHERE id = $1", [messageId]);
      await pool.query(
        "UPDATE discussion_threads SET final_answer_id = $1, status = 'Finalized' WHERE id = $2",
        [messageId, threadId]
      );

      // 3. Progression Logic
      await handleProgression(group_id);

      res.json({ success: true, message: "Answer finalized and progress updated." });
    } catch (err) {
      console.error("Finalize answer error:", err.message);
      res.status(500).json({ success: false, message: "Internal server error." });
    }
  },

  // --- Suggested Questions ---
  suggestQuestion: async (req, res) => {
    const { groupId, text } = req.body;
    const userId = req.user.userId;

    try {
      const suggestRes = await pool.query(
        "INSERT INTO discussion_suggested_questions (group_id, user_id, text) VALUES ($1, $2, $3) RETURNING *",
        [groupId, userId, text]
      );
      res.status(201).json({ success: true, data: suggestRes.rows[0] });
    } catch (err) {
      console.error("Suggest question error:", err.message);
      res.status(500).json({ success: false, message: "Internal server error." });
    }
  },

  toggleVote: async (req, res) => {
    const { target_id, target_type } = req.body;
    const userId = req.user.userId;

    try {
      // 1. Check if archived (security check)
      let groupId;
      if (target_type === 'message') {
        const messageGroupRes = await pool.query(
          "SELECT g.id, g.status FROM discussion_groups g JOIN discussion_threads t ON g.id = t.group_id JOIN discussion_messages m ON t.id = m.thread_id WHERE m.id = $1",
          [target_id]
        );
        if (messageGroupRes.rows.length > 0) {
          groupId = messageGroupRes.rows[0].id;
          if (messageGroupRes.rows[0].status === 'Archived') return res.status(403).json({ success: false, message: "Read-only." });
        }
      } else {
        const suggestionGroupRes = await pool.query("SELECT group_id FROM discussion_suggested_questions WHERE id = $1", [target_id]);
        if (suggestionGroupRes.rows.length > 0) groupId = suggestionGroupRes.rows[0].group_id;
      }

      // 2. Toggle vote
      const existingRes = await pool.query(
        "SELECT id FROM discussion_votes WHERE user_id = $1 AND target_id = $2 AND target_type = $3",
        [userId, target_id, target_type]
      );

      let action;
      if (existingRes.rows.length > 0) {
        await pool.query("DELETE FROM discussion_votes WHERE id = $1", [existingRes.rows[0].id]);
        action = 'removed';
      } else {
        await pool.query(
          "INSERT INTO discussion_votes (user_id, target_id, target_type) VALUES ($1, $2, $3)",
          [userId, target_id, target_type]
        );
        action = 'added';
      }

      // 3. Get new count
      const countRes = await pool.query(
        "SELECT COUNT(*) FROM discussion_votes WHERE target_id = $1 AND target_type = $2",
        [target_id, target_type]
      );
      const newCount = parseInt(countRes.rows[0].count, 10);

      // 4. Emit real-time event
      if (groupId) {
        emitToGroup(groupId, "vote_updated", { target_id, target_type, count: newCount });
      }

      // 5. Automatic Suggestion Approval Logic
      if (target_type === 'suggestion' && action === 'added') {
        await checkAutomaticApproval(target_id, newCount);
      }

      res.json({ success: true, data: { action, count: newCount } });
    } catch (err) {
      console.error("Toggle vote error:", err.message);
      res.status(500).json({ success: false, message: "Internal server error." });
    }
  },

  approveQuestion: async (req, res) => {
    const { suggestionId } = req.params;
    const userId = req.user.userId;

    try {
      const suggestRes = await pool.query("SELECT * FROM discussion_suggested_questions WHERE id = $1", [suggestionId]);
      if (suggestRes.rows.length === 0) return res.status(404).json({ success: false, message: "Suggestion not found." });
      const suggestion = suggestRes.rows[0];

      // Verify permission
      const memberRes = await pool.query(
        "SELECT role FROM discussion_group_members WHERE group_id = $1 AND user_id = $2",
        [suggestion.group_id, userId]
      );
      if (memberRes.rows.length === 0 || !['moderator', 'creator'].includes(memberRes.rows[0].role)) {
        return res.status(403).json({ success: false, message: "Permission denied." });
      }

      // 1. Get subtopic of current active subtopic to add the question to?
      // Or maybe add to a "Dynamic Questions" subtopic?
      // Requirement: "Suggested questions go into a pending queue until approved"
      // Let's add it to the group's current active subtopic.
      const groupRes = await pool.query("SELECT active_subtopic_id FROM discussion_groups WHERE id = $1", [suggestion.group_id]);
      const subtopicId = groupRes.rows[0].active_subtopic_id;

      // 2. Create the question
      const questionRes = await pool.query(
        "INSERT INTO discussion_questions (subtopic_id, text, order_index) VALUES ($1, $2, (SELECT COALESCE(MAX(order_index), 0) + 1 FROM discussion_questions WHERE subtopic_id = $1)) RETURNING id",
        [subtopicId, suggestion.text]
      );

      // 3. Create thread
      await pool.query(
        "INSERT INTO discussion_threads (group_id, question_id) VALUES ($1, $2)",
        [suggestion.group_id, questionRes.rows[0].id]
      );

      // 4. Update suggestion status
      await pool.query(
        "UPDATE discussion_suggested_questions SET status = 'approved', approved_by = $1 WHERE id = $2",
        [userId, suggestionId]
      );

      res.json({ success: true, message: "Question approved and added to active subtopic." });
    } catch (err) {
      console.error("Approve question error:", err.message);
      res.status(500).json({ success: false, message: "Internal server error." });
    }
  },

  pinResource: async (req, res) => {
    const { groupId, subtopicId, title, url, type } = req.body;
    const userId = req.user.userId;

    try {
      // 1. Verify membership
      const memberRes = await pool.query(
        "SELECT 1 FROM discussion_group_members WHERE group_id = $1 AND user_id = $2",
        [groupId, userId]
      );
      if (memberRes.rows.length === 0) return res.status(403).json({ success: false, message: "Not a member." });

      // 2. Insert resource
      const resourceRes = await pool.query(
        `INSERT INTO discussion_resources (group_id, subtopic_id, title, url, type, added_by) 
         VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
        [groupId, subtopicId, title, url, type, userId]
      );

      const resource = resourceRes.rows[0];

      // 3. Emit event
      emitToGroup(groupId, "resource_pinned", resource);

      res.status(201).json({ success: true, data: resource });
    } catch (err) {
      console.error("Pin resource error:", err.message);
      res.status(500).json({ success: false, message: "Internal server error." });
    }
  }
};

function calculateNextAction(group, subtopics, userId, members) {
  if (group.status === 'Archived') {
    return {
      text: "Group Archived: Review the finalized study guide and resources.",
      type: "info",
      role: "all"
    };
  }

  const userRole = members.find(m => m.id === userId)?.role || 'member';
  const isModerator = ['moderator', 'creator'].includes(userRole);

  // Find active subtopic
  const activeSubtopic = subtopics.find(s => s.id === group.active_subtopic_id);
  if (!activeSubtopic) return { text: "No active subtopic found.", type: "warning", role: "all" };

  // 1. Check for questions needing finalization (Moderator Action)
  const proposedQuestion = activeSubtopic.questions.find(q => q.status === 'Proposed Answer');
  if (proposedQuestion && isModerator) {
    return {
      text: `Moderator Action: Review and finalize the collaborative answer for "${proposedQuestion.text.substring(0, 30)}..."`,
      type: "primary",
      role: "moderator",
      target: { type: 'question', id: proposedQuestion.id }
    };
  }

  // 2. Check for unanswered questions (Group Action)
  const unansweredQuestion = activeSubtopic.questions.find(q => q.status === 'Unanswered' || q.status === 'In Discussion');
  if (unansweredQuestion) {
    return {
      text: `Next Goal: Start the discussion on "${unansweredQuestion.text.substring(0, 30)}..."`,
      type: "action",
      role: "all",
      target: { type: 'question', id: unansweredQuestion.id }
    };
  }

  // 3. Check for subtopic completion (Awaiting Progression)
  const allFinalized = activeSubtopic.questions.every(q => q.status === 'Finalized' || q.status === 'Completed');
  if (allFinalized) {
    return {
      text: "All questions finalized! Awaiting participation from all members to unlock the next subtopic.",
      type: "info",
      role: "all"
    };
  }

  return { text: "Keep exploring and discussing!", type: "info", role: "all" };
}

async function handleProgression(groupId) {
  // 1. Get current active subtopic
  const groupRes = await pool.query("SELECT topic_id, active_subtopic_id FROM discussion_groups WHERE id = $1", [groupId]);
  const { topic_id, active_subtopic_id } = groupRes.rows[0];

  // 2. Check if all questions in current subtopic are finalized
  const questionsStatusRes = await pool.query(
    `SELECT COUNT(*) as total,
            COUNT(CASE WHEN dt.status = 'Finalized' THEN 1 END) as finalized
     FROM discussion_questions q
     LEFT JOIN discussion_threads dt ON dt.question_id = q.id AND dt.group_id = $1
     WHERE q.subtopic_id = $2`,
    [groupId, active_subtopic_id]
  );

  const { total, finalized } = questionsStatusRes.rows[0];

  if (parseInt(total, 10) === parseInt(finalized, 10)) {
    // 3. Check for MINIMUM PARTICIPATION in the ACTIVE SUBTOPIC
    // Each member must have at least 1 meaningful message OR draft contribution IN THIS SUBTOPIC
    const membersRes = await pool.query("SELECT user_id FROM discussion_group_members WHERE group_id = $1", [groupId]);
    
    for (const member of membersRes.rows) {
      const participationRes = await pool.query(
        `SELECT COUNT(*) 
         FROM (
           SELECT m.id FROM discussion_messages m
           JOIN discussion_threads t ON m.thread_id = t.id
           JOIN discussion_questions q ON t.question_id = q.id
           WHERE m.user_id = $1 AND q.subtopic_id = $2 AND LENGTH(m.content) > 15
           
           UNION
           
           SELECT c.id FROM discussion_draft_contributors c
           JOIN discussion_threads t ON c.thread_id = t.id
           JOIN discussion_questions q ON t.question_id = q.id
           WHERE c.user_id = $1 AND q.subtopic_id = $2
         ) as activity`,
        [member.user_id, active_subtopic_id]
      );

      if (parseInt(participationRes.rows[0].count, 10) === 0) {
        console.log(`Member ${member.user_id} has not met participation for subtopic ${active_subtopic_id}. Blocking progression.`);
        return; 
      }
    }

    // Current subtopic is complete!
    
    // 3. Find the next subtopic
    const currentSubtopicRes = await pool.query("SELECT order_index FROM discussion_subtopics WHERE id = $1", [active_subtopic_id]);
    const currentOrder = currentSubtopicRes.rows[0].order_index;

    const nextSubtopicRes = await pool.query(
      "SELECT id FROM discussion_subtopics WHERE topic_id = $1 AND order_index > $2 ORDER BY order_index ASC LIMIT 1",
      [topic_id, currentOrder]
    );

    if (nextSubtopicRes.rows.length > 0) {
      const nextSubtopicId = nextSubtopicRes.rows[0].id;
      // Unlock next subtopic
      await pool.query(
        "UPDATE discussion_groups SET active_subtopic_id = $1 WHERE id = $2",
        [nextSubtopicId, groupId]
      );

      // Emit real-time event to the whole group
      emitToGroup(groupId, "subtopic_unlocked", { groupId, nextSubtopicId });
    } else {
      // All subtopics complete! Archive the group.
      await pool.query(
        "UPDATE discussion_groups SET status = 'Archived', active_subtopic_id = NULL WHERE id = $1",
        [groupId]
      );

      // Emit real-time event
      emitToGroup(groupId, "group_archived", { groupId });
    }
  }
}

async function checkAutomaticApproval(suggestionId, currentVotes) {
  try {
    const res = await pool.query(
      `SELECT g.id, g.max_members, s.text, s.status, g.active_subtopic_id
       FROM discussion_suggested_questions s
       JOIN discussion_groups g ON s.group_id = g.id
       WHERE s.id = $1`,
      [suggestionId]
    );

    if (res.rows.length === 0) return;
    const { id: groupId, max_members, status, active_subtopic_id, text } = res.rows[0];

    if (status !== 'pending') return;

    // Majority threshold: > 50% of max members
    const threshold = Math.floor(max_members / 2) + 1;

    if (currentVotes >= threshold) {
      console.log(`Suggestion ${suggestionId} reached threshold (${currentVotes}/${threshold}). Auto-approving.`);
      
      // 1. Create the question in current subtopic
      const questionRes = await pool.query(
        "INSERT INTO discussion_questions (subtopic_id, text, order_index) VALUES ($1, $2, (SELECT COALESCE(MAX(order_index), 0) + 1 FROM discussion_questions WHERE subtopic_id = $1)) RETURNING id",
        [active_subtopic_id, text]
      );

      // 2. Create thread
      await pool.query(
        "INSERT INTO discussion_threads (group_id, question_id) VALUES ($1, $2)",
        [groupId, questionRes.rows[0].id]
      );

      // 3. Update status
      await pool.query(
        "UPDATE discussion_suggested_questions SET status = 'approved', approved_by = NULL WHERE id = $1",
        [suggestionId]
      );

      // 4. Notify group
      emitToGroup(groupId, "suggestion_auto_approved", { 
        suggestionId, 
        questionId: questionRes.rows[0].id,
        text 
      });
    }
  } catch (err) {
    console.error("Auto-approval error:", err.message);
  }
}

module.exports = discussionController;
