from fastapi import APIRouter, HTTPException, status, Depends, Query
from datetime import datetime
from typing import Optional, List, Dict, Any
from app.database.connection import get_database
from app.models.collections import COLLECTIONS
from app.middleware.auth import get_current_user, require_role
from app.utils.helpers import clean_doc, clean_docs, parse_object_id
from app.schemas.company import DriveCreate, ApplicationStatusUpdate
from app.ml.eligibility_engine import evaluate_eligibility

router = APIRouter(prefix="/drives", tags=["Recruitment Drives & Applications"])

@router.get("")
async def list_drives(status_filter: Optional[str] = None):
    db = get_database()
    query = {}
    if status_filter and status_filter != "All":
        query["status"] = status_filter
        
    drives = list(db[COLLECTIONS["COMPANY_DRIVES"]].find(query).sort("drive_date", 1))
    cleaned = clean_docs(drives)
    
    # Attach company details
    for d in cleaned:
        if d.get("company_id"):
            comp = db[COLLECTIONS["COMPANIES"]].find_one({"_id": parse_object_id(d["company_id"])})
            if comp:
                d["company"] = clean_doc(comp)
        # Attach total applications count
        app_count = db[COLLECTIONS["APPLICATIONS"]].count_documents({"drive_id": parse_object_id(d["id"])})
        d["applications_count"] = app_count
        
    return cleaned

@router.get("/my-applications")
async def get_my_applications(current_user: dict = Depends(get_current_user)):
    db = get_database()
    user_id = parse_object_id(current_user["id"])
    student = db[COLLECTIONS["STUDENTS"]].find_one({"user_id": user_id})
    if not student:
        raise HTTPException(status_code=404, detail="Student profile not found")
        
    apps = list(db[COLLECTIONS["APPLICATIONS"]].find({"student_id": student["_id"]}).sort("applied_at", -1))
    cleaned = clean_docs(apps)
    
    for a in cleaned:
        if a.get("drive_id"):
            drive = db[COLLECTIONS["COMPANY_DRIVES"]].find_one({"_id": parse_object_id(a["drive_id"])})
            if drive:
                d_clean = clean_doc(drive)
                if d_clean.get("company_id"):
                    comp = db[COLLECTIONS["COMPANIES"]].find_one({"_id": parse_object_id(d_clean["company_id"])})
                    if comp:
                        d_clean["company"] = clean_doc(comp)
                a["drive"] = d_clean
                
    return cleaned

@router.get("/{id}")
async def get_drive(id: str):
    db = get_database()
    drive = db[COLLECTIONS["COMPANY_DRIVES"]].find_one({"_id": parse_object_id(id)})
    if not drive:
        raise HTTPException(status_code=404, detail="Drive not found")
        
    cleaned = clean_doc(drive)
    if cleaned.get("company_id"):
        comp = db[COLLECTIONS["COMPANIES"]].find_one({"_id": parse_object_id(cleaned["company_id"])})
        if comp:
            cleaned["company"] = clean_doc(comp)
            
    # Attach application count
    app_count = db[COLLECTIONS["APPLICATIONS"]].count_documents({"drive_id": parse_object_id(id)})
    cleaned["applications_count"] = app_count
    return cleaned

@router.post("", status_code=status.HTTP_201_CREATED)
async def create_drive(payload: DriveCreate, current_user: dict = Depends(require_role(["officer", "admin"]))):
    db = get_database()
    doc = payload.dict()
    doc["company_id"] = parse_object_id(payload.company_id)
    doc["status"] = "Active"
    doc["created_at"] = datetime.utcnow()
    doc["updated_at"] = datetime.utcnow()
    
    res = db[COLLECTIONS["COMPANY_DRIVES"]].insert_one(doc)
    doc["id"] = str(res.inserted_id)
    return clean_doc(doc)

