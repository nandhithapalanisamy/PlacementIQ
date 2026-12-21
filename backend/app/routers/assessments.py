from fastapi import APIRouter, HTTPException, status, Depends, Query
from pydantic import BaseModel
from datetime import datetime
from typing import Optional, List, Dict, Any
from app.database.connection import get_database
from app.models.collections import COLLECTIONS
from app.middleware.auth import get_current_user, require_role
from app.utils.helpers import clean_doc, clean_docs, parse_object_id
from app.schemas.assessment import AssessmentCreate, AssessmentSubmit
from app.data.coding_assessments import CODING_ASSESSMENTS
from app.data.coding_problems import CODING_PROBLEMS_MAP
from app.services.code_executor import execute_coding_submission, execute_sql_submission

router = APIRouter(prefix="/assessments", tags=["Assessments & Coding Analytics"])
_assessments_verified = False

DSA_TRACKING_CATEGORIES = [
    "Arrays",
    "Strings",
    "Linked Lists",
    "Stacks",
    "Queues",
    "Hashing",
    "Searching",
    "Sorting",
    "Recursion",
    "Trees",
    "Graphs",
    "Greedy Algorithms",
    "Dynamic Programming",
    "Heaps",
]


@router.get("")
async def list_assessments(
    category: Optional[str] = None,
    group: Optional[str] = None,
    search: Optional[str] = None
):
    global _assessments_verified
    db = get_database()
    if not _assessments_verified or db[COLLECTIONS["ASSESSMENTS"]].count_documents({}) < 30:
        from app.database.seed import ensure_assessments_seeded
        ensure_assessments_seeded(db)
        _assessments_verified = True

    query = {}
    if group and group != "All":
        query["group"] = group
    if category and category != "All":
        query["category"] = {"$regex": category, "$options": "i"}
    if search:
        regex = {"$regex": search, "$options": "i"}
        query["$or"] = [{"title": regex}, {"category": regex}, {"group": regex}]

    assessments = list(db[COLLECTIONS["ASSESSMENTS"]].find(query).sort("title", 1))
    cleaned = clean_docs(assessments)
    non_empty = []
    for a in cleaned:
        qs = a.get("questions", [])
        if not qs:
            continue
        a["question_count"] = len(qs)
        diffs = {"Easy": 0, "Medium": 0, "Hard": 0}
        for q in qs:
            d = q.get("difficulty", "Medium")
            diffs[d] = diffs.get(d, 0) + 1
        a["difficulty_counts"] = diffs
        # Omit large questions array from list view for fast payload
        a.pop("questions", None)
        non_empty.append(a)
    return non_empty


class CodingAssessmentSolution(BaseModel):
    problem_id: str
    language: str
    code: str


class CodingAssessmentSubmitRequest(BaseModel):
    solutions: List[CodingAssessmentSolution]
    time_taken_seconds: int


@router.get("/coding-tests")
async def list_coding_assessments():
    out = []
    for ca in CODING_ASSESSMENTS:
        probs = []
        for pid in ca["problem_ids"]:
            p = CODING_PROBLEMS_MAP.get(pid)
            if p:
                probs.append({
                    "id": p["id"],
                    "title": p["title"],
                    "track": p["track"],
                    "topic": p["topic"],
                    "difficulty": p["difficulty"],
                })
        out.append({
            "id": ca["id"],
            "title": ca["title"],
            "category": ca["category"],
            "difficulty": ca["difficulty"],
            "time_limit_mins": ca["time_limit_mins"],
            "passing_score": ca["passing_score"],
            "description": ca["description"],
            "problem_count": len(probs),
            "problems": probs,
        })
    return out


@router.get("/coding-tests/{test_id}")
async def get_coding_assessment_detail(test_id: str, current_user: dict = Depends(get_current_user)):
    ca = next((c for c in CODING_ASSESSMENTS if c["id"] == test_id), None)
    if not ca:
        raise HTTPException(status_code=404, detail="Coding assessment not found")

    probs = []
    for pid in ca["problem_ids"]:
        p = CODING_PROBLEMS_MAP.get(pid)
        if p:
            probs.append({
                "id": p["id"],
                "title": p["title"],
                "track": p["track"],
                "topic": p["topic"],
                "difficulty": p["difficulty"],
                "description": p["description"],
                "constraints": p.get("constraints", ""),
                "examples": p.get("examples", []),
                "starter_code": p.get("starter_code", {}),
                "sample_tables": p.get("sample_tables", []),
                "sample_test_cases": [tc for tc in p.get("test_cases", []) if tc.get("is_sample", True)],
                "total_test_cases": len(p.get("test_cases", [])) if p["track"] != "SQL" else 1,
            })

    return {
        "id": ca["id"],
        "title": ca["title"],
        "category": ca["category"],
        "difficulty": ca["difficulty"],
        "time_limit_mins": ca["time_limit_mins"],
        "passing_score": ca["passing_score"],
        "description": ca["description"],
        "problems": probs,
    }


