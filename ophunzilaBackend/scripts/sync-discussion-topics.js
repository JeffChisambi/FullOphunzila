const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../.env') });
const pool = require("../models/db");

async function syncDiscussionTopics() {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");

    console.log("Starting synchronization of discussion topics with curriculum...");

    // 1. Get all lessons and their subjects
    const lessonsRes = await client.query(`
      SELECT l.id, l.title, l.course_id, c.title as course_title
      FROM lessons l
      JOIN courses c ON l.course_id = c.id
    `);

    for (const lesson of lessonsRes.rows) {
      // 2. Ensure a discussion_topic exists for this lesson
      const discTopicRes = await client.query(
        "SELECT id FROM discussion_topics WHERE lesson_id = $1 LIMIT 1",
        [lesson.id]
      );

      let discTopicId;
      if (discTopicRes.rows.length === 0) {
        const insertRes = await client.query(
          "INSERT INTO discussion_topics (lesson_id, title, subject) VALUES ($1, $2, $3) RETURNING id",
          [lesson.id, `${lesson.title} - Collaborative Exploration`, lesson.course_title]
        );
        discTopicId = insertRes.rows[0].id;
        console.log(`Created discussion topic for: ${lesson.title}`);
      } else {
        discTopicId = discTopicRes.rows[0].id;
      }

      // 3. Get curriculum topics for this lesson
      const curriculumTopicsRes = await client.query(
        "SELECT id, title FROM topics WHERE lesson_id = $1 ORDER BY topic_order ASC",
        [lesson.id]
      );

      for (const currTopic of curriculumTopicsRes.rows) {
        // 4. Ensure a discussion_subtopic exists for each curriculum topic
        const discSubtopicRes = await client.query(
          "SELECT id FROM discussion_subtopics WHERE topic_id = $1 AND title = $2 LIMIT 1",
          [discTopicId, currTopic.title]
        );

        let discSubtopicId;
        if (discSubtopicRes.rows.length === 0) {
          const insertSubRes = await client.query(
            "INSERT INTO discussion_subtopics (topic_id, title, order_index) VALUES ($1, $2, $3) RETURNING id",
            [discTopicId, currTopic.title, 1] // Simple order for now
          );
          discSubtopicId = insertSubRes.rows[0].id;
          
          // 5. Create default discussion questions for this subtopic
          const questions = [
            `Based on what we learned about "${currTopic.title}", what are the most critical practical applications in real life?`,
            `What is one thing about "${currTopic.title}" that you found challenging to understand initially?`,
            `How does "${currTopic.title}" connect to the previous lessons we've covered?`
          ];

          for (let i = 0; i < questions.length; i++) {
            await client.query(
              "INSERT INTO discussion_questions (subtopic_id, text, order_index) VALUES ($1, $2, $3)",
              [discSubtopicId, questions[i], i + 1]
            );
          }
        }
      }
    }

    await client.query("COMMIT");
    console.log("Discussion topics synchronized successfully.");
  } catch (err) {
    await client.query("ROLLBACK");
    console.error("Synchronization error:", err.message);
  } finally {
    client.release();
    await pool.end();
  }
}

syncDiscussionTopics();
