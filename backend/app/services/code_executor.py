import ast
import os
import re
import shutil
import sqlite3
import subprocess
import sys
import tempfile
import time
from typing import Dict, Any, List, Optional


FORBIDDEN_PYTHON_MODULES = {
    "os", "subprocess", "socket", "shutil", "ctypes", "pathlib",
    "urllib", "http", "importlib", "multiprocessing", "threading",
    "pty", "fcntl", "resource", "signal", "webbrowser", "pickle"
}
FORBIDDEN_PYTHON_BUILTINS = {"open", "eval", "exec", "__import__", "compile", "breakpoint"}


def _validate_python_ast(code: str) -> Optional[str]:
    """Static AST security check preventing filesystem, network, and process escapes."""
    try:
        tree = ast.parse(code)
    except SyntaxError as e:
        return f"SyntaxError (line {e.lineno}): {e.msg}"

    for node in ast.walk(tree):
        if isinstance(node, ast.Import):
            for alias in node.names:
                root_mod = alias.name.split(".")[0]
                if root_mod in FORBIDDEN_PYTHON_MODULES:
                    return f"Security Error: Importing restricted module '{root_mod}' is not permitted."
        elif isinstance(node, ast.ImportFrom):
            if node.module:
                root_mod = node.module.split(".")[0]
                if root_mod in FORBIDDEN_PYTHON_MODULES:
                    return f"Security Error: Importing from restricted module '{root_mod}' is not permitted."
        elif isinstance(node, ast.Call):
            if isinstance(node.func, ast.Name) and node.func.id in FORBIDDEN_PYTHON_BUILTINS:
                return f"Security Error: Call to restricted builtin '{node.func.id}()' is not permitted."
    return None


def _validate_java_security(code: str) -> Optional[str]:
    blocked_patterns = [
        (r"Runtime\s*\.\s*getRuntime", "Runtime.getRuntime()"),
        (r"ProcessBuilder", "ProcessBuilder"),
        (r"java\.io\.File", "java.io.File"),
        (r"java\.nio\.file", "java.nio.file"),
        (r"java\.net\.", "java.net"),
        (r"System\s*\.\s*load", "System.load()"),
        (r"Class\s*\.\s*forName", "Class.forName()"),
    ]
    for pattern, label in blocked_patterns:
        if re.search(pattern, code):
            return f"Security Error: Usage of restricted API '{label}' is not permitted."
    return None


def _validate_c_cpp_security(code: str) -> Optional[str]:
    blocked_patterns = [
        (r"\bsystem\s*\(", "system()"),
        (r"\bpopen\s*\(", "popen()"),
        (r"\bfork\s*\(", "fork()"),
        (r"\bexec[lv][pe]?\s*\(", "exec*()"),
        (r"#\s*include\s*<\s*unistd\.h\s*>", "<unistd.h>"),
        (r"#\s*include\s*<\s*windows\.h\s*>", "<windows.h>"),
        (r"#\s*include\s*<\s*fstream\s*>", "<fstream>"),
        (r"\bfopen\s*\(", "fopen()"),
    ]
    for pattern, label in blocked_patterns:
        if re.search(pattern, code):
            return f"Security Error: Usage of restricted API '{label}' is not permitted."
    return None


def _find_compiler(lang: str) -> Optional[str]:
    candidates = ["gcc", "clang"] if lang == "c" else ["g++", "clang++"]
    for c in candidates:
        found = shutil.which(c)
        if found:
            return found

    extra_dirs = [
        r"C:\msys64\mingw64\bin",
        r"C:\msys64\ucrt64\bin",
        r"C:\MinGW\bin",
        r"C:\TDM-GCC-64\bin",
        r"C:\Program Files\LLVM\bin",
        "/usr/bin",
        "/usr/local/bin",
    ]
    for directory in extra_dirs:
        if os.path.isdir(directory):
            for c in candidates:
                exe = os.path.join(directory, f"{c}.exe" if os.name == "nt" else c)
                if os.path.isfile(exe):
                    return exe
    return None


def _normalize_output(text: str) -> str:
    if text is None:
        return ""
    lines = [line.rstrip() for line in text.replace("\r\n", "\n").strip().split("\n")]
    return "\n".join(lines).strip()