@router.post("/coding-tests/{test_id}/submit")
async def submit_coding_assessment(
    test_id: str,
    payload: CodingAssessmentSubmitRequest,
    current_user: dict = Depends(get_current_user)
):
    ca = next((c for c in CODING_ASSESSMENTS if c["id"] == test_id), None)
    if not ca:
        raise HTTPException(status_code=404, detail="Coding assessment not found")

    db = get_database()
    user_id = parse_object_id(current_user["id"])
    sol_map = {s.problem_id: s for s in payload.solutions}

    problem_results = []
    total_problems = len(ca["problem_ids"])
    problems_passed = 0
    total_cases = 0
    passed_cases = 0

    for pid in ca["problem_ids"]:
        p = CODING_PROBLEMS_MAP.get(pid)
        if not p:
            continue
        sol = sol_map.get(pid)
        user_code = sol.code.strip() if sol else ""
        lang = sol.language.lower() if sol else ("sql" if p["track"] == "SQL" else "python")

        if not user_code:
            case_cnt = 1 if p["track"] == "SQL" else len(p.get("test_cases", []))
            total_cases += case_cnt
            problem_results.append({
                "problem_id": pid,
                "title": p["title"],
                "track": p["track"],
                "difficulty": p["difficulty"],
                "language": lang,
                "status": "Unanswered",
                "passed_count": 0,
                "total_count": case_cnt,
                "runtime_ms": 0,
                "error": "No solution submitted for this problem."
            })
            continue

        if p["track"] == "SQL":
            res = execute_sql_submission(
                query=user_code,
                schema_sql=p["schema_sql"],
                expected_sql=p["expected_sql"],
                order_sensitive=p.get("order_sensitive", False)
            )
            tc_pass = 1 if res["status"] == "Accepted" else 0
            tc_tot = 1
        else:
            res = execute_coding_submission(
                language=lang,
                code=user_code,
                test_cases=p.get("test_cases", []),
                timeout_sec=2.0
            )
            tc_pass = res.get("passed_count", 0)
            tc_tot = res.get("total_count", len(p.get("test_cases", [])))

        total_cases += tc_tot
        passed_cases += tc_pass
        if res["status"] == "Accepted":
            problems_passed += 1

        # Record coding submission too
        db["coding_submissions"].insert_one({
            "user_id": user_id,
            "problem_id": p["id"],
            "problem_title": p["title"],
            "track": p["track"],
            "topic": p["topic"],
            "difficulty": p["difficulty"],
            "language": lang,
            "code": user_code,
            "status": res["status"],
            "passed_count": tc_pass,
            "total_count": tc_tot,
            "runtime_ms": res.get("runtime_ms", 0),
            "error": res.get("error"),
            "submitted_at": datetime.utcnow()
        })

        problem_results.append({
            "problem_id": pid,
            "title": p["title"],
            "track": p["track"],
            "difficulty": p["difficulty"],
            "language": lang,
            "status": res["status"],
            "passed_count": tc_pass,
            "total_count": tc_tot,
            "runtime_ms": res.get("runtime_ms", 0),
            "error": res.get("error")
        })

    score_pct = round((passed_cases / total_cases) * 100, 1) if total_cases > 0 else 0.0
    is_passed = score_pct >= ca.get("passing_score", 60)

    attempt_doc = {
        "user_id": user_id,
        "assessment_id": test_id,
        "assessment_type": "coding",
        "assessment_title": ca["title"],
        "category": ca["category"],
        "group": ca["category"],
        "total_questions": total_problems,
        "correct_answers": problems_passed,
        "incorrect_answers": total_problems - problems_passed,
        "unanswered_count": len([r for r in problem_results if r["status"] == "Unanswered"]),
        "total_test_cases": total_cases,
        "passed_test_cases": passed_cases,
        "score_percentage": score_pct,
        "passing_score": ca.get("passing_score", 60),
        "is_passed": is_passed,
        "time_taken_seconds": payload.time_taken_seconds,
        "submitted_at": datetime.utcnow()
    }
    db[COLLECTIONS["ASSESSMENT_ATTEMPTS"]].insert_one(attempt_doc)

    # Refresh student's coding & assessment average score
    all_attempts = list(db[COLLECTIONS["ASSESSMENT_ATTEMPTS"]].find({"user_id": user_id}))
    avg_assessment = round(
        sum(a.get("score_percentage", 0) for a in all_attempts) / len(all_attempts), 1
    ) if all_attempts else score_pct

    db[COLLECTIONS["STUDENTS"]].update_one(
        {"user_id": user_id},
        {"$set": {
            "coding_score": max(score_pct, 60.0) if problems_passed > 0 else score_pct,
            "assessment_avg_score": avg_assessment,
            "updated_at": datetime.utcnow()
        }}
    )

    return {
        "assessment_title": ca["title"],
        "assessment_type": "coding",
        "total_problems": total_problems,
        "problems_passed": problems_passed,
        "total_test_cases": total_cases,
        "passed_test_cases": passed_cases,
        "score_percentage": score_pct,
        "passing_score": ca.get("passing_score", 60),
        "is_passed": is_passed,
        "time_taken_seconds": payload.time_taken_seconds,
        "problem_results": problem_results,
        "feedback": f"Passed {passed_cases}/{total_cases} test cases across {total_problems} problems ({score_pct}%)."
    }


