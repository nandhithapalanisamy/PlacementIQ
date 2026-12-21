from fastapi import APIRouter, HTTPException, Depends, Query
from pydantic import BaseModel
from datetime import datetime
from typing import Dict, Any, List, Optional
from app.database.connection import get_database
from app.models.collections import COLLECTIONS
from app.middleware.auth import get_current_user
from app.utils.helpers import clean_doc, clean_docs, parse_object_id
from app.data.coding_problems import ALL_CODING_PROBLEMS, CODING_PROBLEMS_MAP
from app.services.code_executor import execute_coding_submission, execute_sql_submission

router = APIRouter(prefix="/coding", tags=["Coding, DSA & SQL Arena"])

TRACK_CATEGORIES = {
    "DSA": [
        "Arrays", "Strings", "Linked Lists", "Stacks", "Queues",
        "Hashing", "Searching", "Sorting", "Recursion", "Trees",
        "Graphs", "Greedy Algorithms", "Dynamic Programming", "Heaps"
    ],
    "Problem Solving": [
        "Basic Programming", "Number-Based Problems", "Mathematical Problems", "Logical Problems",
        "Pattern Programming", "Algorithmic Challenges"
    ],
    "SQL": [
        "Basic Queries", "SELECT", "WHERE", "GROUP BY", "ORDER BY",
        "Aggregate Functions", "Joins", "Subqueries", "Constraints", "Window Functions", "Advanced SQL"
    ]
}


class CodeRunRequest(BaseModel):
    problem_id: str
    language: str = "python"
    code: str


def _user_problem_status_map(db, user_id) -> Dict[str, Dict[str, Any]]:
    subs = list(db["coding_submissions"].find({"user_id": user_id}).sort("submitted_at", -1))
    status_map: Dict[str, Dict[str, Any]] = {}
    for s in subs:
        pid = s.get("problem_id")
        if pid not in status_map:
            status_map[pid] = {"status": "Attempted", "attempts": 0, "last_language": s.get("language")}
        status_map[pid]["attempts"] += 1
        if s.get("status") == "Accepted":
            status_map[pid]["status"] = "Solved"
    return status_map


def _sanitize_problem(p: Dict[str, Any], include_details: bool = False) -> Dict[str, Any]:
    out = {
        "id": p["id"],
        "title": p["title"],
        "track": p["track"],
        "topic": p["topic"],
        "difficulty": p["difficulty"],
    }
    if include_details:
        out.update({
            "description": p["description"],
            "constraints": p.get("constraints", ""),
            "examples": p.get("examples", []),
            "starter_code": p.get("starter_code", {}),
            "sample_tables": p.get("sample_tables", []),
            "sample_test_cases": [
                tc for tc in p.get("test_cases", []) if tc.get("is_sample", True)
            ],
            "total_test_cases": len(p.get("test_cases", [])) if p["track"] != "SQL" else 1
        })
    return out


@router.get("/categories")
async def get_coding_categories():
    return {
        "tracks": TRACK_CATEGORIES,
        "total_problems": len(ALL_CODING_PROBLEMS)
    }


@router.get("/problems")
async def list_coding_problems(
    track: Optional[str] = Query(None),
    topic: Optional[str] = Query(None),
    difficulty: Optional[str] = Query(None),
    status_filter: Optional[str] = Query(None),
    search: Optional[str] = Query(None),
    current_user: dict = Depends(get_current_user)
):
    db = get_database()
    if db["coding_problems"].count_documents({}) < len(ALL_CODING_PROBLEMS):
        from app.database.seed import ensure_coding_problems_seeded
        ensure_coding_problems_seeded(db)
    user_id = parse_object_id(current_user["id"])
    status_map = _user_problem_status_map(db, user_id)

    results = []
    for p in ALL_CODING_PROBLEMS:
        if track and track != "All" and p["track"] != track:
            continue
        if topic and topic != "All" and p["topic"] != topic:
            continue
        if difficulty and difficulty != "All" and p["difficulty"].lower() != difficulty.lower():
            continue
        if search and search.strip():
            q = search.strip().lower()
            if q not in p["title"].lower() and q not in p["topic"].lower() and q not in p["track"].lower():
                continue

        st_info = status_map.get(p["id"], {"status": "Unsolved", "attempts": 0})
        prob_status = st_info["status"]

        if status_filter and status_filter != "All" and prob_status.lower() != status_filter.lower():
            continue

        item = _sanitize_problem(p, include_details=False)
        item["user_status"] = prob_status
        item["attempts"] = st_info["attempts"]
        results.append(item)

    return results


