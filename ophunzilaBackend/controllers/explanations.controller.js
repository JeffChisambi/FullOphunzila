const pool = require("../models/db");
const { success, error } = require("../utils/response");

async function getExplanations(req, res) {
  try {
    const { subtopicId } = req.query;
    if (!subtopicId) return error(res, "subtopicId is required.");
    const result = await pool.query(
      "SELECT * FROM explanation_blocks WHERE subtopic_id = $1 ORDER BY block_order ASC, created_at ASC",
      [subtopicId]
    );
    return success(res, { explanations: result.rows });
  } catch (err) {
    console.error("getExplanations error:", err.message);
    return error(res, "Could not retrieve explanations.", 500);
  }
}

async function createExplanation(req, res) {
  try {
    const { subtopicId, textContent, images } = req.body;
    if (!subtopicId) return error(res, "subtopicId is required.");

    const check = await pool.query("SELECT id FROM subtopics WHERE id = $1", [subtopicId]);
    if (check.rows.length === 0) return error(res, "Subtopic not found.", 404);

    const maxOrder = await pool.query(
      "SELECT COALESCE(MAX(block_order), 0) AS m FROM explanation_blocks WHERE subtopic_id = $1",
      [subtopicId]
    );
    const order = parseInt(maxOrder.rows[0].m, 10) + 1;

    const validatedImages = Array.isArray(images) ? images : [];

    const result = await pool.query(
      "INSERT INTO explanation_blocks (subtopic_id, text_content, images, block_order) VALUES ($1, $2, $3, $4) RETURNING *",
      [subtopicId, textContent || "", JSON.stringify(validatedImages), order]
    );
    return success(res, { explanation: result.rows[0] }, 201);
  } catch (err) {
    console.error("createExplanation error:", err.message);
    return error(res, "Could not create explanation.", 500);
  }
}

async function updateExplanation(req, res) {
  try {
    const { id } = req.params;
    const { textContent, images, order } = req.body;

    const existing = await pool.query("SELECT * FROM explanation_blocks WHERE id = $1", [id]);
    if (existing.rows.length === 0) return error(res, "Explanation not found.", 404);

    const e = existing.rows[0];
    const newText   = textContent !== undefined ? textContent : e.text_content;
    const newImages = Array.isArray(images) ? JSON.stringify(images) : JSON.stringify(e.images);
    const newOrder  = order !== undefined ? parseInt(order, 10) : e.block_order;

    const result = await pool.query(
      "UPDATE explanation_blocks SET text_content = $1, images = $2, block_order = $3 WHERE id = $4 RETURNING *",
      [newText, newImages, newOrder, id]
    );
    return success(res, { explanation: result.rows[0] });
  } catch (err) {
    console.error("updateExplanation error:", err.message);
    return error(res, "Could not update explanation.", 500);
  }
}

async function deleteExplanation(req, res) {
  try {
    const { id } = req.params;
    const result = await pool.query("DELETE FROM explanation_blocks WHERE id = $1 RETURNING id", [id]);
    if (result.rows.length === 0) return error(res, "Explanation not found.", 404);
    return success(res, { message: "Explanation deleted." });
  } catch (err) {
    console.error("deleteExplanation error:", err.message);
    return error(res, "Could not delete explanation.", 500);
  }
}

async function getLessonStructure(req, res) {
  try {
    const { lessonId } = req.params;

    const topicsResult = await pool.query(
      "SELECT * FROM topics WHERE lesson_id = $1 ORDER BY topic_order ASC, created_at ASC",
      [lessonId]
    );
    const topics = topicsResult.rows;

    if (topics.length === 0) return success(res, { structure: [] });

    const topicIds = topics.map(t => t.id);
    const subtopicsResult = await pool.query(
      "SELECT * FROM subtopics WHERE topic_id = ANY($1) ORDER BY subtopic_order ASC, created_at ASC",
      [topicIds]
    );
    const subtopics = subtopicsResult.rows;

    const subtopicIds = subtopics.map(s => s.id);
    let explanations = [];

    if (subtopicIds.length > 0) {
      const expBlocksResult = await pool.query(
        "SELECT * FROM explanation_blocks WHERE subtopic_id = ANY($1) ORDER BY block_order ASC, created_at ASC",
        [subtopicIds]
      );
      explanations = expBlocksResult.rows;
    }

    const structure = topics.map(topic => ({
      ...topic,
      subtopics: subtopics
        .filter(s => s.topic_id === topic.id)
        .map(subtopic => ({
          ...subtopic,
          explanations: explanations.filter(e => e.subtopic_id === subtopic.id),
        })),
    }));

    return success(res, { structure });
  } catch (err) {
    console.error("getLessonStructure error:", err.message);
    return error(res, "Could not retrieve lesson structure.", 500);
  }
}

module.exports = { getExplanations, createExplanation, updateExplanation, deleteExplanation, getLessonStructure };
