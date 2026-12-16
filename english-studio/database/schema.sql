PRAGMA foreign_keys = ON;
CREATE TABLE IF NOT EXISTS daily_lessons (lesson_date TEXT PRIMARY KEY, topic TEXT NOT NULL, level TEXT, content_json TEXT NOT NULL CHECK(json_valid(content_json)), created_at TEXT DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE IF NOT EXISTS learning_records (lesson_date TEXT PRIMARY KEY REFERENCES daily_lessons(lesson_date), minutes INTEGER NOT NULL DEFAULT 0 CHECK(minutes BETWEEN 0 AND 1440), completed_json TEXT NOT NULL DEFAULT '{}' CHECK(json_valid(completed_json)), submitted_at TEXT, updated_at TEXT DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE IF NOT EXISTS exercise_answers (lesson_date TEXT NOT NULL REFERENCES daily_lessons(lesson_date), exercise_id TEXT NOT NULL, answer TEXT NOT NULL, feedback TEXT, score REAL CHECK(score BETWEEN 0 AND 100), updated_at TEXT DEFAULT CURRENT_TIMESTAMP, PRIMARY KEY(lesson_date,exercise_id));
CREATE TABLE IF NOT EXISTS vocabulary_bank (word_id INTEGER PRIMARY KEY, word TEXT NOT NULL, meaning TEXT, phonetics TEXT, example TEXT, first_seen TEXT, mastery INTEGER DEFAULT 0 CHECK(mastery BETWEEN 0 AND 5), next_review TEXT, UNIQUE(word));
CREATE TABLE IF NOT EXISTS mistake_book (mistake_id INTEGER PRIMARY KEY, lesson_date TEXT REFERENCES daily_lessons(lesson_date), category TEXT NOT NULL, original TEXT NOT NULL, correction TEXT NOT NULL, explanation TEXT, review_count INTEGER DEFAULT 0, next_review TEXT);
CREATE TABLE IF NOT EXISTS assessments (assessment_id INTEGER PRIMARY KEY, assessment_date TEXT NOT NULL, skill TEXT NOT NULL CHECK(skill IN ('listening','speaking','reading','writing')), cefr TEXT, score REAL CHECK(score BETWEEN 0 AND 100), evidence TEXT);
CREATE TABLE IF NOT EXISTS progress_reports (period_type TEXT NOT NULL CHECK(period_type IN ('weekly','monthly')), period_start TEXT NOT NULL, period_end TEXT NOT NULL, content_json TEXT NOT NULL CHECK(json_valid(content_json)), PRIMARY KEY(period_type,period_start));
CREATE INDEX IF NOT EXISTS vocabulary_review ON vocabulary_bank(next_review);
CREATE INDEX IF NOT EXISTS mistakes_review ON mistake_book(next_review);

CREATE TABLE IF NOT EXISTS studio_snapshots (
  lesson_date TEXT PRIMARY KEY,
  state_json TEXT NOT NULL CHECK(json_valid(state_json)),
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
