require("dotenv").config();

const pool = require("../models/db");
const content = require("../data/syllabi/form1-science-content");

async function getLessonByTitle(client, courseTitle, lessonTitle) {
  const result = await client.query(
    `SELECT ls.id, ls.title, c.title AS course_title
     FROM lessons ls
     JOIN courses c ON c.id = ls.course_id
     JOIN levels l ON l.id = c.level_id
     WHERE l.name = 'Form 1'
       AND LOWER(c.title) = LOWER($1)
       AND LOWER(ls.title) = LOWER($2)
     LIMIT 1`,
    [courseTitle, lessonTitle]
  );

  return result.rows[0] || null;
}

async function getSubtopicByTitle(client, courseTitle, lessonTitle, subtopicTitle) {
  const result = await client.query(
    `SELECT st.id, st.title
     FROM subtopics st
     JOIN topics tp ON tp.id = st.topic_id
     JOIN lessons ls ON ls.id = tp.lesson_id
     JOIN courses c ON c.id = ls.course_id
     JOIN levels l ON l.id = c.level_id
     WHERE l.name = 'Form 1'
       AND LOWER(c.title) = LOWER($1)
       AND LOWER(ls.title) = LOWER($2)
       AND LOWER(st.title) = LOWER($3)
     LIMIT 1`,
    [courseTitle, lessonTitle, subtopicTitle]
  );

  return result.rows[0] || null;
}

async function upsertQuiz(client, quizSeed) {
  const lesson = await getLessonByTitle(client, quizSeed.courseTitle, quizSeed.lessonTitle);
  if (!lesson) {
    throw new Error(`Lesson not found for quiz: ${quizSeed.courseTitle} -> ${quizSeed.lessonTitle}`);
  }

  const quizResult = await client.query(
    `INSERT INTO quizzes (lesson_id, pass_score)
     VALUES ($1, $2)
     ON CONFLICT (lesson_id) DO UPDATE SET pass_score = EXCLUDED.pass_score
     RETURNING *`,
    [lesson.id, quizSeed.passScore || 80]
  );

  const quiz = quizResult.rows[0];
  await client.query("DELETE FROM questions WHERE quiz_id = $1", [quiz.id]);

  for (const question of quizSeed.questions) {
    await client.query(
      `INSERT INTO questions (quiz_id, text, options, correct_index)
       VALUES ($1, $2, $3, $4)`,
      [quiz.id, question.text, JSON.stringify(question.options), question.correctIndex]
    );
  }
}

async function main() {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    for (const quiz of content.quizzes) {
      await upsertQuiz(client, quiz);
    }

    await client.query("COMMIT");

    console.log(`Seeded ${content.quizzes.length} lesson quizzes for Form 1 science subjects.`);
  } catch (error) {
    await client.query("ROLLBACK");
    console.error("Failed to seed Form 1 science content:", error.message);
    process.exitCode = 1;
  } finally {
    client.release();
    await pool.end();
  }
}

main();
