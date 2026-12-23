import "server-only";
import { DatabaseSync } from "node:sqlite";
import fs from "node:fs";
import path from "node:path";

const SCHEMA = `
PRAGMA journal_mode = WAL;
PRAGMA foreign_keys = ON;
CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  email TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  pass_hash TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  target_band REAL,
  minutes_per_day INTEGER,
  exam_date TEXT,
  reminder_time TEXT,
  stage INTEGER,
  placed_at TEXT,
  xp INTEGER NOT NULL DEFAULT 0,
  email_reminders INTEGER NOT NULL DEFAULT 1,
  last_reminded TEXT
);
CREATE TABLE IF NOT EXISTS sessions (
  token TEXT PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  expires_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS lesson_progress (
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  lesson_id TEXT NOT NULL,
  best_score REAL NOT NULL DEFAULT 0,
  attempts INTEGER NOT NULL DEFAULT 0,
  completed_at TEXT,
  PRIMARY KEY (user_id, lesson_id)
);
CREATE TABLE IF NOT EXISTS activity (
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  day TEXT NOT NULL,
  xp INTEGER NOT NULL DEFAULT 0,
  minutes INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (user_id, day)
);
CREATE TABLE IF NOT EXISTS cards (
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  card_id TEXT NOT NULL,
  front TEXT NOT NULL,
  back TEXT NOT NULL,
  example TEXT,
  ease REAL NOT NULL DEFAULT 2.5,
  interval INTEGER NOT NULL DEFAULT 0,
  reps INTEGER NOT NULL DEFAULT 0,
  lapses INTEGER NOT NULL DEFAULT 0,
  due TEXT NOT NULL,
  PRIMARY KEY (user_id, card_id)
);
CREATE TABLE IF NOT EXISTS mistakes (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  source TEXT NOT NULL,
  ex_index INTEGER NOT NULL,
  user_answer TEXT,
  times INTEGER NOT NULL DEFAULT 1,
  resolved INTEGER NOT NULL DEFAULT 0,
  last_at TEXT NOT NULL DEFAULT (datetime('now')),
  UNIQUE (user_id, source, ex_index)
);
CREATE TABLE IF NOT EXISTS stage_tests (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  stage INTEGER NOT NULL,
  score REAL NOT NULL,
  passed INTEGER NOT NULL,
  taken_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE TABLE IF NOT EXISTS placements (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  stage INTEGER NOT NULL,
  detail TEXT NOT NULL,
  taken_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE TABLE IF NOT EXISTS writings (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  prompt_id TEXT NOT NULL,
  text TEXT NOT NULL,
  band_low REAL,
  band_high REAL,
  feedback TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE TABLE IF NOT EXISTS speakings (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  sentence TEXT NOT NULL,
  transcript TEXT,
  score REAL,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE TABLE IF NOT EXISTS mock_attempts (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  mock_id TEXT NOT NULL,
  listening REAL,
  reading REAL,
  writing REAL,
  speaking REAL,
  overall REAL,
  detail TEXT NOT NULL DEFAULT '{}',
  started_at TEXT NOT NULL DEFAULT (datetime('now')),
  finished_at TEXT
);
CREATE TABLE IF NOT EXISTS recordings (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  kind TEXT NOT NULL,
  ref TEXT NOT NULL,
  transcript TEXT,
  band REAL,
  score REAL,
  mime TEXT NOT NULL,
  size INTEGER NOT NULL,
  secs REAL,
  storage_key TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS recordings_user ON recordings(user_id, id);
CREATE TABLE IF NOT EXISTS audio_blobs (
  key TEXT PRIMARY KEY,
  data BLOB NOT NULL
);
CREATE TABLE IF NOT EXISTS password_resets (
  token_hash TEXT PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  expires_at TEXT NOT NULL,
  used INTEGER NOT NULL DEFAULT 0
);
CREATE TABLE IF NOT EXISTS rate_limits (
  key TEXT PRIMARY KEY,
  count INTEGER NOT NULL,
  window_start INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS daily_log (
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  day TEXT NOT NULL,
  kind TEXT NOT NULL,
  count INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (user_id, day, kind)
);
CREATE TABLE IF NOT EXISTS freeze_days (
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  day TEXT NOT NULL,
  PRIMARY KEY (user_id, day)
);
CREATE TABLE IF NOT EXISTS achievements (
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  code TEXT NOT NULL,
  earned_at TEXT NOT NULL DEFAULT (datetime('now')),
  seen INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (user_id, code)
);
CREATE TABLE IF NOT EXISTS lesson_reviews (
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  lesson_id TEXT NOT NULL,
  interval INTEGER NOT NULL DEFAULT 0,
  reps INTEGER NOT NULL DEFAULT 0,
  lapses INTEGER NOT NULL DEFAULT 0,
  due TEXT NOT NULL,
  last_score REAL,
  last_at TEXT,
  PRIMARY KEY (user_id, lesson_id)
);
CREATE TABLE IF NOT EXISTS reading_attempts (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  passage_id TEXT NOT NULL,
  correct INTEGER NOT NULL,
  total INTEGER NOT NULL,
  seconds INTEGER,
  detail TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS reading_attempts_user ON reading_attempts(user_id, passage_id);
CREATE TABLE IF NOT EXISTS review_sessions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  mode TEXT NOT NULL,
  score REAL NOT NULL,
  n INTEGER NOT NULL,
  level TEXT NOT NULL,
  detail TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE TABLE IF NOT EXISTS weekly_outputs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  week TEXT NOT NULL,
  kind TEXT NOT NULL,
  prompt_id TEXT NOT NULL,
  prompt TEXT NOT NULL,
  text TEXT NOT NULL,
  words INTEGER NOT NULL,
  secs REAL,
  band_low REAL,
  band_high REAL,
  feedback TEXT NOT NULL,
  phrases TEXT,
  recording_id INTEGER,
  attempts INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  UNIQUE (user_id, week)
);
CREATE TABLE IF NOT EXISTS ai_usage (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  day TEXT NOT NULL,
  kind TEXT NOT NULL,
  model TEXT NOT NULL,
  status TEXT NOT NULL,
  input_tokens INTEGER NOT NULL DEFAULT 0,
  output_tokens INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS ai_usage_user ON ai_usage(user_id, kind, day);
CREATE INDEX IF NOT EXISTS ai_usage_day ON ai_usage(day);
CREATE INDEX IF NOT EXISTS idx_cards_due ON cards(user_id, due);
CREATE INDEX IF NOT EXISTS idx_mistakes_user ON mistakes(user_id, resolved);
`;

