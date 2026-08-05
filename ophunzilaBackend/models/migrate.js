require('dotenv').config({ path: require('path').join(__dirname, '../.env') });
const pool = require("./db");

const SQL = `
  CREATE EXTENSION IF NOT EXISTS pgcrypto;

  CREATE TABLE IF NOT EXISTS users (
    id          UUID         PRIMARY KEY DEFAULT gen_random_uuid(),
    name        VARCHAR(200) NOT NULL,
    email       VARCHAR(255) NOT NULL UNIQUE,
    password    VARCHAR(255) NOT NULL,
    role        VARCHAR(20)  NOT NULL DEFAULT 'student' CHECK (role IN ('student', 'admin', 'teacher')),
    is_verified BOOLEAN      NOT NULL DEFAULT FALSE,
    created_at  TIMESTAMPTZ  DEFAULT NOW()
  );

  CREATE TABLE IF NOT EXISTS levels (
    id          UUID         PRIMARY KEY DEFAULT gen_random_uuid(),
    name        VARCHAR(100) NOT NULL UNIQUE,
    created_at  TIMESTAMPTZ  DEFAULT NOW()
  );

  CREATE TABLE IF NOT EXISTS courses (
    id           UUID         PRIMARY KEY DEFAULT gen_random_uuid(),
    title        VARCHAR(200) NOT NULL,
    description  TEXT,
    level_id     UUID         NOT NULL REFERENCES levels(id) ON DELETE CASCADE,
    is_published BOOLEAN      NOT NULL DEFAULT FALSE,
    created_by   UUID         REFERENCES users(id) ON DELETE SET NULL,
    created_at   TIMESTAMPTZ  DEFAULT NOW()
  );

  CREATE TABLE IF NOT EXISTS lessons (
    id           UUID         PRIMARY KEY DEFAULT gen_random_uuid(),
    title        VARCHAR(300) NOT NULL,
    description  TEXT,
    course_id    UUID         NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
    lesson_order INTEGER      NOT NULL DEFAULT 0,
    created_at   TIMESTAMPTZ  DEFAULT NOW()
  );

  CREATE TABLE IF NOT EXISTS lesson_content (
    id           UUID         PRIMARY KEY DEFAULT gen_random_uuid(),
    lesson_id    UUID         NOT NULL REFERENCES lessons(id) ON DELETE CASCADE,
    type         VARCHAR(20)  NOT NULL CHECK (type IN ('video', 'reading', 'audio')),
    content_url  TEXT,
    text_content TEXT,
    created_at   TIMESTAMPTZ  DEFAULT NOW(),
    UNIQUE (lesson_id, type)
  );

  CREATE TABLE IF NOT EXISTS enrollments (
    id         UUID         PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id    UUID         NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    level_id   UUID         NOT NULL REFERENCES levels(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ  DEFAULT NOW(),
    UNIQUE (user_id, level_id)
  );

  CREATE TABLE IF NOT EXISTS subject_selections (
    id         UUID         PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id    UUID         NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    course_id  UUID         NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ  DEFAULT NOW(),
    UNIQUE (user_id, course_id)
  );

  CREATE TABLE IF NOT EXISTS attempts (
    id           UUID         PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id      UUID         NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    lesson_id    UUID         NOT NULL REFERENCES lessons(id) ON DELETE CASCADE,
    score        INTEGER      NOT NULL CHECK (score >= 0 AND score <= 100),
    passed       BOOLEAN      NOT NULL,
    completed_at TIMESTAMPTZ  DEFAULT NOW()
  );

  CREATE TABLE IF NOT EXISTS progress (
    id                UUID         PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id           UUID         NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    course_id         UUID         NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
    current_lesson_id UUID         REFERENCES lessons(id) ON DELETE SET NULL,
    completed_lessons JSONB        NOT NULL DEFAULT '[]',
    last_updated      TIMESTAMPTZ  DEFAULT NOW(),
    UNIQUE (user_id, course_id)
  );

  CREATE TABLE IF NOT EXISTS quizzes (
    id           UUID         PRIMARY KEY DEFAULT gen_random_uuid(),
    lesson_id    UUID         NOT NULL UNIQUE REFERENCES lessons(id) ON DELETE CASCADE,
    pass_score   INTEGER      NOT NULL DEFAULT 80,
    created_at   TIMESTAMPTZ  DEFAULT NOW()
  );

  CREATE TABLE IF NOT EXISTS questions (
    id            UUID         PRIMARY KEY DEFAULT gen_random_uuid(),
    quiz_id       UUID         NOT NULL REFERENCES quizzes(id) ON DELETE CASCADE,
    text          TEXT         NOT NULL,
    options       JSONB        NOT NULL,
    correct_index INTEGER      NOT NULL,
    created_at    TIMESTAMPTZ  DEFAULT NOW()
  );

  CREATE TABLE IF NOT EXISTS notifications (
    id         UUID         PRIMARY KEY DEFAULT gen_random_uuid(),
    title      VARCHAR(200) NOT NULL,
    message    TEXT         NOT NULL,
    target     VARCHAR(50)  NOT NULL DEFAULT 'all',
    created_by UUID         REFERENCES users(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ  DEFAULT NOW()
  );

  CREATE TABLE IF NOT EXISTS payments (
    id         UUID          PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id    UUID          NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    amount     DECIMAL(10,2) NOT NULL DEFAULT 0,
    status     VARCHAR(20)   NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'verified', 'failed')),
    plan       VARCHAR(20)   NOT NULL DEFAULT 'free' CHECK (plan IN ('free', 'paid')),
    created_at TIMESTAMPTZ   DEFAULT NOW()
  );
`;

