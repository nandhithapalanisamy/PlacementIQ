from fastapi import APIRouter, HTTPException, status, Depends
from datetime import datetime
from typing import Dict, Any, List, Optional
from app.database.connection import get_database
from app.models.collections import COLLECTIONS
from app.middleware.auth import get_current_user
from app.utils.helpers import clean_doc, clean_docs, parse_object_id
from app.schemas.interview import (
    InterviewStartRequest,
    InterviewAnswerSubmit,
    InterviewCompleteRequest,
)
from app.ml.mock_interview import MOCK_QUESTION_BANK, evaluate_mock_answer

router = APIRouter(prefix="/interviews", tags=["AI Mock Interview Studio"])


@router.get("/categories")
async def get_interview_categories():
    return {
        "categories": [
            {
                "id": "technical",
                "name": "Technical",
                "desc": "Operating Systems, DBMS, Computer Networks, and System Design fundamentals."
            },
            {
                "id": "hr",
                "name": "HR",
                "desc": "Career goals, strengths, self-awareness, and company culture alignment."
            },
            {
                "id": "programming",
                "name": "Programming",
                "desc": "DSA problem-solving approaches, memory models, and Big-O complexity."
            },
            {
                "id": "behavioral",
                "name": "Behavioral",
                "desc": "STAR methodology, conflict resolution, teamwork, leadership, and ownership."
            }
        ]
    }


@router.post("/start")
async def start_mock_interview(
    payload: InterviewStartRequest,
    current_user: dict = Depends(get_current_user)
):
    db = get_database()
    cat = payload.category

    questions = MOCK_QUESTION_BANK.get(cat, MOCK_QUESTION_BANK["technical"])
    session_questions = []
    for q in questions[:payload.question_count]:
        session_questions.append({
            "id": q["id"],
            "question": q["question"],
            "category": q["category"],
            "role": payload.job_role
        })

    interview_doc = {
        "user_id": parse_object_id(current_user["id"]),
        "category": payload.category,
        "mode": payload.mode,
        "job_role": payload.job_role,
        "company_name": payload.company_name,
        "questions": session_questions,
        "answers": {},
        "evaluations": {},
        "overall_score": None,
        "status": "In Progress",
        "started_at": datetime.utcnow()
    }

    res = db[COLLECTIONS["MOCK_INTERVIEWS"]].insert_one(interview_doc)
    interview_doc["id"] = str(res.inserted_id)
    return clean_doc(interview_doc)


@router.post("/submit")
async def submit_interview_answer(
    payload: InterviewAnswerSubmit,
    current_user: dict = Depends(get_current_user)
):
    db = get_database()
    interview_id = parse_object_id(payload.interview_id)

    interview = db[COLLECTIONS["MOCK_INTERVIEWS"]].find_one({"_id": interview_id})
    if not interview:
        raise HTTPException(status_code=404, detail="Interview session not found")

    eval_result = evaluate_mock_answer(
        question_id=payload.question_id,
        answer_text=payload.answer_text,
        category=interview.get("category", "technical")
    )
    eval_result["response_mode"] = payload.response_mode
    if payload.speaking_duration_seconds is not None:
        eval_result["speaking_duration_seconds"] = payload.speaking_duration_seconds

    answers = dict(interview.get("answers", {}))
    evaluations = dict(interview.get("evaluations", {}))
    answers[payload.question_id] = payload.answer_text
    evaluations[payload.question_id] = eval_result

    scores = [ev.get("score", 0) for ev in evaluations.values() if isinstance(ev, dict)]
    avg_score = round(sum(scores) / len(scores), 1) if scores else eval_result["score"]

    db[COLLECTIONS["MOCK_INTERVIEWS"]].update_one(
        {"_id": interview_id},
        {
            "$set": {
                f"answers.{payload.question_id}": payload.answer_text,
                f"evaluations.{payload.question_id}": eval_result,
                "overall_score": avg_score,
                "updated_at": datetime.utcnow()
            }
        }
    )

    user_id = parse_object_id(current_user["id"])
    db[COLLECTIONS["STUDENTS"]].update_one(
        {"user_id": user_id},
        {"$set": {"mock_interview_score": avg_score, "updated_at": datetime.utcnow()}}
    )

    return eval_result


@router.post("/complete")
async def complete_mock_interview(
    payload: InterviewCompleteRequest,
    current_user: dict = Depends(get_current_user)
):
    db = get_database()
    interview_id = parse_object_id(payload.interview_id)
    interview = db[COLLECTIONS["MOCK_INTERVIEWS"]].find_one({"_id": interview_id})
    if not interview:
        raise HTTPException(status_code=404, detail="Interview session not found")

    evaluations = interview.get("evaluations", {})
    scores = [ev.get("score", 0) for ev in evaluations.values() if isinstance(ev, dict)]
    overall_score = round(sum(scores) / len(scores), 1) if scores else 0.0

    all_strengths = []
    all_improvements = []
    for ev in evaluations.values():
        if isinstance(ev, dict):
            all_strengths.extend(ev.get("strengths", []))
            all_improvements.extend(ev.get("feedback", []))

    summary = {
        "overall_score": overall_score,
        "questions_answered": len(scores),
        "total_questions": len(interview.get("questions", [])),
        "performance_band": (
            "Interview Ready" if overall_score >= 80
            else "Competitive" if overall_score >= 65
            else "Needs Practice"
        ),
        "top_strengths": list(dict.fromkeys(all_strengths))[:4] or ["Participated in full mock interview round."],
        "improvement_suggestions": list(dict.fromkeys(all_improvements))[:4] or ["Practice articulating answers concisely using structured examples."]
    }

    db[COLLECTIONS["MOCK_INTERVIEWS"]].update_one(
        {"_id": interview_id},
        {
            "$set": {
                "status": "Completed",
                "overall_score": overall_score,
                "summary": summary,
                "completed_at": datetime.utcnow()
            }
        }
    )

    if scores:
        user_id = parse_object_id(current_user["id"])
        db[COLLECTIONS["STUDENTS"]].update_one(
            {"user_id": user_id},
            {"$set": {"mock_interview_score": overall_score, "updated_at": datetime.utcnow()}}
        )

    return summary


@router.get("/history")
async def get_interview_history(current_user: dict = Depends(get_current_user)):
    db = get_database()
    user_id = parse_object_id(current_user["id"])
    history = list(db[COLLECTIONS["MOCK_INTERVIEWS"]].find({"user_id": user_id}).sort("started_at", -1))
    return clean_docs(history)
