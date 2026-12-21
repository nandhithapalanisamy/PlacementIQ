from fastapi import APIRouter, HTTPException, status, Depends
from datetime import datetime
from typing import Dict, Any
from app.database.connection import get_database
from app.models.collections import COLLECTIONS
from app.middleware.auth import get_current_user
from app.utils.helpers import clean_doc, parse_object_id
from app.schemas.prediction import PredictionInput, SimulationInput
from app.ml.readiness_engine import calculate_readiness_index
from app.ml.role_matching import calculate_role_matching

router = APIRouter(prefix="/predictions", tags=["ML Placement Prediction & Career Simulator"])

@router.get("/me")
async def get_my_prediction(current_user: dict = Depends(get_current_user)):
    from app.ml.placement_model import get_placement_service
    """
    Retrieves or generates the calibrated ML prediction and SHAP-style explainability for current student.
    """
    db = get_database()
    user_id = parse_object_id(current_user["id"])
    student = db[COLLECTIONS["STUDENTS"]].find_one({"user_id": user_id})
    if not student:
        raise HTTPException(status_code=404, detail="Student profile not found")
        
    ml_service = get_placement_service()
    
    # Run ML prediction
    features = {
        "cgpa": student.get("cgpa", 7.0),
        "backlogs": student.get("backlogs", 0),
        "coding_score": student.get("coding_score", 65.0),
        "dsa_score": student.get("dsa_score", 62.0),
        "aptitude_score": student.get("aptitude_score", 70.0),
        "communication_score": student.get("communication_score", 70.0),
        "internship_count": student.get("internship_count", 1),
        "project_count": student.get("project_count", 2),
        "certification_count": student.get("certification_count", 1),
        "mock_interview_score": student.get("mock_interview_score", 65.0)
    }
    
    pred_result = ml_service.predict(features)
    
    # Also calculate independent Readiness Index
    readiness_result = calculate_readiness_index(clean_doc(student))
    
    # Save/update prediction record
    pred_doc = {
        "student_id": student["_id"],
        "features": features,
        "placement_probability": pred_result["placement_probability"],
        "readiness_score": readiness_result["overall_score"],
        "readiness_level": pred_result["readiness_level"],
        "strengths": pred_result["strengths"],
        "improvement_areas": pred_result["improvement_areas"],
        "model_version": pred_result["model_version"],
        "predicted_at": datetime.utcnow()
    }
    db[COLLECTIONS["PREDICTIONS"]].update_one(
        {"student_id": student["_id"]},
        {"$set": pred_doc},
        upsert=True
    )
    
    pred_result["readiness_index"] = readiness_result
    return pred_result

@router.post("/placement")
async def predict_custom_features(payload: PredictionInput):
    """
    Executes ML inference on custom provided student features.
    """
    from app.ml.placement_model import get_placement_service
    ml_service = get_placement_service()
    res = ml_service.predict(payload.dict())
    return res

