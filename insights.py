from .database import get_employee_stats, get_weak_topics


def generate_recommendations(weak_topics):
    recommendations = []

    for topic in weak_topics[:3]:
        recommendations.append(
            f"Review the {topic['topic']} policy section and retake related quizzes."
        )

    if not recommendations:
        recommendations.append(
            "Great performance! Continue periodic revision of company policies."
        )

    return recommendations


def get_employee_insights(employee_id):
    stats = get_employee_stats(employee_id)
    weak_topics = get_weak_topics(employee_id)
    recommendations = generate_recommendations(weak_topics)

    return {
        "employee_id": employee_id,
        "summary": stats,
        "weak_topics": weak_topics,
        "recommendations": recommendations
    }