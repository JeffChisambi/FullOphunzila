const pool = require("../models/db");
const { success, error } = require("../utils/response");
const { getLessonContextData } = require("../services/lesson-context.service");
const { generateTutorTurn } = require("../services/tutor-engine.service");
const { generateSpeech } = require("../services/tts.service");

async function getStudentProfile(userId) {
  const result = await pool.query(
    "SELECT name, grade, language, school FROM users WHERE id = $1",
    [userId],
  );

  return result.rows[0] || null;
}

async function chatWithTutor(req, res) {
  try {
    const { messages, subject = "general", lessonId = null } = req.body || {};

    if (!Array.isArray(messages) || messages.length === 0) {
      return error(res, "messages must be a non-empty array.", 400);
    }

    let lessonContext = null;
    if (lessonId) {
      lessonContext = await getLessonContextData(lessonId);
      if (!lessonContext) {
        return error(res, "Lesson context not found.", 404);
      }
    }

    const studentProfile = await getStudentProfile(req.user.userId);
    const tutorResponse = await generateTutorTurn({
      messages,
      subject,
      lessonContext,
      studentProfile,
    });

    return success(res, tutorResponse);
  } catch (err) {
    console.error("chatWithTutor error:", err.message);

    if (err.message.includes("GEMINI_API_KEY")) {
      return error(res, "Gemini API key is not configured on the server.", 503);
    }

    if (err.message.startsWith("Gemini API error")) {
      return error(res, err.message, 502);
    }

    return error(res, "Could not generate tutor response.", 500);
  }
}

async function speak(req, res) {
  try {
    const { text } = req.body || {};
    if (!text) return error(res, "Text is required.", 400);

    const speechResponse = await generateSpeech(text);
    console.log("ElevenLabs API Response Status:", speechResponse.status);
    
    // Set headers for audio streaming
    res.setHeader("Content-Type", "audio/mpeg");
    
    const { Readable } = require("stream");
    Readable.fromWeb(speechResponse.body).pipe(res);
  } catch (err) {
    console.error("speak error:", err.message);
    return error(res, err.message, 500);
  }
}

module.exports = { chatWithTutor, speak };