def execute_coding_submission(
    language: str,
    code: str,
    test_cases: List[Dict[str, Any]],
    timeout_sec: float = 2.0
) -> Dict[str, Any]:
    """
    Executes user code securely against test cases for Python, Java, C, or C++.
    Returns status ('Accepted', 'Wrong Answer', 'Time Limit Exceeded', 'Compilation Error', 'Runtime Error'),
    runtime metrics, compilation/runtime error details, and per-test-case validation results.
    """
    lang = (language or "python").lower().strip()
    if lang not in {"python", "java", "c", "cpp"}:
        return {
            "status": "Compilation Error",
            "error": f"Unsupported language '{language}'. Supported: python, java, c, cpp.",
            "passed_count": 0,
            "total_count": len(test_cases),
            "test_results": [],
            "runtime_ms": 0
        }

    if not code or not code.strip():
        return {
            "status": "Compilation Error",
            "error": "Code editor cannot be empty.",
            "passed_count": 0,
            "total_count": len(test_cases),
            "test_results": [],
            "runtime_ms": 0
        }

    with tempfile.TemporaryDirectory(prefix="placementiq_exec_") as tmpdir:
        run_cmd: List[str] = []

        if lang == "python":
            sec_err = _validate_python_ast(code)
            if sec_err:
                return {
                    "status": "Compilation Error",
                    "error": sec_err,
                    "passed_count": 0,
                    "total_count": len(test_cases),
                    "test_results": [],
                    "runtime_ms": 0
                }
            src_path = os.path.join(tmpdir, "main.py")
            with open(src_path, "w", encoding="utf-8") as f:
                f.write(code)
            run_cmd = [sys.executable, "-I", src_path]

        elif lang == "java":
            sec_err = _validate_java_security(code)
            if sec_err:
                return {
                    "status": "Compilation Error",
                    "error": sec_err,
                    "passed_count": 0,
                    "total_count": len(test_cases),
                    "test_results": [],
                    "runtime_ms": 0
                }
            javac_bin = shutil.which("javac")
            java_bin = shutil.which("java")
            if not javac_bin or not java_bin:
                return {
                    "status": "Compilation Error",
                    "error": "Java JDK (javac/java) is not installed on the server host.",
                    "passed_count": 0,
                    "total_count": len(test_cases),
                    "test_results": [],
                    "runtime_ms": 0
                }
            src_path = os.path.join(tmpdir, "Main.java")
            with open(src_path, "w", encoding="utf-8") as f:
                f.write(code)
            try:
                comp = subprocess.run(
                    [javac_bin, src_path],
                    cwd=tmpdir,
                    capture_output=True,
                    text=True,
                    timeout=10.0
                )
                if comp.returncode != 0:
                    return {
                        "status": "Compilation Error",
                        "error": (comp.stderr or comp.stdout or "Java compilation failed.").strip(),
                        "passed_count": 0,
                        "total_count": len(test_cases),
                        "test_results": [],
                        "runtime_ms": 0
                    }
            except subprocess.TimeoutExpired:
                return {
                    "status": "Compilation Error",
                    "error": "Java compilation timed out.",
                    "passed_count": 0,
                    "total_count": len(test_cases),
                    "test_results": [],
                    "runtime_ms": 0
                }
            run_cmd = [java_bin, "-Xmx128m", "-cp", tmpdir, "Main"]

        elif lang in {"c", "cpp"}:
            sec_err = _validate_c_cpp_security(code)
            if sec_err:
                return {
                    "status": "Compilation Error",
                    "error": sec_err,
                    "passed_count": 0,
                    "total_count": len(test_cases),
                    "test_results": [],
                    "runtime_ms": 0
                }
            compiler = _find_compiler(lang)
            if not compiler:
                return {
                    "status": "Compilation Error",
                    "error": (
                        f"Native {'C' if lang == 'c' else 'C++'} compiler (gcc/g++/clang) is not installed on this server environment. "
                        "Python 3 and Java 21 execution runtimes are active and ready."
                    ),
                    "passed_count": 0,
                    "total_count": len(test_cases),
                    "test_results": [],
                    "runtime_ms": 0
                }
            ext = ".c" if lang == "c" else ".cpp"
            std_flag = "-std=c11" if lang == "c" else "-std=c++17"
            src_path = os.path.join(tmpdir, f"main{ext}")
            out_bin = os.path.join(tmpdir, "main.exe" if os.name == "nt" else "main")
            with open(src_path, "w", encoding="utf-8") as f:
                f.write(code)
            try:
                comp = subprocess.run(
                    [compiler, std_flag, "-O2", src_path, "-o", out_bin],
                    cwd=tmpdir,
                    capture_output=True,
                    text=True,
                    timeout=10.0
                )
                if comp.returncode != 0:
                    return {
                        "status": "Compilation Error",
                        "error": (comp.stderr or comp.stdout or "C/C++ compilation failed.").strip(),
                        "passed_count": 0,
                        "total_count": len(test_cases),
                        "test_results": [],
                        "runtime_ms": 0
                    }
            except subprocess.TimeoutExpired:
                return {
                    "status": "Compilation Error",
                    "error": "C/C++ compilation timed out.",
                    "passed_count": 0,
                    "total_count": len(test_cases),
                    "test_results": [],
                    "runtime_ms": 0
                }
            run_cmd = [out_bin]

        # Run each test case securely
        test_results: List[Dict[str, Any]] = []
        passed_count = 0
        overall_status = "Accepted"
        first_error = None
        max_runtime_ms = 0

        for idx, tc in enumerate(test_cases, start=1):
            tc_input = tc.get("input", "")
            expected = _normalize_output(tc.get("expected_output", ""))
            is_sample = tc.get("is_sample", True)

            t0 = time.perf_counter()
            try:
                proc = subprocess.run(
                    run_cmd,
                    input=tc_input,
                    cwd=tmpdir,
                    capture_output=True,
                    text=True,
                    timeout=timeout_sec
                )
                elapsed_ms = int((time.perf_counter() - t0) * 1000)
                max_runtime_ms = max(max_runtime_ms, elapsed_ms)

                if proc.returncode != 0:
                    err_msg = (proc.stderr or proc.stdout or f"Non-zero exit code ({proc.returncode})").strip()
                    if overall_status == "Accepted":
                        overall_status = "Runtime Error"
                        first_error = err_msg
                    test_results.append({
                        "case": idx,
                        "is_sample": is_sample,
                        "passed": False,
                        "status": "Runtime Error",
                        "input": tc_input if is_sample else "[Hidden Test Case]",
                        "expected_output": expected if is_sample else "[Hidden]",
                        "actual_output": "",
                        "error": err_msg,
                        "runtime_ms": elapsed_ms
                    })
                    continue

                actual = _normalize_output(proc.stdout)
                is_pass = actual == expected
                if is_pass:
                    passed_count += 1
                    tc_status = "Accepted"
                else:
                    tc_status = "Wrong Answer"
                    if overall_status == "Accepted":
                        overall_status = "Wrong Answer"

                test_results.append({
                    "case": idx,
                    "is_sample": is_sample,
                    "passed": is_pass,
                    "status": tc_status,
                    "input": tc_input if is_sample else "[Hidden Test Case]",
                    "expected_output": expected if is_sample else "[Hidden]",
                    "actual_output": actual if is_sample else ("[Matches]" if is_pass else "[Mismatch]"),
                    "error": None,
                    "runtime_ms": elapsed_ms
                })

            except subprocess.TimeoutExpired:
                elapsed_ms = int(timeout_sec * 1000)
                max_runtime_ms = max(max_runtime_ms, elapsed_ms)
                if overall_status == "Accepted":
                    overall_status = "Time Limit Exceeded"
                    first_error = f"Execution exceeded time limit of {timeout_sec}s on test case {idx}."
                test_results.append({
                    "case": idx,
                    "is_sample": is_sample,
                    "passed": False,
                    "status": "Time Limit Exceeded",
                    "input": tc_input if is_sample else "[Hidden Test Case]",
                    "expected_output": expected if is_sample else "[Hidden]",
                    "actual_output": "",
                    "error": f"Time Limit Exceeded ({timeout_sec}s)",
                    "runtime_ms": elapsed_ms
                })

        return {
            "status": overall_status,
            "error": first_error,
            "passed_count": passed_count,
            "total_count": len(test_cases),
            "test_results": test_results,
            "runtime_ms": max_runtime_ms
        }