@router.put("/{id}")
async def update_drive(id: str, payload: Dict[str, Any], current_user: dict = Depends(require_role(["officer", "admin"]))):
    db = get_database()
    payload["updated_at"] = datetime.utcnow()
    res = db[COLLECTIONS["COMPANY_DRIVES"]].update_one({"_id": parse_object_id(id)}, {"$set": payload})
    if res.matched_count == 0:
        raise HTTPException(status_code=404, detail="Drive not found")
        
    updated = db[COLLECTIONS["COMPANY_DRIVES"]].find_one({"_id": parse_object_id(id)})
    return clean_doc(updated)

@router.post("/{id}/apply")
async def apply_to_drive(id: str, current_user: dict = Depends(get_current_user)):
    db = get_database()
    user_id = parse_object_id(current_user["id"])
    student = db[COLLECTIONS["STUDENTS"]].find_one({"user_id": user_id})
    if not student:
        raise HTTPException(status_code=404, detail="Student profile not found")
        
    drive_id = parse_object_id(id)
    drive = db[COLLECTIONS["COMPANY_DRIVES"]].find_one({"_id": drive_id})
    if not drive:
        raise HTTPException(status_code=404, detail="Drive not found")
        
    # Check if already applied
    existing = db[COLLECTIONS["APPLICATIONS"]].find_one({"student_id": student["_id"], "drive_id": drive_id})
    if existing:
        raise HTTPException(status_code=400, detail="You have already applied to this drive.")
        
    # Run eligibility check before allowing application
    criteria = drive.get("criteria", {})
    eval_result = evaluate_eligibility(clean_doc(student), criteria)
    if not eval_result["is_eligible"]:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Ineligible for this drive: {'; '.join(eval_result['failed_criteria'])}"
        )
        
    app_doc = {
        "student_id": student["_id"],
        "drive_id": drive_id,
        "company_id": drive.get("company_id"),
        "status": "applied",
        "current_round": "Resume Screening",
        "applied_at": datetime.utcnow(),
        "updated_at": datetime.utcnow()
    }
    res = db[COLLECTIONS["APPLICATIONS"]].insert_one(app_doc)
    
    # Notify student
    db[COLLECTIONS["NOTIFICATIONS"]].insert_one({
        "user_id": user_id,
        "title": "Application Submitted",
        "message": f"Successfully applied for {drive.get('title')}. Track updates in Application Tracker.",
        "type": "application",
        "is_read": False,
        "created_at": datetime.utcnow()
    })
    
    return {"message": "Application submitted successfully", "application_id": str(res.inserted_id)}

@router.get("/{id}/applications")
async def get_drive_applications(id: str, current_user: dict = Depends(require_role(["officer", "admin"]))):
    db = get_database()
    drive_id = parse_object_id(id)
    apps = list(db[COLLECTIONS["APPLICATIONS"]].find({"drive_id": drive_id}).sort("applied_at", -1))
    cleaned = clean_docs(apps)
    
    for a in cleaned:
        if a.get("student_id"):
            st = db[COLLECTIONS["STUDENTS"]].find_one({"_id": parse_object_id(a["student_id"])})
            if st:
                a["student"] = clean_doc(st)
                
    return cleaned

@router.put("/applications/{app_id}")
async def update_application_status(
    app_id: str,
    payload: ApplicationStatusUpdate,
    current_user: dict = Depends(require_role(["officer", "admin"]))
):
    db = get_database()
    a_id = parse_object_id(app_id)
    
    app_doc = db[COLLECTIONS["APPLICATIONS"]].find_one({"_id": a_id})
    if not app_doc:
        raise HTTPException(status_code=404, detail="Application not found")
        
    db[COLLECTIONS["APPLICATIONS"]].update_one(
        {"_id": a_id},
        {"$set": {"status": payload.status, "notes": payload.notes, "updated_at": datetime.utcnow()}}
    )
    
    # If offered/selected, update student placement status
    if payload.status in ["selected", "offered"]:
        db[COLLECTIONS["STUDENTS"]].update_one(
            {"_id": app_doc["student_id"]},
            {"$set": {"is_placed": True, "placement_status": "Placed"}}
        )
        
    return {"message": f"Application status updated to '{payload.status}'"}
