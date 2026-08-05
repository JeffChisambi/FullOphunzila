const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../.env') });
const pool = require("../models/db");

async function seedDiscussions() {
  try {
    console.log("Seeding discussion topics...");

    // 1. Clear existing
    await pool.query("DELETE FROM discussion_topics CASCADE");

    // Get some lessons to link to
    const lessonsRes = await pool.query("SELECT id FROM lessons LIMIT 2");
    if (lessonsRes.rows.length < 2) {
      console.log("Not enough lessons to seed discussions. Please seed lessons first.");
      return;
    }
    const lesson1Id = lessonsRes.rows[0].id;
    const lesson2Id = lessonsRes.rows[1].id;

    // 2. Photosynthesis Deep Dive
    const topic1 = await pool.query(
      "INSERT INTO discussion_topics (title, subject, lesson_id) VALUES ($1, $2, $3) RETURNING id",
      ["Photosynthesis Deep Dive", "Biology", lesson1Id]
    );
    const t1Id = topic1.rows[0].id;

    // Subtopic 1
    const s1 = await pool.query(
      "INSERT INTO discussion_subtopics (topic_id, title, order_index) VALUES ($1, $2, $3) RETURNING id",
      [t1Id, "The Light-Dependent Reactions", 1]
    );
    const s1Id = s1.rows[0].id;

    await pool.query("INSERT INTO discussion_questions (subtopic_id, text, order_index) VALUES ($1, $2, $3)", 
      [s1Id, "Explain the role of photosystem II in the light-dependent reactions.", 1]);
    await pool.query("INSERT INTO discussion_questions (subtopic_id, text, order_index) VALUES ($1, $2, $3)", 
      [s1Id, "What happens during photolysis of water?", 2]);

    // Subtopic 2
    const s2 = await pool.query(
      "INSERT INTO discussion_subtopics (topic_id, title, order_index) VALUES ($1, $2, $3) RETURNING id",
      [t1Id, "The Calvin Cycle", 2]
    );
    const s2Id = s2.rows[0].id;

    await pool.query("INSERT INTO discussion_questions (subtopic_id, text, order_index) VALUES ($1, $2, $3)", 
      [s2Id, "Why is the Calvin cycle dependent on the light reactions?", 1]);
    await pool.query("INSERT INTO discussion_questions (subtopic_id, text, order_index) VALUES ($1, $2, $3)", 
      [s2Id, "Describe the three main phases of the Calvin cycle.", 2]);

    // 3. Newton's Laws
    const topic2 = await pool.query(
      "INSERT INTO discussion_topics (title, subject, lesson_id) VALUES ($1, $2, $3) RETURNING id",
      ["Newton's Laws of Motion", "Physics", lesson2Id]
    );
    const t2Id = topic2.rows[0].id;

    const s3 = await pool.query(
      "INSERT INTO discussion_subtopics (topic_id, title, order_index) VALUES ($1, $2, $3) RETURNING id",
      [t2Id, "First Law: Inertia", 1]
    );
    const s3Id = s3.rows[0].id;

    await pool.query("INSERT INTO discussion_questions (subtopic_id, text, order_index) VALUES ($1, $2, $3)", 
      [s3Id, "Give a real-world example of inertia.", 1]);
    await pool.query("INSERT INTO discussion_questions (subtopic_id, text, order_index) VALUES ($1, $2, $3)", 
      [s3Id, "How does mass relate to inertia?", 2]);

    console.log("Discussion seeding completed.");
  } catch (err) {
    console.error("Seeding error:", err.message);
  }
}

// In a real app, this would be part of a proper seed command
// For now, we can call it manually or from the migration script for testing
seedDiscussions().then(() => process.exit());
