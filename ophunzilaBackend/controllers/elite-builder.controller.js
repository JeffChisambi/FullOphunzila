const pool        = require("../models/db");
const { success, error } = require("../utils/response");
const { GoogleGenAI } = require("@google/genai");

/* ─────────────────────────────────────────
   Gemini client (same pattern as tutor engine)
───────────────────────────────────────── */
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
   Prompt builder — generates rich HTML for one subtopic
───────────────────────────────────────── */
function buildSubtopicPrompt({ course, topicTitle, subtopicTitle, lessonTitle, techniques, previousContext }) {
  const useFP      = techniques.includes("first_principles");
  const useFeynman = techniques.includes("feynman");

  return `You are an elite curriculum writer creating educational content for a learning platform targeting secondary school students (MSCE level in Malawi).

Course: ${course}
Lesson: ${lessonTitle}
Topic: ${topicTitle}
Subtopic: ${subtopicTitle}

PREVIOUS CONTEXT (What the student has learned so far in this lesson):
${previousContext || "None yet. This is the first subtopic in this lesson."}

Your job is to produce educational content for this subtopic.
Because we don't want to overwhelm students with a massive dump of information, you MUST structure the content into simple, absorbable chunks. You will achieve this by splitting the explanation into a sequence of multiple reasonable blocks.
The generator must be aware of the context provided above to ensure seamless continuation and avoid redundancy.

═══════════════════════════════════════════
CONTENT REQUIREMENTS
═══════════════════════════════════════════

1. CORE EXPLANATION (Required)
   - Begin from FIRST PRINCIPLES: strip the concept to its fundamental truth. Ask "why does this exist?" before explaining what it is.
   - Build understanding bottom-up: intuition → concept → definition → examples → applications.
   - Use clear, concise language. Avoid jargon without explanation.
   - Include at least one concrete real-world example relevant to a Malawian student.
   - Use analogies to bridge the unfamiliar with the familiar.
${useFP ? `
2. FIRST PRINCIPLES BREAKDOWN (Required)
   - Identify the 2-3 foundational truths this concept rests on.
   - Show how the subtopic FOLLOWS LOGICALLY from those truths.
   - Use a step-by-step reasoning chain.
` : ""}
${useFeynman ? `
3. FEYNMAN TEACH-BACK EXERCISE (Required)
   - Include a "Teach It Back" section where the student imagines explaining this subtopic to a curious 12-year-old.
   - Provide a prompt like: "Now it's your turn. Explain [subtopicTitle] as if you are teaching a younger student. Use simple words and a real-life example."
   - Include 3 guided hints the student can reveal if stuck.
   - This deepens understanding through the act of teaching.
` : ""}
4. KEY POINTS SUMMARY
   - Bullet-point recap of the 3-5 most important facts.
   - Each point max 1 sentence.

5. COMMON MISCONCEPTIONS
   - List 2-3 things students often get wrong about this subtopic.
   - Briefly explain why each misconception is wrong.

6. QUICK CHECK QUESTION
   - One thought-provoking question (NOT multiple choice) that makes the student think deeply.
   - Provide the model answer hidden in a <details> tag.

═══════════════════════════════════════════
HTML FORMATTING RULES
═══════════════════════════════════════════

Return ONLY valid semantic HTML (no markdown). Use:
- <h3> for section headers
- <p> for paragraphs
- <ul>/<ol> for lists
- <blockquote> for key definitions or important statements
- <strong> for emphasis
- <em> for key terms (first use)
- <details><summary>Show Answer</summary>...</details> for hidden content
- <div class="first-principles-box"> for first-principles sections
- <div class="feynman-box"> for Feynman sections
- <div class="misconception-box"> for misconception sections
- <div class="key-points"> for key points
- <div class="quick-check"> for the check question

Do NOT include <html>, <head>, <body>, <style>, or <script> tags.
Do NOT use markdown formatting outside of the JSON structure.
Do NOT add placeholder text — write actual educational content.
Write as if a world-class teacher is explaining this personally to a motivated student.

Return ONLY a valid JSON object matching this exact schema:
{
  "blocks": [
    "<h3>Block 1 Title</h3><p>Content...</p>",
    "<h3>Block 2 Title</h3><p>Content...</p>"
  ]
}`;
}