def execute_sql_submission(
    query: str,
    schema_sql: str,
    expected_sql: str,
    order_sensitive: bool = False
) -> Dict[str, Any]:
    """
    Executes a student's SQL query against an isolated in-memory SQLite database
    seeded with the problem schema and compares result set against reference SQL.
    """
    cleaned_query = (query or "").strip().rstrip(";")
    if not cleaned_query:
        return {
            "status": "Compilation Error",
            "error": "SQL query cannot be empty.",
            "columns": [],
            "rows": [],
            "expected_columns": [],
            "expected_rows": [],
            "runtime_ms": 0
        }

    # Restrict non-read-only statements in student queries
    forbidden_sql = re.search(
        r"\b(ATTACH|DETACH|PRAGMA|DROP|ALTER|VACUUM|LOAD_EXTENSION|CREATE|INSERT|UPDATE|DELETE|REPLACE)\b",
        cleaned_query,
        re.IGNORECASE
    )
    if forbidden_sql:
        return {
            "status": "Compilation Error",
            "error": f"Security Error: Statement keyword '{forbidden_sql.group(1).upper()}' is disallowed. Write a read-only SELECT / WITH query.",
            "columns": [],
            "rows": [],
            "expected_columns": [],
            "expected_rows": [],
            "runtime_ms": 0
        }

    # Prepare two isolated in-memory DBs so student query & reference query run cleanly
    def _run_on_db(sql_stmt: str):
        conn = sqlite3.connect(":memory:")
        steps = 0

        def _progress():
            nonlocal steps
            steps += 1
            if steps > 50000:
                return 1  # abort long-running / cartesian loop queries
            return 0

        try:
            conn.executescript(schema_sql)
            conn.set_progress_handler(_progress, 1000)
            cur = conn.cursor()
            cur.execute(sql_stmt)
            cols = [desc[0] for desc in cur.description] if cur.description else []
            rows = [list(r) for r in cur.fetchall()]
            return cols, rows, None
        except sqlite3.OperationalError as e:
            msg = str(e)
            if "interrupted" in msg.lower():
                return [], [], "Time Limit Exceeded"
            return [], [], f"SQL Error: {msg}"
        except Exception as e:
            return [], [], f"SQL Runtime Error: {str(e)}"
        finally:
            conn.close()

    t0 = time.perf_counter()
    actual_cols, actual_rows, actual_err = _run_on_db(cleaned_query)
    runtime_ms = max(1, int((time.perf_counter() - t0) * 1000))

    expected_cols, expected_rows, expected_err = _run_on_db(expected_sql)

    if actual_err:
        status_label = "Time Limit Exceeded" if actual_err == "Time Limit Exceeded" else "Runtime Error"
        return {
            "status": status_label,
            "error": actual_err,
            "columns": [],
            "rows": [],
            "expected_columns": expected_cols,
            "expected_rows": expected_rows,
            "runtime_ms": runtime_ms
        }

    def _norm_val(v):
        if isinstance(v, float):
            return round(v, 2)
        return v

    norm_actual = [tuple(_norm_val(c) for c in row) for row in actual_rows]
    norm_expected = [tuple(_norm_val(c) for c in row) for row in expected_rows]

    cols_match = [c.lower() for c in actual_cols] == [c.lower() for c in expected_cols]
    if order_sensitive:
        rows_match = norm_actual == norm_expected
    else:
        rows_match = sorted(norm_actual, key=str) == sorted(norm_expected, key=str)

    passed = cols_match and rows_match
    mismatch_hint = None
    if not passed:
        if not cols_match:
            mismatch_hint = f"Column mismatch: expected {expected_cols}, got {actual_cols}."
        else:
            mismatch_hint = f"Returned {len(actual_rows)} row(s), expected {len(expected_rows)} row(s)."

    return {
        "status": "Accepted" if passed else "Wrong Answer",
        "error": mismatch_hint,
        "columns": actual_cols,
        "rows": actual_rows,
        "expected_columns": expected_cols,
        "expected_rows": expected_rows,
        "runtime_ms": runtime_ms
    }
