from fastapi import APIRouter, HTTPException, status, Depends
from datetime import datetime
from typing import Dict, Any, List
from app.database.connection import get_database
from app.models.collections import COLLECTIONS
from app.middleware.auth import get_current_user, require_role
from app.utils.helpers import clean_doc, clean_docs, parse_object_id
from app.schemas.skill import SkillCreate, StudentSkillUpdate, BulkSkillUpdate
from app.ml.skill_gap import analyze_skill_dna, generate_skill_gap_heatmap, SKILL_DNA_CATEGORIES, DEFAULT_CATEGORY_BENCHMARKS
from app.ml.role_matching import JOB_ROLES_CATALOG

router = APIRouter(prefix="/skills", tags=["Skills & Skill DNA"])

@router.get("")
async def list_skills(category: str = None):
    db = get_database()
    query = {}
    if category and category != "All":
        query["category"] = category
    skills = list(db[COLLECTIONS["SKILLS"]].find(query).sort("name", 1))
    return clean_docs(skills)

@router.post("", status_code=status.HTTP_201_CREATED)
async def create_skill(payload: SkillCreate, current_user: dict = Depends(require_role(["officer", "admin"]))):
    db = get_database()
    existing = db[COLLECTIONS["SKILLS"]].find_one({"name": payload.name})
    if existing:
        raise HTTPException(status_code=400, detail="Skill already exists")
    doc = payload.dict()
    doc["created_at"] = datetime.utcnow()
    res = db[COLLECTIONS["SKILLS"]].insert_one(doc)
    doc["id"] = str(res.inserted_id)
    return clean_doc(doc)

@router.get("/me/dna")
async def get_my_skill_dna(current_user: dict = Depends(get_current_user)):
    db = get_database()
    user_id = parse_object_id(current_user["id"])
    student = db[COLLECTIONS["STUDENTS"]].find_one({"user_id": user_id})
    if not student:
        raise HTTPException(status_code=404, detail="Student profile not found")
        
    student_id = student["_id"]
    skill_records = list(db[COLLECTIONS["STUDENT_SKILLS"]].find({"student_id": student_id}))
    
    # Map category scores
    skill_map = {}
    verified_list = []
    for sr in skill_records:
        cat = sr.get("category")
        prof = float(sr.get("proficiency", 60))
        if cat:
            skill_map[cat] = max(skill_map.get(cat, 0), prof)
        if sr.get("is_verified"):
            verified_list.append(sr.get("skill_name", cat))
            
    # Default fallbacks if no assessments yet
    for cat in SKILL_DNA_CATEGORIES:
        if cat not in skill_map:
            # Baseline from student general scores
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

    dna_analysis = analyze_skill_dna(skill_map, verified_list)
    return dna_analysis

@router.get("/me/gap-heatmap")
async def get_my_skill_gap_heatmap(role: str = "software_engineer", current_user: dict = Depends(get_current_user)):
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

    role_benchmarks = DEFAULT_CATEGORY_BENCHMARKS
    if role in JOB_ROLES_CATALOG:
        role_benchmarks = JOB_ROLES_CATALOG[role]["benchmarks"]
        
    heatmap = generate_skill_gap_heatmap(skill_map, role_benchmarks)
    return {
        "target_role": role,
        "heatmap": heatmap
    }

@router.post("/me/bulk")
async def update_student_skills_bulk(payload: BulkSkillUpdate, current_user: dict = Depends(get_current_user)):
    db = get_database()
    user_id = parse_object_id(current_user["id"])
    student = db[COLLECTIONS["STUDENTS"]].find_one({"user_id": user_id})
    if not student:
        raise HTTPException(status_code=404, detail="Student profile not found")
        
    student_id = student["_id"]
    for item in payload.skills:
        db[COLLECTIONS["STUDENT_SKILLS"]].update_one(
            {"student_id": student_id, "skill_id": item.skill_id},
            {
                "$set": {
                    "proficiency": item.proficiency,
                    "is_verified": item.is_verified or False,
                    "updated_at": datetime.utcnow()
                }
            },
            upsert=True
        )
    return {"message": "Skills updated successfully", "count": len(payload.skills)}