@router.get("/problems/{problem_id}")
async def get_coding_problem_detail(problem_id: str, current_user: dict = Depends(get_current_user)):
    p = CODING_PROBLEMS_MAP.get(problem_id)
    if not p:
        raise HTTPException(status_code=404, detail="Problem not found")

    db = get_database()
    user_id = parse_object_id(current_user["id"])
    status_map = _user_problem_status_map(db, user_id)
    st_info = status_map.get(problem_id, {"status": "Unsolved", "attempts": 0})

    subs = list(
        db["coding_submissions"]
        .find({"user_id": user_id, "problem_id": problem_id})
        .sort("submitted_at", -1)
        .limit(15)
    )

    detail = _sanitize_problem(p, include_details=True)
    detail["user_status"] = st_info["status"]
    detail["attempts"] = st_info["attempts"]
    detail["submissions"] = clean_docs(subs)
    return detail


@router.post("/run")
async def run_code_samples(payload: CodeRunRequest, current_user: dict = Depends(get_current_user)):
    p = CODING_PROBLEMS_MAP.get(payload.problem_id)
    if not p:
        raise HTTPException(status_code=404, detail="Problem not found")

    if p["track"] == "SQL":
        res = execute_sql_submission(
            query=payload.code,
            schema_sql=p["schema_sql"],
            expected_sql=p["expected_sql"],
            order_sensitive=p.get("order_sensitive", False)
        )
        res["mode"] = "run"
        res["track"] = "SQL"
        return res

    sample_cases = [tc for tc in p.get("test_cases", []) if tc.get("is_sample", True)]
    res = execute_coding_submission(
        language=payload.language,
        code=payload.code,
        test_cases=sample_cases,
        timeout_sec=2.0
    )
    res["mode"] = "run"
    res["track"] = p["track"]
    return res


@router.post("/submit")
async def submit_code_solution(payload: CodeRunRequest, current_user: dict = Depends(get_current_user)):
    p = CODING_PROBLEMS_MAP.get(payload.problem_id)
    if not p:
        raise HTTPException(status_code=404, detail="Problem not found")

    if p["track"] == "SQL":
        res = execute_sql_submission(
            query=payload.code,
            schema_sql=p["schema_sql"],
            expected_sql=p["expected_sql"],
            order_sensitive=p.get("order_sensitive", False)
        )
        passed_count = 1 if res["status"] == "Accepted" else 0
        total_count = 1
        lang_used = "sql"
    else:
        all_cases = p.get("test_cases", [])
        res = execute_coding_submission(
            language=payload.language,
            code=payload.code,
            test_cases=all_cases,
            timeout_sec=2.0
        )
        passed_count = res["passed_count"]
        total_count = res["total_count"]
        lang_used = payload.language.lower()

    db = get_database()
    user_id = parse_object_id(current_user["id"])

    sub_doc = {
        "user_id": user_id,
        "problem_id": p["id"],
        "problem_title": p["title"],
        "track": p["track"],
        "topic": p["topic"],
        "difficulty": p["difficulty"],
        "language": lang_used,
        "code": payload.code,
        "status": res["status"],
        "passed_count": passed_count,
        "total_count": total_count,
        "runtime_ms": res.get("runtime_ms", 0),
        "error": res.get("error"),
        "submitted_at": datetime.utcnow()
    }
    insert_res = db["coding_submissions"].insert_one(sub_doc)
    res["submission_id"] = str(insert_res.inserted_id)
    res["mode"] = "submit"
    res["track"] = p["track"]

    # Update student coding & DSA scores in profile based on cumulative unique solved
    status_map = _user_problem_status_map(db, user_id)
    solved_ids = {pid for pid, st in status_map.items() if st["status"] == "Solved"}
    total_problems = max(1, len(ALL_CODING_PROBLEMS))
    dsa_problems = [pr["id"] for pr in ALL_CODING_PROBLEMS if pr["track"] == "DSA"]
    dsa_solved = len([pid for pid in dsa_problems if pid in solved_ids])

    if len(solved_ids) > 0:
        coding_boost = min(98.0, round(60.0 + (len(solved_ids) / total_problems) * 38.0, 1))
        dsa_boost = min(98.0, round(58.0 + (dsa_solved / max(1, len(dsa_problems))) * 40.0, 1))
        db[COLLECTIONS["STUDENTS"]].update_one(
            {"user_id": user_id},
            {
                "$set": {
                    "coding_score": coding_boost,
                    "dsa_score": dsa_boost,
                    "updated_at": datetime.utcnow()
                }
            }
        )

    return res


