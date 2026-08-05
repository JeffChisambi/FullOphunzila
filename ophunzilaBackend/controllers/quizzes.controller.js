const pool = require("../models/db");
const { success, error } = require("../utils/response");
const { GoogleGenAI } = require("@google/genai");

function getGeminiClient() {
  return new GoogleGenAI({
    apiKey: process.env.AI_INTEGRATIONS_GEMINI_API_KEY || process.env.GEMINI_API_KEY,
    httpOptions: process.env.AI_INTEGRATIONS_GEMINI_BASE_URL
      ? { apiVersion: "", baseUrl: process.env.AI_INTEGRATIONS_GEMINI_BASE_URL }
      : undefined,
  });
}
const MODEL = process.env.GEMINI_MODEL || "gemini-2.5-flash";

/* ─────────────────────────────────────────
   POST /quizzes/:lessonId/elite-build
   AI-generates a quiz based on lesson content
───────────────────────────────────────── */
async function eliteQuizBuild(req, res) {
  try {
    const { lessonId } = req.params;
    const { questionCount = 5 } = req.body;

    const lessonRes = await pool.query("SELECT title FROM lessons WHERE id = $1", [lessonId]);
    if (lessonRes.rows.length === 0) return error(res, "Lesson not found.", 404);
    const lessonTitle = lessonRes.rows[0].title;

    const contentRes = await pool.query(
      `SELECT t.title as topic, s.title as subtopic, e.text_content
       FROM topics t
       JOIN subtopics s ON s.topic_id = t.id
       JOIN explanation_blocks e ON e.subtopic_id = s.id
       WHERE t.lesson_id = $1
       ORDER BY t.topic_order, s.subtopic_order, e.block_order`,
      [lessonId]
    );

    let contentText = "";
    contentRes.rows.forEach(r => {
      contentText += `Topic: ${r.topic}\nSubtopic: ${r.subtopic}\n${r.text_content}\n\n`;
    });

    if (!contentText) {
      return error(res, "Cannot build elite quiz: Lesson has no AI content yet. Build the lesson content first.", 400);
    }

    const prompt = `You are an elite curriculum assessor creating educational content for secondary school students.
Based on the following lesson content for "${lessonTitle}", generate exactly ${questionCount} highly relevant multiple-choice questions that deeply test the student's understanding of the concepts taught.
Each question should have exactly 4 options. Indicate the correct option index (0, 1, 2, or 3). Do not include formatting in the question text or options (plain text only).

Lesson Content:
${contentText.substring(0, 60000)}

Return ONLY a valid JSON object matching this schema, without any markdown blocks outside the JSON:
{
  "questions": [
    {
      "text": "Question text?",
      "options": ["Option A", "Option B", "Option C", "Option D"],
      "correctIndex": 0
    }
  ]
}`;

    const ai = getGeminiClient();
    const result = await ai.models.generateContent({
      model: MODEL,
      contents: [{ role: "user", parts: [{ text: prompt }] }],
      config: { temperature: 0.7, topP: 0.95 },
    });

    let jsonStr = (result.text || "").trim();
    jsonStr = jsonStr.replace(/^```json\s*/i, "").replace(/^```\s*/i, "").replace(/```\s*$/i, "").trim();

    const parsed = JSON.parse(jsonStr);
    if (!parsed.questions || !Array.isArray(parsed.questions)) {
      throw new Error("Invalid AI output format.");
    }

    const quizRes = await pool.query(
      `INSERT INTO quizzes (lesson_id, pass_score) VALUES ($1, 80)
       ON CONFLICT (lesson_id) DO UPDATE SET pass_score = quizzes.pass_score
       RETURNING id`,
      [lessonId]
    );
    const quizId = quizRes.rows[0].id;

    let insertedCount = 0;
    for (const q of parsed.questions) {
      if (!q.text || !Array.isArray(q.options) || q.options.length !== 4 || typeof q.correctIndex !== "number") continue;
      await pool.query(
        `INSERT INTO questions (quiz_id, text, options, correct_index) VALUES ($1, $2, $3, $4)`,
        [quizId, q.text, JSON.stringify(q.options), q.correctIndex]
      );
      insertedCount++;
    }

    return success(res, { message: `Generated and added ${insertedCount} questions.`, count: insertedCount });
  } catch (err) {
    console.error("eliteQuizBuild error:", err.message);
    return error(res, "Failed to generate AI quiz: " + err.message, 500);
  }
}



/* ─────────────────────────────────────────
   GET /quizzes/:lessonId
───────────────────────────────────────── */
async function getQuizByLesson(req, res) {
  try {
    const { lessonId } = req.params;
    const quizResult = await pool.query(
      "SELECT * FROM quizzes WHERE lesson_id = $1",
      [lessonId]
    );
    if (quizResult.rows.length === 0) {
      return success(res, { quiz: null, questions: [] });
    }
    const quiz = quizResult.rows[0];
    const questionsResult = await pool.query(
      "SELECT * FROM questions WHERE quiz_id = $1 ORDER BY created_at ASC",
      [quiz.id]
    );
    return success(res, { quiz, questions: questionsResult.rows });
  } catch (err) {
    console.error("getQuizByLesson error:", err.message);
    return error(res, "Could not retrieve quiz.", 500);
  }
}

/* ─────────────────────────────────────────
   POST /quizzes  (admin only)
   Creates or updates a quiz for a lesson.
───────────────────────────────────────── */
async function createOrUpdateQuiz(req, res) {
  try {
    const { lessonId, passScore = 80 } = req.body;
    if (!lessonId) return error(res, "lessonId is required.");
    if (passScore < 0 || passScore > 100) return error(res, "passScore must be 0–100.");

    const lessonCheck = await pool.query("SELECT id FROM lessons WHERE id = $1", [lessonId]);
    if (lessonCheck.rows.length === 0) return error(res, "Lesson not found.", 404);

    const result = await pool.query(
      `INSERT INTO quizzes (lesson_id, pass_score) VALUES ($1, $2)
       ON CONFLICT (lesson_id) DO UPDATE SET pass_score = EXCLUDED.pass_score
       RETURNING *`,
      [lessonId, passScore]
    );
    return success(res, { quiz: result.rows[0] }, 201);
  } catch (err) {
    console.error("createOrUpdateQuiz error:", err.message);
    return error(res, "Could not create quiz.", 500);
  }
}

/* ─────────────────────────────────────────
   POST /quizzes/:quizId/questions  (admin only)
───────────────────────────────────────── */
async function addQuestion(req, res) {
  try {
    const { quizId } = req.params;
    const { text, options, correctIndex } = req.body;

    if (!text || text.trim().length < 3) return error(res, "Question text must be at least 3 characters.");
    if (!Array.isArray(options) || options.length !== 4) return error(res, "Exactly 4 options required.");
    if (correctIndex === undefined || correctIndex < 0 || correctIndex > 3)
      return error(res, "correctIndex must be 0–3.");

    const quizCheck = await pool.query("SELECT id FROM quizzes WHERE id = $1", [quizId]);
    if (quizCheck.rows.length === 0) return error(res, "Quiz not found.", 404);

    const result = await pool.query(
      `INSERT INTO questions (quiz_id, text, options, correct_index)
       VALUES ($1, $2, $3, $4) RETURNING *`,
      [quizId, text.trim(), JSON.stringify(options), correctIndex]
    );
    return success(res, { question: result.rows[0] }, 201);
  } catch (err) {
    console.error("addQuestion error:", err.message);
    return error(res, "Could not add question.", 500);
  }
}

/* ─────────────────────────────────────────
   DELETE /quizzes/questions/:questionId  (admin only)
───────────────────────────────────────── */
async function deleteQuestion(req, res) {
  try {
    const { questionId } = req.params;
    const result = await pool.query(
      "DELETE FROM questions WHERE id = $1 RETURNING id",
      [questionId]
    );
    if (result.rows.length === 0) return error(res, "Question not found.", 404);
    return success(res, { message: "Question deleted." });
  } catch (err) {
    console.error("deleteQuestion error:", err.message);
    return error(res, "Could not delete question.", 500);
  }
}

/* ─────────────────────────────────────────
   GET /quizzes/all  (student — public list)
   Returns every quiz that has at least 1 question, with lesson + course info.
───────────────────────────────────────── */
async function getAllQuizzes(req, res) {
  try {
    const result = await pool.query(
      `SELECT
         q.id,
         q.lesson_id,
         q.pass_score,
         l.title       AS lesson_title,
         c.id          AS course_id,
         c.title       AS course_title,
         COUNT(qs.id)  AS question_count
       FROM quizzes q
       JOIN lessons l ON l.id = q.lesson_id
       JOIN courses c ON c.id = l.course_id
       LEFT JOIN questions qs ON qs.quiz_id = q.id
       WHERE c.is_published = TRUE
       GROUP BY q.id, q.lesson_id, q.pass_score, l.title, c.id, c.title
       HAVING COUNT(qs.id) > 0
       ORDER BY c.title ASC, l.title ASC`
    );

    const quizzes = await Promise.all(
      result.rows.map(async (quiz) => {
        const qsResult = await pool.query(
          "SELECT id, text, options, correct_index FROM questions WHERE quiz_id = $1 ORDER BY created_at ASC",
          [quiz.id]
        );
        return {
          ...quiz,
          question_count: parseInt(quiz.question_count, 10),
          questions: qsResult.rows,
        };
      })
    );

    return success(res, { quizzes });
  } catch (err) {
    console.error("getAllQuizzes error:", err.message);
    return error(res, "Could not retrieve quizzes.", 500);
  }
}

module.exports = { getQuizByLesson, getAllQuizzes, createOrUpdateQuiz, addQuestion, deleteQuestion, eliteQuizBuild };
