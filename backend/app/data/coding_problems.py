from app.data.coding_dsa_ps import DSA_AND_PS_PROBLEMS
from app.data.coding_sql import SQL_PROBLEMS
from app.data.coding_extra import EXTRA_CODING_PROBLEMS


def _build_starter_templates(prob: dict) -> dict:
    if prob["track"] == "SQL":
        table_names = ", ".join(t["table_name"] for t in prob.get("sample_tables", []))
        return {
            "sql": f"-- Problem: {prob['title']}\n-- Available table(s): {table_names}\n-- Write your SQL query below:\n\nSELECT "
        }

    ex_in = prob["examples"][0]["input"].replace("\n", "\\n") if prob.get("examples") else ""
    return {
        "python": (
            f"# Problem: {prob['title']} ({prob['topic']})\n"
            f"# Sample input format: {ex_in}\n"
            "import sys\n\n"
            "def solve():\n"
            "    data = sys.stdin.read().strip()\n"
            "    # Write your solution here and print the output\n"
            "    pass\n\n"
            "if __name__ == '__main__':\n"
            "    solve()\n"
        ),
        "java": (
            f"// Problem: {prob['title']} ({prob['topic']})\n"
            f"// Sample input format: {ex_in}\n"
            "import java.util.*;\n\n"
            "public class Main {\n"
            "    public static void main(String[] args) {\n"
            "        Scanner sc = new Scanner(System.in);\n"
            "        // Write your solution here and print to System.out\n"
            "    }\n"
            "}\n"
        ),
        "c": (
            f"// Problem: {prob['title']} ({prob['topic']})\n"
            f"// Sample input format: {ex_in}\n"
            "#include <stdio.h>\n"
            "#include <stdlib.h>\n"
            "#include <string.h>\n\n"
            "int main() {\n"
            "    // Read from stdin and print output with printf\n"
            "    return 0;\n"
            "}\n"
        ),
        "cpp": (
            f"// Problem: {prob['title']} ({prob['topic']})\n"
            f"// Sample input format: {ex_in}\n"
            "#include <iostream>\n"
            "#include <vector>\n"
            "#include <string>\n"
            "#include <algorithm>\n"
            "using namespace std;\n\n"
            "int main() {\n"
            "    // Read from cin and print output with cout\n"
            "    return 0;\n"
            "}\n"
        ),
    }


ALL_CODING_PROBLEMS = []
for _p in DSA_AND_PS_PROBLEMS + SQL_PROBLEMS + EXTRA_CODING_PROBLEMS:
    item = dict(_p)
    item["reference_code"] = _p.get("starter_code", {})
    item["starter_code"] = _build_starter_templates(_p)
    ALL_CODING_PROBLEMS.append(item)

CODING_PROBLEMS_MAP = {p["id"]: p for p in ALL_CODING_PROBLEMS}
