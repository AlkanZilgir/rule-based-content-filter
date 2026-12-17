"""SQLite access for the rules table.

Each function opens its own short-lived connection, so there is no shared
connection state between requests.
"""

import sqlite3
from contextlib import closing
from pathlib import Path

DB_PATH = Path(__file__).resolve().parent.parent / "rules.db"

SCHEMA = """
CREATE TABLE IF NOT EXISTS rules (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    keyword     TEXT NOT NULL,
    match_type  TEXT NOT NULL CHECK (match_type IN ('contains', 'startsWith', 'exact')),
    action_type TEXT NOT NULL CHECK (action_type IN ('highlight', 'tooltip')),
    color       TEXT,  -- hex color, set when action_type = 'highlight'
    label       TEXT,  -- tooltip text, set when action_type = 'tooltip'
    created_at  TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CHECK (
        (action_type = 'highlight' AND color IS NOT NULL) OR
        (action_type = 'tooltip' AND label IS NOT NULL)
    )
);
"""


def _connect() -> sqlite3.Connection:
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn


def init_db() -> None:
    with closing(_connect()) as conn:
        conn.executescript(SCHEMA)


def list_rules() -> list[dict]:
    with closing(_connect()) as conn:
        rows = conn.execute(
            "SELECT id, keyword, match_type, action_type, color, label, created_at "
            "FROM rules ORDER BY id"
        ).fetchall()
    return [dict(row) for row in rows]


def create_rule(
    keyword: str,
    match_type: str,
    action_type: str,
    color: str | None,
    label: str | None,
) -> dict:
    with closing(_connect()) as conn:
        cursor = conn.execute(
            "INSERT INTO rules (keyword, match_type, action_type, color, label) "
            "VALUES (?, ?, ?, ?, ?)",
            (keyword, match_type, action_type, color, label),
        )
        conn.commit()
        row = conn.execute(
            "SELECT id, keyword, match_type, action_type, color, label, created_at "
            "FROM rules WHERE id = ?",
            (cursor.lastrowid,),
        ).fetchone()
    return dict(row)
