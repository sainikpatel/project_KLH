"""
dashboard.py — Employee performance analytics and recommendation engine.

Aggregates quiz results from SQLite and generates:
  - Completion percentages
  - Score trends
  - Weak topic radar data (for the Spider/Radar chart)
  - Personalized recommendations
"""

from typing import Dict, List, Any
from .database import get_quiz_results, get_weak_topics, get_all_employee_stats


# ─── Topic Taxonomy ────────────────────────────────────────────────────────────
# Standard policy topic categories used for the Weakness Radar chart

POLICY_TOPIC_CATEGORIES = [
    "HR Policy",
    "Code of Conduct",
    "Safety & Health",
    "Data Privacy",
    "Finance & Expenses",
    "Leave & Attendance",
    "Compliance & Legal",
    "IT & Security",
]

# Learning resource recommendations by topic
TOPIC_RESOURCES = {
    "HR Policy": [
        "Review the HR Policy Handbook, Chapter 2-4",
        "Complete the 'Workplace Relations' e-learning module",
        "Schedule a session with your HR Business Partner",
    ],
    "Code of Conduct": [
        "Read the Code of Conduct document carefully",
        "Review real-world case studies on ethical dilemmas",
        "Take the 'Business Ethics' online course",
    ],
    "Safety & Health": [
        "Review the Occupational Health & Safety guidelines",
        "Complete mandatory safety training refresh",
        "Practice emergency evacuation procedures",
    ],
    "Data Privacy": [
        "Study the Data Protection Policy and GDPR basics",
        "Complete the 'Information Security Awareness' module",
        "Review data handling procedures for your role",
    ],
    "Finance & Expenses": [
        "Read the Finance Policy and Expense Reimbursement guidelines",
        "Review the Procurement Policy",
        "Contact Finance team for clarifications",
    ],
    "Leave & Attendance": [
        "Review the Leave Management Policy",
        "Understand the attendance tracking system",
        "Speak to your manager about leave planning",
    ],
    "Compliance & Legal": [
        "Study the Compliance Framework document",
        "Complete the 'Anti-Bribery & Corruption' training",
        "Review the Whistleblower Policy",
    ],
    "IT & Security": [
        "Read the IT Acceptable Use Policy",
        "Complete Cybersecurity Awareness training",
        "Review password and access control policies",
    ],
}


def _get_recommendations_for_weak_topics(weak_topics: List[str]) -> List[str]:
    """Generate personalized learning recommendations based on weak topic areas."""
    recommendations = []
    for topic in weak_topics[:3]:  # Focus on top 3 weak areas
        # Try to match to a known category
        matched = False
        for category in POLICY_TOPIC_CATEGORIES:
            if any(word in topic.lower() for word in category.lower().split()):
                recommendations.extend(TOPIC_RESOURCES.get(category, [])[:2])
                matched = True
                break
        if not matched:
            recommendations.append(f"Review policy documentation related to '{topic}'")

    # Add generic suggestions if few weak topics
    if not recommendations:
        recommendations = [
            "Great job! Continue reviewing policy documents regularly.",
            "Consider taking advanced compliance training.",
            "Share your knowledge by mentoring new team members.",
        ]

    return list(dict.fromkeys(recommendations))  # Deduplicate while preserving order


def _compute_radar_data(weak_topics: List[Dict], quiz_results: List[Dict]) -> List[Dict]:
    """
    Build radar chart data across all policy topic categories.
    Score = 100 - (penalty for weak topics that match the category).
    Also factored by actual quiz scores in that category.
    """
    radar = []
    weak_topic_names = [wt["topic"].lower() for wt in weak_topics]

    for category in POLICY_TOPIC_CATEGORIES:
        category_lower = category.lower()

        # Find relevant quiz attempts for this category
        relevant_results = [
            qr for qr in quiz_results
            if any(word in qr.get("topic", "").lower() for word in category_lower.split())
        ]

        if relevant_results:
            avg_score = sum(qr["score_percent"] for qr in relevant_results) / len(relevant_results)
        else:
            # No quiz data → default to 70 (neutral)
            avg_score = 70.0

        # Apply penalty for matching weak topics
        penalty = sum(
            10 for wt_name in weak_topic_names
            if any(word in wt_name for word in category_lower.split())
        )
        final_score = max(0.0, min(100.0, avg_score - penalty))

        radar.append({
            "topic": category,
            "score": round(final_score, 1),
        })

    return radar


async def get_dashboard(employee_id: str) -> Dict[str, Any]:
    """
    Build comprehensive performance dashboard for an employee.

    Returns:
        - Summary stats (total quizzes, avg score, completion rate)
        - Score trend per quiz
        - Weak topics list
        - Radar chart data
        - Recommendations
    """
    quiz_results = get_quiz_results(employee_id)
    weak_topics = get_weak_topics(employee_id)

    total_attempts = len(quiz_results)
    avg_score = (
        sum(qr["score_percent"] for qr in quiz_results) / total_attempts
        if total_attempts > 0 else 0.0
    )

    # Completion rate: percent of standard topics that have been attempted
    attempted_categories = set()
    for qr in quiz_results:
        topic = qr.get("topic", "").lower()
        for cat in POLICY_TOPIC_CATEGORIES:
            if any(word in topic for word in cat.lower().split()):
                attempted_categories.add(cat)
    completion_percent = (len(attempted_categories) / len(POLICY_TOPIC_CATEGORIES)) * 100

    # Score trend (last 10 attempts, oldest first for charting)
    score_trend = [
        {
            "attempt": i + 1,
            "topic": qr["topic"],
            "score": qr["score_percent"],
            "date": qr["completed_at"][:10],
        }
        for i, qr in enumerate(reversed(quiz_results[-10:]))
    ]

    # Weak topics formatted for display
    weak_topics_display = [
        {
            "topic": wt["topic"],
            "fail_count": wt["fail_count"],
            "last_failed": wt["last_failed"][:10],
        }
        for wt in weak_topics[:5]
    ]

    # Radar chart data for "Smart Weakness Radar"
    radar_data = _compute_radar_data(weak_topics, quiz_results)

    # Personalized learning recommendations
    weak_topic_names = [wt["topic"] for wt in weak_topics]
    recommendations = _get_recommendations_for_weak_topics(weak_topic_names)

    return {
        "employee_id": employee_id,
        "summary": {
            "total_quizzes": total_attempts,
            "avg_score": round(avg_score, 1),
            "completion_percent": round(completion_percent, 1),
            "passed_quizzes": sum(1 for qr in quiz_results if qr["score_percent"] >= 60),
        },
        "score_trend": score_trend,
        "weak_topics": weak_topics_display,
        "radar_data": radar_data,
        "recommendations": recommendations,
    }


async def get_all_employees_dashboard() -> List[Dict[str, Any]]:
    """Return aggregated stats for all employees (manager overview)."""
    return get_all_employee_stats()
