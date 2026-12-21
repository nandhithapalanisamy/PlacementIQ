from fastapi import APIRouter, HTTPException, status, Depends, Query
from datetime import datetime
from typing import Optional, List
from app.database.connection import get_database
from app.models.collections import COLLECTIONS
from app.middleware.auth import get_current_user, require_role
from app.utils.helpers import clean_doc, clean_docs, parse_object_id
from app.schemas.company import CompanyCreate, CompanyUpdate

router = APIRouter(prefix="/companies", tags=["Companies & Dream Tracker"])

@router.get("")
async def list_companies(
    search: Optional[str] = None,
    industry: Optional[str] = None,
    tier: Optional[str] = None
):
    db = get_database()
    query = {}
    if industry and industry != "All":
        query["industry"] = industry
    if tier and tier != "All":
        query["tier"] = tier
    if search:
        query["name"] = {"$regex": search, "$options": "i"}
        
    companies = list(db[COLLECTIONS["COMPANIES"]].find(query).sort("name", 1))
    return clean_docs(companies)

@router.get("/{id}")
async def get_company(id: str):
    db = get_database()
    comp = db[COLLECTIONS["COMPANIES"]].find_one({"_id": parse_object_id(id)})
    if not comp:
        raise HTTPException(status_code=404, detail="Company not found")
        
    cleaned = clean_doc(comp)
    # Attach drives
    drives = list(db[COLLECTIONS["COMPANY_DRIVES"]].find({"company_id": parse_object_id(id)}))
    cleaned["drives"] = clean_docs(drives)
    return cleaned

@router.post("", status_code=status.HTTP_201_CREATED)
async def create_company(payload: CompanyCreate, current_user: dict = Depends(require_role(["officer", "admin"]))):
    db = get_database()
    doc = payload.dict()
    doc["created_at"] = datetime.utcnow()
    doc["updated_at"] = datetime.utcnow()
    res = db[COLLECTIONS["COMPANIES"]].insert_one(doc)
    doc["id"] = str(res.inserted_id)
    return clean_doc(doc)

@router.put("/{id}")
async def update_company(id: str, payload: CompanyUpdate, current_user: dict = Depends(require_role(["officer", "admin"]))):
    db = get_database()
    update_data = {k: v for k, v in payload.dict(exclude_unset=True).items() if v is not None}
    update_data["updated_at"] = datetime.utcnow()
    
    res = db[COLLECTIONS["COMPANIES"]].update_one({"_id": parse_object_id(id)}, {"$set": update_data})
    if res.matched_count == 0:
        raise HTTPException(status_code=404, detail="Company not found")
        
    updated = db[COLLECTIONS["COMPANIES"]].find_one({"_id": parse_object_id(id)})
    return clean_doc(updated)

@router.delete("/{id}")
async def delete_company(id: str, current_user: dict = Depends(require_role(["officer", "admin"]))):
    db = get_database()
    res = db[COLLECTIONS["COMPANIES"]].delete_one({"_id": parse_object_id(id)})
    if res.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Company not found")
    return {"message": "Company deleted successfully"}

@router.post("/dream/toggle/{company_id}")
async def toggle_dream_company(company_id: str, current_user: dict = Depends(get_current_user)):
    db = get_database()
    user_id = parse_object_id(current_user["id"])
    student = db[COLLECTIONS["STUDENTS"]].find_one({"user_id": user_id})
    if not student:
        raise HTTPException(status_code=404, detail="Student profile not found")
        
    c_id = parse_object_id(company_id)
    company = db[COLLECTIONS["COMPANIES"]].find_one({"_id": c_id})
    if not company:
        raise HTTPException(status_code=404, detail="Company not found")
        
    dream_list = student.get("dream_companies", [])
    if company_id in dream_list:
        db[COLLECTIONS["STUDENTS"]].update_one({"user_id": user_id}, {"$pull": {"dream_companies": company_id}})
        is_dream = False
    else:
        db[COLLECTIONS["STUDENTS"]].update_one({"user_id": user_id}, {"$addToSet": {"dream_companies": company_id}})
        is_dream = True
        
    return {"company_id": company_id, "is_dream": is_dream}

@router.get("/dream/me")
async def get_my_dream_companies(current_user: dict = Depends(get_current_user)):
    db = get_database()
    user_id = parse_object_id(current_user["id"])
    student = db[COLLECTIONS["STUDENTS"]].find_one({"user_id": user_id})
    if not student:
        raise HTTPException(status_code=404, detail="Student profile not found")
        
    dream_ids = student.get("dream_companies", [])
    if not dream_ids:
        # Default top companies if none selected
        comps = list(db[COLLECTIONS["COMPANIES"]].find({"tier": "Tier 1"}).limit(3))
    else:
        obj_ids = [parse_object_id(cid) for cid in dream_ids if len(cid) == 24]
        comps = list(db[COLLECTIONS["COMPANIES"]].find({"_id": {"$in": obj_ids}}))
        
    results = []
    student_skills = student.get("technical_skills", ["Python", "DSA"])
    
    for c in comps:
        c_clean = clean_doc(c)
        req_skills = c.get("required_skills", ["Data Structures", "Algorithms", "System Design", "SQL"])
        matched = [s for s in req_skills if s in student_skills or any(s.lower() in str(sk).lower() for sk in student_skills)]
        missing = [s for s in req_skills if s not in matched]
        
        c_clean["required_skills"] = req_skills
        c_clean["matched_skills"] = matched
        c_clean["missing_skills"] = missing
        c_clean["preparation_progress"] = round((len(matched) / len(req_skills) * 100), 1) if req_skills else 80.0
        c_clean["recruitment_status"] = "Active Hiring Window"
        results.append(c_clean)
        
    return results
