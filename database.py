import sqlite3
from datetime import datetime

DB_PATH = "backend/data/training.db"


def init_db():
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()

    cursor.execute("""
        CREATE TABLE IF NOT EXISTS quiz_attempts (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            employee_id TEXT,
            topic TEXT,
            question TEXT,
            correct_answer TEXT,
            user_answer TEXT,
            score_percent INTEGER,
            completed_at TEXT
        )
    """)

    conn.commit()
    conn.close()


def save_quiz_attempt(employee_id, topic, question,
                      correct_answer, user_answer, score_percent):
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()

    cursor.execute("""
        INSERT INTO quiz_attempts
        (employee_id, topic, question, correct_answer,
         user_answer, score_percent, completed_at)
        VALUES (?, ?, ?, ?, ?, ?, ?)
    """, (
        employee_id,
        topic,
        question,
        correct_answer,
        user_answer,
        score_percent,
        datetime.utcnow().isoformat()
    ))

    conn.commit()
    conn.close()


def get_employee_stats(employee_id):
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()

    cursor.execute("""
        SELECT score_percent FROM quiz_attempts
        WHERE employee_id = ?
    """, (employee_id,))

    scores = [row[0] for row in cursor.fetchall()]
    conn.close()

    if not scores:
        return {
            "total_attempts": 0,
            "average_score": 0
        }

    return {
        "total_attempts": len(scores),
        "average_score": round(sum(scores)/len(scores), 1)
    }


def get_weak_topics(employee_id):
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()

    cursor.execute("""
        SELECT topic, COUNT(*) as fail_count
        FROM quiz_attempts
        WHERE employee_id = ?
        AND score_percent < 60
        GROUP BY topic
        ORDER BY fail_count DESC
    """, (employee_id,))

    results = cursor.fetchall()
    conn.close()

    return [
        {
            "topic": row[0],
            "fail_count": row[1]
        }
        for row in results
    ]
def get_employee_insights(employee_id):
    stats = get_employee_stats(employee_id)
    weak_topics = get_weak_topics(employee_id)

    risk_level = "Low"

    if stats["average_score"] < 60:
        risk_level = "High"
    elif stats["average_score"] < 80:
        risk_level = "Medium"

    return {
        "employee_id": employee_id,
        "total_attempts": stats["total_attempts"],
        "average_score": stats["average_score"],
        "risk_level": risk_level,
        "weak_topics": weak_topics
    }