import sys
import os
import asyncio
import httpx

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from app.database.connection import Database
from app.database.seed import seed_database
from app.main import app
from app.data.coding_problems import CODING_PROBLEMS_MAP
from app.services.code_executor import execute_coding_submission, execute_sql_submission


async def run_student_module_verification():
    Database.connect()
    seed_database()

    transport = httpx.ASGITransport(app=app)
    async with httpx.AsyncClient(transport=transport, base_url="http://testserver") as client:
        # 1. Login as student
        login_res = await client.post("/api/auth/login", json={
            "email": "student@placementiq.edu",
            "password": "password123"
        })
        assert login_res.status_code == 200, login_res.text
        headers = {"Authorization": f"Bearer {login_res.json()['access_token']}"}
        print("[1/6] Student Auth OK", flush=True)

        # 2. Virtual Voice Assistant Mock Interview (All 4 Categories)
        cat_res = await client.get("/api/interviews/categories", headers=headers)
        assert cat_res.status_code == 200
        cats = [c["id"] for c in cat_res.json()["categories"]]
        assert set(cats) == {"technical", "hr", "programming", "behavioral"}, cats

        for cat in ["technical", "hr", "programming", "behavioral"]:
            start_res = await client.post("/api/interviews/start", headers=headers, json={
                "category": cat,
                "job_role": "software_engineer",
                "mode": "voice",
                "question_count": 2
            })
            assert start_res.status_code == 200, start_res.text
            sess = start_res.json()
            assert len(sess["questions"]) == 2
            q0 = sess["questions"][0]
            sub_res = await client.post("/api/interviews/submit", headers=headers, json={
                "interview_id": sess["id"],
                "question_id": q0["id"],
                "answer_text": "Firstly, in this situation I analyzed the process memory address space, overhead, time complexity O(n), and resolved the trade-off cleanly with measurable result.",
                "response_mode": "voice",
                "speaking_duration_seconds": 18
            })
            assert sub_res.status_code == 200, sub_res.text
            comp_res = await client.post("/api/interviews/complete", headers=headers, json={
                "interview_id": sess["id"]
            })
            assert comp_res.status_code == 200, comp_res.text
            assert comp_res.json()["overall_score"] > 0
        print("[2/6] Virtual Voice Assistant Interview (4 Categories + Start/Submit/Complete) OK", flush=True)

        # 3. Adaptive Assessment System (30 topics x 20 MCQs)
        assess_res = await client.get("/api/assessments", headers=headers)
        assert assess_res.status_code == 200
        topics = assess_res.json()
        assert len(topics) == 30, f"Expected 30 topics, got {len(topics)}"
        assert all(t["question_count"] == 20 for t in topics), "Every topic must have 20 questions"
        groups = {t["group"] for t in topics}
        assert groups == {"Core Computer Science", "Aptitude", "Programming and Technical"}, groups

        first_id = topics[0]["id"]
        detail_res = await client.get(f"/api/assessments/{first_id}", headers=headers)
        assert detail_res.status_code == 200
        qs = detail_res.json()["questions"]
        assert len(qs) == 20
        assert "correct_option" not in qs[0]

        ans_map = {q["id"]: 0 for q in qs[:10]}
        submit_assess = await client.post(f"/api/assessments/{first_id}/submit", headers=headers, json={
            "answers": ans_map,
            "time_taken_seconds": 420,
            "flagged_ids": [qs[0]["id"], qs[1]["id"]]
        })
        assert submit_assess.status_code == 200, submit_assess.text
        sr = submit_assess.json()
        assert sr["total_questions"] == 20
        assert sr["unanswered_count"] == 10
        assert sr["incorrect_answers"] + sr["correct_answers"] == 10
        assert len(sr["question_review"]) == 20
        assert "explanation" in sr["question_review"][0]
        print(f"[3/6] Adaptive MCQ Assessments (30 topics x 20 MCQs + Review/Scoring/History) OK (Score: {sr['score_percentage']}%)", flush=True)

        # 4. Coding Assessments (Separate Timed Coding Tests)
        ca_list_res = await client.get("/api/assessments/coding-tests", headers=headers)
        assert ca_list_res.status_code == 200, ca_list_res.text
        ca_list = ca_list_res.json()
        assert len(ca_list) == 4
        ca_detail = (await client.get("/api/assessments/coding-tests/ca_fundamentals", headers=headers)).json()
        assert len(ca_detail["problems"]) == 3

        ca_solutions = [
            {
                "problem_id": pid,
                "language": "python",
                "code": CODING_PROBLEMS_MAP[pid]["reference_code"]["python"]
            }
            for pid in ["ps_basic_1", "ps_num_1", "ps_algo_2"]
        ]
        ca_sub = await client.post("/api/assessments/coding-tests/ca_fundamentals/submit", headers=headers, json={
            "solutions": ca_solutions,
            "time_taken_seconds": 600
        })
        assert ca_sub.status_code == 200, ca_sub.text
        ca_r = ca_sub.json()
        assert ca_r["score_percentage"] == 100.0 and ca_r["is_passed"] is True, ca_r
        print("[4/6] Coding Assessments (List, Detail, Multi-Problem Submit & Scoring) OK", flush=True)

        # 5. LeetCode & SQL Coding Arena
        c_cats = (await client.get("/api/coding/categories", headers=headers)).json()["tracks"]
        assert len(c_cats["DSA"]) == 14
        assert len(c_cats["Problem Solving"]) == 6
        assert len(c_cats["SQL"]) == 11

        probs = (await client.get("/api/coding/problems", headers=headers)).json()
        assert len(probs) == len(CODING_PROBLEMS_MAP) and len(probs) >= 65, f"Got {len(probs)}"

        # Validate newly added problems via Python & SQLite executor
        for pid in ["ps_num_1", "ps_num_2", "sql_constraints_1", "sql_constraints_2", "dsa_queues_2", "dsa_recursion_2", "dsa_greedy_2", "dsa_heaps_2", "dsa_strings_3", "ps_pattern_2", "sql_basic_2", "sql_select_2", "sql_groupby_2", "sql_agg_2", "sql_window_2", "sql_advanced_2"]:
            prob = CODING_PROBLEMS_MAP[pid]
            if prob["track"] == "SQL":
                res_sql = execute_sql_submission(
                    prob["expected_sql"], prob["schema_sql"], prob["expected_sql"], prob.get("order_sensitive", False)
                )
                assert res_sql["status"] == "Accepted", (pid, res_sql)
            else:
                res_py = execute_coding_submission("python", prob["reference_code"]["python"], prob["test_cases"])
                assert res_py["status"] == "Accepted", (pid, res_py)

        # Test Python Wrong Answer, Security Error, TLE, Java Accepted, SQL Accepted & Error via HTTP API
        wa_py = (await client.post("/api/coding/submit", headers=headers, json={
            "problem_id": "dsa_strings_1", "language": "python", "code": "print(999)"
        })).json()
        assert wa_py["status"] == "Wrong Answer", wa_py

        sec_py = (await client.post("/api/coding/run", headers=headers, json={
            "problem_id": "dsa_arrays_1", "language": "python", "code": "import os\nprint(os.getcwd())"
        })).json()
        assert sec_py["status"] == "Compilation Error" and "Security Error" in sec_py["error"], sec_py

        tle_py = (await client.post("/api/coding/run", headers=headers, json={
            "problem_id": "dsa_arrays_1", "language": "python", "code": "while True:\n    pass"
        })).json()
        assert tle_py["status"] == "Time Limit Exceeded", tle_py

        ref_java = CODING_PROBLEMS_MAP["dsa_stacks_1"]["reference_code"]["java"]
        sub_java = (await client.post("/api/coding/submit", headers=headers, json={
            "problem_id": "dsa_stacks_1", "language": "java", "code": ref_java
        })).json()
        assert sub_java["status"] == "Accepted", sub_java

        sql_ok = (await client.post("/api/coding/submit", headers=headers, json={
            "problem_id": "sql_constraints_2",
            "language": "sql",
            "code": CODING_PROBLEMS_MAP["sql_constraints_2"]["expected_sql"]
        })).json()
        assert sql_ok["status"] == "Accepted" and len(sql_ok["rows"]) == 3, sql_ok

        sql_err = (await client.post("/api/coding/run", headers=headers, json={
            "problem_id": "sql_constraints_2",
            "language": "sql",
            "code": "SELECT missing_col FROM applicant_staging;"
        })).json()
        assert sql_err["status"] == "Runtime Error", sql_err

        updated_probs = {p["id"]: p["user_status"] for p in (await client.get("/api/coding/problems", headers=headers)).json()}
        assert updated_probs["dsa_strings_1"] == "Attempted"
        assert updated_probs["sql_constraints_2"] == "Solved"

        coding_ana = (await client.get("/api/coding/analytics", headers=headers)).json()
        assert coding_ana["solved_count"] >= 5
        print(f"[5/6] Coding, DSA & SQL Arena ({len(probs)} problems, Python/Java/SQL Execution, TLE/WA/Error/Security, Tracking) OK", flush=True)

        # 6. Student Dashboard Integration
        dash_res = await client.get("/api/analytics/student", headers=headers)
        assert dash_res.status_code == 200
        d = dash_res.json()
        assert d["assessment_stats"]["attempts_count"] >= 3
        assert d["coding_stats"]["solved_count"] >= 5
        assert d["coding_stats"]["sql_solved"] >= 2
        assert d["mock_interview_stats"]["voice_sessions_count"] >= 4
        assert len(d["recent_activity"]) > 0
        print("[6/6] Student Dashboard Live Metrics & Activity Feed OK", flush=True)

    print("\nALL STUDENT MODULE FEATURES VERIFIED SUCCESSFULLY!", flush=True)


if __name__ == "__main__":
    asyncio.run(run_student_module_verification())
