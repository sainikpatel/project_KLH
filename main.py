import os
import shutil
from fastapi import FastAPI, UploadFile, File
from pydantic import BaseModel
from typing import Optional
from dotenv import load_dotenv
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from .quiz_engine import generate_quiz_question
from .rag_pipeline import (
    process_pdf,
    answer_question,
    generate_adaptive_content,
    generate_consequence_simulation
)
from .tts import generate_audio
from .database import (
    init_db,
    save_quiz_attempt,
    get_employee_stats,
    get_employee_insights
)




# =========================
# ENV + DB INIT
# =========================

load_dotenv(dotenv_path=os.path.join(os.path.dirname(__file__), ".env"))
init_db()

UPLOAD_DIR = "backend/data/uploads"
os.makedirs(UPLOAD_DIR, exist_ok=True)

app = FastAPI()
app.mount("/backend/data", StaticFiles(directory="backend/data"), name="data")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# =========================
# REQUEST MODELS
# =========================

class AskRequest(BaseModel):
    question: str
    language: str = "english"
    employee_id: Optional[str] = "EMP001"
    generate_audio: Optional[bool] = False


class QuizAnswerRequest(BaseModel):
    employee_id: str
    topic: str
    question: str
    correct_answer: str
    user_answer: str


class ConsequenceRequest(BaseModel):
    scenario: str
    employee_id: str | None = None


# =========================
# ROOT
# =========================

@app.get("/")
async def root():
    return {"status": "Vernacular Training Bot Running"}


# =========================
# PDF UPLOAD
# =========================

@app.post("/upload")
async def upload_pdf(file: UploadFile = File(...)):
    file_path = os.path.join(UPLOAD_DIR, file.filename)

    with open(file_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)

    return process_pdf(file_path)


# =========================
# ASK (RAG Q&A)
# =========================

@app.post("/ask")
async def ask(request: AskRequest):

    result = await answer_question(
        question=request.question
    )

    if request.generate_audio:
        audio_path = generate_audio(result["answer"])
        result["audio_file"] = audio_path

    return result


@app.get("/generate-quiz")
async def generate_quiz(topic: str = "policy"):
    question = generate_quiz_question(topic)
    return {"quiz": question}


# =========================
# QUIZ SUBMIT
# =========================

@app.post("/submit-quiz")
async def submit_quiz(request: QuizAnswerRequest):

    score = 100 if request.correct_answer.strip().lower() == \
                   request.user_answer.strip().lower() else 0

    save_quiz_attempt(
        request.employee_id,
        request.topic,
        request.question,
        request.correct_answer,
        request.user_answer,
        score
    )

    return {
        "score": score,
        "message": "Correct!" if score == 100 else "Incorrect."
    }


# =========================
# EMPLOYEE STATS
# =========================

@app.get("/employee-stats/{employee_id}")
async def employee_stats(employee_id: str):
    return get_employee_stats(employee_id)


@app.get("/employee-insights/{employee_id}")
async def employee_insights(employee_id: str):
    return get_employee_insights(employee_id)


# =========================
# ADAPTIVE LEARNING
# =========================

@app.get("/adaptive-learning/{employee_id}")
async def adaptive_learning(employee_id: str):

    insights = get_employee_insights(employee_id)

    if not insights["weak_topics"]:
        return {"message": "No weak topics detected."}

    weakest_topic = insights["weak_topics"][0]["topic"]

    adaptive_text = generate_adaptive_content(weakest_topic)

    return {
        "employee_id": employee_id,
        "weak_topic": weakest_topic,
        "content": adaptive_text
    }


# =========================
# CONSEQUENCE SIMULATION
# =========================

@app.post("/consequence-simulation")
async def consequence_simulation(request: ConsequenceRequest):
    return generate_consequence_simulation(request.scenario)

@app.get("/manager-overview")
async def manager_overview():
    # Dummy employee list for now
    employees = ["EMP001", "EMP002", "EMP003"]

    overview = []
    high = 0
    medium = 0
    total_score = 0

    for emp in employees:
        stats = get_employee_insights(emp)
        overview.append({
            "employee_id": emp,
            "risk_level": stats["risk_level"],
            "average_score": stats["average_score"]
        })

        total_score += stats["average_score"]

        if stats["risk_level"] == "High":
            high += 1
        elif stats["risk_level"] == "Medium":
            medium += 1

    return {
        "total_employees": len(employees),
        "high_risk": high,
        "medium_risk": medium,
        "organization_avg_score": round(total_score / len(employees), 1),
        "employees": overview
    }