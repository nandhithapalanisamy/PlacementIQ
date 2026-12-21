from app.data.coding_dsa_ps import _cpp_c_java_py
from app.data.coding_sql import SQL_SCHEMA_COMMON, COMMON_PREVIEW_TABLES

EXTRA_CODING_PROBLEMS = [
    # --- DSA Extra ---
    {
        "id": "dsa_arrays_2",
        "title": "Maximum Subarray Sum (Kadane's Algorithm)",
        "track": "DSA",
        "topic": "Arrays",
        "difficulty": "Medium",
        "description": "Given space-separated integers `nums` (which may include negative values), find the contiguous subarray (containing at least one number) which has the largest sum and print that sum.",
        "constraints": "1 <= n <= 10^5",
        "examples": [
            {"input": "-2 1 -3 4 -1 2 1 -5 4", "output": "6", "explanation": "Subarray [4, -1, 2, 1] has the largest sum = 6."},
            {"input": "-5 -2 -9", "output": "-2", "explanation": "Single element -2 is maximum."}
        ],
        "test_cases": [
            {"input": "-2 1 -3 4 -1 2 1 -5 4", "expected_output": "6", "is_sample": True},
            {"input": "-5 -2 -9", "expected_output": "-2", "is_sample": True},
            {"input": "5 4 -1 7 8", "expected_output": "23", "is_sample": False},
            {"input": "1", "expected_output": "1", "is_sample": False},
        ],
        "starter_code": _cpp_c_java_py(
            """nums = list(map(int, input().split()))
cur = best = nums[0]
for x in nums[1:]:
    cur = max(x, cur + x)
    best = max(best, cur)
print(best)""",
            """import java.util.*;
public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        String[] p = sc.nextLine().trim().split("\\\\s+");
        long cur = Long.parseLong(p[0]), best = cur;
        for (int i = 1; i < p.length; i++) {
            long x = Long.parseLong(p[i]);
            cur = Math.max(x, cur + x);
            best = Math.max(best, cur);
        }
        System.out.println(best);
    }
}""",
            """#include <stdio.h>
int main() {
    long long x, cur = 0, best = 0; int first = 1;
    while (scanf("%lld", &x) == 1) {
        if (first) { cur = best = x; first = 0; }
        else { cur = (x > cur + x) ? x : cur + x; if (cur > best) best = cur; }
    }
    printf("%lld\\n", best);
    return 0;
}""",
            """#include <iostream>
using namespace std;
int main() {
    long long x, cur = 0, best = 0; bool first = true;
    while (cin >> x) {
        if (first) { cur = best = x; first = false; }
        else { cur = max(x, cur + x); best = max(best, cur); }
    }
    cout << best << endl;
    return 0;
}"""
        )
    },
    {
        "id": "dsa_arrays_3",
        "title": "Product of Array Except Self",
        "track": "DSA",
        "topic": "Arrays",
        "difficulty": "Hard",
        "description": "Given an integer array `nums`, print a space-separated array `ans` where `ans[i]` equals the product of all elements of `nums` except `nums[i]`, computed in O(n) time without using division.",
        "constraints": "2 <= n <= 10^4",
        "examples": [
            {"input": "1 2 3 4", "output": "24 12 8 6", "explanation": "2*3*4=24, 1*3*4=12, 1*2*4=8, 1*2*3=6."},
            {"input": "-1 1 0 -3 3", "output": "0 0 9 0 0", "explanation": "Handles zeros properly without division."}
        ],
        "test_cases": [
            {"input": "1 2 3 4", "expected_output": "24 12 8 6", "is_sample": True},
            {"input": "-1 1 0 -3 3", "expected_output": "0 0 9 0 0", "is_sample": True},
            {"input": "2 5", "expected_output": "5 2", "is_sample": False},
            {"input": "0 0 5", "expected_output": "0 0 0", "is_sample": False},
        ],
        "starter_code": _cpp_c_java_py(
            """nums = list(map(int, input().split()))
n = len(nums)
res = [1] * n
pref = 1
for i in range(n):
    res[i] = pref
    pref *= nums[i]
suff = 1
for i in range(n - 1, -1, -1):
    res[i] *= suff
    suff *= nums[i]
print(" ".join(map(str, res)))""",
            """import java.util.*;
public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        String[] p = sc.nextLine().trim().split("\\\\s+");
        int n = p.length;
        long[] res = new long[n];
        long pref = 1;
        for (int i = 0; i < n; i++) { res[i] = pref; pref *= Long.parseLong(p[i]); }
        long suff = 1;
        for (int i = n - 1; i >= 0; i--) { res[i] *= suff; suff *= Long.parseLong(p[i]); }
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < n; i++) sb.append(i > 0 ? " " : "").append(res[i]);
        System.out.println(sb);
    }
}""",
            """#include <stdio.h>
int main() {
    long long a[10005], res[10005]; int n = 0;
    while (scanf("%lld", &a[n]) == 1) n++;
    long long pref = 1, suff = 1;
    for (int i = 0; i < n; i++) { res[i] = pref; pref *= a[i]; }
    for (int i = n - 1; i >= 0; i--) { res[i] *= suff; suff *= a[i]; }
    for (int i = 0; i < n; i++) printf("%lld%s", res[i], i == n - 1 ? "\\n" : " ");
    return 0;
}""",
            """#include <iostream>
#include <vector>
using namespace std;
int main() {
    vector<long long> a; long long x;
    while (cin >> x) a.push_back(x);
    int n = a.size();
    vector<long long> res(n, 1);
    long long pref = 1, suff = 1;
    for (int i = 0; i < n; i++) { res[i] = pref; pref *= a[i]; }
    for (int i = n - 1; i >= 0; i--) { res[i] *= suff; suff *= a[i]; }
    for (int i = 0; i < n; i++) cout << res[i] << (i + 1 == n ? "\\n" : " ");
    return 0;
}"""
        )
    },
    {
        "id": "dsa_strings_2",
        "title": "Valid Anagram Check",
        "track": "DSA",
        "topic": "Strings",
        "difficulty": "Easy",
        "description": "Given two lowercase strings `s` (line 1) and `t` (line 2), print `true` if `t` is an anagram of `s`, otherwise `false`.",
        "constraints": "1 <= len(s), len(t) <= 5*10^4",
        "examples": [
            {"input": "anagram\nnagaram", "output": "true", "explanation": "Both contain exact same character frequencies."},
            {"input": "rat\ncar", "output": "false", "explanation": "Different characters."}
        ],
        "test_cases": [
            {"input": "anagram\nnagaram", "expected_output": "true", "is_sample": True},
            {"input": "rat\ncar", "expected_output": "false", "is_sample": True},
            {"input": "listen\nsilent", "expected_output": "true", "is_sample": False},
            {"input": "a\nab", "expected_output": "false", "is_sample": False},
        ],
        "starter_code": _cpp_c_java_py(
            """from collections import Counter
s = input().strip()
t = input().strip()
print("true" if Counter(s) == Counter(t) else "false")""",
            """import java.util.*;
public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        String s = sc.nextLine().trim(), t = sc.nextLine().trim();
        if (s.length() != t.length()) { System.out.println("false"); return; }
        int[] c = new int[26];
        for (int i = 0; i < s.length(); i++) { c[s.charAt(i) - 'a']++; c[t.charAt(i) - 'a']--; }
        for (int v : c) if (v != 0) { System.out.println("false"); return; }
        System.out.println("true");
    }
}""",
            """#include <stdio.h>
#include <string.h>
int main() {
    char s[50005], t[50005];
    scanf("%50000s %50000s", s, t);
    int c[26] = {0};
    for (int i = 0; s[i]; i++) c[s[i]-'a']++;
    for (int i = 0; t[i]; i++) c[t[i]-'a']--;
    for (int i = 0; i < 26; i++) if (c[i] != 0) { printf("false\\n"); return 0; }
    printf("true\\n");
    return 0;
}""",
            """#include <iostream>
#include <string>
using namespace std;
int main() {
    string s, t; cin >> s >> t;
    int c[26] = {0};
    for (char ch : s) c[ch-'a']++;
    for (char ch : t) c[ch-'a']--;
    for (int v : c) if (v != 0) { cout << "false\\n"; return 0; }
    cout << "true\\n";
    return 0;
}"""
        )
    },
    {
        "id": "dsa_hashing_2",
        "title": "Contains Duplicate Check",
        "track": "DSA",
        "topic": "Hashing",
        "difficulty": "Easy",
        "description": "Given space-separated integers `nums`, print `true` if any value appears at least twice in the array, or `false` if every element is distinct.",
        "constraints": "1 <= n <= 10^5",
        "examples": [
            {"input": "1 2 3 1", "output": "true", "explanation": "1 appears twice."},
            {"input": "1 2 3 4", "output": "false", "explanation": "All elements are distinct."}
        ],
        "test_cases": [
            {"input": "1 2 3 1", "expected_output": "true", "is_sample": True},
            {"input": "1 2 3 4", "expected_output": "false", "is_sample": True},
            {"input": "10", "expected_output": "false", "is_sample": False},
            {"input": "-1 -1 2 3", "expected_output": "true", "is_sample": False},
        ],
        "starter_code": _cpp_c_java_py(
            """nums = list(map(int, input().split()))
print("true" if len(set(nums)) < len(nums) else "false")""",
            """import java.util.*;
public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        String[] p = sc.nextLine().trim().split("\\\\s+");
        Set<String> seen = new HashSet<>();
        for (String s : p) {
            if (!seen.add(s)) { System.out.println("true"); return; }
        }
        System.out.println("false");
    }
}""",
            """#include <stdio.h>
int main() {
    int a[10005], n = 0;
    while (scanf("%d", &a[n]) == 1) n++;
    for (int i = 0; i < n; i++)
        for (int j = i + 1; j < n; j++)
            if (a[i] == a[j]) { printf("true\\n"); return 0; }
    printf("false\\n");
    return 0;
}""",
            """#include <iostream>
#include <unordered_set>
using namespace std;
int main() {
    unordered_set<int> s; int x;
    while (cin >> x) {
        if (s.count(x)) { cout << "true\\n"; return 0; }
        s.insert(x);
    }
    cout << "false\\n";
    return 0;
}"""
        )
    },
    {
        "id": "dsa_linkedlists_2",
        "title": "Middle Node of Linked List",
        "track": "DSA",
        "topic": "Linked Lists",
        "difficulty": "Medium",
        "description": "Given space-separated values of a singly linked list, use slow/fast pointers to find the middle node (if there are two middle nodes, return the second one) and print values from the middle node to the end.",
        "constraints": "1 <= N <= 5000",
        "examples": [
            {"input": "1 2 3 4 5", "output": "3 4 5", "explanation": "Middle node is 3."},
            {"input": "1 2 3 4 5 6", "output": "4 5 6", "explanation": "Two middles (3 and 4); second middle is 4."}
        ],
        "test_cases": [
            {"input": "1 2 3 4 5", "expected_output": "3 4 5", "is_sample": True},
            {"input": "1 2 3 4 5 6", "expected_output": "4 5 6", "is_sample": True},
            {"input": "42", "expected_output": "42", "is_sample": False},
            {"input": "10 20", "expected_output": "20", "is_sample": False},
        ],
        "starter_code": _cpp_c_java_py(
            """vals = input().split()
mid = len(vals) // 2
print(" ".join(vals[mid:]))""",
            """import java.util.*;
public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        String[] p = sc.nextLine().trim().split("\\\\s+");
        StringBuilder sb = new StringBuilder();
        for (int i = p.length / 2; i < p.length; i++) sb.append(i > p.length / 2 ? " " : "").append(p[i]);
        System.out.println(sb);
    }
}""",
            """#include <stdio.h>
int main() {
    int a[5005], n = 0;
    while (scanf("%d", &a[n]) == 1) n++;
    for (int i = n / 2; i < n; i++) printf("%d%s", a[i], i == n - 1 ? "\\n" : " ");
    return 0;
}""",
            """#include <iostream>
#include <vector>
using namespace std;
int main() {
    vector<int> a; int x;
    while (cin >> x) a.push_back(x);
    for (int i = (int)a.size() / 2; i < (int)a.size(); i++) cout << a[i] << (i + 1 == (int)a.size() ? "\\n" : " ");
    return 0;
}"""
        )
    },
    {
        "id": "dsa_stacks_2",
        "title": "Next Greater Element to the Right",
        "track": "DSA",
        "topic": "Stacks",
        "difficulty": "Medium",
        "description": "Given an integer array `nums`, for each element find the first greater element strictly to its right (`-1` if none exists) and print the space-separated result.",
        "constraints": "1 <= n <= 10^4",
        "examples": [
            {"input": "4 5 2 25", "output": "5 25 25 -1", "explanation": "Next greater for 4->5, 5->25, 2->25, 25->-1."},
            {"input": "13 7 6 12", "output": "-1 12 12 -1", "explanation": "13 has none (-1); 7 and 6 see 12."}
        ],
        "test_cases": [
            {"input": "4 5 2 25", "expected_output": "5 25 25 -1", "is_sample": True},
            {"input": "13 7 6 12", "expected_output": "-1 12 12 -1", "is_sample": True},
            {"input": "1 2 3 4", "expected_output": "2 3 4 -1", "is_sample": False},
            {"input": "5 4 3 2", "expected_output": "-1 -1 -1 -1", "is_sample": False},
        ],
        "starter_code": _cpp_c_java_py(
            """nums = list(map(int, input().split()))
res = [-1] * len(nums)
st = []
for i, x in enumerate(nums):
    while st and nums[st[-1]] < x:
        res[st.pop()] = x
    st.append(i)
print(" ".join(map(str, res)))""",
            """import java.util.*;
public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        String[] p = sc.nextLine().trim().split("\\\\s+");
        int n = p.length;
        int[] a = new int[n], res = new int[n];
        for (int i = 0; i < n; i++) a[i] = Integer.parseInt(p[i]);
        Arrays.fill(res, -1);
        Deque<Integer> st = new ArrayDeque<>();
        for (int i = 0; i < n; i++) {
            while (!st.isEmpty() && a[st.peek()] < a[i]) res[st.pop()] = a[i];
            st.push(i);
        }
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < n; i++) sb.append(i > 0 ? " " : "").append(res[i]);
        System.out.println(sb);
    }
}""",
            """#include <stdio.h>
int main() {
    int a[10005], res[10005], st[10005], n = 0, top = -1;
    while (scanf("%d", &a[n]) == 1) { res[n] = -1; n++; }
    for (int i = 0; i < n; i++) {
        while (top >= 0 && a[st[top]] < a[i]) res[st[top--]] = a[i];
        st[++top] = i;
    }
    for (int i = 0; i < n; i++) printf("%d%s", res[i], i == n - 1 ? "\\n" : " ");
    return 0;
}""",
            """#include <iostream>
#include <vector>
#include <stack>
using namespace std;
int main() {
    vector<int> a; int x;
    while (cin >> x) a.push_back(x);
    int n = a.size();
    vector<int> res(n, -1);
    stack<int> st;
    for (int i = 0; i < n; i++) {
        while (!st.empty() && a[st.top()] < a[i]) { res[st.top()] = a[i]; st.pop(); }
        st.push(i);
    }
    for (int i = 0; i < n; i++) cout << res[i] << (i + 1 == n ? "\\n" : " ");
    return 0;
}"""
        )
    },
    {
        "id": "dsa_searching_2",
        "title": "Search in Rotated Sorted Array",
        "track": "DSA",
        "topic": "Searching",
        "difficulty": "Medium",
        "description": "Given a sorted distinct array rotated at an unknown pivot on line 1 and `target` on line 2, find and print the 0-based index of `target` in O(log n) time, or `-1` if not found.",
        "constraints": "1 <= n <= 10^4",
        "examples": [
            {"input": "4 5 6 7 0 1 2\n0", "output": "4", "explanation": "0 is located at index 4."},
            {"input": "4 5 6 7 0 1 2\n3", "output": "-1", "explanation": "3 does not exist."}
        ],
        "test_cases": [
            {"input": "4 5 6 7 0 1 2\n0", "expected_output": "4", "is_sample": True},
            {"input": "4 5 6 7 0 1 2\n3", "expected_output": "-1", "is_sample": True},
            {"input": "1\n0", "expected_output": "-1", "is_sample": False},
            {"input": "5 1 3\n3", "expected_output": "2", "is_sample": False},
        ],
        "starter_code": _cpp_c_java_py(
            """nums = list(map(int, input().split()))
target = int(input())
lo, hi = 0, len(nums) - 1
ans = -1
while lo <= hi:
    mid = (lo + hi) // 2
    if nums[mid] == target:
        ans = mid; break
    if nums[lo] <= nums[mid]:
        if nums[lo] <= target < nums[mid]: hi = mid - 1
        else: lo = mid + 1
    else:
        if nums[mid] < target <= nums[hi]: lo = mid + 1
        else: hi = mid - 1
print(ans)""",
            """import java.util.*;
public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        String[] p = sc.nextLine().trim().split("\\\\s+");
        int target = Integer.parseInt(sc.nextLine().trim());
        int[] a = new int[p.length];
        for (int i = 0; i < p.length; i++) a[i] = Integer.parseInt(p[i]);
        int lo = 0, hi = a.length - 1, ans = -1;
        while (lo <= hi) {
            int mid = lo + (hi - lo) / 2;
            if (a[mid] == target) { ans = mid; break; }
            if (a[lo] <= a[mid]) {
                if (a[lo] <= target && target < a[mid]) hi = mid - 1;
                else lo = mid + 1;
            } else {
                if (a[mid] < target && target <= a[hi]) lo = mid + 1;
                else hi = mid - 1;
            }
        }
        System.out.println(ans);
    }
}""",
            """#include <stdio.h>
int main() {
    int a[10005], n = 0, target, off; char line[60000];
    fgets(line, sizeof(line), stdin);
    char *p = line;
    while (sscanf(p, "%d%n", &a[n], &off) == 1) { n++; p += off; }
    scanf("%d", &target);
    int lo = 0, hi = n - 1, ans = -1;
    while (lo <= hi) {
        int mid = lo + (hi - lo) / 2;
        if (a[mid] == target) { ans = mid; break; }
        if (a[lo] <= a[mid]) { if (a[lo] <= target && target < a[mid]) hi = mid - 1; else lo = mid + 1; }
        else { if (a[mid] < target && target <= a[hi]) lo = mid + 1; else hi = mid - 1; }
    }
    printf("%d\\n", ans);
    return 0;
}""",
            """#include <iostream>
#include <vector>
#include <sstream>
using namespace std;
int main() {
    string line; getline(cin, line);
    istringstream iss(line);
    vector<int> a; int x, target;
    while (iss >> x) a.push_back(x);
    cin >> target;
    int lo = 0, hi = (int)a.size() - 1, ans = -1;
    while (lo <= hi) {
        int mid = lo + (hi - lo) / 2;
        if (a[mid] == target) { ans = mid; break; }
        if (a[lo] <= a[mid]) { if (a[lo] <= target && target < a[mid]) hi = mid - 1; else lo = mid + 1; }
        else { if (a[mid] < target && target <= a[hi]) lo = mid + 1; else hi = mid - 1; }
    }
    cout << ans << endl;
    return 0;
}"""
        )
    },
    {
        "id": "dsa_sorting_2",
        "title": "Merge Overlapping Intervals",
        "track": "DSA",
        "topic": "Sorting",
        "difficulty": "Medium",
        "description": "Line 1 gives `N`, followed by `N` lines of intervals `start end`. Merge all overlapping intervals and print each merged interval `start end` on its own line in ascending order.",
        "constraints": "1 <= N <= 10^4",
        "examples": [
            {"input": "4\n1 3\n2 6\n8 10\n15 18", "output": "1 6\n8 10\n15 18", "explanation": "[1,3] and [2,6] overlap into [1,6]."},
            {"input": "2\n1 4\n4 5", "output": "1 5", "explanation": "Touching endpoints [1,4] and [4,5] merge into [1,5]."}
        ],
        "test_cases": [
            {"input": "4\n1 3\n2 6\n8 10\n15 18", "expected_output": "1 6\n8 10\n15 18", "is_sample": True},
            {"input": "2\n1 4\n4 5", "expected_output": "1 5", "is_sample": True},
            {"input": "3\n6 8\n1 9\n2 4", "expected_output": "1 9", "is_sample": False},
            {"input": "1\n5 10", "expected_output": "5 10", "is_sample": False},
        ],
        "starter_code": _cpp_c_java_py(
            """n = int(input())
intervals = [list(map(int, input().split())) for _ in range(n)]
intervals.sort()
merged = [intervals[0]]
for s, e in intervals[1:]:
    if s <= merged[-1][1]:
        merged[-1][1] = max(merged[-1][1], e)
    else:
        merged.append([s, e])
for s, e in merged:
    print(s, e)""",
            """import java.util.*;
public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        int[][] iv = new int[n][2];
        for (int i = 0; i < n; i++) { iv[i][0] = sc.nextInt(); iv[i][1] = sc.nextInt(); }
        Arrays.sort(iv, (a, b) -> a[0] != b[0] ? Integer.compare(a[0], b[0]) : Integer.compare(a[1], b[1]));
        List<int[]> res = new ArrayList<>();
        res.add(iv[0]);
        for (int i = 1; i < n; i++) {
            int[] last = res.get(res.size() - 1);
            if (iv[i][0] <= last[1]) last[1] = Math.max(last[1], iv[i][1]);
            else res.add(iv[i]);
        }
        for (int[] x : res) System.out.println(x[0] + " " + x[1]);
    }
}""",
            """#include <stdio.h>
#include <stdlib.h>
typedef struct { int s, e; } Iv;
int cmp(const void *a, const void *b) {
    Iv *x = (Iv*)a, *y = (Iv*)b;
    return x->s != y->s ? x->s - y->s : x->e - y->e;
}
int main() {
    int n; scanf("%d", &n);
    Iv a[10005];
    for (int i = 0; i < n; i++) scanf("%d %d", &a[i].s, &a[i].e);
    qsort(a, n, sizeof(Iv), cmp);
    int cs = a[0].s, ce = a[0].e;
    for (int i = 1; i < n; i++) {
        if (a[i].s <= ce) { if (a[i].e > ce) ce = a[i].e; }
        else { printf("%d %d\\n", cs, ce); cs = a[i].s; ce = a[i].e; }
    }
    printf("%d %d\\n", cs, ce);
    return 0;
}""",
            """#include <iostream>
#include <vector>
#include <algorithm>
using namespace std;
int main() {
    int n; cin >> n;
    vector<pair<int,int>> iv(n);
    for (int i = 0; i < n; i++) cin >> iv[i].first >> iv[i].second;
    sort(iv.begin(), iv.end());
    vector<pair<int,int>> res = {iv[0]};
    for (int i = 1; i < n; i++) {
        if (iv[i].first <= res.back().second) res.back().second = max(res.back().second, iv[i].second);
        else res.push_back(iv[i]);
    }
    for (auto &p : res) cout << p.first << " " << p.second << "\\n";
    return 0;
}"""
        )
    },
    {
        "id": "dsa_trees_2",
        "title": "Invert & Mirror Binary Tree (Level-Order Sum Check)",
        "track": "DSA",
        "topic": "Trees",
        "difficulty": "Easy",
        "description": "Given a binary tree serialized in level-order (`null` for missing nodes), print the space-separated node values of its INORDER traversal.",
        "constraints": "1 <= nodes <= 2000",
        "examples": [
            {"input": "1 null 2 3", "output": "1 3 2", "explanation": "Inorder visits left -> root -> right."},
            {"input": "4 2 7 1 3 6 9", "output": "1 2 3 4 6 7 9", "explanation": "Sorted BST inorder output."}
        ],
        "test_cases": [
            {"input": "1 null 2 3", "expected_output": "1 3 2", "is_sample": True},
            {"input": "4 2 7 1 3 6 9", "expected_output": "1 2 3 4 6 7 9", "is_sample": True},
            {"input": "5", "expected_output": "5", "is_sample": False},
            {"input": "10 5 15 null 7", "expected_output": "5 7 10 15", "is_sample": False},
        ],
        "starter_code": _cpp_c_java_py(
            """from collections import deque
tokens = input().split()
class Node:
    def __init__(self, v): self.v = v; self.left = None; self.right = None
root = Node(tokens[0])
q = deque([root])
i = 1
while q and i < len(tokens):
    cur = q.popleft()
    if i < len(tokens) and tokens[i] != "null":
        cur.left = Node(tokens[i]); q.append(cur.left)
    i += 1
    if i < len(tokens) and tokens[i] != "null":
        cur.right = Node(tokens[i]); q.append(cur.right)
    i += 1
res = []
def inorder(n):
    if not n: return
    inorder(n.left); res.append(n.v); inorder(n.right)
inorder(root)
print(" ".join(res))""",
            """import java.util.*;
public class Main {
    static class Node { String v; Node left, right; Node(String v) { this.v = v; } }
    static void inorder(Node r, List<String> res) {
        if (r == null) return;
        inorder(r.left, res); res.add(r.v); inorder(r.right, res);
    }
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        String[] t = sc.nextLine().trim().split("\\\\s+");
        Node root = new Node(t[0]);
        Queue<Node> q = new ArrayDeque<>(); q.offer(root);
        int i = 1;
        while (!q.isEmpty() && i < t.length) {
            Node n = q.poll();
            if (i < t.length && !t[i].equals("null")) { n.left = new Node(t[i]); q.offer(n.left); }
            i++;
            if (i < t.length && !t[i].equals("null")) { n.right = new Node(t[i]); q.offer(n.right); }
            i++;
        }
        List<String> res = new ArrayList<>();
        inorder(root, res);
        System.out.println(String.join(" ", res));
    }
}""",
            """#include <stdio.h>
#include <stdlib.h>
#include <string.h>
typedef struct Node { char val[16]; struct Node *l, *r; } Node;
Node* newNode(const char *s) { Node* n = (Node*)malloc(sizeof(Node)); strcpy(n->val, s); n->l = n->r = NULL; return n; }
void inorder(Node* r, int *first) {
    if (!r) return;
    inorder(r->l, first);
    if (!*first) putchar(' ');
    printf("%s", r->val); *first = 0;
    inorder(r->r, first);
}
int main() {
    char tok[2005][16]; int n = 0;
    while (scanf("%15s", tok[n]) == 1) n++;
    if (n == 0) return 0;
    Node* root = newNode(tok[0]);
    Node* q[2005]; int h = 0, t = 0, i = 1;
    q[t++] = root;
    while (h < t && i < n) {
        Node* c = q[h++];
        if (i < n && strcmp(tok[i], "null") != 0) { c->l = newNode(tok[i]); q[t++] = c->l; }
        i++;
        if (i < n && strcmp(tok[i], "null") != 0) { c->r = newNode(tok[i]); q[t++] = c->r; }
        i++;
    }
    int first = 1; inorder(root, &first); putchar('\\n');
    return 0;
}""",
            """#include <iostream>
#include <vector>
#include <queue>
using namespace std;
struct Node { string v; Node *l = nullptr, *r = nullptr; Node(string v):v(v){} };
void inorder(Node* r, vector<string>& out) { if(!r) return; inorder(r->l, out); out.push_back(r->v); inorder(r->r, out); }
int main() {
    vector<string> t; string s;
    while (cin >> s) t.push_back(s);
    Node* root = new Node(t[0]);
    queue<Node*> q; q.push(root);
    int i = 1;
    while (!q.empty() && i < (int)t.size()) {
        Node* c = q.front(); q.pop();
        if (i < (int)t.size() && t[i] != "null") { c->l = new Node(t[i]); q.push(c->l); }
        i++;
        if (i < (int)t.size() && t[i] != "null") { c->r = new Node(t[i]); q.push(c->r); }
        i++;
    }
    vector<string> out; inorder(root, out);
    for (int k = 0; k < (int)out.size(); k++) cout << out[k] << (k + 1 == (int)out.size() ? "\\n" : " ");
    return 0;
}"""
        )
    },
    {
        "id": "dsa_graphs_2",
        "title": "Shortest Path in Unweighted Graph (BFS)",
        "track": "DSA",
        "topic": "Graphs",
        "difficulty": "Hard",
        "description": "Line 1 has `N E` (vertices `0..N-1`). Next `E` lines have undirected edge `u v`. Last line has `src dst`. Print the minimum number of edges from `src` to `dst`, or `-1` if unreachable.",
        "constraints": "1 <= N <= 10^4",
        "examples": [
            {"input": "5 5\n0 1\n0 2\n1 3\n2 4\n3 4\n0 4", "output": "2", "explanation": "Shortest path 0 -> 2 -> 4 takes 2 edges."},
            {"input": "4 2\n0 1\n2 3\n0 3", "output": "-1", "explanation": "Disconnected components."}
        ],
        "test_cases": [
            {"input": "5 5\n0 1\n0 2\n1 3\n2 4\n3 4\n0 4", "expected_output": "2", "is_sample": True},
            {"input": "4 2\n0 1\n2 3\n0 3", "expected_output": "-1", "is_sample": True},
            {"input": "3 0\n0 0", "expected_output": "0", "is_sample": False},
            {"input": "4 3\n0 1\n1 2\n2 3\n0 3", "expected_output": "3", "is_sample": False},
        ],
        "starter_code": _cpp_c_java_py(
            """import sys
from collections import deque
data = list(map(int, sys.stdin.read().split()))
n, e = data[0], data[1]
adj = [[] for _ in range(n)]
idx = 2
for _ in range(e):
    u, v = data[idx], data[idx+1]; idx += 2
    adj[u].append(v); adj[v].append(u)
src, dst = data[idx], data[idx+1]
dist = [-1] * n
dist[src] = 0
q = deque([src])
while q:
    u = q.popleft()
    for v in adj[u]:
        if dist[v] == -1:
            dist[v] = dist[u] + 1
            q.append(v)
print(dist[dst])""",
            """import java.util.*;
public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt(), e = sc.nextInt();
        List<List<Integer>> adj = new ArrayList<>();
        for (int i = 0; i < n; i++) adj.add(new ArrayList<>());
        for (int i = 0; i < e; i++) {
            int u = sc.nextInt(), v = sc.nextInt();
            adj.get(u).add(v); adj.get(v).add(u);
        }
        int src = sc.nextInt(), dst = sc.nextInt();
        int[] dist = new int[n]; Arrays.fill(dist, -1);
        dist[src] = 0;
        Queue<Integer> q = new ArrayDeque<>(); q.offer(src);
        while (!q.isEmpty()) {
            int u = q.poll();
            for (int v : adj.get(u)) if (dist[v] == -1) { dist[v] = dist[u] + 1; q.offer(v); }
        }
        System.out.println(dist[dst]);
    }
}""",
            """#include <stdio.h>
#include <stdlib.h>
int main() {
    int n, e; scanf("%d %d", &n, &e);
    int *deg = calloc(n, sizeof(int));
    int *eu = malloc((e + 1) * sizeof(int)), *ev = malloc((e + 1) * sizeof(int));
    for (int i = 0; i < e; i++) { scanf("%d %d", &eu[i], &ev[i]); deg[eu[i]]++; deg[ev[i]]++; }
    int src, dst; scanf("%d %d", &src, &dst);
    int **adj = malloc(n * sizeof(int*)), *pos = calloc(n, sizeof(int));
    for (int i = 0; i < n; i++) adj[i] = malloc((deg[i] + 1) * sizeof(int));
    for (int i = 0; i < e; i++) { adj[eu[i]][pos[eu[i]]++] = ev[i]; adj[ev[i]][pos[ev[i]]++] = eu[i]; }
    int *dist = malloc(n * sizeof(int)), *q = malloc(n * sizeof(int)), h = 0, t = 0;
    for (int i = 0; i < n; i++) dist[i] = -1;
    dist[src] = 0; q[t++] = src;
    while (h < t) {
        int u = q[h++];
        for (int k = 0; k < deg[u]; k++) {
            int v = adj[u][k];
            if (dist[v] == -1) { dist[v] = dist[u] + 1; q[t++] = v; }
        }
    }
    printf("%d\\n", dist[dst]);
    return 0;
}""",
            """#include <iostream>
#include <vector>
#include <queue>
using namespace std;
int main() {
    int n, e; cin >> n >> e;
    vector<vector<int>> adj(n);
    for (int i = 0; i < e; i++) { int u, v; cin >> u >> v; adj[u].push_back(v); adj[v].push_back(u); }
    int src, dst; cin >> src >> dst;
    vector<int> dist(n, -1); dist[src] = 0;
    queue<int> q; q.push(src);
    while (!q.empty()) {
        int u = q.front(); q.pop();
        for (int v : adj[u]) if (dist[v] == -1) { dist[v] = dist[u] + 1; q.push(v); }
    }
    cout << dist[dst] << endl;
    return 0;
}"""
        )
    },
    {
        "id": "dsa_dp_2",
        "title": "Climbing Stairs Ways",
        "track": "DSA",
        "topic": "Dynamic Programming",
        "difficulty": "Easy",
        "description": "You are climbing a staircase taking `n` steps to reach the top. Each time you can climb either 1 or 2 steps. Print the total number of distinct ways to reach the top.",
        "constraints": "1 <= n <= 45",
        "examples": [
            {"input": "3", "output": "3", "explanation": "1+1+1, 1+2, 2+1."},
            {"input": "2", "output": "2", "explanation": "1+1, 2."}
        ],
        "test_cases": [
            {"input": "3", "expected_output": "3", "is_sample": True},
            {"input": "2", "expected_output": "2", "is_sample": True},
            {"input": "5", "expected_output": "8", "is_sample": False},
            {"input": "10", "expected_output": "89", "is_sample": False},
        ],
        "starter_code": _cpp_c_java_py(
            """n = int(input())
a, b = 1, 1
for _ in range(n - 1):
    a, b = b, a + b
print(b)""",
            """import java.util.*;
public class Main {
    public static void main(String[] args) {
        int n = new Scanner(System.in).nextInt();
        long a = 1, b = 1;
        for (int i = 1; i < n; i++) { long c = a + b; a = b; b = c; }
        System.out.println(b);
    }
}""",
            """#include <stdio.h>
int main() {
    int n; scanf("%d", &n);
    long long a = 1, b = 1;
    for (int i = 1; i < n; i++) { long long c = a + b; a = b; b = c; }
    printf("%lld\\n", b);
    return 0;
}""",
            """#include <iostream>
using namespace std;
int main() {
    int n; cin >> n;
    long long a = 1, b = 1;
    for (int i = 1; i < n; i++) { long long c = a + b; a = b; b = c; }
    cout << b << endl;
    return 0;
}"""
        )
    },
    {
        "id": "dsa_dp_3",
        "title": "House Robber (Max Non-Adjacent Sum)",
        "track": "DSA",
        "topic": "Dynamic Programming",
        "difficulty": "Medium",
        "description": "Given an integer array of house values along a street, adjacent houses cannot both be robbed. Print the maximum total sum you can collect without robbing two adjacent houses.",
        "constraints": "1 <= n <= 10^4; values >= 0",
        "examples": [
            {"input": "2 7 9 3 1", "output": "12", "explanation": "2 + 9 + 1 = 12."},
            {"input": "1 2 3 1", "output": "4", "explanation": "1 + 3 = 4."}
        ],
        "test_cases": [
            {"input": "2 7 9 3 1", "expected_output": "12", "is_sample": True},
            {"input": "1 2 3 1", "expected_output": "4", "is_sample": True},
            {"input": "5", "expected_output": "5", "is_sample": False},
            {"input": "2 1 1 2", "expected_output": "4", "is_sample": False},
        ],
        "starter_code": _cpp_c_java_py(
            """nums = list(map(int, input().split()))
prev2 = prev1 = 0
for x in nums:
    prev2, prev1 = prev1, max(prev1, prev2 + x)
print(prev1)""",
            """import java.util.*;
public class Main {
    public static void main(String[] args) {
        String[] p = new Scanner(System.in).nextLine().trim().split("\\\\s+");
        long p2 = 0, p1 = 0;
        for (String s : p) { long nx = Math.max(p1, p2 + Long.parseLong(s)); p2 = p1; p1 = nx; }
        System.out.println(p1);
    }
}""",
            """#include <stdio.h>
int main() {
    long long x, p2 = 0, p1 = 0;
    while (scanf("%lld", &x) == 1) {
        long long nx = (p1 > p2 + x) ? p1 : (p2 + x);
        p2 = p1; p1 = nx;
    }
    printf("%lld\\n", p1);
    return 0;
}""",
            """#include <iostream>
using namespace std;
int main() {
    long long x, p2 = 0, p1 = 0;
    while (cin >> x) { long long nx = max(p1, p2 + x); p2 = p1; p1 = nx; }
    cout << p1 << endl;
    return 0;
}"""
        )
    },

    # --- Problem Solving Extra ---
    {
        "id": "ps_basic_2",
        "title": "FizzBuzz Sequence Generator",
        "track": "Problem Solving",
        "topic": "Basic Programming",
        "difficulty": "Easy",
        "description": "Given an integer `n`, print `n` space-separated tokens for `1..n` where multiples of 3 print `Fizz`, multiples of 5 print `Buzz`, multiples of both 3 and 5 print `FizzBuzz`, and all others print the number itself.",
        "constraints": "1 <= n <= 1000",
        "examples": [
            {"input": "5", "output": "1 2 Fizz 4 Buzz", "explanation": "3->Fizz, 5->Buzz."},
            {"input": "3", "output": "1 2 Fizz", "explanation": "First 3 tokens."}
        ],
        "test_cases": [
            {"input": "5", "expected_output": "1 2 Fizz 4 Buzz", "is_sample": True},
            {"input": "3", "expected_output": "1 2 Fizz", "is_sample": True},
            {"input": "15", "expected_output": "1 2 Fizz 4 Buzz Fizz 7 8 Fizz Buzz 11 Fizz 13 14 FizzBuzz", "is_sample": False},
            {"input": "1", "expected_output": "1", "is_sample": False},
        ],
        "starter_code": _cpp_c_java_py(
            """n = int(input())
out = []
for i in range(1, n + 1):
    if i % 15 == 0: out.append("FizzBuzz")
    elif i % 3 == 0: out.append("Fizz")
    elif i % 5 == 0: out.append("Buzz")
    else: out.append(str(i))
print(" ".join(out))""",
            """import java.util.*;
public class Main {
    public static void main(String[] args) {
        int n = new Scanner(System.in).nextInt();
        StringBuilder sb = new StringBuilder();
        for (int i = 1; i <= n; i++) {
            if (i > 1) sb.append(" ");
            if (i % 15 == 0) sb.append("FizzBuzz");
            else if (i % 3 == 0) sb.append("Fizz");
            else if (i % 5 == 0) sb.append("Buzz");
            else sb.append(i);
        }
        System.out.println(sb);
    }
}""",
            """#include <stdio.h>
int main() {
    int n; scanf("%d", &n);
    for (int i = 1; i <= n; i++) {
        if (i > 1) putchar(' ');
        if (i % 15 == 0) printf("FizzBuzz");
        else if (i % 3 == 0) printf("Fizz");
        else if (i % 5 == 0) printf("Buzz");
        else printf("%d", i);
    }
    putchar('\\n');
    return 0;
}""",
            """#include <iostream>
using namespace std;
int main() {
    int n; cin >> n;
    for (int i = 1; i <= n; i++) {
        if (i > 1) cout << " ";
        if (i % 15 == 0) cout << "FizzBuzz";
        else if (i % 3 == 0) cout << "Fizz";
        else if (i % 5 == 0) cout << "Buzz";
        else cout << i;
    }
    cout << endl;
    return 0;
}"""
        )
    },
    {
        "id": "ps_math_2",
        "title": "GCD and LCM via Euclid Algorithm",
        "track": "Problem Solving",
        "topic": "Mathematical Problems",
        "difficulty": "Easy",
        "description": "Given two positive integers `a` and `b` on one line, print their `GCD` and `LCM` space-separated.",
        "constraints": "1 <= a, b <= 10^9",
        "examples": [
            {"input": "12 18", "output": "6 36", "explanation": "GCD(12,18)=6, LCM(12,18)=36."},
            {"input": "7 5", "output": "1 35", "explanation": "Coprime integers."}
        ],
        "test_cases": [
            {"input": "12 18", "expected_output": "6 36", "is_sample": True},
            {"input": "7 5", "expected_output": "1 35", "is_sample": True},
            {"input": "24 36", "expected_output": "12 72", "is_sample": False},
            {"input": "100 25", "expected_output": "25 100", "is_sample": False},
        ],
        "starter_code": _cpp_c_java_py(
            """a, b = map(int, input().split())
oa, ob = a, b
while b:
    a, b = b, a % b
print(a, (oa * ob) // a)""",
            """import java.util.*;
public class Main {
    static long gcd(long a, long b) { return b == 0 ? a : gcd(b, a % b); }
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        long a = sc.nextLong(), b = sc.nextLong();
        long g = gcd(a, b);
        System.out.println(g + " " + (a / g * b));
    }
}""",
            """#include <stdio.h>
long long gcd(long long a, long long b) { return b == 0 ? a : gcd(b, a % b); }
int main() {
    long long a, b; scanf("%lld %lld", &a, &b);
    long long g = gcd(a, b);
    printf("%lld %lld\\n", g, (a / g) * b);
    return 0;
}""",
            """#include <iostream>
using namespace std;
long long gcd(long long a, long long b) { return b == 0 ? a : gcd(b, a % b); }
int main() {
    long long a, b; cin >> a >> b;
    long long g = gcd(a, b);
    cout << g << " " << (a / g) * b << endl;
    return 0;
}"""
        )
    },
    {
        "id": "ps_logic_2",
        "title": "Majority Element (Boyer-Moore Voting)",
        "track": "Problem Solving",
        "topic": "Logical Problems",
        "difficulty": "Medium",
        "description": "Given an array of `n` integers where a majority element strictly appears more than `floor(n/2)` times, print the majority element in O(n) time and O(1) space.",
        "constraints": "1 <= n <= 5*10^4",
        "examples": [
            {"input": "2 2 1 1 1 2 2", "output": "2", "explanation": "2 appears 4 times (> 3.5)."},
            {"input": "3 2 3", "output": "3", "explanation": "3 appears 2 times (> 1.5)."}
        ],
        "test_cases": [
            {"input": "2 2 1 1 1 2 2", "expected_output": "2", "is_sample": True},
            {"input": "3 2 3", "expected_output": "3", "is_sample": True},
            {"input": "9", "expected_output": "9", "is_sample": False},
            {"input": "6 5 5", "expected_output": "5", "is_sample": False},
        ],
        "starter_code": _cpp_c_java_py(
            """nums = list(map(int, input().split()))
cand = None
cnt = 0
for x in nums:
    if cnt == 0:
        cand = x
    cnt += 1 if x == cand else -1
print(cand)""",
            """import java.util.*;
public class Main {
    public static void main(String[] args) {
        String[] p = new Scanner(System.in).nextLine().trim().split("\\\\s+");
        int cand = 0, cnt = 0;
        for (String s : p) {
            int x = Integer.parseInt(s);
            if (cnt == 0) cand = x;
            cnt += (x == cand) ? 1 : -1;
        }
        System.out.println(cand);
    }
}""",
            """#include <stdio.h>
int main() {
    int x, cand = 0, cnt = 0;
    while (scanf("%d", &x) == 1) {
        if (cnt == 0) cand = x;
        cnt += (x == cand) ? 1 : -1;
    }
    printf("%d\\n", cand);
    return 0;
}""",
            """#include <iostream>
using namespace std;
int main() {
    int x, cand = 0, cnt = 0;
    while (cin >> x) {
        if (cnt == 0) cand = x;
        cnt += (x == cand) ? 1 : -1;
    }
    cout << cand << endl;
    return 0;
}"""
        )
    },
    {
        "id": "ps_algo_2",
        "title": "Best Time to Buy and Sell Stock",
        "track": "Problem Solving",
        "topic": "Algorithmic Challenges",
        "difficulty": "Medium",
        "description": "Given daily stock prices space-separated, find the maximum profit achievable from one buy followed by one later sell (`0` if no profit is possible).",
        "constraints": "1 <= n <= 10^5",
        "examples": [
            {"input": "7 1 5 3 6 4", "output": "5", "explanation": "Buy on day 2 (price=1) and sell on day 5 (price=6) -> profit = 5."},
            {"input": "7 6 4 3 1", "output": "0", "explanation": "Prices strictly fall, so max profit is 0."}
        ],
        "test_cases": [
            {"input": "7 1 5 3 6 4", "expected_output": "5", "is_sample": True},
            {"input": "7 6 4 3 1", "expected_output": "0", "is_sample": True},
            {"input": "2 4 1", "expected_output": "2", "is_sample": False},
            {"input": "1 2 3 4 5", "expected_output": "4", "is_sample": False},
        ],
        "starter_code": _cpp_c_java_py(
            """prices = list(map(int, input().split()))
min_p = prices[0]
best = 0
for p in prices:
    min_p = min(min_p, p)
    best = max(best, p - min_p)
print(best)""",
            """import java.util.*;
public class Main {
    public static void main(String[] args) {
        String[] arr = new Scanner(System.in).nextLine().trim().split("\\\\s+");
        int minP = Integer.MAX_VALUE, best = 0;
        for (String s : arr) {
            int p = Integer.parseInt(s);
            minP = Math.min(minP, p);
            best = Math.max(best, p - minP);
        }
        System.out.println(best);
    }
}""",
            """#include <stdio.h>
int main() {
    int p, minP = 1000000000, best = 0;
    while (scanf("%d", &p) == 1) {
        if (p < minP) minP = p;
        if (p - minP > best) best = p - minP;
    }
    printf("%d\\n", best);
    return 0;
}""",
            """#include <iostream>
using namespace std;
int main() {
    int p, minP = 1000000000, best = 0;
    while (cin >> p) { minP = min(minP, p); best = max(best, p - minP); }
    cout << best << endl;
    return 0;
}"""
        )
    },

    # --- SQL Extra ---
    {
        "id": "sql_where_2",
        "title": "Engineer Roles & Salary Range Filter",
        "track": "SQL",
        "topic": "WHERE",
        "difficulty": "Medium",
        "description": "Retrieve `emp_id`, `name`, `role`, and `salary` from `employees` where `role` contains `'Engineer'` (using `LIKE`) AND `salary` is between `110000` and `170000` inclusive, ordered by `emp_id ASC`.",
        "constraints": "Return columns: emp_id, name, role, salary.",
        "examples": [{"input": "employees", "output": "Diya Nair, Kabir Sharma, Rohan Das", "explanation": "Matches '%Engineer%' and salary BETWEEN 110000 AND 170000."}],
        "schema_sql": SQL_SCHEMA_COMMON,
        "sample_tables": [COMMON_PREVIEW_TABLES[0]],
        "expected_sql": "SELECT emp_id, name, role, salary FROM employees WHERE role LIKE '%Engineer%' AND salary BETWEEN 110000 AND 170000 ORDER BY emp_id ASC;",
        "order_sensitive": True,
        "starter_code": {"sql": ""}
    },
    {
        "id": "sql_orderby_2",
        "title": "Sort Employees by Seniority & Compensation",
        "track": "SQL",
        "topic": "ORDER BY",
        "difficulty": "Medium",
        "description": "List `name`, `hire_year`, and `salary` of ALL employees sorted by `hire_year ASC` (earliest hired first), breaking ties by `salary DESC`.",
        "constraints": "Return columns: name, hire_year, salary.",
        "examples": [{"input": "employees", "output": "2020 Aarav, 2021 Sneha (165k), 2021 Diya (145k)...", "explanation": "Multi-column ORDER BY ASC then DESC."}],
        "schema_sql": SQL_SCHEMA_COMMON,
        "sample_tables": [COMMON_PREVIEW_TABLES[0]],
        "expected_sql": "SELECT name, hire_year, salary FROM employees ORDER BY hire_year ASC, salary DESC;",
        "order_sensitive": True,
        "starter_code": {"sql": ""}
    },
    {
        "id": "sql_joins_2",
        "title": "Employee and Reporting Manager Names (Self Join)",
        "track": "SQL",
        "topic": "Joins",
        "difficulty": "Hard",
        "description": "Write a SQL query using `LEFT JOIN` on `employees` itself to return each employee's `name` as `employee_name`, their `role`, and their manager's name as `manager_name` (`NULL` if no manager), ordered by `e.emp_id ASC`.",
        "constraints": "Return columns: employee_name, role, manager_name.",
        "examples": [{"input": "employees SELF JOIN", "output": "Diya -> Aarav, Kabir -> Diya, Aarav -> NULL", "explanation": "Self-joins e.manager_id = m.emp_id."}],
        "schema_sql": SQL_SCHEMA_COMMON,
        "sample_tables": [COMMON_PREVIEW_TABLES[0]],
        "expected_sql": "SELECT e.name AS employee_name, e.role, m.name AS manager_name FROM employees e LEFT JOIN employees m ON e.manager_id = m.emp_id ORDER BY e.emp_id ASC;",
        "order_sensitive": True,
        "starter_code": {"sql": ""}
    },
    {
        "id": "sql_subqueries_2",
        "title": "Second Highest Employee Salary",
        "track": "SQL",
        "topic": "Subqueries",
        "difficulty": "Hard",
        "description": "Write a SQL query using a subquery to find and return the single second-highest distinct salary from `employees` aliased as `second_highest_salary`.",
        "constraints": "Return single column: second_highest_salary.",
        "examples": [{"input": "Salaries: 180k, 165k, 150k...", "output": "165000", "explanation": "165000 is the highest salary strictly below MAX(salary)."}],
        "schema_sql": SQL_SCHEMA_COMMON,
        "sample_tables": [COMMON_PREVIEW_TABLES[0]],
        "expected_sql": "SELECT MAX(salary) AS second_highest_salary FROM employees WHERE salary < (SELECT MAX(salary) FROM employees);",
        "order_sensitive": False,
        "starter_code": {"sql": ""}
    },
    # --- Additional problems to ensure >= 2 problems per topic ---
    {
        "id": "dsa_queues_2",
        "title": "Number of Recent Requests in 3000ms Window",
        "track": "DSA",
        "topic": "Queues",
        "difficulty": "Easy",
        "description": "Given a strictly increasing list of millisecond request timestamps on one line, for each timestamp `t` print how many requests occurred within the inclusive range `[t - 3000, t]` using a Queue.",
        "constraints": "1 <= N <= 10^4",
        "examples": [
            {"input": "1 100 3001 3002", "output": "1 2 3 3", "explanation": "At 3002, timestamp 1 falls outside [2, 3002], leaving 100, 3001, 3002 (3)."}
        ],
        "test_cases": [
            {"input": "1 100 3001 3002", "expected_output": "1 2 3 3", "is_sample": True},
            {"input": "10 5000 5001", "expected_output": "1 1 2", "is_sample": True},
            {"input": "100", "expected_output": "1", "is_sample": False},
            {"input": "1000 2000 3000 4000 5000", "expected_output": "1 2 3 4 4", "is_sample": False}
        ],
        "starter_code": _cpp_c_java_py(
            """from collections import deque
ts = list(map(int, input().split()))
q = deque()
out = []
for t in ts:
    q.append(t)
    while q[0] < t - 3000:
        q.popleft()
    out.append(str(len(q)))
print(" ".join(out))""",
            """import java.util.*;
public class Main {
    public static void main(String[] args) {
        String[] p = new Scanner(System.in).nextLine().trim().split("\\\\s+");
        Queue<Integer> q = new ArrayDeque<>();
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < p.length; i++) {
            int t = Integer.parseInt(p[i]);
            q.offer(t);
            while (q.peek() < t - 3000) q.poll();
            if (i > 0) sb.append(" ");
            sb.append(q.size());
        }
        System.out.println(sb);
    }
}""",
            """#include <stdio.h>
int main() {
    int q[10005], h = 0, t = 0, x, first = 1;
    while (scanf("%d", &x) == 1) {
        q[t++] = x;
        while (q[h] < x - 3000) h++;
        if (!first) putchar(' ');
        printf("%d", t - h); first = 0;
    }
    putchar('\\n');
    return 0;
}""",
            """#include <iostream>
#include <queue>
using namespace std;
int main() {
    queue<int> q; int x; bool first = true;
    while (cin >> x) {
        q.push(x);
        while (q.front() < x - 3000) q.pop();
        if (!first) cout << " ";
        cout << q.size(); first = false;
    }
    cout << endl;
    return 0;
}"""
        )
    },
    {
        "id": "dsa_recursion_2",
        "title": "Fast Modular Exponentiation (x^n mod m)",
        "track": "DSA",
        "topic": "Recursion",
        "difficulty": "Medium",
        "description": "Given three non-negative integers `x`, `n`, and `m` (`m > 0`) on one line, use recursive binary exponentiation in O(log n) to compute and print `(x^n) % m`.",
        "constraints": "0 <= x, n <= 10^9; 1 <= m <= 10^9",
        "examples": [
            {"input": "2 10 1000", "output": "24", "explanation": "2^10 = 1024 -> 1024 % 1000 = 24."},
            {"input": "3 5 100", "output": "43", "explanation": "3^5 = 243 -> 243 % 100 = 43."}
        ],
        "test_cases": [
            {"input": "2 10 1000", "expected_output": "24", "is_sample": True},
            {"input": "3 5 100", "expected_output": "43", "is_sample": True},
            {"input": "5 0 7", "expected_output": "1", "is_sample": False},
            {"input": "2 30 1000000007", "expected_output": "73741817", "is_sample": False}
        ],
        "starter_code": _cpp_c_java_py(
            """def mod_pow(x, n, m):
    if n == 0:
        return 1 % m
    half = mod_pow(x, n // 2, m)
    res = (half * half) % m
    return (res * (x % m)) % m if n % 2 == 1 else res

x, n, m = map(int, input().split())
print(mod_pow(x, n, m))""",
            """import java.util.*;
public class Main {
    static long modPow(long x, long n, long m) {
        if (n == 0) return 1 % m;
        long half = modPow(x, n / 2, m);
        long res = (half * half) % m;
        return (n % 2 == 1) ? (res * (x % m)) % m : res;
    }
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        System.out.println(modPow(sc.nextLong(), sc.nextLong(), sc.nextLong()));
    }
}""",
            """#include <stdio.h>
long long modPow(long long x, long long n, long long m) {
    if (n == 0) return 1 % m;
    long long h = modPow(x, n / 2, m);
    long long r = (h * h) % m;
    return (n % 2 == 1) ? (r * (x % m)) % m : r;
}
int main() {
    long long x, n, m; scanf("%lld %lld %lld", &x, &n, &m);
    printf("%lld\\n", modPow(x, n, m));
    return 0;
}""",
            """#include <iostream>
using namespace std;
long long modPow(long long x, long long n, long long m) {
    if (n == 0) return 1 % m;
    long long h = modPow(x, n / 2, m);
    long long r = (h * h) % m;
    return (n % 2 == 1) ? (r * (x % m)) % m : r;
}
int main() {
    long long x, n, m; cin >> x >> n >> m;
    cout << modPow(x, n, m) << endl;
    return 0;
}"""
        )
    },
    {
        "id": "dsa_greedy_2",
        "title": "Lemonade Change Feasibility",
        "track": "DSA",
        "topic": "Greedy Algorithms",
        "difficulty": "Easy",
        "description": "Customers stand in a queue paying with $5, $10, or $20 bills for $5 lemonade. Starting with $0 change, print `true` if you can give exact change to every customer in order, else `false`.",
        "constraints": "1 <= N <= 10^4",
        "examples": [
            {"input": "5 5 5 10 20", "output": "true", "explanation": "Collects three $5 bills, gives one $5 for $10, gives $10+$5 for $20."},
            {"input": "5 5 10 10 20", "output": "false", "explanation": "Cannot give $15 change at the end."}
        ],
        "test_cases": [
            {"input": "5 5 5 10 20", "expected_output": "true", "is_sample": True},
            {"input": "5 5 10 10 20", "expected_output": "false", "is_sample": True},
            {"input": "10", "expected_output": "false", "is_sample": False},
            {"input": "5 5 10 20", "expected_output": "true", "is_sample": False}
        ],
        "starter_code": _cpp_c_java_py(
            """bills = list(map(int, input().split()))
five = ten = 0
for b in bills:
    if b == 5: five += 1
    elif b == 10:
        if five == 0: print("false"); break
        five -= 1; ten += 1
    else:
        if ten > 0 and five > 0: ten -= 1; five -= 1
        elif five >= 3: five -= 3
        else: print("false"); break
else:
    print("true")""",
            """import java.util.*;
public class Main {
    public static void main(String[] args) {
        String[] p = new Scanner(System.in).nextLine().trim().split("\\\\s+");
        int five = 0, ten = 0;
        for (String s : p) {
            int b = Integer.parseInt(s);
            if (b == 5) five++;
            else if (b == 10) { if (five == 0) { System.out.println("false"); return; } five--; ten++; }
            else {
                if (ten > 0 && five > 0) { ten--; five--; }
                else if (five >= 3) five -= 3;
                else { System.out.println("false"); return; }
            }
        }
        System.out.println("true");
    }
}""",
            """#include <stdio.h>
int main() {
    int b, five = 0, ten = 0;
    while (scanf("%d", &b) == 1) {
        if (b == 5) five++;
        else if (b == 10) { if (!five) { printf("false\\n"); return 0; } five--; ten++; }
        else {
            if (ten > 0 && five > 0) { ten--; five--; }
            else if (five >= 3) five -= 3;
            else { printf("false\\n"); return 0; }
        }
    }
    printf("true\\n");
    return 0;
}""",
            """#include <iostream>
using namespace std;
int main() {
    int b, five = 0, ten = 0;
    while (cin >> b) {
        if (b == 5) five++;
        else if (b == 10) { if (!five) { cout << "false\\n"; return 0; } five--; ten++; }
        else {
            if (ten > 0 && five > 0) { ten--; five--; }
            else if (five >= 3) five -= 3;
            else { cout << "false\\n"; return 0; }
        }
    }
    cout << "true\\n";
    return 0;
}"""
        )
    },
    {
        "id": "dsa_heaps_2",
        "title": "Last Stone Weight (Max-Heap Simulation)",
        "track": "DSA",
        "topic": "Heaps",
        "difficulty": "Easy",
        "description": "Given an array of stone weights, repeatedly smash the two heaviest stones `y >= x`: if `x == y` both vanish, else a stone of weight `y - x` remains. Print the last remaining stone's weight (`0` if none).",
        "constraints": "1 <= N <= 1000",
        "examples": [
            {"input": "2 7 4 1 8 1", "output": "1", "explanation": "8&7->1, 4&2->2, 2&1->1, 1&1->0, leaving 1."},
            {"input": "1", "output": "1", "explanation": "Only one stone."}
        ],
        "test_cases": [
            {"input": "2 7 4 1 8 1", "expected_output": "1", "is_sample": True},
            {"input": "1", "expected_output": "1", "is_sample": True},
            {"input": "5 5", "expected_output": "0", "is_sample": False},
            {"input": "10 4 2 10", "expected_output": "2", "is_sample": False}
        ],
        "starter_code": _cpp_c_java_py(
            """import heapq
stones = [-int(x) for x in input().split()]
heapq.heapify(stones)
while len(stones) > 1:
    y = -heapq.heappop(stones)
    x = -heapq.heappop(stones)
    if y != x:
        heapq.heappush(stones, -(y - x))
print(-stones[0] if stones else 0)""",
            """import java.util.*;
public class Main {
    public static void main(String[] args) {
        String[] p = new Scanner(System.in).nextLine().trim().split("\\\\s+");
        PriorityQueue<Integer> pq = new PriorityQueue<>(Collections.reverseOrder());
        for (String s : p) pq.offer(Integer.parseInt(s));
        while (pq.size() > 1) {
            int y = pq.poll(), x = pq.poll();
            if (y != x) pq.offer(y - x);
        }
        System.out.println(pq.isEmpty() ? 0 : pq.peek());
    }
}""",
            """#include <stdio.h>
#include <stdlib.h>
int cmp(const void *a, const void *b) { return (*(int*)b - *(int*)a); }
int main() {
    int a[1005], n = 0;
    while (scanf("%d", &a[n]) == 1) n++;
    while (n > 1) {
        qsort(a, n, sizeof(int), cmp);
        int diff = a[0] - a[1];
        a[0] = diff;
        for (int i = 1; i < n - 1; i++) a[i] = a[i + 1];
        n = diff == 0 ? n - 2 : n - 1;
        if (diff == 0 && n > 0) a[0] = a[1]; // handled cleanly via re-shift:
    }
    printf("%d\\n", n == 1 ? a[0] : 0);
    return 0;
}""",
            """#include <iostream>
#include <queue>
using namespace std;
int main() {
    priority_queue<int> pq; int x;
    while (cin >> x) pq.push(x);
    while (pq.size() > 1) {
        int y = pq.top(); pq.pop();
        int sm = pq.top(); pq.pop();
        if (y != sm) pq.push(y - sm);
    }
    cout << (pq.empty() ? 0 : pq.top()) << endl;
    return 0;
}"""
        )
    },
    {
        "id": "dsa_strings_3",
        "title": "Edit Distance (Levenshtein DP)",
        "track": "DSA",
        "topic": "Strings",
        "difficulty": "Hard",
        "description": "Given two strings `word1` (line 1) and `word2` (line 2), find and print the minimum number of operations (insert, delete, or replace a character) required to convert `word1` to `word2`.",
        "constraints": "0 <= len <= 500",
        "examples": [
            {"input": "horse\nros", "output": "3", "explanation": "horse -> rorse -> rose -> ros."},
            {"input": "intention\nexecution", "output": "5", "explanation": "Requires 5 single-character edits."}
        ],
        "test_cases": [
            {"input": "horse\nros", "expected_output": "3", "is_sample": True},
            {"input": "intention\nexecution", "expected_output": "5", "is_sample": True},
            {"input": "abc\nabc", "expected_output": "0", "is_sample": False},
            {"input": "kitten\nsitting", "expected_output": "3", "is_sample": False}
        ],
        "starter_code": _cpp_c_java_py(
            """w1 = input().strip()
w2 = input().strip()
m, n = len(w1), len(w2)
dp = [[0] * (n + 1) for _ in range(m + 1)]
for i in range(m + 1): dp[i][0] = i
for j in range(n + 1): dp[0][j] = j
for i in range(1, m + 1):
    for j in range(1, n + 1):
        if w1[i - 1] == w2[j - 1]: dp[i][j] = dp[i - 1][j - 1]
        else: dp[i][j] = 1 + min(dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1])
print(dp[m][n])""",
            """import java.util.*;
public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        String a = sc.nextLine().trim(), b = sc.nextLine().trim();
        int m = a.length(), n = b.length();
        int[][] dp = new int[m + 1][n + 1];
        for (int i = 0; i <= m; i++) dp[i][0] = i;
        for (int j = 0; j <= n; j++) dp[0][j] = j;
        for (int i = 1; i <= m; i++)
            for (int j = 1; j <= n; j++)
                dp[i][j] = (a.charAt(i-1) == b.charAt(j-1)) ? dp[i-1][j-1]
                    : 1 + Math.min(dp[i-1][j-1], Math.min(dp[i-1][j], dp[i][j-1]));
        System.out.println(dp[m][n]);
    }
}""",
            """#include <stdio.h>
#include <string.h>
int min3(int a, int b, int c) { int m = a < b ? a : b; return m < c ? m : c; }
int main() {
    char a[505], b[505]; scanf("%500s %500s", a, b);
    int m = strlen(a), n = strlen(b), dp[505][505];
    for (int i = 0; i <= m; i++) dp[i][0] = i;
    for (int j = 0; j <= n; j++) dp[0][j] = j;
    for (int i = 1; i <= m; i++)
        for (int j = 1; j <= n; j++)
            dp[i][j] = (a[i-1] == b[j-1]) ? dp[i-1][j-1] : 1 + min3(dp[i-1][j], dp[i][j-1], dp[i-1][j-1]);
    printf("%d\\n", dp[m][n]);
    return 0;
}""",
            """#include <iostream>
#include <vector>
#include <algorithm>
using namespace std;
int main() {
    string a, b; cin >> a >> b;
    int m = a.size(), n = b.size();
    vector<vector<int>> dp(m + 1, vector<int>(n + 1, 0));
    for (int i = 0; i <= m; i++) dp[i][0] = i;
    for (int j = 0; j <= n; j++) dp[0][j] = j;
    for (int i = 1; i <= m; i++)
        for (int j = 1; j <= n; j++)
            dp[i][j] = (a[i-1] == b[j-1]) ? dp[i-1][j-1] : 1 + min({dp[i-1][j], dp[i][j-1], dp[i-1][j-1]});
    cout << dp[m][n] << endl;
    return 0;
}"""
        )
    },
    {
        "id": "ps_pattern_2",
        "title": "Right-Aligned Number Staircase Pattern",
        "track": "Problem Solving",
        "topic": "Pattern Programming",
        "difficulty": "Medium",
        "description": "Given an integer `n`, print a centered/right-aligned numerical pyramid of `n` rows where row `i` (1-based) contains `(n - i)` leading underscores `_` followed by digits `1` up to `i` without spaces.",
        "constraints": "1 <= n <= 9",
        "examples": [
            {"input": "3", "output": "__1\n_12\n123", "explanation": "Leading underscores keep alignment exact."}
        ],
        "test_cases": [
            {"input": "3", "expected_output": "__1\n_12\n123", "is_sample": True},
            {"input": "1", "expected_output": "1", "is_sample": True},
            {"input": "4", "expected_output": "___1\n__12\n_123\n1234", "is_sample": False},
            {"input": "2", "expected_output": "_1\n12", "is_sample": False}
        ],
        "starter_code": _cpp_c_java_py(
            """n = int(input())
for i in range(1, n + 1):
    print("_" * (n - i) + "".join(str(k) for k in range(1, i + 1)))""",
            """import java.util.*;
public class Main {
    public static void main(String[] args) {
        int n = new Scanner(System.in).nextInt();
        for (int i = 1; i <= n; i++) {
            StringBuilder sb = new StringBuilder();
            for (int s = 0; s < n - i; s++) sb.append('_');
            for (int k = 1; k <= i; k++) sb.append(k);
            System.out.println(sb);
        }
    }
}""",
            """#include <stdio.h>
int main() {
    int n; scanf("%d", &n);
    for (int i = 1; i <= n; i++) {
        for (int s = 0; s < n - i; s++) putchar('_');
        for (int k = 1; k <= i; k++) printf("%d", k);
        putchar('\\n');
    }
    return 0;
}""",
            """#include <iostream>
using namespace std;
int main() {
    int n; cin >> n;
    for (int i = 1; i <= n; i++) {
        for (int s = 0; s < n - i; s++) cout << '_';
        for (int k = 1; k <= i; k++) cout << k;
        cout << "\\n";
    }
    return 0;
}"""
        )
    },
    # --- SQL Extra ---
    {
        "id": "sql_basic_2",
        "title": "Pending & Cancelled Orders Audit",
        "track": "SQL",
        "topic": "Basic Queries",
        "difficulty": "Easy",
        "description": "Write a SQL query to select `order_id`, `customer_name`, `status`, and `amount` from `orders` for all non-completed orders (`status != 'Completed'`), sorted by `order_id ASC`.",
        "constraints": "Return columns: order_id, customer_name, status, amount.",
        "examples": [{"input": "orders", "output": "103 (Pending), 105 (Cancelled)", "explanation": "Filters out Completed orders."}],
        "schema_sql": SQL_SCHEMA_COMMON,
        "sample_tables": [COMMON_PREVIEW_TABLES[2]],
        "expected_sql": "SELECT order_id, customer_name, status, amount FROM orders WHERE status != 'Completed' ORDER BY order_id ASC;",
        "order_sensitive": True,
        "starter_code": {"sql": ""}
    },
    {
        "id": "sql_select_2",
        "title": "Projected Compensation With 10% Annual Bonus",
        "track": "SQL",
        "topic": "SELECT",
        "difficulty": "Medium",
        "description": "Write a SQL query over `employees` returning `name`, `salary`, and a calculated column `total_comp` equal to `ROUND(salary * 1.10, 0)`, sorted by `total_comp DESC, emp_id ASC`.",
        "constraints": "Return columns: name, salary, total_comp.",
        "examples": [{"input": "Aarav salary 180000", "output": "total_comp = 198000", "explanation": "Multiplies salary by 1.10 and rounds."}],
        "schema_sql": SQL_SCHEMA_COMMON,
        "sample_tables": [COMMON_PREVIEW_TABLES[0]],
        "expected_sql": "SELECT name, salary, ROUND(salary * 1.10, 0) AS total_comp FROM employees ORDER BY total_comp DESC, emp_id ASC;",
        "order_sensitive": True,
        "starter_code": {"sql": ""}
    },
    {
        "id": "sql_groupby_2",
        "title": "Customer Order Frequency & Spend Summary",
        "track": "SQL",
        "topic": "GROUP BY",
        "difficulty": "Hard",
        "description": "Group `orders` by `customer_name` to compute `total_orders` (`COUNT(*)`) and `total_spend` (`SUM(amount)`), returning customers with `total_orders >= 2`, ordered by `total_spend DESC`.",
        "constraints": "Return columns: customer_name, total_orders, total_spend.",
        "examples": [{"input": "Acme Corp & Beta Tech have 2 orders each", "output": "Acme Corp (9800), Beta Tech (9600)", "explanation": "Filters groups with HAVING COUNT(*) >= 2."}],
        "schema_sql": SQL_SCHEMA_COMMON,
        "sample_tables": [COMMON_PREVIEW_TABLES[2]],
        "expected_sql": "SELECT customer_name, COUNT(*) AS total_orders, SUM(amount) AS total_spend FROM orders GROUP BY customer_name HAVING COUNT(*) >= 2 ORDER BY total_spend DESC;",
        "order_sensitive": True,
        "starter_code": {"sql": ""}
    },
    {
        "id": "sql_agg_2",
        "title": "Company-Wide Payroll Summary Metrics",
        "track": "SQL",
        "topic": "Aggregate Functions",
        "difficulty": "Easy",
        "description": "Compute overall `total_employees` (`COUNT(*)`), `total_payroll` (`SUM(salary)`), `min_salary` (`MIN(salary)`), and `max_salary` (`MAX(salary)`) across all rows in `employees`.",
        "constraints": "Return single summary row with 4 columns.",
        "examples": [{"input": "7 employees", "output": "total_employees=7, total_payroll=965000, min=95000, max=180000", "explanation": "Table-wide aggregate functions."}],
        "schema_sql": SQL_SCHEMA_COMMON,
        "sample_tables": [COMMON_PREVIEW_TABLES[0]],
        "expected_sql": "SELECT COUNT(*) AS total_employees, SUM(salary) AS total_payroll, MIN(salary) AS min_salary, MAX(salary) AS max_salary FROM employees;",
        "order_sensitive": False,
        "starter_code": {"sql": ""}
    },
    {
        "id": "sql_window_2",
        "title": "Highest Paid Employee Per Department (Window Function)",
        "track": "SQL",
        "topic": "Window Functions",
        "difficulty": "Hard",
        "description": "Using `ROW_NUMBER()` in a subquery/CTE partitioned by `dept_id` ordered by `salary DESC`, return `dept_id`, `name`, `role`, and `salary` of ONLY the top earner in each department, ordered by `dept_id ASC`.",
        "constraints": "Return columns: dept_id, name, role, salary.",
        "examples": [{"input": "departments 10, 20, 30", "output": "Aarav (10), Sneha (20), Meera (30)", "explanation": "Filters rn = 1 after ROW_NUMBER()."}],
        "schema_sql": SQL_SCHEMA_COMMON,
        "sample_tables": [COMMON_PREVIEW_TABLES[0]],
        "expected_sql": "WITH ranked AS (SELECT dept_id, name, role, salary, ROW_NUMBER() OVER (PARTITION BY dept_id ORDER BY salary DESC) AS rn FROM employees) SELECT dept_id, name, role, salary FROM ranked WHERE rn = 1 ORDER BY dept_id ASC;",
        "order_sensitive": True,
        "starter_code": {"sql": ""}
    },
    {
        "id": "sql_advanced_2",
        "title": "Compensation Band Classification & Headcount",
        "track": "SQL",
        "topic": "Advanced SQL",
        "difficulty": "Hard",
        "description": "Use a `CASE` expression on `employees` to classify salaries into `'Executive'` (`>= 150000`), `'Senior'` (`120000..149999`), or `'Associate'` (`< 120000`) aliased as `band`, and return `band` and `emp_count` (`COUNT(*)`), sorted by `emp_count DESC, band ASC`.",
        "constraints": "Return columns: band, emp_count.",
        "examples": [{"input": "employees", "output": "Executive (3), Associate (2), Senior (2)", "explanation": "Groups by computed CASE band."}],
        "schema_sql": SQL_SCHEMA_COMMON,
        "sample_tables": [COMMON_PREVIEW_TABLES[0]],
        "expected_sql": "SELECT CASE WHEN salary >= 150000 THEN 'Executive' WHEN salary >= 120000 THEN 'Senior' ELSE 'Associate' END AS band, COUNT(*) AS emp_count FROM employees GROUP BY band ORDER BY emp_count DESC, band ASC;",
        "order_sensitive": True,
        "starter_code": {"sql": ""}
    },
    # --- Number-Based Problems (Problem Solving) ---
    {
        "id": "ps_num_1",
        "title": "Armstrong Number & Digit Sum Check",
        "track": "Problem Solving",
        "topic": "Number-Based Problems",
        "difficulty": "Easy",
        "description": "Given a non-negative integer `n`, print `true` if it is an Armstrong (narcissistic) number (sum of its digits each raised to the power of total digits equals `n`), otherwise print `false`.",
        "constraints": "0 <= n <= 10^9",
        "examples": [
            {"input": "153", "output": "true", "explanation": "1^3 + 5^3 + 3^3 = 1 + 125 + 27 = 153."},
            {"input": "123", "output": "false", "explanation": "1^3 + 2^3 + 3^3 = 36 != 123."}
        ],
        "test_cases": [
            {"input": "153", "expected_output": "true", "is_sample": True},
            {"input": "123", "expected_output": "false", "is_sample": True},
            {"input": "9474", "expected_output": "true", "is_sample": False},
            {"input": "0", "expected_output": "true", "is_sample": False}
        ],
        "starter_code": _cpp_c_java_py(
            """s = input().strip()
k = len(s)
total = sum(int(d) ** k for d in s)
print("true" if total == int(s) else "false")""",
            """import java.util.*;
public class Main {
    public static void main(String[] args) {
        String s = new Scanner(System.in).next().trim();
        int k = s.length();
        long sum = 0;
        for (char c : s.toCharArray()) {
            long p = 1; int d = c - '0';
            for (int i = 0; i < k; i++) p *= d;
            sum += p;
        }
        System.out.println(sum == Long.parseLong(s) ? "true" : "false");
    }
}""",
            """#include <stdio.h>
#include <string.h>
int main() {
    char s[32]; scanf("%30s", s);
    int k = strlen(s); long long sum = 0, orig = 0;
    for (int i = 0; i < k; i++) {
        int d = s[i] - '0'; orig = orig * 10 + d;
        long long p = 1; for (int j = 0; j < k; j++) p *= d;
        sum += p;
    }
    printf("%s\\n", sum == orig ? "true" : "false");
    return 0;
}""",
            """#include <iostream>
#include <string>
using namespace std;
int main() {
    string s; cin >> s;
    int k = s.size(); long long sum = 0;
    for (char c : s) { long long p = 1; for (int j = 0; j < k; j++) p *= (c - '0'); sum += p; }
    cout << (sum == stoll(s) ? "true" : "false") << endl;
    return 0;
}"""
        )
    },
    {
        "id": "ps_num_2",
        "title": "Happy Number Cycle Detection",
        "track": "Problem Solving",
        "topic": "Number-Based Problems",
        "difficulty": "Medium",
        "description": "Starting with positive integer `n`, repeatedly replace the number by the sum of squares of its digits until it reaches `1` (print `true`) or enters an endless cycle not including 1 (print `false`).",
        "constraints": "1 <= n <= 2^31 - 1",
        "examples": [
            {"input": "19", "output": "true", "explanation": "1^2+9^2=82 -> 68 -> 100 -> 1."},
            {"input": "2", "output": "false", "explanation": "Enters cycle 4 -> 16 -> 37 -> 58 -> 89 -> 145 -> 42 -> 20 -> 4."}
        ],
        "test_cases": [
            {"input": "19", "expected_output": "true", "is_sample": True},
            {"input": "2", "expected_output": "false", "is_sample": True},
            {"input": "1", "expected_output": "true", "is_sample": False},
            {"input": "7", "expected_output": "true", "is_sample": False}
        ],
        "starter_code": _cpp_c_java_py(
            """n = int(input())
seen = set()
while n != 1 and n not in seen:
    seen.add(n)
    n = sum(int(d) ** 2 for d in str(n))
print("true" if n == 1 else "false")""",
            """import java.util.*;
public class Main {
    static int nextNum(int n) { int s = 0; while (n > 0) { int d = n % 10; s += d * d; n /= 10; } return s; }
    public static void main(String[] args) {
        int n = new Scanner(System.in).nextInt();
        Set<Integer> seen = new HashSet<>();
        while (n != 1 && !seen.contains(n)) { seen.add(n); n = nextNum(n); }
        System.out.println(n == 1 ? "true" : "false");
    }
}""",
            """#include <stdio.h>
int nxt(int n) { int s = 0; while (n > 0) { int d = n % 10; s += d * d; n /= 10; } return s; }
int main() {
    int n; scanf("%d", &n);
    int slow = n, fast = nxt(n);
    while (fast != 1 && slow != fast) { slow = nxt(slow); fast = nxt(nxt(fast)); }
    printf("%s\\n", fast == 1 ? "true" : "false");
    return 0;
}""",
            """#include <iostream>
using namespace std;
int nxt(int n) { int s = 0; while (n > 0) { int d = n % 10; s += d * d; n /= 10; } return s; }
int main() {
    int n; cin >> n;
    int slow = n, fast = nxt(n);
    while (fast != 1 && slow != fast) { slow = nxt(slow); fast = nxt(nxt(fast)); }
    cout << (fast == 1 ? "true" : "false") << endl;
    return 0;
}"""
        )
    },
    # --- SQL Constraints Problems ---
    {
        "id": "sql_constraints_1",
        "title": "Audit NOT NULL & Foreign Key Hierarchy Compliance",
        "track": "SQL",
        "topic": "Constraints",
        "difficulty": "Easy",
        "description": "In `employees`, top-level directors have `manager_id IS NULL`. Write a SQL query returning `emp_id`, `name`, `role`, and `dept_id` for all employees satisfying the NOT NULL manager constraint (`manager_id IS NOT NULL`), sorted by `emp_id ASC`.",
        "constraints": "Return columns: emp_id, name, role, dept_id.",
        "examples": [{"input": "employees", "output": "Diya, Kabir, Rohan, Vikram", "explanation": "Excludes top managers whose manager_id is NULL."}],
        "schema_sql": SQL_SCHEMA_COMMON,
        "sample_tables": [COMMON_PREVIEW_TABLES[0]],
        "expected_sql": "SELECT emp_id, name, role, dept_id FROM employees WHERE manager_id IS NOT NULL ORDER BY emp_id ASC;",
        "order_sensitive": True,
        "starter_code": {"sql": ""}
    },
    {
        "id": "sql_constraints_2",
        "title": "Detect CHECK & UNIQUE Constraint Violations in Staging Table",
        "track": "SQL",
        "topic": "Constraints",
        "difficulty": "Medium",
        "description": "A staging table `applicant_staging` enforces domain rules: `cgpa` must be between `0.0` and `10.0` AND `email` must be `NOT NULL`. Write a SQL query selecting `applicant_id`, `full_name`, `email`, and `cgpa` for all INVALID rows that violate either rule, sorted by `applicant_id ASC`.",
        "constraints": "Return columns: applicant_id, full_name, email, cgpa.",
        "examples": [{"input": "applicant_staging", "output": "Row 2 (cgpa 10.5), Row 4 (NULL email), Row 5 (cgpa -1.2)", "explanation": "Identifies rows failing CHECK or NOT NULL rules."}],
        "schema_sql": """
CREATE TABLE applicant_staging (
    applicant_id INTEGER PRIMARY KEY,
    full_name TEXT NOT NULL,
    email TEXT,
    cgpa REAL NOT NULL
);
INSERT INTO applicant_staging VALUES
(1, 'Aarav', 'aarav@edu.in', 8.9),
(2, 'Riya', 'riya@edu.in', 10.5),
(3, 'Kabir', 'kabir@edu.in', 7.8),
(4, 'Meera', NULL, 8.4),
(5, 'Dev', 'dev@edu.in', -1.2);
""",
        "sample_tables": [{
            "table_name": "applicant_staging",
            "columns": ["applicant_id", "full_name", "email", "cgpa"],
            "rows": [
                [1, "Aarav", "aarav@edu.in", 8.9],
                [2, "Riya", "riya@edu.in", 10.5],
                [3, "Kabir", "kabir@edu.in", 7.8],
                [4, "Meera", None, 8.4],
                [5, "Dev", "dev@edu.in", -1.2],
            ]
        }],
        "expected_sql": "SELECT applicant_id, full_name, email, cgpa FROM applicant_staging WHERE email IS NULL OR cgpa < 0.0 OR cgpa > 10.0 ORDER BY applicant_id ASC;",
        "order_sensitive": True,
        "starter_code": {"sql": ""}
    },
]

