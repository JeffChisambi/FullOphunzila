require("dotenv").config();

const pool = require("../models/db");

async function upsertLevel(client, name) {
  const existing = await client.query("SELECT * FROM levels WHERE name = $1 LIMIT 1", [name]);
  if (existing.rows[0]) return existing.rows[0];

  const created = await client.query("INSERT INTO levels (name) VALUES ($1) RETURNING *", [name]);
  return created.rows[0];
}

async function upsertCourse(client, levelId, course) {
  // Atomic upsert — the unique index idx_courses_level_lower_title on
  // (level_id, LOWER(title)) guarantees exactly one row per subject per
  // level and prevents cross-level contamination.
  const result = await client.query(
    `INSERT INTO courses (title, description, level_id, is_published)
     VALUES ($1, $2, $3, $4)
     ON CONFLICT (level_id, LOWER(title))
     DO UPDATE SET description  = EXCLUDED.description,
                   is_published = EXCLUDED.is_published
     RETURNING *`,
    [course.title, course.description, levelId, course.isPublished !== false]
  );
  return result.rows[0];
}

async function upsertLesson(client, courseId, lesson, lessonOrder) {
  // Atomic upsert — the unique index idx_lessons_course_lower_title on
  // (course_id, LOWER(title)) guarantees each lesson title is unique
  // within its own course, so Form 3 and Form 4 lessons with the same
  // name cannot collide with each other.
  const result = await client.query(
    `INSERT INTO lessons (title, description, course_id, lesson_order)
     VALUES ($1, $2, $3, $4)
     ON CONFLICT (course_id, LOWER(title))
     DO UPDATE SET description  = EXCLUDED.description,
                   lesson_order = EXCLUDED.lesson_order
     RETURNING *`,
    [lesson.title, lesson.description, courseId, lessonOrder]
  );
  return result.rows[0];
}

async function rebuildLessonStructure(client, lessonId, topics) {
  await client.query("DELETE FROM topics WHERE lesson_id = $1", [lessonId]);

  for (let topicIndex = 0; topicIndex < topics.length; topicIndex += 1) {
    const topic = topics[topicIndex];
    const topicResult = await client.query(
      `INSERT INTO topics (lesson_id, title, topic_order)
       VALUES ($1, $2, $3)
       RETURNING *`,
      [lessonId, topic.title, topicIndex + 1]
    );

    const topicId = topicResult.rows[0].id;

    for (let subtopicIndex = 0; subtopicIndex < topic.subtopics.length; subtopicIndex += 1) {
      const subtopic = topic.subtopics[subtopicIndex];
      const subtopicResult = await client.query(
        `INSERT INTO subtopics (topic_id, title, subtopic_order)
         VALUES ($1, $2, $3)
         RETURNING *`,
        [topicId, subtopic.title, subtopicIndex + 1]
      );

      const subtopicId = subtopicResult.rows[0].id;

      for (let blockIndex = 0; blockIndex < subtopic.blocks.length; blockIndex += 1) {
        await client.query(
          `INSERT INTO explanation_blocks (subtopic_id, text_content, block_order)
           VALUES ($1, $2, $3)`,
          [subtopicId, subtopic.blocks[blockIndex], blockIndex + 1]
        );
      }
    }
  }
}

