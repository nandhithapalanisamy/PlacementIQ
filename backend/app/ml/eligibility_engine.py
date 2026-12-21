from typing import Dict, Any, List

def evaluate_eligibility(student: Dict[str, Any], criteria: Dict[str, Any]) -> Dict[str, Any]:
    """
    Deterministic rule-based eligibility evaluation engine.
    Compares student record strictly against corporate drive criteria.
    Never relies on ML probability for mandatory eligibility decisions.
    """
    passed = []
    failed = []
    pending = []
    
    # 1. CGPA Check
    min_cgpa = float(criteria.get("min_cgpa", 0.0) or 0.0)
    student_cgpa = float(student.get("cgpa", 0.0) or 0.0)
    if student_cgpa >= min_cgpa:
        passed.append(f"CGPA: {student_cgpa} meets requirement of >= {min_cgpa}")
    else:
        failed.append(f"CGPA: {student_cgpa} is below requirement of >= {min_cgpa}")
        
    # 2. Maximum Active Backlogs Check
    max_backlogs = int(criteria.get("max_backlogs", 0) if criteria.get("max_backlogs") is not None else 0)
    student_backlogs = int(student.get("backlogs", 0) or 0)
    if student_backlogs <= max_backlogs:
        passed.append(f"Backlogs: {student_backlogs} is within permissible limit of <= {max_backlogs}")
    else:
        failed.append(f"Backlogs: {student_backlogs} exceeds allowable limit of <= {max_backlogs}")
        
    # 3. Department / Branch Check
    eligible_depts = criteria.get("eligible_departments", [])
    student_dept = student.get("department", "")
    if not eligible_depts or "All" in eligible_depts or student_dept in eligible_depts:
        passed.append(f"Department: '{student_dept}' is eligible")
    else:
        failed.append(f"Department: '{student_dept}' not listed in eligible branches: {', '.join(eligible_depts)}")

    # 4. Graduation Year Check
    eligible_years = criteria.get("graduation_years", [])
    student_year = int(student.get("graduation_year", 0) or 0)
    if not eligible_years or student_year in eligible_years:
        passed.append(f"Graduation Year: {student_year} matches recruitment batch")
    else:
        failed.append(f"Graduation Year: {student_year} not eligible (allowed: {eligible_years})")

    # 5. Attendance Check (if defined)
    min_attendance = criteria.get("min_attendance")
    if min_attendance is not None and float(min_attendance) > 0:
        student_att = float(student.get("attendance", 0.0) or 0.0)
        if student_att == 0.0:
            pending.append("Attendance verification pending from college registrar")
        elif student_att >= float(min_attendance):
            passed.append(f"Attendance: {student_att}% meets cutoff of >= {min_attendance}%")
        else:
            failed.append(f"Attendance: {student_att}% is below required cutoff of >= {min_attendance}%")

    # 6. Verification Status Check
    is_verified = student.get("is_verified", True)
    if not is_verified:
        pending.append("Student academic records await placement cell verification stamp")

    # Decision logic
    if failed:
        status = "NOT ELIGIBLE"
        badge_color = "rose"
    elif pending:
        status = "PENDING VERIFICATION"
        badge_color = "amber"
    else:
        status = "ELIGIBLE"
        badge_color = "emerald"

    return {
        "status": status,
        "badge_color": badge_color,
        "is_eligible": status == "ELIGIBLE",
        "passed_criteria": passed,
        "failed_criteria": failed,
        "pending_checks": pending,
        "summary": f"{len(passed)} criteria met, {len(failed)} unmet, {len(pending)} pending."
    }

def bulk_evaluate_drive(students: List[Dict[str, Any]], criteria: Dict[str, Any]) -> Dict[str, Any]:
    """
    Evaluates an entire cohort of students against drive criteria.
    Categorizes into Eligible, Ineligible, and Pending.
    """
    eligible = []
    ineligible = []
    pending_list = []
    
    for s in students:
        eval_result = evaluate_eligibility(s, criteria)
        record = {
            "student_id": s.get("id") or str(s.get("_id", "")),
            "name": s.get("name", "Unknown"),
            "register_no": s.get("register_no", "N/A"),
            "department": s.get("department", "N/A"),
            "cgpa": s.get("cgpa", 0.0),
            "backlogs": s.get("backlogs", 0),
            "status": eval_result["status"],
            "badge_color": eval_result["badge_color"],
            "failed_reasons": eval_result["failed_criteria"],
            "passed_reasons": eval_result["passed_criteria"]
        }
        if eval_result["status"] == "ELIGIBLE":
            eligible.append(record)
        elif eval_result["status"] == "NOT ELIGIBLE":
            ineligible.append(record)
        else:
            pending_list.append(record)
            
    total = len(students)
    return {
        "total_evaluated": total,
        "eligible_count": len(eligible),
        "ineligible_count": len(ineligible),
        "pending_count": len(pending_list),
        "eligibility_rate": round((len(eligible) / total * 100) if total > 0 else 0, 1),
        "eligible_students": eligible,
        "ineligible_students": ineligible,
        "pending_students": pending_list
    }