@router.post("/simulate")
async def simulate_what_if_career(payload: SimulationInput, current_user: dict = Depends(get_current_user)):
    """
    Interactive What-If Career Simulator:
    Allows students to change hypothetical parameters (CGPA, coding score, DSA, aptitude, etc.)
    and observe side-by-side impacts on:
    - ML Placement Probability
    - Placement Readiness Index
    - Role Suitability
    Clearly labeled with simulation disclaimer.
    """
    from app.ml.placement_model import get_placement_service
    db = get_database()
    user_id = parse_object_id(current_user["id"])
    student = db[COLLECTIONS["STUDENTS"]].find_one({"user_id": user_id})
    if not student:
        raise HTTPException(status_code=404, detail="Student profile not found")
        
    ml_service = get_placement_service()
    
    # 1. Current State
    current_feats = {
        "cgpa": float(student.get("cgpa", 7.0)),
        "backlogs": int(student.get("backlogs", 0)),
        "coding_score": float(student.get("coding_score", 65.0)),
        "dsa_score": float(student.get("dsa_score", 62.0)),
        "aptitude_score": float(student.get("aptitude_score", 70.0)),
        "communication_score": float(student.get("communication_score", 70.0)),
        "internship_count": int(student.get("internship_count", 1)),
        "project_count": int(student.get("project_count", 2)),
        "certification_count": int(student.get("certification_count", 1)),
        "mock_interview_score": float(student.get("mock_interview_score", 65.0))
    }
    current_pred = ml_service.predict(current_feats)
    current_readiness = calculate_readiness_index(clean_doc(student))
    
    current_skills_map = {
        "Programming": current_feats["coding_score"],
        "Data Structures & Algorithms": current_feats["dsa_score"],
        "Aptitude": current_feats["aptitude_score"],
        "Communication": current_feats["communication_score"]
    }
    current_role_match = calculate_role_matching(current_skills_map, payload.target_role_id or "software_engineer")
    
    # 2. Simulated State
    sim_feats = {
        "cgpa": float(payload.cgpa),
        "backlogs": int(student.get("backlogs", 0)),
        "coding_score": float(payload.coding_score),
        "dsa_score": float(payload.dsa_score),
        "aptitude_score": float(payload.aptitude_score),
        "communication_score": float(payload.communication_score),
        "internship_count": int(payload.internship_count),
        "project_count": int(payload.project_count),
        "certification_count": int(student.get("certification_count", 1)),
        "mock_interview_score": float(student.get("mock_interview_score", 65.0))
    }
    sim_pred = ml_service.predict(sim_feats)
    
    sim_student_proxy = clean_doc(student)
    sim_student_proxy.update(sim_feats)
    sim_readiness = calculate_readiness_index(sim_student_proxy)
    
    sim_skills_map = {
        "Programming": sim_feats["coding_score"],
        "Data Structures & Algorithms": sim_feats["dsa_score"],
        "Aptitude": sim_feats["aptitude_score"],
        "Communication": sim_feats["communication_score"]
    }
    sim_role_match = calculate_role_matching(sim_skills_map, payload.target_role_id or "software_engineer")
    
    delta_prob = round(sim_pred["placement_probability"] - current_pred["placement_probability"], 1)
    delta_readiness = round(sim_readiness["overall_score"] - current_readiness["overall_score"], 1)
    delta_role = round(sim_role_match["suitability_percentage"] - current_role_match["suitability_percentage"], 1)

    return {
        "simulation_disclaimer": "All simulated metrics represent hypothetical scenario projections and do not constitute actual placement guarantees.",
        "deltas": {
            "placement_probability": delta_prob,
            "readiness_score": delta_readiness,
            "role_suitability": delta_role
        },
        "current": {
            "placement_probability": current_pred["placement_probability"],
            "readiness_score": current_readiness["overall_score"],
            "readiness_level": current_readiness["level"],
            "role_suitability": current_role_match["suitability_percentage"],
            "features": current_feats
        },
        "simulated": {
            "placement_probability": sim_pred["placement_probability"],
            "readiness_score": sim_readiness["overall_score"],
            "readiness_level": sim_readiness["level"],
            "role_suitability": sim_role_match["suitability_percentage"],
            "features": sim_feats
        }
    }

@router.get("/model-info")
async def get_model_information():
    """
    Returns full evaluation metrics comparing Baseline Logistic Regression, Random Forest, and XGBoost.
    """
    from app.ml.placement_model import get_placement_service
    ml_service = get_placement_service()
    return ml_service.metrics

@router.get("/readiness/me")
async def get_my_readiness_index(current_user: dict = Depends(get_current_user)):
    db = get_database()
    user_id = parse_object_id(current_user["id"])
    student = db[COLLECTIONS["STUDENTS"]].find_one({"user_id": user_id})
    if not student:
        raise HTTPException(status_code=404, detail="Student profile not found")
        
    return calculate_readiness_index(clean_doc(student))
