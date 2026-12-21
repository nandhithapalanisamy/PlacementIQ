from fastapi import APIRouter, HTTPException, status, Depends
from typing import Dict, Any, Optional
from app.database.connection import get_database
from app.models.collections import COLLECTIONS
from app.middleware.auth import get_current_user
from app.utils.helpers import clean_doc, parse_object_id
from app.ml.role_matching import calculate_role_matching, JOB_ROLES_CATALOG
from app.ml.skill_gap import SKILL_DNA_CATEGORIES

router = APIRouter(prefix="/matching", tags=["Job Role Matching Engine"])

@router.get("/roles")
async def list_job_roles():
    """Returns the list of all supported engineering roles and required competencies."""
    roles = []
    for k, v in JOB_ROLES_CATALOG.items():
        roles.append({
            "key": k,
            "title": v["title"],
            "category": v["category"],
            "description": v["description"],
            "required_skills": list(v["skills"].keys()),
            "benchmarks": v["benchmarks"]
        })
    return roles

@router.get("/me")
async def match_my_roles(role_key: Optional[str] = None, current_user: dict = Depends(get_current_user)):
    """
    Evaluates current student competencies against all standard engineering roles.
    Returns suitability %, matched skills, missing skills, and required vs student proficiency.
    """
    db = get_database()
    user_id = parse_object_id(current_user["id"])
    student = db[COLLECTIONS["STUDENTS"]].find_one({"user_id": user_id})
    if not student:
        raise HTTPException(status_code=404, detail="Student profile not found")
        
    student_id = student["_id"]
    skill_records = list(db[COLLECTIONS["STUDENT_SKILLS"]].find({"student_id": student_id}))
    
    skill_map = {}
    for sr in skill_records:
        cat = sr.get("category")
        prof = float(sr.get("proficiency", 60))
        if cat:
            skill_map[cat] = max(skill_map.get(cat, 0), prof)
            
    # Default fallbacks from student scores
    for cat in SKILL_DNA_CATEGORIES:
        if cat not in skill_map:
            if "Programming" in cat:
                skill_map[cat] = float(student.get("coding_score", 65.0))
            elif "Algorithms" in cat:
                skill_map[cat] = float(student.get("dsa_score", 60.0))
            elif "Aptitude" in cat:
                skill_map[cat] = float(student.get("aptitude_score", 70.0))
            elif "Communication" in cat:
                skill_map[cat] = float(student.get("communication_score", 70.0))
            else:
                skill_map[cat] = 60.0

    match_result = calculate_role_matching(skill_map, role_key)
    return match_result

@router.post("/run")
async def run_custom_role_match(payload: Dict[str, Any]):
    """
    Evaluates custom skill dictionary against target role.
    """
    skills = payload.get("skills", {})
    role_key = payload.get("role_key")
    return calculate_role_matching(skills, role_key)
