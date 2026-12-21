from fastapi import APIRouter, HTTPException, status, Depends, Query
from datetime import datetime
from typing import Optional, List
from app.database.connection import get_database
from app.models.collections import COLLECTIONS
from app.middleware.auth import get_current_user, require_role
from app.utils.helpers import clean_doc, clean_docs, parse_object_id
from app.schemas.student import StudentProfileUpdate, ProjectCreate, InternshipCreate, CertificationCreate

router = APIRouter(prefix="/students", tags=["Students"])

def calculate_profile_completion(s: dict) -> int:
    """Calculates profile completion percentage based on core fields."""
    points = 0
    total = 10
    if s.get("name"): points += 1
    if s.get("email"): points += 1
    if s.get("phone"): points += 1
    if s.get("department"): points += 1
    if s.get("cgpa") is not None: points += 1
    if s.get("github_url"): points += 1
    if s.get("programming_languages"): points += 1
    if s.get("projects") and len(s["projects"]) > 0: points += 1
    if s.get("internships") and len(s["internships"]) > 0: points += 1
    if s.get("certifications") and len(s["certifications"]) > 0: points += 1
    return int((points / total) * 100)

@router.get("")
async def list_students(
    page: int = Query(1, ge=1),
    limit: int = Query(20, ge=1, le=100),
    department: Optional[str] = None,
    batch_year: Optional[int] = None,
    search: Optional[str] = None,
    min_cgpa: Optional[float] = None,
    max_backlogs: Optional[int] = None,
    current_user: dict = Depends(require_role(["officer", "admin"]))
):
    db = get_database()
    query = {}
    if department and department != "All":
        query["department"] = department
    if batch_year:
        query["graduation_year"] = batch_year
    if min_cgpa is not None:
        query["cgpa"] = {"$gte": min_cgpa}
    if max_backlogs is not None:
        query["backlogs"] = {"$lte": max_backlogs}
    if search:
        regex = {"$regex": search, "$options": "i"}
        query["$or"] = [{"name": regex}, {"register_no": regex}, {"email": regex}]
        
    skip = (page - 1) * limit
    total = db[COLLECTIONS["STUDENTS"]].count_documents(query)
    cursor = db[COLLECTIONS["STUDENTS"]].find(query).sort("cgpa", -1).skip(skip).limit(limit)
    students = list(cursor)
    
    cleaned = clean_docs(students)
    for s in cleaned:
        s["profile_completion"] = calculate_profile_completion(s)
        
    return {
        "total": total,
        "page": page,
        "limit": limit,
        "total_pages": (total + limit - 1) // limit,
        "students": cleaned
    }

@router.get("/me")
async def get_my_profile(current_user: dict = Depends(get_current_user)):
    db = get_database()
    user_id = parse_object_id(current_user["id"])
    student = db[COLLECTIONS["STUDENTS"]].find_one({"user_id": user_id})
    if not student:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Student profile not found")
    
    res = clean_doc(student)
    res["profile_completion"] = calculate_profile_completion(res)
    return res

@router.put("/me")
async def update_my_profile(payload: StudentProfileUpdate, current_user: dict = Depends(get_current_user)):
    db = get_database()
    user_id = parse_object_id(current_user["id"])
    
    update_data = {k: v for k, v in payload.dict(exclude_unset=True).items() if v is not None}
    update_data["updated_at"] = datetime.utcnow()
    
    res = db[COLLECTIONS["STUDENTS"]].update_one(
        {"user_id": user_id},
        {"$set": update_data}
    )
    if res.matched_count == 0:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Student profile not found")
        
    updated = db[COLLECTIONS["STUDENTS"]].find_one({"user_id": user_id})
    clean = clean_doc(updated)
    clean["profile_completion"] = calculate_profile_completion(clean)
    return clean

@router.get("/{id}")
async def get_student_by_id(id: str, current_user: dict = Depends(get_current_user)):
    db = get_database()
    student = db[COLLECTIONS["STUDENTS"]].find_one({"_id": parse_object_id(id)})
    if not student:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Student not found")
        
    # Privacy check: If student role, cannot view other students' private records
    if current_user.get("role") == "student" and str(student.get("user_id")) != current_user["id"]:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Unauthorized: You cannot access other students' private records."
        )
        
    res = clean_doc(student)
    res["profile_completion"] = calculate_profile_completion(res)
    return res

@router.post("/me/projects")
async def add_project(payload: ProjectCreate, current_user: dict = Depends(get_current_user)):
    db = get_database()
    user_id = parse_object_id(current_user["id"])
    proj = payload.dict()
    proj["id"] = f"proj_{int(datetime.utcnow().timestamp())}"
    
    db[COLLECTIONS["STUDENTS"]].update_one(
        {"user_id": user_id},
        {"$push": {"projects": proj}, "$inc": {"project_count": 1}, "$set": {"updated_at": datetime.utcnow()}}
    )
    return {"message": "Project added successfully", "project": proj}

@router.delete("/me/projects/{proj_id}")
async def delete_project(proj_id: str, current_user: dict = Depends(get_current_user)):
    db = get_database()
    user_id = parse_object_id(current_user["id"])
    db[COLLECTIONS["STUDENTS"]].update_one(
        {"user_id": user_id},
        {"$pull": {"projects": {"id": proj_id}}, "$inc": {"project_count": -1}, "$set": {"updated_at": datetime.utcnow()}}
    )
    return {"message": "Project deleted successfully"}

@router.post("/me/internships")
async def add_internship(payload: InternshipCreate, current_user: dict = Depends(get_current_user)):
    db = get_database()
    user_id = parse_object_id(current_user["id"])
    intern = payload.dict()
    intern["id"] = f"intern_{int(datetime.utcnow().timestamp())}"
    
    db[COLLECTIONS["STUDENTS"]].update_one(
        {"user_id": user_id},
        {"$push": {"internships": intern}, "$inc": {"internship_count": 1}, "$set": {"updated_at": datetime.utcnow()}}
    )
    return {"message": "Internship added successfully", "internship": intern}

@router.post("/me/certifications")
async def add_certification(payload: CertificationCreate, current_user: dict = Depends(get_current_user)):
    db = get_database()
    user_id = parse_object_id(current_user["id"])
    cert = payload.dict()
    cert["id"] = f"cert_{int(datetime.utcnow().timestamp())}"
    
    db[COLLECTIONS["STUDENTS"]].update_one(
        {"user_id": user_id},
        {"$push": {"certifications": cert}, "$inc": {"certification_count": 1}, "$set": {"updated_at": datetime.utcnow()}}
    )
    return {"message": "Certification added successfully", "certification": cert}

@router.post("/{id}/verify")
async def verify_student(id: str, current_user: dict = Depends(require_role(["officer", "admin"]))):
    db = get_database()
    s_id = parse_object_id(id)
    db[COLLECTIONS["STUDENTS"]].update_one({"_id": s_id}, {"$set": {"is_verified": True, "verified_at": datetime.utcnow()}})
    return {"message": "Student profile verified successfully"}
