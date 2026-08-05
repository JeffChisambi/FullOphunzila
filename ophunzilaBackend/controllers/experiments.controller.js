const pool = require("../models/db");
const { success, error } = require("../utils/response");

async function getSubtopicExperiments(req, res) {
  try {
    const { id } = req.params;
    const query = `
      SELECT se.*, e.title, e.description, e.subject, e.topic_tag, e.url, e.sim_type, e.config
      FROM subtopic_experiments se
      JOIN experiments e ON se.experiment_id = e.id
      WHERE se.subtopic_id = $1
      ORDER BY se.position ASC
    `;
    const result = await pool.query(query, [id]);
    return success(res, { experiments: result.rows });
  } catch (err) {
    console.error("getSubtopicExperiments error:", err.message);
    return error(res, "Could not fetch subtopic experiments.", 500);
  }
}

async function attachExperiment(req, res) {
  try {
    const { id: subtopic_id } = req.params;
    const { 
      experiment_id, position, placement, display_mode, 
      title_override, description_override, observe_prompt, try_prompt 
    } = req.body;

    if (!experiment_id) {
      return error(res, "experiment_id is required.");
    }

    const pos = position || 0;
    const place = placement || 'after';
    const disp = display_mode || 'inline';

    const result = await pool.query(
      `INSERT INTO subtopic_experiments 
        (subtopic_id, experiment_id, position, placement, display_mode, title_override, description_override, observe_prompt, try_prompt) 
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9) 
       RETURNING *`,
      [subtopic_id, experiment_id, pos, place, disp, title_override, description_override, observe_prompt, try_prompt]
    );

    return success(res, { subtopicExperiment: result.rows[0] }, 201);
  } catch (err) {
    console.error("attachExperiment error:", err.message);
    return error(res, "Could not attach experiment to subtopic.", 500);
  }
}

async function updateSubtopicExperiment(req, res) {
  try {
    const { id: subtopic_id, experimentId } = req.params;
    const { 
      position, placement, display_mode, 
      title_override, description_override, observe_prompt, try_prompt 
    } = req.body;

    const fields = [];
    const values = [];
    let idx = 1;

    if (position !== undefined) { fields.push(`position = $${idx++}`); values.push(position); }
    if (placement !== undefined) { fields.push(`placement = $${idx++}`); values.push(placement); }
    if (display_mode !== undefined) { fields.push(`display_mode = $${idx++}`); values.push(display_mode); }
    if (title_override !== undefined) { fields.push(`title_override = $${idx++}`); values.push(title_override); }
    if (description_override !== undefined) { fields.push(`description_override = $${idx++}`); values.push(description_override); }
    if (observe_prompt !== undefined) { fields.push(`observe_prompt = $${idx++}`); values.push(observe_prompt); }
    if (try_prompt !== undefined) { fields.push(`try_prompt = $${idx++}`); values.push(try_prompt); }

    if (fields.length === 0) {
      return error(res, "No fields to update.");
    }

    values.push(subtopic_id, experimentId);
    
    const query = `
      UPDATE subtopic_experiments 
      SET ${fields.join(', ')} 
      WHERE subtopic_id = $${idx - 2} AND experiment_id = $${idx - 1} 
      RETURNING *
    `;

    const result = await pool.query(query, values);
    
    if (result.rows.length === 0) {
      return error(res, "Subtopic experiment not found.", 404);
    }

    return success(res, { subtopicExperiment: result.rows[0] });
  } catch (err) {
    console.error("updateSubtopicExperiment error:", err.message);
    return error(res, "Could not update subtopic experiment.", 500);
  }
}

async function detachExperiment(req, res) {
  try {
    const { id: subtopic_id, experimentId } = req.params;
    const result = await pool.query(
      "DELETE FROM subtopic_experiments WHERE subtopic_id = $1 AND experiment_id = $2 RETURNING *",
      [subtopic_id, experimentId]
    );

    if (result.rows.length === 0) {
      return error(res, "Subtopic experiment not found.", 404);
    }

    return success(res, { message: "Experiment detached from subtopic." });
  } catch (err) {
    console.error("detachExperiment error:", err.message);
    return error(res, "Could not detach experiment.", 500);
  }
}

module.exports = {
  getSubtopicExperiments,
  attachExperiment,
  updateSubtopicExperiment,
  detachExperiment,
};