const MIGRATIONS = `

  ALTER TABLE users ADD COLUMN IF NOT EXISTS school              VARCHAR(255) DEFAULT '';
  ALTER TABLE users ADD COLUMN IF NOT EXISTS grade               VARCHAR(100) DEFAULT '';
  ALTER TABLE users ADD COLUMN IF NOT EXISTS language            VARCHAR(50)  DEFAULT 'English';
  ALTER TABLE users ADD COLUMN IF NOT EXISTS updated_at          TIMESTAMPTZ  DEFAULT NOW();
  ALTER TABLE users ADD COLUMN IF NOT EXISTS avatar_url          TEXT         DEFAULT NULL;
  ALTER TABLE users ADD COLUMN IF NOT EXISTS notification_prefs  JSONB        DEFAULT '{"newLessons":true,"quizReminders":true,"aiUpdates":false,"weeklyReport":true,"announcements":false}'::jsonb;
  ALTER TABLE users ADD COLUMN IF NOT EXISTS app_prefs           JSONB        DEFAULT '{"fontSize":"medium","reduceMotion":false,"highContrast":false}'::jsonb;
  ALTER TABLE users ADD COLUMN IF NOT EXISTS deleted_at          TIMESTAMPTZ  DEFAULT NULL;

  CREATE TABLE IF NOT EXISTS user_sessions (
    id            UUID         PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id       UUID         NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    token_hash    TEXT         NOT NULL,
    device_name   VARCHAR(255) DEFAULT 'Unknown Device',
    os            VARCHAR(100) DEFAULT 'Unknown OS',
    location      VARCHAR(255) DEFAULT 'Unknown Location',
    last_active   TIMESTAMPTZ  DEFAULT NOW(),
    created_at    TIMESTAMPTZ  DEFAULT NOW()
  );

  ALTER TABLE notifications ADD COLUMN IF NOT EXISTS user_id UUID REFERENCES users(id) ON DELETE CASCADE;
  ALTER TABLE notifications ADD COLUMN IF NOT EXISTS type VARCHAR(50) DEFAULT 'system';

  CREATE INDEX IF NOT EXISTS idx_users_deleted_at ON users(deleted_at) WHERE deleted_at IS NOT NULL;

  CREATE TABLE IF NOT EXISTS audit_logs (
    id             UUID         PRIMARY KEY DEFAULT gen_random_uuid(),
    admin_id       UUID         REFERENCES users(id) ON DELETE SET NULL,
    target_user_id UUID         NOT NULL,
    action_type    VARCHAR(50)  NOT NULL CHECK (action_type IN ('DELETE', 'RESTORE', 'HARD_DELETE')),
    timestamp      TIMESTAMPTZ  DEFAULT NOW()
  );

  CREATE TABLE IF NOT EXISTS topics (
    id          UUID         PRIMARY KEY DEFAULT gen_random_uuid(),
    lesson_id   UUID         NOT NULL REFERENCES lessons(id) ON DELETE CASCADE,
    title       VARCHAR(300) NOT NULL,
    topic_order INTEGER      NOT NULL DEFAULT 0,
    created_at  TIMESTAMPTZ  DEFAULT NOW()
  );

  CREATE TABLE IF NOT EXISTS subtopics (
    id             UUID         PRIMARY KEY DEFAULT gen_random_uuid(),
    topic_id       UUID         NOT NULL REFERENCES topics(id) ON DELETE CASCADE,
    title          VARCHAR(300) NOT NULL,
    subtopic_order INTEGER      NOT NULL DEFAULT 0,
    created_at     TIMESTAMPTZ  DEFAULT NOW()
  );

  CREATE TABLE IF NOT EXISTS explanation_blocks (
    id           UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
    subtopic_id  UUID        NOT NULL REFERENCES subtopics(id) ON DELETE CASCADE,
    text_content TEXT        NOT NULL DEFAULT '',
    images       JSONB       NOT NULL DEFAULT '[]',
    block_order  INTEGER     NOT NULL DEFAULT 0,
    created_at   TIMESTAMPTZ DEFAULT NOW()
  );

  CREATE TABLE IF NOT EXISTS experiments (
    id          UUID         PRIMARY KEY DEFAULT gen_random_uuid(),
    title       VARCHAR(300) NOT NULL,
    description TEXT         NOT NULL DEFAULT '',
    subject     VARCHAR(200) NOT NULL DEFAULT '',
    topic_tag   VARCHAR(200) NOT NULL DEFAULT '',
    url         TEXT         DEFAULT NULL,
    created_by  UUID         REFERENCES users(id) ON DELETE SET NULL,
    created_at  TIMESTAMPTZ  DEFAULT NOW()
  );

  ALTER TABLE experiments ADD COLUMN IF NOT EXISTS sim_type VARCHAR(100) DEFAULT NULL;
  ALTER TABLE experiments ADD COLUMN IF NOT EXISTS config JSONB DEFAULT '{}'::jsonb;

  CREATE TABLE IF NOT EXISTS subtopic_experiments (
    id                   UUID         PRIMARY KEY DEFAULT gen_random_uuid(),
    subtopic_id          UUID         NOT NULL REFERENCES subtopics(id) ON DELETE CASCADE,
    experiment_id        UUID         NOT NULL REFERENCES experiments(id) ON DELETE CASCADE,
    position             INTEGER      NOT NULL DEFAULT 0,
    placement            VARCHAR(20)  NOT NULL DEFAULT 'after' CHECK (placement IN ('before', 'between', 'after')),
    display_mode         VARCHAR(20)  NOT NULL DEFAULT 'inline' CHECK (display_mode IN ('inline', 'modal')),
    title_override       VARCHAR(300) DEFAULT NULL,
    description_override TEXT         DEFAULT NULL,
    observe_prompt       TEXT         DEFAULT NULL,
    try_prompt           TEXT         DEFAULT NULL,
    created_at           TIMESTAMPTZ  DEFAULT NOW(),
    UNIQUE (subtopic_id, experiment_id)
  );

  CREATE TABLE IF NOT EXISTS schedule_sessions (
    id            UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id       UUID        NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    course_id     UUID        REFERENCES courses(id) ON DELETE SET NULL,
    lesson_id     UUID        REFERENCES lessons(id) ON DELETE SET NULL,
    title         VARCHAR(200) NOT NULL,
    date          DATE        NOT NULL,
    time          TIME        NOT NULL DEFAULT '08:00',
    status        VARCHAR(20) NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'completed', 'missed')),
    snoozed_until TIMESTAMPTZ DEFAULT NULL,
    created_at    TIMESTAMPTZ DEFAULT NOW()
  );

  -- Structured Group Discussions
  CREATE TABLE IF NOT EXISTS discussion_topics (
    id          UUID         PRIMARY KEY DEFAULT gen_random_uuid(),
    lesson_id   UUID         NOT NULL REFERENCES lessons(id) ON DELETE CASCADE,
    title       VARCHAR(300) NOT NULL,
    subject     VARCHAR(200) NOT NULL,
    created_at  TIMESTAMPTZ  DEFAULT NOW()
  );

  CREATE TABLE IF NOT EXISTS discussion_subtopics (
    id             UUID         PRIMARY KEY DEFAULT gen_random_uuid(),
    topic_id       UUID         NOT NULL REFERENCES discussion_topics(id) ON DELETE CASCADE,
    title          VARCHAR(300) NOT NULL,
    order_index    INTEGER      NOT NULL DEFAULT 0,
    created_at     TIMESTAMPTZ  DEFAULT NOW()
  );

  CREATE TABLE IF NOT EXISTS discussion_questions (
    id             UUID         PRIMARY KEY DEFAULT gen_random_uuid(),
    subtopic_id    UUID         NOT NULL REFERENCES discussion_subtopics(id) ON DELETE CASCADE,
    text           TEXT         NOT NULL,
    order_index    INTEGER      NOT NULL DEFAULT 0,
    created_at     TIMESTAMPTZ  DEFAULT NOW()
  );

  CREATE TABLE IF NOT EXISTS discussion_groups (
    id                 UUID         PRIMARY KEY DEFAULT gen_random_uuid(),
    topic_id           UUID         NOT NULL REFERENCES discussion_topics(id) ON DELETE CASCADE,
    name               VARCHAR(255) NOT NULL,
    creator_id         UUID         REFERENCES users(id) ON DELETE SET NULL,
    deadline           TIMESTAMPTZ  NOT NULL,
    max_members        INTEGER      NOT NULL DEFAULT 5,
    daily_start_time   TIME         NOT NULL DEFAULT '18:00',
    daily_end_time     TIME         NOT NULL DEFAULT '19:00',
    status             VARCHAR(20)  NOT NULL DEFAULT 'Active' CHECK (status IN ('Active', 'Archived')),
    active_subtopic_id UUID         REFERENCES discussion_subtopics(id) ON DELETE SET NULL,
    created_at         TIMESTAMPTZ  DEFAULT NOW()
  );

  CREATE TABLE IF NOT EXISTS discussion_group_members (
    id         UUID         PRIMARY KEY DEFAULT gen_random_uuid(),
    group_id   UUID         NOT NULL REFERENCES discussion_groups(id) ON DELETE CASCADE,
    user_id    UUID         NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    role       VARCHAR(20)  NOT NULL DEFAULT 'member' CHECK (role IN ('member', 'moderator', 'creator')),
    joined_at  TIMESTAMPTZ  DEFAULT NOW(),
    UNIQUE (group_id, user_id)
  );

  CREATE TABLE IF NOT EXISTS discussion_threads (
    id               UUID         PRIMARY KEY DEFAULT gen_random_uuid(),
    group_id         UUID         NOT NULL REFERENCES discussion_groups(id) ON DELETE CASCADE,
    question_id      UUID         NOT NULL REFERENCES discussion_questions(id) ON DELETE CASCADE,
    final_answer_id  UUID,        -- This will be a FK to discussion_messages once created
    status           VARCHAR(20)  NOT NULL DEFAULT 'Unanswered' CHECK (status IN ('Unanswered', 'In Discussion', 'Proposed Answer', 'Finalized', 'Completed')),
    created_at       TIMESTAMPTZ  DEFAULT NOW(),
    UNIQUE (group_id, question_id)
  );

  CREATE TABLE IF NOT EXISTS discussion_messages (
    id                 UUID         PRIMARY KEY DEFAULT gen_random_uuid(),
    thread_id          UUID         NOT NULL REFERENCES discussion_threads(id) ON DELETE CASCADE,
    user_id            UUID         NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    content            TEXT         NOT NULL,
    is_proposed_answer BOOLEAN      NOT NULL DEFAULT FALSE,
    is_final_answer    BOOLEAN      NOT NULL DEFAULT FALSE,
    created_at         TIMESTAMPTZ  DEFAULT NOW()
  );

  DO $$
  BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'fk_final_answer') THEN
      ALTER TABLE discussion_threads ADD CONSTRAINT fk_final_answer FOREIGN KEY (final_answer_id) REFERENCES discussion_messages(id) ON DELETE SET NULL;
    END IF;
  END $$;

  ALTER TABLE discussion_messages ADD COLUMN IF NOT EXISTS attachment_url  TEXT;
  ALTER TABLE discussion_messages ADD COLUMN IF NOT EXISTS attachment_type VARCHAR(50);

  CREATE TABLE IF NOT EXISTS discussion_resources (
    id          UUID         PRIMARY KEY DEFAULT gen_random_uuid(),
    group_id    UUID         NOT NULL REFERENCES discussion_groups(id) ON DELETE CASCADE,
    subtopic_id UUID         NOT NULL REFERENCES discussion_subtopics(id) ON DELETE CASCADE,
    title       VARCHAR(255) NOT NULL,
    url         TEXT         NOT NULL,
    type        VARCHAR(50)  NOT NULL,
    added_by    UUID         REFERENCES users(id) ON DELETE SET NULL,
    created_at  TIMESTAMPTZ  DEFAULT NOW()
  );

  ALTER TABLE discussion_topics ADD COLUMN IF NOT EXISTS lesson_id UUID REFERENCES lessons(id) ON DELETE CASCADE;

  ALTER TABLE discussion_groups ADD COLUMN IF NOT EXISTS last_session_notif DATE DEFAULT NULL;

  ALTER TABLE discussion_threads ADD COLUMN IF NOT EXISTS draft_content TEXT NOT NULL DEFAULT '';
  ALTER TABLE discussion_threads ADD COLUMN IF NOT EXISTS final_answer_text TEXT DEFAULT NULL;

  CREATE TABLE IF NOT EXISTS discussion_draft_contributors (
    id          UUID         PRIMARY KEY DEFAULT gen_random_uuid(),
    thread_id   UUID         NOT NULL REFERENCES discussion_threads(id) ON DELETE CASCADE,
    user_id     UUID         NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    created_at  TIMESTAMPTZ  DEFAULT NOW(),
    UNIQUE (thread_id, user_id)
  );

  CREATE TABLE IF NOT EXISTS discussion_votes (
    id          UUID         PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id     UUID         NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    target_id   UUID         NOT NULL, -- message_id or suggestion_id
    target_type VARCHAR(20)  NOT NULL CHECK (target_type IN ('message', 'suggestion')),
    created_at  TIMESTAMPTZ  DEFAULT NOW(),
    UNIQUE (user_id, target_id, target_type)
  );

  CREATE TABLE IF NOT EXISTS discussion_suggested_questions (
    id          UUID         PRIMARY KEY DEFAULT gen_random_uuid(),
    group_id    UUID         NOT NULL REFERENCES discussion_groups(id) ON DELETE CASCADE,
    user_id     UUID         NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    text        TEXT         NOT NULL,
    status      VARCHAR(20)  NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
    approved_by UUID         REFERENCES users(id) ON DELETE SET NULL,
    created_at  TIMESTAMPTZ  DEFAULT NOW()
  );

  -- ─────────────────────────────────────────────────────────────
  -- DATA INTEGRITY: unique indexes that prevent cross-subject and
  -- cross-level contamination during seeding.
  --
  -- * One course title per level  (e.g. only one "Chemistry" in Form 3)
  -- * One lesson title per course (e.g. only one "Stoichiometry" in
  --   Form 3 Chemistry, separate from Form 4 Chemistry)
  --
  -- Both indexes are case-insensitive (LOWER()) matching the
  -- application-level lookups in the seed script.
  -- ─────────────────────────────────────────────────────────────
  CREATE UNIQUE INDEX IF NOT EXISTS idx_courses_level_lower_title
    ON courses (level_id, LOWER(title));

  CREATE UNIQUE INDEX IF NOT EXISTS idx_lessons_course_lower_title
    ON lessons (course_id, LOWER(title));
`;

async function runMigration() {
  try {
    await pool.query(SQL);
    await pool.query(MIGRATIONS);
    console.log("Database migration completed successfully.");
  } catch (err) {
    console.error("Migration error:", err.message);
  }
}

if (require.main === module) {
  runMigration().then(() => process.exit());
}

module.exports = runMigration;
