const pool = require("../models/db");

async function fetchLessonContentMap(lessonId) {
  const result = await pool.query(
    "SELECT * FROM lesson_content WHERE lesson_id = $1",
    [lessonId],
  );

  const map = { video: null, reading: null, audio: null };
  for (const row of result.rows) {
    map[row.type] = row;
  }

  return map;
}

async function getLessonContextData(lessonId) {
  const result = await pool.query(
    `SELECT l.id, l.title, l.description, l.lesson_order,
            c.id AS course_id, c.title AS course_title,
            lv.id AS level_id, lv.name AS level_name
     FROM lessons l
     JOIN courses c  ON c.id = l.course_id
     JOIN levels  lv ON lv.id = c.level_id
     WHERE l.id = $1`,
    [lessonId],
  );

  if (result.rows.length === 0) {
    return null;
  }

  const meta = result.rows[0];
  const content = await fetchLessonContentMap(lessonId);
  const textContent = content.reading ? content.reading.text_content : null;
  const summary =
    meta.description ||
    (textContent
      ? textContent.slice(0, 300).trim() +
        (textContent.length > 300 ? "..." : "")
      : null) ||
    null;

  return {
    lessonId: meta.id,
    title: meta.title,
    description: meta.description,
    summary,
    textContent,
    metadata: {
      lessonOrder: meta.lesson_order,
      courseId: meta.course_id,
      courseTitle: meta.course_title,
      levelId: meta.level_id,
      levelName: meta.level_name,
      hasVideo: content.video !== null,
      hasReading: content.reading !== null,
      hasAudio: content.audio !== null,
    },
  };
}

module.exports = { fetchLessonContentMap, getLessonContextData };
