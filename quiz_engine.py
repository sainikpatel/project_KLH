import os
from groq import Groq
from .rag_pipeline import _load_vector_store


def generate_quiz_question(topic: str = "policy"):
    vector_store = _load_vector_store()

    docs = vector_store.similarity_search(topic, k=2)
    context = "\n\n".join([doc.page_content for doc in docs])

    client = Groq(api_key=os.getenv("GROQ_API_KEY"))

    prompt = f"""
Generate ONE multiple choice question from the following context.

Format strictly like:

Question: ...
A) ...
B) ...
C) ...
D) ...
Correct Answer: <letter>

Context:
{context}
"""

    response = client.chat.completions.create(
        model="llama-3.1-8b-instant",
        messages=[{"role": "user", "content": prompt}],
        temperature=0.3,
    )

    return response.choices[0].message.content