@router.get("/submissions")
async def list_my_submissions(
    problem_id: Optional[str] = Query(None),
    track: Optional[str] = Query(None),
    status: Optional[str] = Query(None),
    current_user: dict = Depends(get_current_user)
):
    db = get_database()
    user_id = parse_object_id(current_user["id"])
    query: Dict[str, Any] = {"user_id": user_id}
    if problem_id:
        query["problem_id"] = problem_id
    if track and track != "All":
        query["track"] = track
    if status and status != "All":
        query["status"] = status

    subs = list(db["coding_submissions"].find(query).sort("submitted_at", -1).limit(50))
    return clean_docs(subs)


@router.get("/analytics")
async def get_coding_arena_analytics(current_user: dict = Depends(get_current_user)):
    db = get_database()
    user_id = parse_object_id(current_user["id"])

    subs = list(db["coding_submissions"].find({"user_id": user_id}).sort("submitted_at", -1))
    status_map = _user_problem_status_map(db, user_id)

    solved_ids = {pid for pid, st in status_map.items() if st["status"] == "Solved"}
    attempted_only_ids = {pid for pid, st in status_map.items() if st["status"] == "Attempted"}

    # Track breakdowns
    def _track_stats(track_name: str):
        probs = [p for p in ALL_CODING_PROBLEMS if p["track"] == track_name]
        sol = len([p for p in probs if p["id"] in solved_ids])
        att = len([p for p in probs if p["id"] in attempted_only_ids])
        tot = len(probs)
        return {
            "total": tot,
            "solved": sol,
            "attempted": att,
            "unsolved": max(0, tot - sol - att),
            "progress_pct": round((sol / tot) * 100, 1) if tot > 0 else 0.0
        }

    dsa_stats = _track_stats("DSA")
    ps_stats = _track_stats("Problem Solving")
    sql_stats = _track_stats("SQL")

    # Difficulty breakdown
    diff_breakdown = {}
    for diff in ("Easy", "Medium", "Hard"):
        probs = [p for p in ALL_CODING_PROBLEMS if p["difficulty"] == diff]
        sol = len([p for p in probs if p["id"] in solved_ids])
        diff_breakdown[diff] = {"solved": sol, "total": len(probs)}

    # Topic breakdown across all 29 categories
    topic_breakdown = []
    for track_name, topics in TRACK_CATEGORIES.items():
        for topic in topics:
            probs = [p for p in ALL_CODING_PROBLEMS if p["track"] == track_name and p["topic"] == topic]
            sol = len([p for p in probs if p["id"] in solved_ids])
            topic_subs = [s for s in subs if s.get("topic") == topic]
            topic_acc_subs = [s for s in topic_subs if s.get("status") == "Accepted"]
            acc = round((len(topic_acc_subs) / len(topic_subs)) * 100, 1) if topic_subs else 0.0
            topic_breakdown.append({
                "track": track_name,
                "topic": topic,
                "total": len(probs),
                "solved": sol,
                "submissions": len(topic_subs),
                "accuracy": acc
            })

    total_subs = len(subs)
    accepted_subs = len([s for s in subs if s.get("status") == "Accepted"])
    acceptance_rate = round((accepted_subs / total_subs) * 100, 1) if total_subs > 0 else 0.0

    return {
        "total_problems": len(ALL_CODING_PROBLEMS),
        "solved_count": len(solved_ids),
        "attempted_count": len(attempted_only_ids),
        "unsolved_count": max(0, len(ALL_CODING_PROBLEMS) - len(solved_ids) - len(attempted_only_ids)),
        "total_submissions": total_subs,
        "accepted_submissions": accepted_subs,
        "acceptance_rate": acceptance_rate,
        "tracks": {
            "DSA": dsa_stats,
            "Problem Solving": ps_stats,
            "SQL": sql_stats
        },
        "difficulty_breakdown": diff_breakdown,
        "topic_breakdown": topic_breakdown,
        "recent_submissions": clean_docs(subs[:10])
    }