@router.get("/{id}")
async def get_assessment_details(
    id: str,
    difficulty: Optional[str] = Query(None),
    current_user: dict = Depends(get_current_user)
):
    db = get_database()
    item = db[COLLECTIONS["ASSESSMENTS"]].find_one({"_id": parse_object_id(id)})
    if not item:
        raise HTTPException(status_code=404, detail="Assessment not found")

    cleaned = clean_doc(item)
    questions = cleaned.get("questions", [])
    if difficulty and difficulty != "All":
        questions = [q for q in questions if q.get("difficulty", "").lower() == difficulty.lower()]

    # Strip correct_option & explanation so answers aren't exposed client-side
    sanitized_questions = []
    for q in questions:
        q_copy = dict(q)
        q_copy.pop("correct_option", None)
        q_copy.pop("explanation", None)
        sanitized_questions.append(q_copy)

    cleaned["questions"] = sanitized_questions
    return cleaned


@router.post("", status_code=status.HTTP_201_CREATED)
async def create_assessment(payload: AssessmentCreate, current_user: dict = Depends(require_role(["officer", "admin"]))):
    db = get_database()
    doc = payload.dict()
    doc["created_at"] = datetime.utcnow()
    res = db[COLLECTIONS["ASSESSMENTS"]].insert_one(doc)
    doc["id"] = str(res.inserted_id)
    return clean_doc(doc)


