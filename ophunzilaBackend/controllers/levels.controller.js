const pool = require("../models/db");
const { success, error } = require("../utils/response");

async function getAllLevels(_req, res) {
  try {
    const result = await pool.query("SELECT * FROM levels ORDER BY name ASC");
    return success(res, { levels: result.rows });
  } catch (err) {
    console.error("getAllLevels error:", err.message);
    return error(res, "Could not retrieve levels.", 500);
  }
}

async function getLevelById(req, res) {
  try {
    const { id } = req.params;
    const [levelResult, countResult] = await Promise.all([
      pool.query("SELECT * FROM levels WHERE id = $1", [id]),
      pool.query("SELECT COUNT(*) FROM courses WHERE level_id = $1 AND is_published = TRUE", [id]),
    ]);
    if (levelResult.rows.length === 0) return error(res, "Level not found.", 404);
    return success(res, {
      level: { ...levelResult.rows[0], published_course_count: parseInt(countResult.rows[0].count, 10) },
    });
  } catch (err) {
    console.error("getLevelById error:", err.message);
    return error(res, "Could not retrieve level.", 500);
  }
}

async function createLevel(req, res) {
  try {
    const { name } = req.body;
    if (!name || name.trim().length < 2) return error(res, "Level name must be at least 2 characters.");
    const result = await pool.query("INSERT INTO levels (name) VALUES ($1) RETURNING *", [name.trim()]);
    return success(res, { level: result.rows[0] }, 201);
  } catch (err) {
    if (err.code === "23505") return error(res, "A level with this name already exists.", 409);
    console.error("createLevel error:", err.message);
    return error(res, "Could not create level.", 500);
  }
}

async function updateLevel(req, res) {
  try {
    const { id } = req.params;
    const { name } = req.body;
    if (!name || name.trim().length < 2) return error(res, "Level name must be at least 2 characters.");
    const result = await pool.query(
      "UPDATE levels SET name = $1 WHERE id = $2 RETURNING *",
      [name.trim(), id]
    );
    if (result.rows.length === 0) return error(res, "Level not found.", 404);
    return success(res, { level: result.rows[0] });
  } catch (err) {
    if (err.code === "23505") return error(res, "A level with this name already exists.", 409);
    console.error("updateLevel error:", err.message);
    return error(res, "Could not update level.", 500);
  }
}

async function deleteLevel(req, res) {
  try {
    const { id } = req.params;
    const result = await pool.query("DELETE FROM levels WHERE id = $1 RETURNING id", [id]);
    if (result.rows.length === 0) return error(res, "Level not found.", 404);
    return success(res, { message: "Level deleted successfully." });
  } catch (err) {
    console.error("deleteLevel error:", err.message);
    return error(res, "Could not delete level.", 500);
  }
}

module.exports = { getAllLevels, getLevelById, createLevel, updateLevel, deleteLevel };
