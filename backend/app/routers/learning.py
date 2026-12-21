from fastapi import APIRouter, HTTPException, status, Depends
from datetime import datetime
from typing import Dict, Any
from app.database.connection import get_database
from app.models.collections import COLLECTIONS
from app.middleware.auth import get_current_user
from app.utils.helpers import clean_doc, parse_object_id
from app.schemas.learning import GenerateRoadmapRequest, UpdateTaskStatusRequest
from app.ml.roadmap_generator import generate_personalized_roadmap

router = APIRouter(prefix="/learning", tags=["Personalized Learning Roadmap"])

@router.post("/generate")
async def create_learning_plan(payload: GenerateRoadmapRequest, current_user: dict = Depends(get_current_user)):
    db = get_database()
    user_id = parse_object_id(current_user["id"])
    
    roadmap_data = generate_personalized_roadmap(
        target_role=payload.target_role,
        current_level=payload.current_skill_level,
        daily_hours=int(payload.daily_time_hours),
        duration_days=payload.duration_weeks * 7
    )
    
    plan_doc = {
        "user_id": user_id,
        "target_role": payload.target_role,
        "current_level": payload.current_skill_level,
        "daily_hours": payload.daily_time_hours,
        "duration_weeks": payload.duration_weeks,
        "roadmap": roadmap_data,
        "created_at": datetime.utcnow(),
        "updated_at": datetime.utcnow()
    }
    
    db[COLLECTIONS["LEARNING_PLANS"]].update_one(
        {"user_id": user_id},
        {"$set": plan_doc},
        upsert=True
    )
    
    return roadmap_data

@router.get("/me")
async def get_my_learning_plan(current_user: dict = Depends(get_current_user)):
    db = get_database()
    user_id = parse_object_id(current_user["id"])
    
    plan = db[COLLECTIONS["LEARNING_PLANS"]].find_one({"user_id": user_id})
    if not plan:
        # Generate default starter plan
        roadmap_data = generate_personalized_roadmap(
            target_role="software_engineer",
            current_level="intermediate",
            daily_hours=2,
            duration_days=60
        )
        plan_doc = {
            "user_id": user_id,
            "target_role": "software_engineer",
            "current_level": "intermediate",
            "daily_hours": 2,
            "duration_weeks": 8,
            "roadmap": roadmap_data,
            "created_at": datetime.utcnow(),
            "updated_at": datetime.utcnow()
        }
        db[COLLECTIONS["LEARNING_PLANS"]].insert_one(plan_doc)
        return roadmap_data
        
    return plan.get("roadmap", {})

@router.put("/tasks/{task_id}")
async def toggle_task_status(task_id: str, payload: UpdateTaskStatusRequest, current_user: dict = Depends(get_current_user)):
    db = get_database()
    user_id = parse_object_id(current_user["id"])
    
    plan = db[COLLECTIONS["LEARNING_PLANS"]].find_one({"user_id": user_id})
    if not plan or "roadmap" not in plan:
        raise HTTPException(status_code=404, detail="Active learning roadmap not found")
        
    roadmap = plan["roadmap"]
    tasks = roadmap.get("tasks", [])
    
    found = False
    for t in tasks:
        if t.get("id") == task_id:
            t["is_completed"] = payload.completed
            found = True
            break
            
    if not found:
        raise HTTPException(status_code=404, detail=f"Task '{task_id}' not found in active roadmap")
        
    completed_count = len([t for t in tasks if t.get("is_completed")])
    total_tasks = len(tasks)
    roadmap["completed_tasks"] = completed_count
    roadmap["completion_percentage"] = round((completed_count / total_tasks * 100), 1) if total_tasks > 0 else 0.0
    
    db[COLLECTIONS["LEARNING_PLANS"]].update_one(
        {"user_id": user_id},
        {"$set": {"roadmap": roadmap, "updated_at": datetime.utcnow()}}
    )
    
    return {
        "task_id": task_id,
        "is_completed": payload.completed,
        "completion_percentage": roadmap["completion_percentage"],
        "completed_tasks": completed_count
    }
