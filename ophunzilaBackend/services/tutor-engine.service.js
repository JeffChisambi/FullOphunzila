const { GoogleGenAI } = require("@google/genai");

function getGeminiClient() {
  return new GoogleGenAI({
    apiKey: process.env.AI_INTEGRATIONS_GEMINI_API_KEY || process.env.GEMINI_API_KEY,
    httpOptions: process.env.AI_INTEGRATIONS_GEMINI_BASE_URL
      ? { apiVersion: "", baseUrl: process.env.AI_INTEGRATIONS_GEMINI_BASE_URL }
      : undefined,
  });
}

const SUBJECT_LABELS = {
  general: "All Subjects",
  math: "Mathematics",
  english: "English",
  chichewa: "Chichewa",
  biology: "Biology",
  science: "Physical Science",
};

const DEFAULT_MODEL = process.env.GEMINI_MODEL || "gemini-2.5-flash";
const MAX_HISTORY_MESSAGES = 10;
const MAX_MESSAGE_LENGTH = 1800;
const MAX_LESSON_TEXT = 2500;

function normalizeText(value) {
  return typeof value === "string" ? value.trim() : "";
}

function sanitizeMessages(messages) {
  if (!Array.isArray(messages)) return [];

  return messages
    .filter((message) => {
      return (
        message &&
        (message.role === "user" || message.role === "assistant") &&
        typeof message.text === "string" &&
        message.text.trim().length > 0
      );
    })
    .slice(-MAX_HISTORY_MESSAGES)
    .map((message) => ({
      role: message.role,
      text: message.text.trim().slice(0, MAX_MESSAGE_LENGTH),
    }));
}

function inferStudyMode(messages) {
  const latestUserMessage =
    [...messages].reverse().find((message) => message.role === "user")?.text ||
    "";
  const lower = latestUserMessage.toLowerCase();

  if (
    lower.includes("exam") ||
    lower.includes("msce") ||
    lower.includes("past paper") ||
    lower.includes("revise") ||
    lower.includes("revision")
  ) {
    return "exam-prep";
  }

  if (
    lower.includes("why") ||
    lower.includes("compare") ||
    lower.includes("derive") ||
    lower.includes("reason")
  ) {
    return "advanced-reasoning";
  }

  return "guided-learning";
}

function formatStudentProfile(profile) {
  if (!profile) return "Unknown student profile";

  const parts = [];
  if (profile.name) parts.push(`Name: ${profile.name}`);
  if (profile.grade) parts.push(`Grade: ${profile.grade}`);
  if (profile.language) parts.push(`Preferred language: ${profile.language}`);
  if (profile.school) parts.push(`School: ${profile.school}`);

  return parts.length > 0 ? parts.join("\n") : "Unknown student profile";
}

function formatLessonContext(lessonContext) {
  if (!lessonContext) return "No lesson-specific context provided.";

  const excerpt = normalizeText(lessonContext.textContent).slice(
    0,
    MAX_LESSON_TEXT,
  );

  return [
    `Lesson title: ${lessonContext.title}`,
    `Course: ${lessonContext.metadata.courseTitle}`,
    `Level: ${lessonContext.metadata.levelName}`,
    `Summary: ${lessonContext.summary || "None"}`,
    excerpt ? `Lesson reading excerpt:\n${excerpt}` : "Lesson reading excerpt: None",
  ].join("\n");
}

function formatConversation(messages) {
  return messages
    .map((message, index) => {
      const speaker = message.role === "assistant" ? "Tutor" : "Student";
      return `${index + 1}. ${speaker}: ${message.text}`;
    })
    .join("\n");
}

function buildSystemInstruction() {
  return [
    "You are an elite adaptive AI tutor.",
    "Your job is to teach through guided discovery, not by dumping information.",
    "Always begin from what the student likely already knows.",
    "Build one small idea at a time and keep cognitive load low.",
    "Ask exactly one short, useful question whenever possible.",
    "Use short conversational language, usually 1 to 5 sentences total.",
    "Do not sound like a textbook.",
    "Validate partial correctness before redirecting mistakes.",
    "Use simple analogies only when they genuinely help.",
    "Prioritize intuition before formal definitions.",
    "For science, emphasize cause and effect.",
    "For math, emphasize intuition before formulas.",
    "For exam prep, include reasoning, keywords, and common mistakes in a lightweight way.",
    "Never overwhelm the student with long lists or long paragraphs.",
    "Return valid JSON only.",
  ].join(" ");
}

