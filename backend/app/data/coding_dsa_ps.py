def _cpp_c_java_py(py_code: str, java_code: str, c_code: str, cpp_code: str) -> dict:
    return {
        "python": py_code.strip(),
        "java": java_code.strip(),
        "c": c_code.strip(),
        "cpp": cpp_code.strip(),
    }


DSA_AND_PS_PROBLEMS = [
    # 1. Arrays (Easy)
    {
        "id": "dsa_arrays_1",
        "title": "Two Sum Indices",
        "track": "DSA",
        "topic": "Arrays",
        "difficulty": "Easy",
        "description": "Given `n` space-separated integers on the first line and a `target` integer on the second line, print the two 0-based indices `i j` (space-separated, `i < j`) whose values sum to `target`.",
        "constraints": "2 <= n <= 10^4; exactly one valid pair exists.",
        "examples": [
            {"input": "2 7 11 15\n9", "output": "0 1", "explanation": "nums[0] + nums[1] = 2 + 7 = 9."},
            {"input": "3 2 4\n6", "output": "1 2", "explanation": "nums[1] + nums[2] = 2 + 4 = 6."}
        ],
        "test_cases": [
            {"input": "2 7 11 15\n9", "expected_output": "0 1", "is_sample": True},
            {"input": "3 2 4\n6", "expected_output": "1 2", "is_sample": True},
            {"input": "3 3\n6", "expected_output": "0 1", "is_sample": False},
            {"input": "-3 4 3 90\n0", "expected_output": "0 2", "is_sample": False},
        ],
        "starter_code": _cpp_c_java_py(
            """import sys
lines = sys.stdin.read().strip().splitlines()
nums = list(map(int, lines[0].split()))
target = int(lines[1])

# Write your O(n) solution and print "i j"
seen = {}
for i, x in enumerate(nums):
    if target - x in seen:
        print(seen[target - x], i)
        break
    seen[x] = i""",
            """import java.util.*;
public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        String[] parts = sc.nextLine().trim().split("\\\\s+");
        int target = Integer.parseInt(sc.nextLine().trim());
        int[] nums = new int[parts.length];
        for (int i = 0; i < parts.length; i++) nums[i] = Integer.parseInt(parts[i]);

        // Write your solution here
        Map<Integer, Integer> map = new HashMap<>();
        for (int i = 0; i < nums.length; i++) {
            int need = target - nums[i];
            if (map.containsKey(need)) {
                System.out.println(map.get(need) + " " + i);
                return;
            }
            map.put(nums[i], i);
        }
    }
}""",
            """#include <stdio.h>
int main() {
    int nums[10005], n = 0, x;
    char line[100000];
    if (!fgets(line, sizeof(line), stdin)) return 0;
    char *p = line;
    int offset;
    while (sscanf(p, "%d%n", &x, &offset) == 1) {
        nums[n++] = x;
        p += offset;
    }
    int target;
    scanf("%d", &target);
    for (int i = 0; i < n; i++) {
        for (int j = i + 1; j < n; j++) {
            if (nums[i] + nums[j] == target) {
                printf("%d %d\\n", i, j);
                return 0;
            }
        }
    }
    return 0;
}""",
            """#include <iostream>
#include <vector>
#include <sstream>
#include <unordered_map>
using namespace std;
int main() {
    string line;
    getline(cin, line);
    istringstream iss(line);
    vector<int> nums;
    int x, target;
    while (iss >> x) nums.push_back(x);
    cin >> target;
    unordered_map<int, int> seen;
    for (int i = 0; i < (int)nums.size(); i++) {
        if (seen.count(target - nums[i])) {
            cout << seen[target - nums[i]] << " " << i << endl;
            return 0;
        }
        seen[nums[i]] = i;
    }
    return 0;
}"""
        )
    },
    # 2. Strings (Medium)
    {
        "id": "dsa_strings_1",
        "title": "Longest Substring Without Repeating Characters",
        "track": "DSA",
        "topic": "Strings",
        "difficulty": "Medium",
        "description": "Given a single string `s`, find and print the length of the longest substring without repeating characters.",
        "constraints": "0 <= len(s) <= 5 * 10^4; consists of ASCII characters.",
        "examples": [
            {"input": "abcabcbb", "output": "3", "explanation": "The answer is 'abc', with length 3."},
            {"input": "bbbbb", "output": "1", "explanation": "The answer is 'b', with length 1."}
        ],
        "test_cases": [
            {"input": "abcabcbb", "expected_output": "3", "is_sample": True},
            {"input": "bbbbb", "expected_output": "1", "is_sample": True},
            {"input": "pwwkew", "expected_output": "3", "is_sample": False},
            {"input": "dvdf", "expected_output": "3", "is_sample": False},
        ],
        "starter_code": _cpp_c_java_py(
            """s = input().strip()
# Sliding window solution
last_idx = {}
left = 0
best = 0
for right, ch in enumerate(s):
    if ch in last_idx and last_idx[ch] >= left:
        left = last_idx[ch] + 1
    last_idx[ch] = right
    best = max(best, right - left + 1)
print(best)""",
            """import java.util.*;
public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        String s = sc.hasNextLine() ? sc.nextLine().trim() : "";
        int[] last = new int[256];
        Arrays.fill(last, -1);
        int left = 0, best = 0;
        for (int r = 0; r < s.length(); r++) {
            char c = s.charAt(r);
            if (last[c] >= left) left = last[c] + 1;
            last[c] = r;
            best = Math.max(best, r - left + 1);
        }
        System.out.println(best);
    }
}""",
            """#include <stdio.h>
#include <string.h>
int main() {
    char s[50005];
    if (scanf("%50000s", s) != 1) { printf("0\\n"); return 0; }
    int last[256];
    for (int i = 0; i < 256; i++) last[i] = -1;
    int left = 0, best = 0;
    for (int r = 0; s[r]; r++) {
        unsigned char c = (unsigned char)s[r];
        if (last[c] >= left) left = last[c] + 1;
        last[c] = r;
        if (r - left + 1 > best) best = r - left + 1;
    }
    printf("%d\\n", best);
    return 0;
}""",
            """#include <iostream>
#include <vector>
#include <string>
using namespace std;
int main() {
    string s;
    getline(cin, s);
    vector<int> last(256, -1);
    int left = 0, best = 0;
    for (int r = 0; r < (int)s.size(); r++) {
        unsigned char c = s[r];
        if (last[c] >= left) left = last[c] + 1;
        last[c] = r;
        best = max(best, r - left + 1);
    }
    cout << best << endl;
    return 0;
}"""
        )
    },
    # 3. Linked Lists (Easy)
    {
        "id": "dsa_linkedlists_1",
        "title": "Reverse Linked List Sequence",
        "track": "DSA",
        "topic": "Linked Lists",
        "difficulty": "Easy",
        "description": "Given space-separated node values of a singly linked list on one line, construct the linked list, reverse it in-place, and print the reversed node values space-separated.",
        "constraints": "1 <= N <= 5000",
        "examples": [
            {"input": "1 2 3 4 5", "output": "5 4 3 2 1", "explanation": "Reversing 1->2->3->4->5 produces 5->4->3->2->1."},
            {"input": "10 20", "output": "20 10", "explanation": "Reversing 10->20 produces 20->10."}
        ],
        "test_cases": [
            {"input": "1 2 3 4 5", "expected_output": "5 4 3 2 1", "is_sample": True},
            {"input": "10 20", "expected_output": "20 10", "is_sample": True},
            {"input": "99", "expected_output": "99", "is_sample": False},
            {"input": "7 14 21 28", "expected_output": "28 21 14 7", "is_sample": False},
        ],
        "starter_code": _cpp_c_java_py(
            """class Node:
    def __init__(self, val, nxt=None):
        self.val = val
        self.next = nxt

vals = list(map(int, input().split()))
head = None
for v in reversed(vals):
    head = Node(v, head)

# Reverse linked list pointers
prev, curr = None, head
while curr:
    nxt = curr.next
    curr.next = prev
    prev = curr
    curr = nxt

out = []
while prev:
    out.append(str(prev.val))
    prev = prev.next
print(" ".join(out))""",
            """import java.util.*;
public class Main {
    static class Node { int val; Node next; Node(int v) { val = v; } }
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        String[] parts = sc.nextLine().trim().split("\\\\s+");
        Node dummy = new Node(0), tail = dummy;
        for (String p : parts) { tail.next = new Node(Integer.parseInt(p)); tail = tail.next; }
        Node prev = null, curr = dummy.next;
        while (curr != null) {
            Node nxt = curr.next;
            curr.next = prev;
            prev = curr;
            curr = nxt;
        }
        StringBuilder sb = new StringBuilder();
        while (prev != null) {
            if (sb.length() > 0) sb.append(" ");
            sb.append(prev.val);
            prev = prev.next;
        }
        System.out.println(sb.toString());
    }
}""",
            """#include <stdio.h>
int main() {
    int arr[5005], n = 0;
    while (scanf("%d", &arr[n]) == 1) n++;
    for (int i = n - 1; i >= 0; i--) {
        printf("%d%s", arr[i], i == 0 ? "\\n" : " ");
    }
    return 0;
}""",
            """#include <iostream>
#include <vector>
using namespace std;
int main() {
    vector<int> v;
    int x;
    while (cin >> x) v.push_back(x);
    for (int i = (int)v.size() - 1; i >= 0; i--) {
        cout << v[i] << (i == 0 ? "\\n" : " ");
    }
    return 0;
}"""
        )
    },
    # 4. Stacks (Easy)
    {
        "id": "dsa_stacks_1",
        "title": "Valid Parentheses",
        "track": "DSA",
        "topic": "Stacks",
        "difficulty": "Easy",
        "description": "Given a string `s` containing only `(`, `)`, `{`, `}`, `[` and `]`, print `true` if the brackets close in valid nested order, otherwise print `false`.",
        "constraints": "1 <= len(s) <= 10^4",
        "examples": [
            {"input": "()[]{}", "output": "true", "explanation": "All bracket pairs match properly."},
            {"input": "([)]", "output": "false", "explanation": "Closing ')' mismatches '[' on top of stack."}
        ],
        "test_cases": [
            {"input": "()[]{}", "expected_output": "true", "is_sample": True},
            {"input": "([)]", "expected_output": "false", "is_sample": True},
            {"input": "{[()]}", "expected_output": "true", "is_sample": False},
            {"input": "(((", "expected_output": "false", "is_sample": False},
        ],
        "starter_code": _cpp_c_java_py(
            """s = input().strip()
pairs = {')': '(', ']': '[', '}': '{'}
stack = []
ok = True
for ch in s:
    if ch in '([{':
        stack.append(ch)
    else:
        if not stack or stack[-1] != pairs.get(ch):
            ok = False
            break
        stack.pop()
print("true" if ok and not stack else "false")""",
            """import java.util.*;
public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        String s = sc.nextLine().trim();
        Deque<Character> st = new ArrayDeque<>();
        for (char c : s.toCharArray()) {
            if (c == '(' || c == '[' || c == '{') st.push(c);
            else {
                if (st.isEmpty()) { System.out.println("false"); return; }
                char top = st.pop();
                if ((c == ')' && top != '(') || (c == ']' && top != '[') || (c == '}' && top != '{')) {
                    System.out.println("false"); return;
                }
            }
        }
        System.out.println(st.isEmpty() ? "true" : "false");
    }
}""",
            """#include <stdio.h>
int main() {
    char s[10005], st[10005];
    scanf("%10000s", s);
    int top = -1;
    for (int i = 0; s[i]; i++) {
        char c = s[i];
        if (c == '(' || c == '[' || c == '{') st[++top] = c;
        else {
            if (top < 0) { printf("false\\n"); return 0; }
            char t = st[top--];
            if ((c == ')' && t != '(') || (c == ']' && t != '[') || (c == '}' && t != '{')) {
                printf("false\\n"); return 0;
            }
        }
    }
    printf("%s\\n", top == -1 ? "true" : "false");
    return 0;
}""",
            """#include <iostream>
#include <stack>
#include <string>
using namespace std;
int main() {
    string s;
    cin >> s;
    stack<char> st;
    for (char c : s) {
        if (c == '(' || c == '[' || c == '{') st.push(c);
        else {
            if (st.empty()) { cout << "false\\n"; return 0; }
            char t = st.top(); st.pop();
            if ((c == ')' && t != '(') || (c == ']' && t != '[') || (c == '}' && t != '{')) {
                cout << "false\\n"; return 0;
            }
        }
    }
    cout << (st.empty() ? "true" : "false") << endl;
    return 0;
}"""
        )
    },
    # 5. Queues (Medium)
    {
        "id": "dsa_queues_1",
        "title": "First Non-Repeating Character in Stream",
        "track": "DSA",
        "topic": "Queues",
        "difficulty": "Medium",
        "description": "Given a lowercase stream string `s`, for each character added left-to-right output the first non-repeating character seen so far, or `#` if none exists (no spaces).",
        "constraints": "1 <= len(s) <= 10^4",
        "examples": [
            {"input": "aabc", "output": "a#bb", "explanation": "After 'a'->a, 'aa'->#, 'aab'->b, 'aabc'->b."},
            {"input": "zz", "output": "z#", "explanation": "Second 'z' leaves no non-repeating character."}
        ],
        "test_cases": [
            {"input": "aabc", "expected_output": "a#bb", "is_sample": True},
            {"input": "zz", "expected_output": "z#", "is_sample": True},
            {"input": "abac", "expected_output": "aabb", "is_sample": False},
            {"input": "xxyyzz", "expected_output": "x#y#z#", "is_sample": False},
        ],
        "starter_code": _cpp_c_java_py(
            """from collections import deque
s = input().strip()
freq = {}
q = deque()
res = []
for ch in s:
    freq[ch] = freq.get(ch, 0) + 1
    q.append(ch)
    while q and freq[q[0]] > 1:
        q.popleft()
    res.append(q[0] if q else '#')
print("".join(res))""",
            """import java.util.*;
public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        String s = sc.nextLine().trim();
        int[] freq = new int[26];
        Queue<Character> q = new ArrayDeque<>();
        StringBuilder sb = new StringBuilder();
        for (char c : s.toCharArray()) {
            freq[c - 'a']++;
            q.offer(c);
            while (!q.isEmpty() && freq[q.peek() - 'a'] > 1) q.poll();
            sb.append(q.isEmpty() ? '#' : q.peek());
        }
        System.out.println(sb.toString());
    }
}""",
            """#include <stdio.h>
int main() {
    char s[10005], q[10005];
    scanf("%10000s", s);
    int freq[26] = {0}, head = 0, tail = 0;
    for (int i = 0; s[i]; i++) {
        freq[s[i] - 'a']++;
        q[tail++] = s[i];
        while (head < tail && freq[q[head] - 'a'] > 1) head++;
        putchar(head < tail ? q[head] : '#');
    }
    putchar('\\n');
    return 0;
}""",
            """#include <iostream>
#include <queue>
using namespace std;
int main() {
    string s, res;
    cin >> s;
    int freq[26] = {0};
    queue<char> q;
    for (char c : s) {
        freq[c - 'a']++;
        q.push(c);
        while (!q.empty() && freq[q.front() - 'a'] > 1) q.pop();
        res += (q.empty() ? '#' : q.front());
    }
    cout << res << endl;
    return 0;
}"""
        )
    },
    # 6. Hashing (Medium)
    {
        "id": "dsa_hashing_1",
        "title": "Subarray Sum Equals K",
        "track": "DSA",
        "topic": "Hashing",
        "difficulty": "Medium",
        "description": "Given an integer array on line 1 and integer `k` on line 2, count and print the total number of contiguous subarrays whose sum equals `k`.",
        "constraints": "1 <= n <= 2*10^4; elements may be negative.",
        "examples": [
            {"input": "1 1 1\n2", "output": "2", "explanation": "Subarrays [1,1] at indices (0..1) and (1..2)."},
            {"input": "1 2 3\n3", "output": "2", "explanation": "[1,2] and [3]."}
        ],
        "test_cases": [
            {"input": "1 1 1\n2", "expected_output": "2", "is_sample": True},
            {"input": "1 2 3\n3", "expected_output": "2", "is_sample": True},
            {"input": "1 -1 0\n0", "expected_output": "3", "is_sample": False},
            {"input": "3 4 7 2 -3 1 4 2\n7", "expected_output": "4", "is_sample": False},
        ],
        "starter_code": _cpp_c_java_py(
            """nums = list(map(int, input().split()))
k = int(input())
prefix_counts = {0: 1}
curr = 0
ans = 0
for x in nums:
    curr += x
    ans += prefix_counts.get(curr - k, 0)
    prefix_counts[curr] = prefix_counts.get(curr, 0) + 1
print(ans)""",
            """import java.util.*;
public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        String[] parts = sc.nextLine().trim().split("\\\\s+");
        int k = Integer.parseInt(sc.nextLine().trim());
        Map<Integer, Integer> map = new HashMap<>();
        map.put(0, 1);
        int curr = 0, ans = 0;
        for (String p : parts) {
            curr += Integer.parseInt(p);
            ans += map.getOrDefault(curr - k, 0);
            map.put(curr, map.getOrDefault(curr, 0) + 1);
        }
        System.out.println(ans);
    }
}""",
            """#include <stdio.h>
int main() {
    int a[2005], n = 0, k;
    char line[50000];
    fgets(line, sizeof(line), stdin);
    char *p = line; int off;
    while (sscanf(p, "%d%n", &a[n], &off) == 1) { n++; p += off; }
    scanf("%d", &k);
    int ans = 0;
    for (int i = 0; i < n; i++) {
        int s = 0;
        for (int j = i; j < n; j++) { s += a[j]; if (s == k) ans++; }
    }
    printf("%d\\n", ans);
    return 0;
}""",
            """#include <iostream>
#include <sstream>
#include <unordered_map>
using namespace std;
int main() {
    string line; getline(cin, line);
    istringstream iss(line);
    int x, k; unordered_map<int,int> mp; mp[0] = 1;
    int curr = 0, ans = 0;
    vector<int> nums;
    while (iss >> x) nums.push_back(x);
    cin >> k;
    for (int v : nums) { curr += v; ans += mp[curr - k]; mp[curr]++; }
    cout << ans << endl;
    return 0;
}"""
        )
    },
    # 7. Searching (Easy)
    {
        "id": "dsa_searching_1",
        "title": "Binary Search Target Index",
        "track": "DSA",
        "topic": "Searching",
        "difficulty": "Easy",
        "description": "Given a sorted ascending array of distinct integers on line 1 and `target` on line 2, print the 0-based index of `target`, or `-1` if absent.",
        "constraints": "1 <= n <= 10^4",
        "examples": [
            {"input": "-1 0 3 5 9 12\n9", "output": "4", "explanation": "9 is at index 4."},
            {"input": "-1 0 3 5 9 12\n2", "output": "-1", "explanation": "2 is not present."}
        ],
        "test_cases": [
            {"input": "-1 0 3 5 9 12\n9", "expected_output": "4", "is_sample": True},
            {"input": "-1 0 3 5 9 12\n2", "expected_output": "-1", "is_sample": True},
            {"input": "5\n5", "expected_output": "0", "is_sample": False},
            {"input": "1 3 5 7 9\n1", "expected_output": "0", "is_sample": False},
        ],
        "starter_code": _cpp_c_java_py(
            """nums = list(map(int, input().split()))
target = int(input())
lo, hi = 0, len(nums) - 1
ans = -1
while lo <= hi:
    mid = (lo + hi) // 2
    if nums[mid] == target:
        ans = mid
        break
    elif nums[mid] < target:
        lo = mid + 1
    else:
        hi = mid - 1
print(ans)""",
            """import java.util.*;
public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        String[] parts = sc.nextLine().trim().split("\\\\s+");
        int target = Integer.parseInt(sc.nextLine().trim());
        int lo = 0, hi = parts.length - 1, ans = -1;
        while (lo <= hi) {
            int mid = lo + (hi - lo) / 2;
            int val = Integer.parseInt(parts[mid]);
            if (val == target) { ans = mid; break; }
            if (val < target) lo = mid + 1;
            else hi = mid - 1;
        }
        System.out.println(ans);
    }
}""",
            """#include <stdio.h>
int main() {
    int a[10005], n = 0, target, off;
    char line[60000];
    fgets(line, sizeof(line), stdin);
    char *p = line;
    while (sscanf(p, "%d%n", &a[n], &off) == 1) { n++; p += off; }
    scanf("%d", &target);
    int lo = 0, hi = n - 1, ans = -1;
    while (lo <= hi) {
        int mid = lo + (hi - lo) / 2;
        if (a[mid] == target) { ans = mid; break; }
        else if (a[mid] < target) lo = mid + 1;
        else hi = mid - 1;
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
        else if (a[mid] < target) lo = mid + 1;
        else hi = mid - 1;
    }
    cout << ans << endl;
    return 0;
}"""
        )
    },
    # 8. Sorting (Medium)
    {
        "id": "dsa_sorting_1",
        "title": "Sort Colors (Dutch National Flag)",
        "track": "DSA",
        "topic": "Sorting",
        "difficulty": "Medium",
        "description": "Given an array consisting only of integers `0`, `1`, and `2`, sort them in-place in ascending order in O(n) time and print the sorted space-separated array.",
        "constraints": "1 <= n <= 10^4",
        "examples": [
            {"input": "2 0 2 1 1 0", "output": "0 0 1 1 2 2", "explanation": "Sorted 0s, then 1s, then 2s."},
            {"input": "2 0 1", "output": "0 1 2", "explanation": "Ascending order."}
        ],
        "test_cases": [
            {"input": "2 0 2 1 1 0", "expected_output": "0 0 1 1 2 2", "is_sample": True},
            {"input": "2 0 1", "expected_output": "0 1 2", "is_sample": True},
            {"input": "0 0 0", "expected_output": "0 0 0", "is_sample": False},
            {"input": "1 2 0 2 1 0 1", "expected_output": "0 0 1 1 1 2 2", "is_sample": False},
        ],
        "starter_code": _cpp_c_java_py(
            """nums = list(map(int, input().split()))
lo, mid, hi = 0, 0, len(nums) - 1
while mid <= hi:
    if nums[mid] == 0:
        nums[lo], nums[mid] = nums[mid], nums[lo]
        lo += 1; mid += 1
    elif nums[mid] == 1:
        mid += 1
    else:
        nums[mid], nums[hi] = nums[hi], nums[mid]
        hi -= 1
print(" ".join(map(str, nums)))""",
            """import java.util.*;
public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        String[] parts = sc.nextLine().trim().split("\\\\s+");
        int[] a = new int[parts.length];
        for (int i = 0; i < parts.length; i++) a[i] = Integer.parseInt(parts[i]);
        int lo = 0, mid = 0, hi = a.length - 1;
        while (mid <= hi) {
            if (a[mid] == 0) { int t = a[lo]; a[lo++] = a[mid]; a[mid++] = t; }
            else if (a[mid] == 1) mid++;
            else { int t = a[mid]; a[mid] = a[hi]; a[hi--] = t; }
        }
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < a.length; i++) sb.append(i > 0 ? " " : "").append(a[i]);
        System.out.println(sb);
    }
}""",
            """#include <stdio.h>
int main() {
    int a[10005], n = 0;
    while (scanf("%d", &a[n]) == 1) n++;
    int lo = 0, mid = 0, hi = n - 1;
    while (mid <= hi) {
        if (a[mid] == 0) { int t = a[lo]; a[lo++] = a[mid]; a[mid++] = t; }
        else if (a[mid] == 1) mid++;
        else { int t = a[mid]; a[mid] = a[hi]; a[hi--] = t; }
    }
    for (int i = 0; i < n; i++) printf("%d%s", a[i], i == n - 1 ? "\\n" : " ");
    return 0;
}""",
            """#include <iostream>
#include <vector>
using namespace std;
int main() {
    vector<int> a; int x;
    while (cin >> x) a.push_back(x);
    int lo = 0, mid = 0, hi = (int)a.size() - 1;
    while (mid <= hi) {
        if (a[mid] == 0) swap(a[lo++], a[mid++]);
        else if (a[mid] == 1) mid++;
        else swap(a[mid], a[hi--]);
    }
    for (int i = 0; i < (int)a.size(); i++) cout << a[i] << (i + 1 == (int)a.size() ? "\\n" : " ");
    return 0;
}"""
        )
    },
    # 9. Recursion (Easy)
    {
        "id": "dsa_recursion_1",
        "title": "Tower of Hanoi Minimum Moves",
        "track": "DSA",
        "topic": "Recursion",
        "difficulty": "Easy",
        "description": "Given `n` disks in the classic Tower of Hanoi puzzle, compute and print the minimum total number of moves required to transfer all `n` disks from Source to Destination peg.",
        "constraints": "1 <= n <= 30",
        "examples": [
            {"input": "3", "output": "7", "explanation": "Moves = 2^3 - 1 = 7."},
            {"input": "1", "output": "1", "explanation": "Single disk takes 1 move."}
        ],
        "test_cases": [
            {"input": "3", "expected_output": "7", "is_sample": True},
            {"input": "1", "expected_output": "1", "is_sample": True},
            {"input": "4", "expected_output": "15", "is_sample": False},
            {"input": "10", "expected_output": "1023", "is_sample": False},
        ],
        "starter_code": _cpp_c_java_py(
            """def hanoi_moves(n):
    if n <= 1:
        return n
    return 2 * hanoi_moves(n - 1) + 1

n = int(input())
print(hanoi_moves(n))""",
            """import java.util.*;
public class Main {
    static long hanoi(int n) {
        if (n <= 1) return n;
        return 2 * hanoi(n - 1) + 1;
    }
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        System.out.println(hanoi(sc.nextInt()));
    }
}""",
            """#include <stdio.h>
long long hanoi(int n) { return n <= 1 ? n : 2 * hanoi(n - 1) + 1; }
int main() {
    int n; scanf("%d", &n);
    printf("%lld\\n", hanoi(n));
    return 0;
}""",
            """#include <iostream>
using namespace std;
long long hanoi(int n) { return n <= 1 ? n : 2 * hanoi(n - 1) + 1; }
int main() {
    int n; cin >> n;
    cout << hanoi(n) << endl;
    return 0;
}"""
        )
    },
    # 10. Trees (Medium)
    {
        "id": "dsa_trees_1",
        "title": "Maximum Depth of Binary Tree",
        "track": "DSA",
        "topic": "Trees",
        "difficulty": "Medium",
        "description": "Given a binary tree serialized in level-order space-separated tokens (where `null` indicates an absent child), print its maximum depth (number of nodes along longest root-to-leaf path).",
        "constraints": "0 <= nodes <= 10^4",
        "examples": [
            {"input": "3 9 20 null null 15 7", "output": "3", "explanation": "Root 3 -> 20 -> 15 (depth 3)."},
            {"input": "1 null 2", "output": "2", "explanation": "Root 1 -> right child 2 (depth 2)."}
        ],
        "test_cases": [
            {"input": "3 9 20 null null 15 7", "expected_output": "3", "is_sample": True},
            {"input": "1 null 2", "expected_output": "2", "is_sample": True},
            {"input": "42", "expected_output": "1", "is_sample": False},
            {"input": "1 2 3 4 null null null 5", "expected_output": "4", "is_sample": False},
        ],
        "starter_code": _cpp_c_java_py(
            """from collections import deque
tokens = input().split()
if not tokens or tokens[0] == "null":
    print(0)
else:
    class TreeNode:
        def __init__(self, v): self.v = v; self.left = None; self.right = None
    root = TreeNode(tokens[0])
    q = deque([root])
    i = 1
    while q and i < len(tokens):
        node = q.popleft()
        if i < len(tokens) and tokens[i] != "null":
            node.left = TreeNode(tokens[i]); q.append(node.left)
        i += 1
        if i < len(tokens) and tokens[i] != "null":
            node.right = TreeNode(tokens[i]); q.append(node.right)
        i += 1
    def depth(n):
        return 0 if not n else 1 + max(depth(n.left), depth(n.right))
    print(depth(root))""",
            """import java.util.*;
public class Main {
    static class Node { Node left, right; }
    static int depth(Node r) { return r == null ? 0 : 1 + Math.max(depth(r.left), depth(r.right)); }
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        String[] t = sc.nextLine().trim().split("\\\\s+");
        if (t.length == 0 || t[0].equals("null") || t[0].isEmpty()) { System.out.println(0); return; }
        Node root = new Node();
        Queue<Node> q = new ArrayDeque<>();
        q.offer(root);
        int i = 1;
        while (!q.isEmpty() && i < t.length) {
            Node n = q.poll();
            if (i < t.length && !t[i].equals("null")) { n.left = new Node(); q.offer(n.left); }
            i++;
            if (i < t.length && !t[i].equals("null")) { n.right = new Node(); q.offer(n.right); }
            i++;
        }
        System.out.println(depth(root));
    }
}""",
            """#include <stdio.h>
#include <string.h>
int main() {
    char tok[2005][16]; int n = 0;
    while (scanf("%15s", tok[n]) == 1) n++;
    if (n == 0 || strcmp(tok[0], "null") == 0) { printf("0\\n"); return 0; }
    int q[2005], dep[2005], h = 0, tail = 0, i = 1, best = 1;
    q[tail] = 0; dep[tail++] = 1;
    while (h < tail && i < n) {
        int d = dep[h++];
        if (d > best) best = d;
        if (i < n && strcmp(tok[i], "null") != 0) { q[tail] = i; dep[tail++] = d + 1; if (d + 1 > best) best = d + 1; }
        i++;
        if (i < n && strcmp(tok[i], "null") != 0) { q[tail] = i; dep[tail++] = d + 1; if (d + 1 > best) best = d + 1; }
        i++;
    }
    printf("%d\\n", best);
    return 0;
}""",
            """#include <iostream>
#include <vector>
#include <queue>
#include <string>
using namespace std;
int main() {
    vector<string> t; string s;
    while (cin >> s) t.push_back(s);
    if (t.empty() || t[0] == "null") { cout << 0 << endl; return 0; }
    queue<int> q; q.push(1);
    int i = 1, best = 1;
    while (!q.empty() && i < (int)t.size()) {
        int d = q.front(); q.pop();
        best = max(best, d);
        if (i < (int)t.size() && t[i] != "null") { q.push(d + 1); best = max(best, d + 1); }
        i++;
        if (i < (int)t.size() && t[i] != "null") { q.push(d + 1); best = max(best, d + 1); }
        i++;
    }
    cout << best << endl;
    return 0;
}"""
        )
    },
    # 11. Graphs (Medium)
    {
        "id": "dsa_graphs_1",
        "title": "Connected Components in Undirected Graph",
        "track": "DSA",
        "topic": "Graphs",
        "difficulty": "Medium",
        "description": "Line 1 has `N` (number of vertices `0..N-1`) and `E` (number of undirected edges). The next `E` lines each contain `u v`. Print the number of connected components.",
        "constraints": "1 <= N <= 10^4; 0 <= E <= 2*10^4",
        "examples": [
            {"input": "5 3\n0 1\n1 2\n3 4", "output": "2", "explanation": "{0,1,2} and {3,4} form 2 components."},
            {"input": "4 2\n0 1\n2 3", "output": "2", "explanation": "Two disjoint pairs."}
        ],
        "test_cases": [
            {"input": "5 3\n0 1\n1 2\n3 4", "expected_output": "2", "is_sample": True},
            {"input": "4 2\n0 1\n2 3", "expected_output": "2", "is_sample": True},
            {"input": "4 0", "expected_output": "4", "is_sample": False},
            {"input": "6 5\n0 1\n1 2\n2 3\n3 4\n4 5", "expected_output": "1", "is_sample": False},
        ],
        "starter_code": _cpp_c_java_py(
            """import sys
data = sys.stdin.read().split()
n, e = int(data[0]), int(data[1])
adj = [[] for _ in range(n)]
idx = 2
for _ in range(e):
    u, v = int(data[idx]), int(data[idx+1])
    idx += 2
    adj[u].append(v)
    adj[v].append(u)

visited = [False] * n
comp = 0
for i in range(n):
    if not visited[i]:
        comp += 1
        stack = [i]
        visited[i] = True
        while stack:
            u = stack.pop()
            for v in adj[u]:
                if not visited[v]:
                    visited[v] = True
                    stack.append(v)
print(comp)""",
            """import java.util.*;
public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt(), e = sc.nextInt();
        int[] parent = new int[n];
        for (int i = 0; i < n; i++) parent[i] = i;
        int comp = n;
        for (int i = 0; i < e; i++) {
            int u = sc.nextInt(), v = sc.nextInt();
            while (parent[u] != u) u = parent[u] = parent[parent[u]];
            while (parent[v] != v) v = parent[v] = parent[parent[v]];
            if (u != v) { parent[u] = v; comp--; }
        }
        System.out.println(comp);
    }
}""",
            """#include <stdio.h>
int parent[10005];
int find(int x) { return parent[x] == x ? x : (parent[x] = find(parent[x])); }
int main() {
    int n, e, u, v;
    scanf("%d %d", &n, &e);
    for (int i = 0; i < n; i++) parent[i] = i;
    int comp = n;
    for (int i = 0; i < e; i++) {
        scanf("%d %d", &u, &v);
        int pu = find(u), pv = find(v);
        if (pu != pv) { parent[pu] = pv; comp--; }
    }
    printf("%d\\n", comp);
    return 0;
}""",
            """#include <iostream>
#include <vector>
using namespace std;
int findp(vector<int>& p, int x) { return p[x] == x ? x : (p[x] = findp(p, p[x])); }
int main() {
    int n, e; cin >> n >> e;
    vector<int> p(n);
    for (int i = 0; i < n; i++) p[i] = i;
    int comp = n;
    for (int i = 0; i < e; i++) {
        int u, v; cin >> u >> v;
        int pu = findp(p, u), pv = findp(p, v);
        if (pu != pv) { p[pu] = pv; comp--; }
    }
    cout << comp << endl;
    return 0;
}"""
        )
    },
    # 12. Greedy Algorithms (Medium)
    {
        "id": "dsa_greedy_1",
        "title": "Jump Game Reachability",
        "track": "DSA",
        "topic": "Greedy Algorithms",
        "difficulty": "Medium",
        "description": "Given an integer array `nums` where `nums[i]` represents the maximum jump length from index `i`, print `true` if you can reach the last index starting from index 0, otherwise `false`.",
        "constraints": "1 <= len(nums) <= 10^4",
        "examples": [
            {"input": "2 3 1 1 4", "output": "true", "explanation": "Jump 1 step from index 0 to 1, then 3 steps to the last index."},
            {"input": "3 2 1 0 4", "output": "false", "explanation": "Always trapped at index 3 (value 0)."}
        ],
        "test_cases": [
            {"input": "2 3 1 1 4", "expected_output": "true", "is_sample": True},
            {"input": "3 2 1 0 4", "expected_output": "false", "is_sample": True},
            {"input": "0", "expected_output": "true", "is_sample": False},
            {"input": "2 0 0", "expected_output": "true", "is_sample": False},
        ],
        "starter_code": _cpp_c_java_py(
            """nums = list(map(int, input().split()))
reach = 0
for i, jump in enumerate(nums):
    if i > reach:
        print("false")
        break
    reach = max(reach, i + jump)
else:
    print("true")""",
            """import java.util.*;
public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        String[] parts = sc.nextLine().trim().split("\\\\s+");
        int reach = 0;
        for (int i = 0; i < parts.length; i++) {
            if (i > reach) { System.out.println("false"); return; }
            reach = Math.max(reach, i + Integer.parseInt(parts[i]));
        }
        System.out.println("true");
    }
}""",
            """#include <stdio.h>
int main() {
    int a[10005], n = 0;
    while (scanf("%d", &a[n]) == 1) n++;
    int reach = 0;
    for (int i = 0; i < n; i++) {
        if (i > reach) { printf("false\\n"); return 0; }
        if (i + a[i] > reach) reach = i + a[i];
    }
    printf("true\\n");
    return 0;
}""",
            """#include <iostream>
#include <vector>
using namespace std;
int main() {
    vector<int> a; int x;
    while (cin >> x) a.push_back(x);
    int reach = 0;
    for (int i = 0; i < (int)a.size(); i++) {
        if (i > reach) { cout << "false\\n"; return 0; }
        reach = max(reach, i + a[i]);
    }
    cout << "true\\n";
    return 0;
}"""
        )
    },
    # 13. Dynamic Programming (Hard)
    {
        "id": "dsa_dp_1",
        "title": "Minimum Coins Change",
        "track": "DSA",
        "topic": "Dynamic Programming",
        "difficulty": "Hard",
        "description": "Given coin denominations on line 1 and target `amount` on line 2, compute and print the fewest number of coins needed to make up that amount, or `-1` if impossible.",
        "constraints": "1 <= coins <= 20; 0 <= amount <= 10^4",
        "examples": [
            {"input": "1 2 5\n11", "output": "3", "explanation": "11 = 5 + 5 + 1 (3 coins)."},
            {"input": "2\n3", "output": "-1", "explanation": "Cannot form 3 using only coin 2."}
        ],
        "test_cases": [
            {"input": "1 2 5\n11", "expected_output": "3", "is_sample": True},
            {"input": "2\n3", "expected_output": "-1", "is_sample": True},
            {"input": "1\n0", "expected_output": "0", "is_sample": False},
            {"input": "1 3 4\n6", "expected_output": "2", "is_sample": False},
        ],
        "starter_code": _cpp_c_java_py(
            """coins = list(map(int, input().split()))
amount = int(input())
INF = amount + 1
dp = [INF] * (amount + 1)
dp[0] = 0
for x in range(1, amount + 1):
    for c in coins:
        if x - c >= 0:
            dp[x] = min(dp[x], dp[x - c] + 1)
print(-1 if dp[amount] > amount else dp[amount])""",
            """import java.util.*;
public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        String[] parts = sc.nextLine().trim().split("\\\\s+");
        int amount = Integer.parseInt(sc.nextLine().trim());
        int[] coins = new int[parts.length];
        for (int i = 0; i < parts.length; i++) coins[i] = Integer.parseInt(parts[i]);
        int INF = amount + 1;
        int[] dp = new int[amount + 1];
        Arrays.fill(dp, INF);
        dp[0] = 0;
        for (int x = 1; x <= amount; x++) {
            for (int c : coins) if (x >= c) dp[x] = Math.min(dp[x], dp[x - c] + 1);
        }
        System.out.println(dp[amount] > amount ? -1 : dp[amount]);
    }
}""",
            """#include <stdio.h>
int main() {
    int coins[50], n = 0, amount, off;
    char line[1024];
    fgets(line, sizeof(line), stdin);
    char *p = line;
    while (sscanf(p, "%d%n", &coins[n], &off) == 1) { n++; p += off; }
    scanf("%d", &amount);
    int dp[10005], INF = amount + 1;
    for (int i = 0; i <= amount; i++) dp[i] = INF;
    dp[0] = 0;
    for (int x = 1; x <= amount; x++)
        for (int j = 0; j < n; j++)
            if (x >= coins[j] && dp[x - coins[j]] + 1 < dp[x])
                dp[x] = dp[x - coins[j]] + 1;
    printf("%d\\n", dp[amount] > amount ? -1 : dp[amount]);
    return 0;
}""",
            """#include <iostream>
#include <vector>
#include <sstream>
using namespace std;
int main() {
    string line; getline(cin, line);
    istringstream iss(line);
    vector<int> coins; int c, amount;
    while (iss >> c) coins.push_back(c);
    cin >> amount;
    int INF = amount + 1;
    vector<int> dp(amount + 1, INF);
    dp[0] = 0;
    for (int x = 1; x <= amount; x++)
        for (int coin : coins)
            if (x >= coin) dp[x] = min(dp[x], dp[x - coin] + 1);
    cout << (dp[amount] > amount ? -1 : dp[amount]) << endl;
    return 0;
}"""
        )
    },
    # 14. Heaps (Medium)
    {
        "id": "dsa_heaps_1",
        "title": "Kth Largest Element in Array",
        "track": "DSA",
        "topic": "Heaps",
        "difficulty": "Medium",
        "description": "Given an integer array on line 1 and integer `k` on line 2, use a min-heap (or selection algorithm) to print the k-th largest element in the array.",
        "constraints": "1 <= k <= len(nums) <= 10^4",
        "examples": [
            {"input": "3 2 1 5 6 4\n2", "output": "5", "explanation": "Sorted descending: 6, 5, 4, ... 2nd largest is 5."},
            {"input": "3 2 3 1 2 4 5 5 6\n4", "output": "4", "explanation": "4th largest element is 4."}
        ],
        "test_cases": [
            {"input": "3 2 1 5 6 4\n2", "expected_output": "5", "is_sample": True},
            {"input": "3 2 3 1 2 4 5 5 6\n4", "expected_output": "4", "is_sample": True},
            {"input": "10\n1", "expected_output": "10", "is_sample": False},
            {"input": "-1 -5 0 3 2\n3", "expected_output": "0", "is_sample": False},
        ],
        "starter_code": _cpp_c_java_py(
            """import heapq
nums = list(map(int, input().split()))
k = int(input())
heap = []
for x in nums:
    heapq.heappush(heap, x)
    if len(heap) > k:
        heapq.heappop(heap)
print(heap[0])""",
            """import java.util.*;
public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        String[] parts = sc.nextLine().trim().split("\\\\s+");
        int k = Integer.parseInt(sc.nextLine().trim());
        PriorityQueue<Integer> pq = new PriorityQueue<>();
        for (String p : parts) {
            pq.offer(Integer.parseInt(p));
            if (pq.size() > k) pq.poll();
        }
        System.out.println(pq.peek());
    }
}""",
            """#include <stdio.h>
#include <stdlib.h>
int cmp(const void *a, const void *b) { return (*(int*)b - *(int*)a); }
int main() {
    int a[10005], n = 0, k, off; char line[60000];
    fgets(line, sizeof(line), stdin);
    char *p = line;
    while (sscanf(p, "%d%n", &a[n], &off) == 1) { n++; p += off; }
    scanf("%d", &k);
    qsort(a, n, sizeof(int), cmp);
    printf("%d\\n", a[k - 1]);
    return 0;
}""",
            """#include <iostream>
#include <queue>
#include <sstream>
using namespace std;
int main() {
    string line; getline(cin, line);
    istringstream iss(line);
    vector<int> a; int x, k;
    while (iss >> x) a.push_back(x);
    cin >> k;
    priority_queue<int, vector<int>, greater<int>> pq;
    for (int v : a) { pq.push(v); if ((int)pq.size() > k) pq.pop(); }
    cout << pq.top() << endl;
    return 0;
}"""
        )
    },

    # ============== PROBLEM SOLVING (5 Topics) ==============
    # 15. Basic Programming (Easy)
    {
        "id": "ps_basic_1",
        "title": "Palindrome Integer Check",
        "track": "Problem Solving",
        "topic": "Basic Programming",
        "difficulty": "Easy",
        "description": "Given an integer `n`, print `true` if `n` reads the same forwards and backwards (negative numbers are NOT palindromes), else `false`.",
        "constraints": "-10^9 <= n <= 10^9",
        "examples": [
            {"input": "121", "output": "true", "explanation": "121 reversed is 121."},
            {"input": "-121", "output": "false", "explanation": "Negative sign breaks symmetry."}
        ],
        "test_cases": [
            {"input": "121", "expected_output": "true", "is_sample": True},
            {"input": "-121", "expected_output": "false", "is_sample": True},
            {"input": "10", "expected_output": "false", "is_sample": False},
            {"input": "12321", "expected_output": "true", "is_sample": False},
        ],
        "starter_code": _cpp_c_java_py(
            """n = int(input())
if n < 0:
    print("false")
else:
    orig, rev = n, 0
    while n > 0:
        rev = rev * 10 + n % 10
        n //= 10
    print("true" if orig == rev else "false")""",
            """import java.util.*;
public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        long n = sc.nextLong();
        if (n < 0) { System.out.println("false"); return; }
        long orig = n, rev = 0;
        while (n > 0) { rev = rev * 10 + n % 10; n /= 10; }
        System.out.println(orig == rev ? "true" : "false");
    }
}""",
            """#include <stdio.h>
int main() {
    long long n; scanf("%lld", &n);
    if (n < 0) { printf("false\\n"); return 0; }
    long long orig = n, rev = 0;
    while (n > 0) { rev = rev * 10 + n % 10; n /= 10; }
    printf("%s\\n", orig == rev ? "true" : "false");
    return 0;
}""",
            """#include <iostream>
using namespace std;
int main() {
    long long n; cin >> n;
    if (n < 0) { cout << "false\\n"; return 0; }
    long long orig = n, rev = 0;
    while (n > 0) { rev = rev * 10 + n % 10; n /= 10; }
    cout << (orig == rev ? "true" : "false") << endl;
    return 0;
}"""
        )
    },
    # 16. Mathematical Problems (Easy)
    {
        "id": "ps_math_1",
        "title": "Count Primes (Sieve of Eratosthenes)",
        "track": "Problem Solving",
        "topic": "Mathematical Problems",
        "difficulty": "Medium",
        "description": "Given an integer `n`, count and print how many prime numbers exist strictly LESS than `n` (`< n`).",
        "constraints": "0 <= n <= 10^5",
        "examples": [
            {"input": "10", "output": "4", "explanation": "Primes strictly less than 10 are 2, 3, 5, 7."},
            {"input": "2", "output": "0", "explanation": "No primes strictly less than 2."}
        ],
        "test_cases": [
            {"input": "10", "expected_output": "4", "is_sample": True},
            {"input": "2", "expected_output": "0", "is_sample": True},
            {"input": "100", "expected_output": "25", "is_sample": False},
            {"input": "1", "expected_output": "0", "is_sample": False},
        ],
        "starter_code": _cpp_c_java_py(
            """n = int(input())
if n <= 2:
    print(0)
else:
    is_prime = [True] * n
    is_prime[0] = is_prime[1] = False
    p = 2
    while p * p < n:
        if is_prime[p]:
            for m in range(p * p, n, p):
                is_prime[m] = False
        p += 1
    print(sum(is_prime))""",
            """import java.util.*;
public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        if (n <= 2) { System.out.println(0); return; }
        boolean[] prime = new boolean[n];
        Arrays.fill(prime, true);
        prime[0] = prime[1] = false;
        for (int p = 2; p * p < n; p++)
            if (prime[p]) for (int m = p * p; m < n; m += p) prime[m] = false;
        int cnt = 0;
        for (boolean b : prime) if (b) cnt++;
        System.out.println(cnt);
    }
}""",
            """#include <stdio.h>
#include <stdbool.h>
int main() {
    int n; scanf("%d", &n);
    if (n <= 2) { printf("0\\n"); return 0; }
    bool p[100005];
    for (int i = 0; i < n; i++) p[i] = true;
    p[0] = p[1] = false;
    for (int i = 2; i * i < n; i++)
        if (p[i]) for (int j = i * i; j < n; j += i) p[j] = false;
    int cnt = 0;
    for (int i = 2; i < n; i++) if (p[i]) cnt++;
    printf("%d\\n", cnt);
    return 0;
}""",
            """#include <iostream>
#include <vector>
using namespace std;
int main() {
    int n; cin >> n;
    if (n <= 2) { cout << 0 << endl; return 0; }
    vector<bool> p(n, true);
    p[0] = p[1] = false;
    for (int i = 2; i * i < n; i++)
        if (p[i]) for (int j = i * i; j < n; j += i) p[j] = false;
    int cnt = 0;
    for (bool b : p) if (b) cnt++;
    cout << cnt << endl;
    return 0;
}"""
        )
    },
    # 17. Logical Problems (Easy)
    {
        "id": "ps_logic_1",
        "title": "Single Unique Element (XOR Trick)",
        "track": "Problem Solving",
        "topic": "Logical Problems",
        "difficulty": "Easy",
        "description": "Every element in the input integer array appears TWICE except for ONE single element. Find and print that unique element in O(n) time and O(1) space.",
        "constraints": "1 <= n <= 10^4",
        "examples": [
            {"input": "4 1 2 1 2", "output": "4", "explanation": "4 appears only once."},
            {"input": "2 2 1", "output": "1", "explanation": "1 appears only once."}
        ],
        "test_cases": [
            {"input": "4 1 2 1 2", "expected_output": "4", "is_sample": True},
            {"input": "2 2 1", "expected_output": "1", "is_sample": True},
            {"input": "7", "expected_output": "7", "is_sample": False},
            {"input": "9 -3 5 -3 9", "expected_output": "5", "is_sample": False},
        ],
        "starter_code": _cpp_c_java_py(
            """nums = list(map(int, input().split()))
ans = 0
for x in nums:
    ans ^= x
print(ans)""",
            """import java.util.*;
public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        String[] p = sc.nextLine().trim().split("\\\\s+");
        int ans = 0;
        for (String s : p) ans ^= Integer.parseInt(s);
        System.out.println(ans);
    }
}""",
            """#include <stdio.h>
int main() {
    int x, ans = 0;
    while (scanf("%d", &x) == 1) ans ^= x;
    printf("%d\\n", ans);
    return 0;
}""",
            """#include <iostream>
using namespace std;
int main() {
    int x, ans = 0;
    while (cin >> x) ans ^= x;
    cout << ans << endl;
    return 0;
}"""
        )
    },
    # 18. Pattern Programming (Easy)
    {
        "id": "ps_pattern_1",
        "title": "Pascal's Triangle K-th Row",
        "track": "Problem Solving",
        "topic": "Pattern Programming",
        "difficulty": "Easy",
        "description": "Given a 0-indexed row number `rowIndex`, print the `rowIndex`-th row of Pascal's Triangle as space-separated integers.",
        "constraints": "0 <= rowIndex <= 25",
        "examples": [
            {"input": "3", "output": "1 3 3 1", "explanation": "Row 3 of Pascal's triangle."},
            {"input": "0", "output": "1", "explanation": "Apex row 0."}
        ],
        "test_cases": [
            {"input": "3", "expected_output": "1 3 3 1", "is_sample": True},
            {"input": "0", "expected_output": "1", "is_sample": True},
            {"input": "4", "expected_output": "1 4 6 4 1", "is_sample": False},
            {"input": "5", "expected_output": "1 5 10 10 5 1", "is_sample": False},
        ],
        "starter_code": _cpp_c_java_py(
            """r = int(input())
row = [1] * (r + 1)
for i in range(1, r + 1):
    for j in range(i - 1, 0, -1):
        row[j] += row[j - 1]
print(" ".join(map(str, row)))""",
            """import java.util.*;
public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int r = sc.nextInt();
        long[] row = new long[r + 1];
        row[0] = 1;
        for (int i = 1; i <= r; i++)
            for (int j = i; j >= 1; j--) row[j] += row[j - 1];
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i <= r; i++) sb.append(i > 0 ? " " : "").append(row[i]);
        System.out.println(sb);
    }
}""",
            """#include <stdio.h>
int main() {
    int r; scanf("%d", &r);
    long long row[35] = {0};
    row[0] = 1;
    for (int i = 1; i <= r; i++)
        for (int j = i; j >= 1; j--) row[j] += row[j - 1];
    for (int i = 0; i <= r; i++) printf("%lld%s", row[i], i == r ? "\\n" : " ");
    return 0;
}""",
            """#include <iostream>
#include <vector>
using namespace std;
int main() {
    int r; cin >> r;
    vector<long long> row(r + 1, 0);
    row[0] = 1;
    for (int i = 1; i <= r; i++)
        for (int j = i; j >= 1; j--) row[j] += row[j - 1];
    for (int i = 0; i <= r; i++) cout << row[i] << (i == r ? "\\n" : " ");
    return 0;
}"""
        )
    },
    # 19. Algorithmic Challenges (Hard)
    {
        "id": "ps_algo_1",
        "title": "Trapping Rain Water",
        "track": "Problem Solving",
        "topic": "Algorithmic Challenges",
        "difficulty": "Hard",
        "description": "Given `n` non-negative integers representing an elevation map where the width of each bar is 1, compute how much total rain water it can trap after raining.",
        "constraints": "1 <= n <= 2 * 10^4",
        "examples": [
            {"input": "0 1 0 2 1 0 1 3 2 1 2 1", "output": "6", "explanation": "6 units of rain water trapped between bars."},
            {"input": "4 2 0 3 2 5", "output": "9", "explanation": "9 units trapped."}
        ],
        "test_cases": [
            {"input": "0 1 0 2 1 0 1 3 2 1 2 1", "expected_output": "6", "is_sample": True},
            {"input": "4 2 0 3 2 5", "expected_output": "9", "is_sample": True},
            {"input": "3 0 2 0 4", "expected_output": "7", "is_sample": False},
            {"input": "1 2 3 4 5", "expected_output": "0", "is_sample": False},
        ],
        "starter_code": _cpp_c_java_py(
            """h = list(map(int, input().split()))
l, r = 0, len(h) - 1
left_max, right_max = 0, 0
water = 0
while l < r:
    if h[l] < h[r]:
        left_max = max(left_max, h[l])
        water += left_max - h[l]
        l += 1
    else:
        right_max = max(right_max, h[r])
        water += right_max - h[r]
        r -= 1
print(water)""",
            """import java.util.*;
public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        String[] p = sc.nextLine().trim().split("\\\\s+");
        int[] h = new int[p.length];
        for (int i = 0; i < p.length; i++) h[i] = Integer.parseInt(p[i]);
        int l = 0, r = h.length - 1, lmax = 0, rmax = 0, water = 0;
        while (l < r) {
            if (h[l] < h[r]) { lmax = Math.max(lmax, h[l]); water += lmax - h[l++]; }
            else { rmax = Math.max(rmax, h[r]); water += rmax - h[r--]; }
        }
        System.out.println(water);
    }
}""",
            """#include <stdio.h>
int main() {
    int h[20005], n = 0;
    while (scanf("%d", &h[n]) == 1) n++;
    int l = 0, r = n - 1, lmax = 0, rmax = 0, water = 0;
    while (l < r) {
        if (h[l] < h[r]) { if (h[l] > lmax) lmax = h[l]; water += lmax - h[l++]; }
        else { if (h[r] > rmax) rmax = h[r]; water += rmax - h[r--]; }
    }
    printf("%d\\n", water);
    return 0;
}""",
            """#include <iostream>
#include <vector>
using namespace std;
int main() {
    vector<int> h; int x;
    while (cin >> x) h.push_back(x);
    int l = 0, r = (int)h.size() - 1, lmax = 0, rmax = 0, water = 0;
    while (l < r) {
        if (h[l] < h[r]) { lmax = max(lmax, h[l]); water += lmax - h[l++]; }
        else { rmax = max(rmax, h[r]); water += rmax - h[r--]; }
    }
    cout << water << endl;
    return 0;
}"""
        )
    },
]