const g = globalThis as unknown as { __db?: DatabaseSync };

export function db(): DatabaseSync {
  if (!g.__db) {
    const file = process.env.DATABASE_PATH || path.join(process.cwd(), "data", "app.db");
    fs.mkdirSync(path.dirname(file), { recursive: true });
    const d = new DatabaseSync(file);
    d.exec(SCHEMA);
    migrate(d);
    g.__db = d;
  }
  return g.__db;
}

type P = string | number | null | Uint8Array;
export const one = <T>(sql: string, ...p: P[]) => db().prepare(sql).get(...p) as T | undefined;
export const all = <T>(sql: string, ...p: P[]) => db().prepare(sql).all(...p) as T[];
export const run = (sql: string, ...p: P[]) => db().prepare(sql).run(...p);

/** Thêm cột mới cho cơ sở dữ liệu đã tạo từ bản trước. */
function migrate(d: DatabaseSync) {
  const cols = new Set((d.prepare("PRAGMA table_info(users)").all() as { name: string }[]).map((c) => c.name));
  const ra = new Set((d.prepare("PRAGMA table_info(reading_attempts)").all() as { name: string }[]).map((c) => c.name));
  if (ra.size && !ra.has("detail")) d.exec("ALTER TABLE reading_attempts ADD COLUMN detail TEXT");
  if (!cols.has("email_reminders")) d.exec("ALTER TABLE users ADD COLUMN email_reminders INTEGER NOT NULL DEFAULT 1");
  if (!cols.has("last_reminded")) d.exec("ALTER TABLE users ADD COLUMN last_reminded TEXT");
  if (!cols.has("freezes")) d.exec("ALTER TABLE users ADD COLUMN freezes INTEGER NOT NULL DEFAULT 1");
  const mcols = new Set((d.prepare("PRAGMA table_info(mistakes)").all() as { name: string }[]).map((c) => c.name));
  if (!mcols.has("due")) d.exec("ALTER TABLE mistakes ADD COLUMN due TEXT NOT NULL DEFAULT '2000-01-01'");
  if (!mcols.has("interval")) d.exec("ALTER TABLE mistakes ADD COLUMN interval INTEGER NOT NULL DEFAULT 0");
  if (!mcols.has("correct_streak")) d.exec("ALTER TABLE mistakes ADD COLUMN correct_streak INTEGER NOT NULL DEFAULT 0");
}