async function syncDiscussionTopicForLesson(client, lessonId, lessonTitle, subject, lessonTopics) {
  // 1. Ensure a discussion_topic exists for this lesson
  const discTopicRes = await client.query(
    "SELECT id FROM discussion_topics WHERE lesson_id = $1 LIMIT 1",
    [lessonId]
  );

  let discTopicId;
  if (discTopicRes.rows.length === 0) {
    const insertRes = await client.query(
      "INSERT INTO discussion_topics (lesson_id, title, subject) VALUES ($1, $2, $3) RETURNING id",
      [lessonId, `${lessonTitle} - Collaborative Exploration`, subject]
    );
    discTopicId = insertRes.rows[0].id;
  } else {
    discTopicId = discTopicRes.rows[0].id;
  }

  // 2. Ensure discussion_subtopics match the lesson's topics
  for (const currTopic of lessonTopics) {
    const discSubtopicRes = await client.query(
      "SELECT id FROM discussion_subtopics WHERE topic_id = $1 AND title = $2 LIMIT 1",
      [discTopicId, currTopic.title]
    );

    let discSubtopicId;
    if (discSubtopicRes.rows.length === 0) {
      const insertSubRes = await client.query(
        "INSERT INTO discussion_subtopics (topic_id, title, order_index) VALUES ($1, $2, $3) RETURNING id",
        [discTopicId, currTopic.title, 1]
      );
      discSubtopicId = insertSubRes.rows[0].id;
      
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

async function seedSyllabus(client, syllabus) {
  const level = await upsertLevel(client, syllabus.levelName);
  const course = await upsertCourse(client, level.id, syllabus.course);

  for (let lessonIndex = 0; lessonIndex < syllabus.course.lessons.length; lessonIndex += 1) {
    const lesson = syllabus.course.lessons[lessonIndex];
    const lessonRow = await upsertLesson(client, course.id, lesson, lessonIndex + 1);
    await rebuildLessonStructure(client, lessonRow.id, lesson.topics);
    await syncDiscussionTopicForLesson(client, lessonRow.id, lesson.title, course.title, lesson.topics);
  }

  return {
    levelName: syllabus.levelName,
    title: syllabus.course.title,
    lessonCount: syllabus.course.lessons.length,
  };
}

async function main() {
  const targetArg = (process.argv[2] || "").toLowerCase();
  const syllabi = {
    physics: require("../data/syllabi/form1-physics-malawi"),
    chemistry: require("../data/syllabi/form1-chemistry-malawi"),
    biology: require("../data/syllabi/form1-biology-malawi"),
    mathematics: require("../data/syllabi/form1-mathematics-malawi"),
    geography: require("../data/syllabi/form1-geography-malawi"),
    english: require("../data/syllabi/form1-english-malawi"),
    agriculture: require("../data/syllabi/form1-agriculture-malawi"),
    history: require("../data/syllabi/form1-history-malawi"),
    chichewa: require("../data/syllabi/form1-chichewa-malawi"),
    "form2-physics": require("../data/syllabi/form2-physics-malawi"),
    "form2-chemistry": require("../data/syllabi/form2-chemistry-malawi"),
    "form2-biology": require("../data/syllabi/form2-biology-malawi"),
    "form2-mathematics": require("../data/syllabi/form2-mathematics-malawi"),
    "form2-geography": require("../data/syllabi/form2-geography-malawi"),
    "form2-english": require("../data/syllabi/form2-english-malawi"),
    "form2-agriculture": require("../data/syllabi/form2-agriculture-malawi"),
    "form2-history": require("../data/syllabi/form2-history-malawi"),
    "form2-chichewa": require("../data/syllabi/form2-chichewa-malawi"),
    "form3-physics": require("../data/syllabi/form3-physics-malawi"),
    "form3-chemistry": require("../data/syllabi/form3-chemistry-malawi"),
    "form3-biology": require("../data/syllabi/form3-biology-malawi"),
    "form3-mathematics": require("../data/syllabi/form3-mathematics-malawi"),
    "form3-geography": require("../data/syllabi/form3-geography-malawi"),
    "form3-english": require("../data/syllabi/form3-english-malawi"),
    "form3-agriculture": require("../data/syllabi/form3-agriculture-malawi"),
    "form3-history": require("../data/syllabi/form3-history-malawi"),
    "form3-chichewa": require("../data/syllabi/form3-chichewa-malawi"),
    "form4-physics": require("../data/syllabi/form4-physics-malawi"),
    "form4-chemistry": require("../data/syllabi/form4-chemistry-malawi"),
    "form4-biology": require("../data/syllabi/form4-biology-malawi"),
    "form4-mathematics": require("../data/syllabi/form4-mathematics-malawi"),
    "form4-geography": require("../data/syllabi/form4-geography-malawi"),
    "form4-english": require("../data/syllabi/form4-english-malawi"),
    "form4-agriculture": require("../data/syllabi/form4-agriculture-malawi"),
    "form4-history": require("../data/syllabi/form4-history-malawi"),
    "form4-chichewa": require("../data/syllabi/form4-chichewa-malawi"),
  };

  const selected = targetArg && syllabi[targetArg]
    ? [syllabi[targetArg]]
    : Object.values(syllabi);

  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const results = [];
    for (const syllabus of selected) {
      results.push(await seedSyllabus(client, syllabus));
    }

    await client.query("COMMIT");

    results.forEach((result) => {
      console.log(`Seeded ${result.title} for ${result.levelName}.`);
      console.log(`Lessons: ${result.lessonCount}`);
    });
  } catch (error) {
    await client.query("ROLLBACK");
    console.error("Failed to seed syllabi:", error.message);
    process.exitCode = 1;
  } finally {
    client.release();
    await pool.end();
  }
}

main();