@router.post("/{id}/submit")
async def submit_assessment(id: str, payload: AssessmentSubmit, current_user: dict = Depends(get_current_user)):
    db = get_database()
    item = db[COLLECTIONS["ASSESSMENTS"]].find_one({"_id": parse_object_id(id)})
    if not item:
        raise HTTPException(status_code=404, detail="Assessment not found")

    all_questions = item.get("questions", [])
    if not all_questions:
        raise HTTPException(status_code=400, detail="Assessment has no questions.")

    # Filter evaluated questions if a difficulty subset was taken
    if payload.question_ids:
        id_set = set(str(qid) for qid in payload.question_ids)
        questions = [q for i, q in enumerate(all_questions) if str(q.get("id") or i) in id_set]
        if not questions:
            questions = all_questions
    else:
        questions = all_questions

    total_q = len(questions)
    correct_count = 0
    incorrect_count = 0
    unanswered_count = 0
    topic_breakdown: Dict[str, Dict[str, int]] = {}
    difficulty_breakdown: Dict[str, Dict[str, int]] = {
        "Easy": {"total": 0, "correct": 0},
        "Medium": {"total": 0, "correct": 0},
        "Hard": {"total": 0, "correct": 0},
    }
    question_review = []

    for i, q in enumerate(questions):
        q_id = str(q.get("id") or i)
        user_choice = payload.answers.get(q_id)
        correct_choice = q.get("correct_option", 0)
        topic = q.get("topic", item.get("category", "General"))
        diff = q.get("difficulty", "Medium")
        if diff not in difficulty_breakdown:
            difficulty_breakdown[diff] = {"total": 0, "correct": 0}

        if topic not in topic_breakdown:
            topic_breakdown[topic] = {"total": 0, "correct": 0}

        topic_breakdown[topic]["total"] += 1
        difficulty_breakdown[diff]["total"] += 1

        is_correct = user_choice is not None and user_choice == correct_choice
        if user_choice is None:
            unanswered_count += 1
        elif is_correct:
            correct_count += 1
            topic_breakdown[topic]["correct"] += 1
            difficulty_breakdown[diff]["correct"] += 1
        else:
            incorrect_count += 1

        question_review.append({
            "question_id": q_id,
            "question_text": q.get("question_text"),
            "options": q.get("options", []),
            "difficulty": diff,
            "selected_option": user_choice,
            "correct_option": correct_choice,
            "is_correct": is_correct,
            "explanation": q.get("explanation", "Review the fundamental concept behind this topic."),
        })

    score_pct = round((correct_count / total_q) * 100, 1) if total_q > 0 else 0.0
    passing_score = item.get("passing_score", 60)
    passed = score_pct >= passing_score

    user_id = parse_object_id(current_user["id"])

    attempt_doc = {
        "user_id": user_id,
        "assessment_id": parse_object_id(id),
        "assessment_title": item.get("title"),
        "category": item.get("category"),
        "group": item.get("group", "Technical"),
        "total_questions": total_q,
        "correct_answers": correct_count,
        "incorrect_answers": incorrect_count,
        "unanswered_count": unanswered_count,
        "score_percentage": score_pct,
        "passing_score": passing_score,
        "is_passed": passed,
        "time_taken_seconds": payload.time_taken_seconds,
        "flagged_count": len(payload.flagged_ids or []),
        "topic_breakdown": topic_breakdown,
        "difficulty_breakdown": difficulty_breakdown,
        "submitted_at": datetime.utcnow()
    }
    db[COLLECTIONS["ASSESSMENT_ATTEMPTS"]].insert_one(attempt_doc)

    # Update student profile score based on group/category
    group_lower = item.get("group", "").lower()
    category_lower = item.get("category", "").lower()

    update_fields: Dict[str, Any] = {"updated_at": datetime.utcnow()}
    if "aptitude" in group_lower or "aptitude" in category_lower or "logical" in category_lower or "verbal" in category_lower or "reasoning" in category_lower:
        update_fields["aptitude_score"] = score_pct
    elif "dsa" in category_lower or "problem solving" in category_lower:
        update_fields["dsa_score"] = score_pct
    else:
        update_fields["coding_score"] = score_pct

    # Compute running assessment average
    all_attempts = list(db[COLLECTIONS["ASSESSMENT_ATTEMPTS"]].find({"user_id": user_id}))
    if all_attempts:
        avg_assessment = round(
            sum(a.get("score_percentage", 0) for a in all_attempts) / len(all_attempts), 1
        )
        update_fields["assessment_avg_score"] = avg_assessment

    db[COLLECTIONS["STUDENTS"]].update_one(
        {"user_id": user_id},
        {"$set": update_fields}
    )

    return {
        "assessment_title": item.get("title"),
        "category": item.get("category"),
        "group": item.get("group", "Technical"),
        "total_questions": total_q,
        "correct_answers": correct_count,
        "incorrect_answers": incorrect_count,
        "unanswered_count": unanswered_count,
        "score_percentage": score_pct,
        "passing_score": passing_score,
        "is_passed": passed,
        "time_taken_seconds": payload.time_taken_seconds,
        "topic_breakdown": topic_breakdown,
        "difficulty_breakdown": difficulty_breakdown,
        "question_review": question_review,
        "feedback": (
            f"You scored {score_pct}% ({correct_count}/{total_q} correct). "
            + ("Congratulations, you passed the benchmark!" if passed else f"Passing score is {passing_score}%. Review the explanations below to strengthen weak concepts.")
        )
    }


