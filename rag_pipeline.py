import os
from typing import List
from groq import Groq

from langchain_community.document_loaders import PyPDFLoader
from langchain.text_splitter import RecursiveCharacterTextSplitter
from langchain_community.vectorstores import FAISS
from langchain_community.embeddings import HuggingFaceEmbeddings


# =========================
# CONFIG
# =========================

DATA_PATH = "backend/data"
VECTOR_PATH = "backend/data/vector_store"


# =========================
# GROQ CLIENT (Lazy Init)
# =========================

def get_groq_client():
    api_key = os.getenv("GROQ_API_KEY")
    if not api_key:
        raise ValueError("GROQ_API_KEY not set.")
    return Groq(api_key=api_key)


# =========================
# SMART MODEL FALLBACK
# =========================

AVAILABLE_MODELS_PRIORITY = [
    "llama-3.1-8b-instant",
    "llama-3.3-70b-versatile",
    "openai/gpt-oss-20b",
    "qwen/qwen3-32b"
]


def generate_with_fallback(messages, temperature=0.2):
    client = get_groq_client()
    last_error = None

    for model_name in AVAILABLE_MODELS_PRIORITY:
        try:
            completion = client.chat.completions.create(
                model=model_name,
                messages=messages,
                temperature=temperature,
            )
            return completion.choices[0].message.content
        except Exception as e:
            print(f"Model {model_name} failed. Trying next...")
            last_error = e
            continue

    raise RuntimeError(f"All models failed. Last error: {last_error}")


# =========================
# EMBEDDINGS (cached)
# =========================

_embeddings = None


def get_embeddings():
    global _embeddings
    if _embeddings is None:
        _embeddings = HuggingFaceEmbeddings(
            model_name="sentence-transformers/all-MiniLM-L6-v2"
        )
    return _embeddings


# =========================
# VECTOR STORE LOAD
# =========================

_vector_store = None


def _load_vector_store():
    global _vector_store

    if _vector_store is not None:
        return _vector_store

    if not os.path.exists(VECTOR_PATH):
        return None

    _vector_store = FAISS.load_local(
        VECTOR_PATH,
        get_embeddings(),
        allow_dangerous_deserialization=True
    )

    return _vector_store


# =========================
# PDF PROCESSING
# =========================

def process_pdf(file_path: str):
    loader = PyPDFLoader(file_path)
    documents = loader.load()

    splitter = RecursiveCharacterTextSplitter(
        chunk_size=1000,
        chunk_overlap=200
    )

    chunks = splitter.split_documents(documents)

    vector_store = FAISS.from_documents(
        chunks,
        get_embeddings()
    )

    vector_store.save_local(VECTOR_PATH)

    global _vector_store
    _vector_store = vector_store

    return {
        "message": "PDF processed successfully",
        "chunks": len(chunks)
    }


# =========================
# RAG QUESTION ANSWERING
# =========================

async def answer_question(question: str):
    vector_store = _load_vector_store()

    if not vector_store:
        return {
            "answer": "No documents uploaded yet.",
            "source_docs": []
        }

    docs = vector_store.similarity_search(question, k=3)

    context = "\n\n".join([doc.page_content for doc in docs])

    prompt = f"""
You are an HR policy assistant.

Use ONLY the context below to answer.

Context:
{context}

Question:
{question}

Answer clearly and professionally.
"""

    messages = [
        {"role": "system", "content": "You are an HR compliance assistant."},
        {"role": "user", "content": prompt}
    ]

    answer = generate_with_fallback(messages, temperature=0.2)

    return {
        "answer": answer,
        "source_docs": [
            {
                "page": doc.metadata.get("page", 0),
                "preview": doc.page_content[:300]
            }
            for doc in docs
        ]
    }


# =========================
# ADAPTIVE LEARNING
# =========================

def generate_adaptive_content(topic: str):
    prompt = f"""
You are a corporate training coach.

Topic: {topic}

Generate:
1. A short micro-lesson (5-7 sentences)
2. 3 reinforcement quiz questions (MCQ format)
"""

    messages = [
        {"role": "system", "content": "You are a professional corporate trainer."},
        {"role": "user", "content": prompt}
    ]

    return generate_with_fallback(messages, temperature=0.3)


def generate_consequence_simulation(scenario: str):

    prompt = f"""
You are a corporate compliance risk analyst.

Respond ONLY in valid JSON format like this:

{{
  "policy_violation": "...",
  "internal_consequence": "...",
  "legal_risk": "...",
  "preventive_action": "..."
}}

Scenario:
{scenario}
"""

    messages = [
        {"role": "system", "content": "You are a compliance expert."},
        {"role": "user", "content": prompt}
    ]

    content = generate_with_fallback(messages, temperature=0.3)

    import json

    try:
        return json.loads(content)
    except:
        return {
            "policy_violation": "Parsing failed",
            "internal_consequence": "",
            "legal_risk": "",
            "preventive_action": ""
        }