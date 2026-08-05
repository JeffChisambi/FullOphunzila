const pool = require("../models/db");
const { success, error } = require("../utils/response");

async function getSubtopics(req, res) {
  try {
    const { topicId } = req.query;
    if (!topicId) return error(res, "topicId is required.");
    const result = await pool.query(
      "SELECT * FROM subtopics WHERE topic_id = $1 ORDER BY subtopic_order ASC, created_at ASC",
      [topicId]
    );
    return success(res, { subtopics: result.rows });
  } catch (err) {
    console.error("getSubtopics error:", err.message);
    return error(res, "Could not retrieve subtopics.", 500);
  }
}

async function createSubtopic(req, res) {
  try {
    const { topicId, title } = req.body;
    if (!topicId) return error(res, "topicId is required.");
    if (!title || title.trim().length < 1) return error(res, "title is required.");

    const topicCheck = await pool.query("SELECT id FROM topics WHERE id = $1", [topicId]);
    if (topicCheck.rows.length === 0) return error(res, "Topic not found.", 404);

    const maxOrder = await pool.query(
      "SELECT COALESCE(MAX(subtopic_order), 0) AS m FROM subtopics WHERE topic_id = $1",
      [topicId]
    );
    const order = parseInt(maxOrder.rows[0].m, 10) + 1;

    const result = await pool.query(
      "INSERT INTO subtopics (topic_id, title, subtopic_order) VALUES ($1, $2, $3) RETURNING *",
      [topicId, title.trim(), order]
    );
    return success(res, { subtopic: result.rows[0] }, 201);
  } catch (err) {
    console.error("createSubtopic error:", err.message);
    return error(res, "Could not create subtopic.", 500);
  }
}

async function updateSubtopic(req, res) {
  try {
    const { id } = req.params;
    const { title, order } = req.body;
    const existing = await pool.query("SELECT * FROM subtopics WHERE id = $1", [id]);
    if (existing.rows.length === 0) return error(res, "Subtopic not found.", 404);
    const s = existing.rows[0];
    const newTitle = title ? title.trim() : s.title;
    const newOrder = order !== undefined ? parseInt(order, 10) : s.subtopic_order;
    const result = await pool.query(
      "UPDATE subtopics SET title = $1, subtopic_order = $2 WHERE id = $3 RETURNING *",
      [newTitle, newOrder, id]
    );
    return success(res, { subtopic: result.rows[0] });
  } catch (err) {
    console.error("updateSubtopic error:", err.message);
    return error(res, "Could not update subtopic.", 500);
  }
}

async function deleteSubtopic(req, res) {
  try {
    const { id } = req.params;
    const result = await pool.query("DELETE FROM subtopics WHERE id = $1 RETURNING id", [id]);
    if (result.rows.length === 0) return error(res, "Subtopic not found.", 404);
    return success(res, { message: "Subtopic deleted." });
  } catch (err) {
    console.error("deleteSubtopic error:", err.message);
    return error(res, "Could not delete subtopic.", 500);
  }
}

module.exports = { getSubtopics, createSubtopic, updateSubtopic, deleteSubtopic };
