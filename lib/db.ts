import Database from "better-sqlite3"
import path from "path"

const DB_PATH = path.join(process.cwd(), "data.db")

let db: Database.Database | null = null

export function getDb(): Database.Database {
  if (!db) {
    db = new Database(DB_PATH)
    db.pragma("journal_mode = WAL")
    db.pragma("foreign_keys = ON")
    initTables()
  }
  return db
}

function initTables() {
  db!.exec(`
    CREATE TABLE IF NOT EXISTS words (
      id TEXT PRIMARY KEY,
      english TEXT NOT NULL,
      spanish TEXT NOT NULL,
      exampleSentence TEXT NOT NULL DEFAULT '',
      exampleTranslation TEXT NOT NULL DEFAULT '',
      createdAt INTEGER NOT NULL,
      correctCount INTEGER NOT NULL DEFAULT 0,
      wrongCount INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS texts (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL DEFAULT '',
      content TEXT NOT NULL,
      translation TEXT NOT NULL DEFAULT '',
      createdAt INTEGER NOT NULL,
      updatedAt INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS translations_cache (
      content_hash TEXT PRIMARY KEY,
      translation TEXT NOT NULL,
      created_at INTEGER NOT NULL
    );
  `)

  try {
    db!.exec(`ALTER TABLE words ADD COLUMN exampleSentence TEXT NOT NULL DEFAULT ''`)
    db!.exec(`ALTER TABLE words ADD COLUMN exampleTranslation TEXT NOT NULL DEFAULT ''`)
    db!.exec(`ALTER TABLE texts ADD COLUMN translation TEXT NOT NULL DEFAULT ''`)
  } catch {
    // columns already exist
  }
}
