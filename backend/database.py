import sqlite3
import os
from contextlib import contextmanager

DB_PATH = os.path.join(os.path.dirname(__file__), "grandmas_kitchen.db")


def get_connection():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA journal_mode=WAL")
    conn.execute("PRAGMA foreign_keys=ON")
    return conn


@contextmanager
def get_db():
    conn = get_connection()
    try:
        yield conn
        conn.commit()
    except Exception:
        conn.rollback()
        raise
    finally:
        conn.close()


def init_db():
    with get_db() as conn:
        conn.executescript("""
            CREATE TABLE IF NOT EXISTS users (
                id          TEXT PRIMARY KEY,
                name        TEXT NOT NULL,
                email       TEXT UNIQUE,
                created_at  TEXT NOT NULL DEFAULT (datetime('now'))
            );

            CREATE TABLE IF NOT EXISTS interviews (
                id          TEXT PRIMARY KEY,
                user_id     TEXT REFERENCES users(id),
                dish_name   TEXT,
                transcript  TEXT NOT NULL DEFAULT '[]',
                status      TEXT NOT NULL DEFAULT 'in_progress'
                                CHECK(status IN ('in_progress','completed')),
                created_at  TEXT NOT NULL DEFAULT (datetime('now'))
            );

            CREATE TABLE IF NOT EXISTS recipes (
                id               TEXT PRIMARY KEY,
                interview_id     TEXT NOT NULL REFERENCES interviews(id),
                recipe_json      TEXT NOT NULL,
                confidence_score INTEGER,
                generated_at     TEXT NOT NULL DEFAULT (datetime('now')),
                user_edited      INTEGER NOT NULL DEFAULT 0,
                final_recipe_json TEXT
            );

            CREATE TABLE IF NOT EXISTS scent_profiles (
                id                  TEXT PRIMARY KEY,
                recipe_id           TEXT NOT NULL REFERENCES recipes(id),
                scent_json          TEXT NOT NULL,
                diffuser_recipe_json TEXT,
                created_at          TEXT NOT NULL DEFAULT (datetime('now'))
            );

            CREATE TABLE IF NOT EXISTS saved_memories (
                id               TEXT PRIMARY KEY,
                user_id          TEXT REFERENCES users(id),
                recipe_id        TEXT REFERENCES recipes(id),
                scent_profile_id TEXT REFERENCES scent_profiles(id),
                personal_note    TEXT,
                memory_photo_url TEXT,
                created_at       TEXT NOT NULL DEFAULT (datetime('now'))
            );
        """)
    print("✓ Database initialised")