@router.get("/results/history")
async def get_assessment_history(current_user: dict = Depends(get_current_user)):
    db = get_database()
    user_id = parse_object_id(current_user["id"])
    attempts = list(db[COLLECTIONS["ASSESSMENT_ATTEMPTS"]].find({"user_id": user_id}).sort("submitted_at", -1))
    return clean_docs(attempts)


@router.get("/coding/analytics")
async def get_coding_analytics(current_user: dict = Depends(get_current_user)):
    """
    Aggregates DSA, Problem Solving, and SQL coding progress across live submissions and logged attempts.
    """
    db = get_database()
    user_id = parse_object_id(current_user["id"])

    attempts = list(db[COLLECTIONS["CODING_ATTEMPTS"]].find({"user_id": user_id}))
    submissions = list(db["coding_submissions"].find({"user_id": user_id}))

    topic_stats: Dict[str, Dict[str, Any]] = {}
    for topic in DSA_TRACKING_CATEGORIES:
        topic_stats[topic] = {"attempted": 0, "solved": 0, "avg_time_mins": 20.0}

    total_attempted = len(attempts) + len(submissions)
    total_solved = 0

    for a in attempts:
        t = a.get("topic", "Arrays")
        if t not in topic_stats:
            topic_stats[t] = {"attempted": 0, "solved": 0, "avg_time_mins": 20.0}
        topic_stats[t]["attempted"] += 1
        if a.get("is_solved", True):
            topic_stats[t]["solved"] += 1
            total_solved += 1

    solved_problem_ids = set()
    for s in submissions:
        t = s.get("topic", "Arrays")
        if t not in topic_stats:
            topic_stats[t] = {"attempted": 0, "solved": 0, "avg_time_mins": 18.0}
        topic_stats[t]["attempted"] += 1
        if s.get("status") == "Accepted":
            total_solved += 1
            if s.get("problem_id") not in solved_problem_ids:
                solved_problem_ids.add(s.get("problem_id"))
                topic_stats[t]["solved"] += 1

    accuracy = round((total_solved / total_attempted * 100), 1) if total_attempted > 0 else 0.0

    weak_topics = []
    category_breakdown = []
    for topic, s in topic_stats.items():
        att = s["attempted"]
        sol = s["solved"]
        acc = round((sol / att * 100), 1) if att > 0 else 0.0
        category_breakdown.append({
            "topic": topic,
            "attempted": att,
            "solved": sol,
            "accuracy": acc,
            "avg_time_mins": s.get("avg_time_mins", 20.0)
        })
        if att > 0 and acc < 65:
            weak_topics.append(topic)

    category_breakdown.sort(key=lambda x: (x["solved"], x["attempted"]), reverse=True)

    recommendations = [
        f"Strengthen {topic}: accuracy currently below 65%. Solve 3 medium practice problems in the Coding Arena."
        for topic in weak_topics[:3]
    ] or ["Consistent progress! Tackle Hard Graph, DP, and Window Function challenges in the Coding Arena."]

    return {
        "total_problems_attempted": total_attempted,
        "total_problems_solved": total_solved,
        "overall_accuracy": accuracy,
        "average_solving_time_mins": 22.0,
        "weak_topics": weak_topics[:3],
        "category_breakdown": category_breakdown,
        "recommendations": recommendations,
        "weekly_velocity": [
            {"week": "W1", "problems_solved": 4},
            {"week": "W2", "problems_solved": 9},
            {"week": "W3", "problems_solved": 15},
            {"week": "Current", "problems_solved": max(total_solved, len(solved_problem_ids))}
        ]
    }


@router.post("/coding/attempt")
async def log_coding_attempt(payload: Dict[str, Any], current_user: dict = Depends(get_current_user)):
    db = get_database()
    doc = {
        "user_id": parse_object_id(current_user["id"]),
        "problem_title": payload.get("problem_title", "Algorithmic Challenge"),
        "topic": payload.get("topic", "Arrays"),
        "difficulty": payload.get("difficulty", "medium"),
        "is_solved": payload.get("is_solved", True),
        "solving_time_mins": payload.get("solving_time_mins", 20),
        "code_snippet": payload.get("code_snippet", ""),
        "created_at": datetime.utcnow()
    }
    res = db[COLLECTIONS["CODING_ATTEMPTS"]].insert_one(doc)
    return {"message": "Coding attempt recorded", "id": str(res.inserted_id)}