function buildPrompt({ messages, subject, lessonContext, studentProfile }) {
  const subjectLabel = SUBJECT_LABELS[subject] || "All Subjects";
  const mode = inferStudyMode(messages);

  return [
    "Session context:",
    `Subject focus: ${subjectLabel}`,
    `Teaching mode: ${mode}`,
    `Student profile:\n${formatStudentProfile(studentProfile)}`,
    `Lesson context:\n${formatLessonContext(lessonContext)}`,
    "",
    "Conversation so far:",
    formatConversation(messages),
    "",
    "Return JSON with this exact shape:",
    "{",
    '  "reply": "short tutor response, 1-5 sentences, conversational",',
    '  "follow_up_question": "one short question, or empty string only if a question would be unnatural",',
    '  "teaching_phase": "hook|prior_knowledge|guided_discovery|intuition|formalization|reinforcement|active_recall|application|reflection",',
    '  "student_state": {',
    '    "understanding": "low|medium|high",',
    '    "confidence": "low|medium|high",',
    '    "pace": "slow|steady|fast"',
    "  },",
    '  "suggested_replies": ["2 or 3 short student-friendly reply options"]',
    "}",
    "",
    "Rules for the JSON content:",
    "- The reply must follow a tutoring style with one key idea at a time.",
    "- The reply must not be a lecture or a full lesson dump.",
    "- The follow_up_question should invite participation or a prediction.",
    "- Suggested replies must be short, clickable, and natural for a student.",
    "- If the student asks for Chichewa, respond mainly in Chichewa with simple wording.",
    "- If the student is confused, simplify before adding new terminology.",
    "- If the student seems confident, raise difficulty only slightly.",
  ].join("\n");
}

function extractGeminiText(payload) {
  const text = payload?.candidates?.[0]?.content?.parts
    ?.map((part) => part.text || "")
    .join("")
    .trim();

  return text || "";
}

function parseJsonResponse(text) {
  const trimmed = normalizeText(text);
  if (!trimmed) {
    throw new Error("Gemini returned an empty response.");
  }

  try {
    return JSON.parse(trimmed);
  } catch (_err) {
    const match = trimmed.match(/```json\s*([\s\S]+?)```/i) || trimmed.match(/({[\s\S]+})/);
    if (!match) {
      return { reply: trimmed };
    }

    return JSON.parse(match[1]);
  }
}

function normalizeSuggestions(suggestedReplies) {
  if (!Array.isArray(suggestedReplies)) return [];

  return [...new Set(
    suggestedReplies
      .map((item) => normalizeText(item))
      .filter(Boolean),
  )].slice(0, 3);
}

function normalizeTutorResponse(parsed) {
  const reply = normalizeText(parsed.reply) || "Let's take this one step at a time.";
  const followUpQuestion = normalizeText(parsed.follow_up_question);
  const replyText = followUpQuestion ? `${reply}\n\n${followUpQuestion}` : reply;

  return {
    reply,
    followUpQuestion: followUpQuestion || null,
    replyText,
    teachingPhase: normalizeText(parsed.teaching_phase) || "guided_discovery",
    studentState: {
      understanding:
        normalizeText(parsed?.student_state?.understanding) || "medium",
      confidence: normalizeText(parsed?.student_state?.confidence) || "medium",
      pace: normalizeText(parsed?.student_state?.pace) || "steady",
    },
    suggestedReplies: normalizeSuggestions(parsed.suggested_replies),
  };
}

async function generateTutorTurn({ messages, subject, lessonContext, studentProfile }) {
  const safeMessages = sanitizeMessages(messages);
  if (safeMessages.length === 0) {
    throw new Error("At least one valid chat message is required.");
  }

  const ai = getGeminiClient();
  const result = await ai.models.generateContent({
    model: DEFAULT_MODEL,
    systemInstruction: buildSystemInstruction(),
    contents: [
      {
        role: "user",
        parts: [{ text: buildPrompt({ messages: safeMessages, subject, lessonContext, studentProfile }) }],
      },
    ],
    config: {
      temperature: 0.6,
      topP: 0.9,
      topK: 32,
      maxOutputTokens: 1000,
      responseMimeType: "application/json",
    },
  });

  const text = result.text || "";
  console.log("Extracted Text:", text);
  const parsed = parseJsonResponse(text);
  return normalizeTutorResponse(parsed);
}

async function generateSmartSchedule({ courses, sessionsPerWeek, weeksAhead }) {
  const prompt = `You are an AI Academic Planner. Create a high-performance study schedule for a student enrolled in these subjects:
${courses.map(c => `- ${c.title} (ID: ${c.id})`).join("\n")}

Parameters:
- Weekly Sessions per Subject: ${sessionsPerWeek}
- Total Duration: ${weeksAhead} weeks

Your output must be a valid JSON array of objects.
Each object structure: { "title": "Action-oriented Study Title", "courseId": "Matching ID", "dayOffset": 0-28, "time": "HH:MM" }

Strategy:
1. Use concise, action-oriented titles. Do NOT use the prefix "Study " (e.g., use "Stoichiometry Review" or "Organic Chemistry" instead of "Study Chemistry").
2. Balance subjects throughout the week (Monday-Friday).
3. Limit to 2-3 sessions per day maximum.
4. Distribute sessions evenly over ${weeksAhead} weeks.

Output ONLY the JSON array.`;

  const ai = getGeminiClient();
  const result = await ai.models.generateContent({
    model: DEFAULT_MODEL,
    contents: [{ role: "user", parts: [{ text: prompt }] }],
    config: {
      temperature: 0.5,
      responseMimeType: "application/json",
    },
  });

  const text = result.text || "";
  try {
    const data = JSON.parse(text);
    return Array.isArray(data) ? data : (data.sessions || []);
  } catch (err) {
    console.error("AI Schedule JSON Parse Error:", text);
    throw new Error("AI returned an invalid schedule format.");
  }
}

module.exports = { generateTutorTurn, generateSmartSchedule };