/* ─────────────────────────────────────────
   Prompt builder — refines existing HTML for one subtopic
   Supports both full regeneration and targeted instruction-based refinement.
───────────────────────────────────────── */
function buildRefinePrompt({ course, topicTitle, subtopicTitle, lessonTitle, existingHtml, instruction, techniques }) {
  const hasExisting = existingHtml && existingHtml.trim().length > 0;
  const isRegenerate = !instruction || instruction.trim().length === 0;
  const useFP      = techniques.includes("first_principles");
  const useFeynman = techniques.includes("feynman");

  if (isRegenerate) {
    return `You are an elite curriculum writer creating educational content for a learning platform targeting secondary school students (MSCE level in Malawi).

Course: ${course}
Lesson: ${lessonTitle}
Topic: ${topicTitle}
Subtopic: ${subtopicTitle}

Your job is to produce a single rich HTML explanation block for this subtopic.
Apply the same FIRST PRINCIPLES and FEYNMAN techniques if requested.

Return ONLY valid semantic HTML (no markdown). Do NOT include <html>, <head>, <body>, <style>, or <script> tags.
Do NOT add placeholder text — write actual educational content.`;
  }

  return `You are an elite curriculum editor refining existing educational content.

Context:
- Course: ${course}
- Lesson: ${lessonTitle}
- Topic: ${topicTitle}
- Subtopic: ${subtopicTitle}

Instructor's instruction:
"${instruction.trim()}"

Existing HTML content to refine:
${hasExisting ? existingHtml : "(No existing content — generate fresh.)"}${useFP ? `

Ensure the refined content includes a First Principles breakdown section.` : ""}${useFeynman ? `
Ensure the refined content includes a Feynman Teach-Back exercise section.` : ""}

Rules:
- Apply ONLY the changes the instructor requested. Do not change what is already correct.
- Keep all sections that were not mentioned in the instruction.
- Return ONLY valid semantic HTML (no markdown, no wrappers).
- Make the content richer, clearer, and more pedagogically sound.
- Do not add placeholder text — write real educational content.`;
}

async function generateSubtopicContent(params) {
  const ai = getGeminiClient();
  const result = await ai.models.generateContent({
    model: MODEL,
    contents: [{ role: "user", parts: [{ text: buildSubtopicPrompt(params) }] }],
    config: {
      temperature: 0.65,
      topP: 0.92,
      maxOutputTokens: 6000,
      responseMimeType: "application/json",
    },
  });

  const text = (result.text || "").trim();
  try {
    const parsed = JSON.parse(text);
    if (parsed.blocks && Array.isArray(parsed.blocks)) {
      return parsed.blocks;
    }
    return [text];
  } catch (err) {
    console.error("Failed to parse JSON from AI response. Returning raw text as array.", err.message);
    return [text.replace(/^```json\s*/i, "").replace(/```\s*$/i, "").trim()];
  }
}

/* ─────────────────────────────────────────
   POST /admin/lessons/:lessonId/elite-build
   Body: { syllabus, techniques }
   syllabus = { course, topics: [{ title, subtopics: string[] }] }
   techniques = ["first_principles", "feynman"]
───────────────────────────────────────── */
async function eliteBuild(req, res) {
  const { lessonId } = req.params;
  const { syllabus, techniques = ["first_principles", "feynman"] } = req.body;

  /* ── Validate inputs ── */
  if (!syllabus || !Array.isArray(syllabus.topics) || syllabus.topics.length === 0) {
    return error(res, "syllabus.topics must be a non-empty array.", 400);
  }

  /* ── Verify lesson exists ── */
  const lessonCheck = await pool.query(
    "SELECT id, title FROM lessons WHERE id = $1",
    [lessonId]
  );
  if (lessonCheck.rows.length === 0) {
    return error(res, "Lesson not found.", 404);
  }
  const lessonTitle = lessonCheck.rows[0].title;

  const course    = syllabus.course || "General";
  const topicsIn  = syllabus.topics;

  const client = await pool.connect();
  const generatedStructure = [];
  let lessonContextText = "";

  try {
    await client.query("BEGIN");

    for (let ti = 0; ti < topicsIn.length; ti++) {
      const topicDef = topicsIn[ti];
      if (!topicDef.title) continue;

      /* Create topic */
      const topicRes = await client.query(
        `INSERT INTO topics (lesson_id, title, topic_order)
         VALUES ($1, $2, $3) RETURNING *`,
        [lessonId, topicDef.title.trim(), ti + 1]
      );
      const topic = topicRes.rows[0];
      const topicEntry = { ...topic, subtopics: [] };

      const subtopicsIn = Array.isArray(topicDef.subtopics) ? topicDef.subtopics : [];

      for (let si = 0; si < subtopicsIn.length; si++) {
        const rawSubtopic = subtopicsIn[si];
        const subtopicTitle = typeof rawSubtopic === "string"
          ? rawSubtopic.trim()
          : (rawSubtopic.title || "").trim();

        if (!subtopicTitle) continue;

        /* Create subtopic */
        const subRes = await client.query(
          `INSERT INTO subtopics (topic_id, title, subtopic_order)
           VALUES ($1, $2, $3) RETURNING *`,
          [topic.id, subtopicTitle, si + 1]
        );
        const subtopic = subRes.rows[0];

        /* Generate AI content for this subtopic (returns array of blocks) */
        let blocks = [];
        try {
          blocks = await generateSubtopicContent({
            course,
            lessonTitle,
            topicTitle:    topic.title,
            subtopicTitle,
            techniques,
            previousContext: lessonContextText.substring(Math.max(0, lessonContextText.length - 3000)),
          });
        } catch (aiErr) {
          console.error(`AI generation failed for subtopic "${subtopicTitle}":`, aiErr.message);
          blocks = [`<p><strong>Content generation failed for "${subtopicTitle}".</strong> Please add content manually.</p>`];
        }

        const explanationsForSubtopic = [];
        /* Save explanation blocks */
        for (let b = 0; b < blocks.length; b++) {
          const htmlContent = blocks[b];
          const expRes = await client.query(
            `INSERT INTO explanation_blocks (subtopic_id, text_content, images, block_order)
             VALUES ($1, $2, $3, $4) RETURNING *`,
            [subtopic.id, htmlContent, JSON.stringify([]), b + 1]
          );
          explanationsForSubtopic.push(expRes.rows[0]);
          
          // Append a chunk of the generated HTML to the lesson context
          lessonContextText += "\n" + htmlContent;
        }

        topicEntry.subtopics.push({
          ...subtopic,
          explanations: explanationsForSubtopic,
        });
      }

      generatedStructure.push(topicEntry);
    }

    await client.query("COMMIT");

    return success(res, {
      lessonId,
      lessonTitle,
      structure: generatedStructure,
      stats: {
        topics:    generatedStructure.length,
        subtopics: generatedStructure.reduce((a, t) => a + t.subtopics.length, 0),
      },
    }, 201);

  } catch (err) {
    await client.query("ROLLBACK");
    console.error("eliteBuild error:", err.message);
    return error(res, "Elite build failed. " + err.message, 500);
  } finally {
    client.release();
  }
}

