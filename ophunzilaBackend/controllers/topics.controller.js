const pool = require("../models/db");
const { success, error } = require("../utils/response");

async function getTopics(req, res) {
  try {
    const { lessonId } = req.query;
    if (!lessonId) return error(res, "lessonId is required.");
    const result = await pool.query(
      "SELECT * FROM topics WHERE lesson_id = $1 ORDER BY topic_order ASC, created_at ASC",
      [lessonId]
    );
    return success(res, { topics: result.rows });
  } catch (err) {
    console.error("getTopics error:", err.message);
    return error(res, "Could not retrieve topics.", 500);
  }
}

async function createTopic(req, res) {
  try {
    const { lessonId, title } = req.body;
    if (!lessonId) return error(res, "lessonId is required.");
    if (!title || title.trim().length < 1) return error(res, "title is required.");

    const lessonCheck = await pool.query("SELECT id FROM lessons WHERE id = $1", [lessonId]);
    if (lessonCheck.rows.length === 0) return error(res, "Lesson not found.", 404);

    const maxOrder = await pool.query(
      "SELECT COALESCE(MAX(topic_order), 0) AS m FROM topics WHERE lesson_id = $1",
      [lessonId]
    );
    const order = parseInt(maxOrder.rows[0].m, 10) + 1;

    const result = await pool.query(
      "INSERT INTO topics (lesson_id, title, topic_order) VALUES ($1, $2, $3) RETURNING *",
      [lessonId, title.trim(), order]
    );
    return success(res, { topic: result.rows[0] }, 201);
  } catch (err) {
    console.error("createTopic error:", err.message);
    return error(res, "Could not create topic.", 500);
  }
}

async function updateTopic(req, res) {
  try {
    const { id } = req.params;
    const { title, order } = req.body;
    const existing = await pool.query("SELECT * FROM topics WHERE id = $1", [id]);
    if (existing.rows.length === 0) return error(res, "Topic not found.", 404);
    const t = existing.rows[0];
    const newTitle = title ? title.trim() : t.title;
    const newOrder = order !== undefined ? parseInt(order, 10) : t.topic_order;
    const result = await pool.query(
      "UPDATE topics SET title = $1, topic_order = $2 WHERE id = $3 RETURNING *",
      [newTitle, newOrder, id]
    );
    return success(res, { topic: result.rows[0] });
  } catch (err) {
    console.error("updateTopic error:", err.message);
    return error(res, "Could not update topic.", 500);
  }
}

async function deleteTopic(req, res) {
  try {
    const { id } = req.params;
    const result = await pool.query("DELETE FROM topics WHERE id = $1 RETURNING id", [id]);
    if (result.rows.length === 0) return error(res, "Topic not found.", 404);
    return success(res, { message: "Topic deleted." });
  } catch (err) {
    console.error("deleteTopic error:", err.message);
    return error(res, "Could not delete topic.", 500);
  }
}

module.exports = { getTopics, createTopic, updateTopic, deleteTopic };
