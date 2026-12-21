import sys
import os

# Add backend directory to path
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from app.database.connection import Database
from app.database.seed import seed_database
from starlette.testclient import TestClient
from app.main import app

def run_all_tests():
    print("=== 1. CONNECTING & SEEDING DATABASE ===")
    Database.connect()
    seed_database()
    print("Database connected and seeded successfully!")

    client = TestClient(app)

    print("\n=== 2. TESTING HEALTH & PUBLIC ENDPOINTS ===")
    res = client.get("/health")
    assert res.status_code == 200, f"Health check failed: {res.text}"
    print(f"GET /health -> {res.status_code} {res.json()}")

    print("\n=== 3. TESTING AUTHENTICATION ===")
    # Student login
    res = client.post("/api/auth/login", json={"email": "student@placementiq.edu", "password": "password123"})
    assert res.status_code == 200, f"Student login failed: {res.text}"
    student_token = res.json()["access_token"]
    student_headers = {"Authorization": f"Bearer {student_token}"}
    print(f"Student Login -> OK (Token length: {len(student_token)})")

    # Officer login
    res = client.post("/api/auth/login", json={"email": "officer@placementiq.edu", "password": "password123"})
    assert res.status_code == 200, f"Officer login failed: {res.text}"
    officer_token = res.json()["access_token"]
    officer_headers = {"Authorization": f"Bearer {officer_token}"}
    print(f"Officer Login -> OK (Token length: {len(officer_token)})")

    # Admin login
    res = client.post("/api/auth/login", json={"email": "admin@placementiq.edu", "password": "password123"})
    assert res.status_code == 200, f"Admin login failed: {res.text}"
    admin_token = res.json()["access_token"]
    admin_headers = {"Authorization": f"Bearer {admin_token}"}
    print(f"Admin Login -> OK (Token length: {len(admin_token)})")

    print("\n=== 4. TESTING STUDENT INTELLIGENCE MODULES ===")
    # Student profile
    res = client.get("/api/students/me", headers=student_headers)
    assert res.status_code == 200, f"Student profile failed: {res.text}"
    st_data = res.json()
    print(f"GET /api/students/me -> {res.status_code} (Student: {st_data.get('name')}, CGPA: {st_data.get('cgpa')})")

    # Skill DNA
    res = client.get("/api/skills/dna", headers=student_headers)
    assert res.status_code == 200, f"Skill DNA failed: {res.text}"
    dna = res.json()
    print(f"GET /api/skills/dna -> {res.status_code} (DNA Index: {dna.get('dna_index')})")

    # Placement Readiness Index
    res = client.get("/api/prediction/readiness", headers=student_headers)
    assert res.status_code == 200, f"Readiness index failed: {res.text}"
    readiness = res.json()
    print(f"GET /api/prediction/readiness -> {res.status_code} (Score: {readiness.get('readiness_score')}, Level: {readiness.get('readiness_level')})")

    # ML Placement Prediction
    res = client.get("/api/prediction/predict", headers=student_headers)
    assert res.status_code == 200, f"Prediction failed: {res.text}"
    pred = res.json()
    print(f"GET /api/prediction/predict -> {res.status_code} (ML Probability: {pred.get('placement_probability')}%, Level: {pred.get('readiness_level')})")

    # Role Matching
    res = client.get("/api/matching/me", headers=student_headers)
    assert res.status_code == 200, f"Role matching failed: {res.text}"
    roles = res.json()
    print(f"GET /api/matching/me -> {res.status_code} (Evaluated {len(roles)} engineering roles)")

    # Eligibility Scanner (Student)
    res = client.get("/api/eligibility/me", headers=student_headers)
    assert res.status_code == 200, f"Eligibility scanner failed: {res.text}"
    elig = res.json()
    print(f"GET /api/eligibility/me -> {res.status_code} (Eligible for {elig.get('eligible_drives_count')}/{elig.get('total_drives_scanned')} active drives)")

    # Learning Roadmap
    res = client.get("/api/learning/plan", headers=student_headers)
    assert res.status_code == 200, f"Learning plan failed: {res.text}"
    print(f"GET /api/learning/plan -> {res.status_code} (Roadmap: {res.json().get('target_role')})")

    print("\n=== 5. TESTING PLACEMENT OFFICER MODULES ===")
    # Officer overview analytics
    res = client.get("/api/analytics/officer", headers=officer_headers)
    assert res.status_code == 200, f"Officer analytics failed: {res.text}"
    print(f"GET /api/analytics/officer -> {res.status_code} (Placement Rate: {res.json()['kpis']['placement_rate']}%)")

    # Companies catalog
    res = client.get("/api/companies", headers=officer_headers)
    assert res.status_code == 200, f"Companies list failed: {res.text}"
    comp_list = res.json()
    print(f"GET /api/companies -> {res.status_code} ({len(comp_list)} corporate partners registered)")

    # Recruitment drives
    res = client.get("/api/drives", headers=officer_headers)
    assert res.status_code == 200, f"Drives list failed: {res.text}"
    drives_list = res.json()
    print(f"GET /api/drives -> {res.status_code} ({len(drives_list)} active campus recruitment drives)")

    first_drive_id = drives_list[0]["id"]

    # Bulk Eligibility Scan
    res = client.post(f"/api/eligibility/drives/{first_drive_id}/run", headers=officer_headers)
    assert res.status_code == 200, f"Bulk eligibility scan failed: {res.text}"
    bulk_res = res.json()
    print(f"POST /api/eligibility/drives/{first_drive_id}/run -> {res.status_code} (Eligible: {bulk_res.get('eligible_count')}, Ineligible: {bulk_res.get('ineligible_count')})")

    # Campus Talent Map
    res = client.get("/api/analytics/talent-map", headers=officer_headers)
    assert res.status_code == 200, f"Talent map failed: {res.text}"
    print(f"GET /api/analytics/talent-map -> {res.status_code} ({len(res.json().get('programming_languages', []))} languages mapped)")

    # Skill Demand Analytics
    res = client.get("/api/analytics/demand", headers=officer_headers)
    assert res.status_code == 200, f"Demand analytics failed: {res.text}"
    print(f"GET /api/analytics/demand -> {res.status_code} (Demanded skills analyzed: {len(res.json().get('top_demanded_skills', []))})")

    # Placement Forecasting
    res = client.get("/api/analytics/forecasting", headers=officer_headers)
    assert res.status_code == 200, f"Forecasting failed: {res.text}"
    fc_res = res.json()
    print(f"GET /api/analytics/forecasting -> {res.status_code} (Next Year Forecast: {fc_res['forecast']['forecasted_placement_rate']}%)")

    print("\n=== 6. TESTING REPORT GENERATION (CSV & PDF) ===")
    # CSV Cohort Report
    res = client.get("/api/reports/placement?format=csv", headers=officer_headers)
    assert res.status_code == 200, f"CSV report failed: {res.text}"
    assert "text/csv" in res.headers["content-type"]
    print(f"GET /api/reports/placement?format=csv -> {res.status_code} (CSV bytes: {len(res.content)})")

    # PDF Cohort Report
    res = client.get("/api/reports/placement?format=pdf", headers=officer_headers)
    assert res.status_code == 200, f"PDF report failed: {res.text}"
    assert "application/pdf" in res.headers["content-type"]
    print(f"GET /api/reports/placement?format=pdf -> {res.status_code} (PDF bytes: {len(res.content)})")

    # PDF Placement Passport for Student
    res = client.get("/api/reports/passport", headers=student_headers)
    assert res.status_code == 200, f"Placement passport failed: {res.text}"
    assert "application/pdf" in res.headers["content-type"]
    print(f"GET /api/reports/passport -> {res.status_code} (Passport PDF bytes: {len(res.content)})")

    print("\n=== 7. TESTING ADMINISTRATOR MODULES ===")
    # System Stats
    res = client.get("/api/admin/system-stats", headers=admin_headers)
    assert res.status_code == 200, f"System stats failed: {res.text}"
    print(f"GET /api/admin/system-stats -> {res.status_code} {res.json()}")

    # User Management
    res = client.get("/api/admin/users", headers=admin_headers)
    assert res.status_code == 200, f"Admin users failed: {res.text}"
    print(f"GET /api/admin/users -> {res.status_code} ({len(res.json())} system users)")

    # Audit Logs
    res = client.get("/api/admin/audit-logs", headers=admin_headers)
    assert res.status_code == 200, f"Audit logs failed: {res.text}"
    print(f"GET /api/admin/audit-logs -> {res.status_code} ({len(res.json())} audit records)")

    print("\n========================================================")
    print("ALL API ENDPOINTS & WORKFLOWS VERIFIED SUCCESSFULLY (100% PASS)!")
    print("========================================================")

if __name__ == "__main__":
    run_all_tests()