/* ─────────────────────────────────────────
   POST /admin/lessons/:lessonId/elite-build/preview
   Generates content for a single subtopic for preview — no DB write.
───────────────────────────────────────── */
async function previewSubtopic(req, res) {
  const { lessonId } = req.params;
  const { course, topicTitle, subtopicTitle, techniques = ["first_principles", "feynman"] } = req.body;

  if (!subtopicTitle) return error(res, "subtopicTitle is required.", 400);

  const lessonCheck = await pool.query("SELECT title FROM lessons WHERE id = $1", [lessonId]);
  if (lessonCheck.rows.length === 0) return error(res, "Lesson not found.", 404);

  try {
    const blocks = await generateSubtopicContent({
      course: course || "General",
      lessonTitle: lessonCheck.rows[0].title,
      topicTitle:  topicTitle || "General Topic",
      subtopicTitle,
      techniques,
      previousContext: "",
    });
    return success(res, { html: blocks.join("\n<hr class='my-6 border-border border-t-2' />\n") });
  } catch (err) {
    console.error("previewSubtopic error:", err.message);
    return error(res, "Preview generation failed.", 500);
  }
}

/* ─────────────────────────────────────────
   POST /admin/lessons/:lessonId/refine-block
   Refines or regenerates a single explanation block.
   Body: { course, topicTitle, subtopicTitle, existingHtml, instruction, techniques }
   Returns: { html } — no DB write; caller decides whether to accept.
───────────────────────────────────────── */
async function refineBlock(req, res) {
  const { lessonId } = req.params;
  const {
    course = "General",
    topicTitle = "",
    subtopicTitle,
    existingHtml = "",
    instruction = "",
    techniques = ["first_principles", "feynman"],
  } = req.body;

  if (!subtopicTitle) return error(res, "subtopicTitle is required.", 400);

  const lessonCheck = await pool.query("SELECT title FROM lessons WHERE id = $1", [lessonId]);
  if (lessonCheck.rows.length === 0) return error(res, "Lesson not found.", 404);

  try {
    const ai = getGeminiClient();
    const prompt = buildRefinePrompt({
      course,
      lessonTitle: lessonCheck.rows[0].title,
      topicTitle,
      subtopicTitle,
      existingHtml,
      instruction,
      techniques,
    });

    const result = await ai.models.generateContent({
      model: MODEL,
      contents: [{ role: "user", parts: [{ text: prompt }] }],
      config: { temperature: 0.6, topP: 0.92, maxOutputTokens: 3000 },
    });

    const html = (result.text || "")
      .trim()
      .replace(/^```html\s*/i, "")
      .replace(/```\s*$/i, "")
      .trim();

    return success(res, { html });
  } catch (err) {
    console.error("refineBlock error:", err.message);
    return error(res, "Refinement failed. " + err.message, 500);
  }
}

module.exports = { eliteBuild, previewSubtopic, refineBlock };

