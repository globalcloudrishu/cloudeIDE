import {
  ActivityEvent,
  AdminLanguageConfig,
  AdminStats,
  ExampleProgram,
  ExecutionRecord,
  Project,
  Snippet,
  User,
  UserSettings,
} from "@/types";

export const DEMO_USER: User = {
  id: "usr_demo_01",
  name: "Alex Mercer",
  email: "alex@codeforge.dev",
  role: "admin",
  createdAt: "2026-10-14T09:00:00Z",
};

export const DEFAULT_USER_SETTINGS: UserSettings = {
  id: "set_01",
  userId: "usr_demo_01",
  theme: "codeforge-dark",
  editorFontSize: 13,
  tabSize: 4,
  defaultLanguage: "python",
  wordWrap: false,
  minimap: false,
  keybindings: "standard",
};

export const INITIAL_PROJECTS: Project[] = [
  {
    id: "prj_rate_limiter",
    userId: "usr_demo_01",
    name: "token-bucket-limiter",
    language: "python",
    executionCount: 14,
    createdAt: "2026-11-28T10:15:00Z",
    updatedAt: "2026-12-09T18:42:00Z",
    files: [
      {
        id: "file_tb_1",
        projectId: "prj_rate_limiter",
        filename: "main.py",
        sourceCode: `import time


class TokenBucket:
    def __init__(self, capacity: int, refill_rate: float) -> None:
        self.capacity = capacity
        self.tokens = float(capacity)
        self.refill_rate = refill_rate
        self.last_check = time.monotonic()

    def allow_request(self, cost: int = 1) -> bool:
        now = time.monotonic()
        elapsed = now - self.last_check
        self.tokens = min(self.capacity, self.tokens + elapsed * self.refill_rate)
        self.last_check = now
        if self.tokens >= cost:
            self.tokens -= cost
            return True
        return False


if __name__ == "__main__":
    bucket = TokenBucket(capacity=5, refill_rate=2.0)
    for req_id in range(1, 8):
        allowed = bucket.allow_request()
        print(f"req #{req_id}: {'ALLOWED' if allowed else 'RATE_LIMITED'} (rem={bucket.tokens:.2f})")
`,
        createdAt: "2026-11-28T10:15:00Z",
        updatedAt: "2026-12-09T18:42:00Z",
      },
    ],
  },
  {
    id: "prj_lru_cache",
    userId: "usr_demo_01",
    name: "lru-cache-cpp",
    language: "cpp",
    executionCount: 9,
    createdAt: "2026-12-01T14:30:00Z",
    updatedAt: "2026-12-08T21:10:00Z",
    files: [
      {
        id: "file_lru_1",
        projectId: "prj_lru_cache",
        filename: "main.cpp",
        sourceCode: `#include <iostream>
#include <list>
#include <unordered_map>

class LRUCache {
    size_t capacity_;
    std::list<std::pair<int, int>> order_;
    std::unordered_map<int, decltype(order_)::iterator> index_;

public:
    explicit LRUCache(size_t capacity) : capacity_(capacity) {}

    int get(int key) {
        auto it = index_.find(key);
        if (it == index_.end()) return -1;
        order_.splice(order_.begin(), order_, it->second);
        return it->second->second;
    }

    void put(int key, int value) {
        auto it = index_.find(key);
        if (it != index_.end()) {
            it->second->second = value;
            order_.splice(order_.begin(), order_, it->second);
            return;
        }
        if (order_.size() == capacity_) {
            index_.erase(order_.back().first);
            order_.pop_back();
        }
        order_.emplace_front(key, value);
        index_[key] = order_.begin();
    }
};

int main() {
    LRUCache cache(2);
    cache.put(1, 100);
    cache.put(2, 200);
    std::cout << "get(1) = " << cache.get(1) << "\\n";
    cache.put(3, 300);
    std::cout << "get(2) = " << cache.get(2) << " (evicted)\\n";
    std::cout << "get(3) = " << cache.get(3) << "\\n";
    return 0;
}
`,
        createdAt: "2026-12-01T14:30:00Z",
        updatedAt: "2026-12-08T21:10:00Z",
      },
    ],
  },
  {
    id: "prj_ring_buffer",
    userId: "usr_demo_01",
    name: "ring-buffer-c",
    language: "c",
    executionCount: 6,
    createdAt: "2026-12-03T09:05:00Z",
    updatedAt: "2026-12-07T16:20:00Z",
    files: [
      {
        id: "file_rb_1",
        projectId: "prj_ring_buffer",
        filename: "main.c",
        sourceCode: `#include <stdbool.h>
#include <stdio.h>

#define CAP 4

typedef struct {
    int data[CAP];
    size_t head;
    size_t tail;
    size_t count;
} RingBuffer;

static bool rb_push(RingBuffer *rb, int value) {
    if (rb->count == CAP) return false;
    rb->data[rb->tail] = value;
    rb->tail = (rb->tail + 1) % CAP;
    rb->count++;
    return true;
}

static bool rb_pop(RingBuffer *rb, int *out) {
    if (rb->count == 0) return false;
    *out = rb->data[rb->head];
    rb->head = (rb->head + 1) % CAP;
    rb->count--;
    return true;
}

int main(void) {
    RingBuffer rb = {0};
    for (int i = 10; i <= 40; i += 10) {
        printf("push(%d) -> %s\\n", i, rb_push(&rb, i) ? "ok" : "full");
    }
    int val = 0;
    while (rb_pop(&rb, &val)) {
        printf("pop() -> %d\\n", val);
    }
    return 0;
}
`,
        createdAt: "2026-12-03T09:05:00Z",
        updatedAt: "2026-12-07T16:20:00Z",
      },
    ],
  },
  {
    id: "prj_scheduler_java",
    userId: "usr_demo_01",
    name: "dag-task-runner",
    language: "java",
    executionCount: 5,
    createdAt: "2026-12-04T11:12:00Z",
    updatedAt: "2026-12-06T12:05:00Z",
    files: [
      {
        id: "file_dag_1",
        projectId: "prj_scheduler_java",
        filename: "Main.java",
        sourceCode: `import java.util.*;

public class Main {
    public static void main(String[] args) {
        Map<String, List<String>> deps = new LinkedHashMap<>();
        deps.put("compile", List.of());
        deps.put("unit-tests", List.of("compile"));
        deps.put("container-image", List.of("compile", "unit-tests"));
        deps.put("deploy", List.of("container-image"));

        System.out.println("Build Pipeline Stages:");
        deps.forEach((stage, reqs) ->
            System.out.printf(" - %-16s <- %s%n", stage, reqs.isEmpty() ? "root" : reqs)
        );
    }
}
`,
        createdAt: "2026-12-04T11:12:00Z",
        updatedAt: "2026-12-06T12:05:00Z",
      },
    ],
  },
];

export const INITIAL_SNIPPETS: Snippet[] = [
  {
    id: "snp_binary_search",
    userId: "usr_demo_01",
    title: "Lower-Bound Binary Search",
    description: "Iterative O(log n) lower bound lookup returning first index >= target.",
    language: "python",
    sourceCode: `def lower_bound(nums: list[int], target: int) -> int:
    lo, hi = 0, len(nums)
    while lo < hi:
        mid = lo + (hi - lo) // 2
        if nums[mid] < target:
            lo = mid + 1
        else:
            hi = mid
    return lo


arr = [2, 4, 4, 4, 9, 13, 21]
print("lower_bound(4) =", lower_bound(arr, 4))
print("lower_bound(10) =", lower_bound(arr, 10))
`,
    tags: ["algorithms", "binary-search", "o-log-n"],
    createdAt: "2026-11-30T15:00:00Z",
  },
  {
    id: "snp_fast_pow",
    userId: "usr_demo_01",
    title: "Modular Exponentiation",
    description: "Binary exponentiation under modulus in C++20.",
    language: "cpp",
    sourceCode: `#include <cstdint>
#include <iostream>

uint64_t mod_pow(uint64_t base, uint64_t exp, uint64_t mod) {
    uint64_t res = 1 % mod;
    base %= mod;
    while (exp > 0) {
        if (exp & 1) res = (res * base) % mod;
        base = (base * base) % mod;
        exp >>= 1;
    }
    return res;
}

int main() {
    std::cout << mod_pow(2, 30, 1000000007ULL) << "\\n";
    return 0;
}
`,
    tags: ["math", "number-theory"],
    createdAt: "2026-12-02T11:20:00Z",
  },
  {
    id: "snp_debounce",
    userId: "usr_demo_01",
    title: "Promise Timeout Wrapper",
    description: "Race any async operation against an explicit millisecond deadline.",
    language: "javascript",
    sourceCode: `async function withTimeout(promise, ms) {
  let timer;
  const timeout = new Promise((_, reject) => {
    timer = setTimeout(() => reject(new Error(\`Timed out after \${ms}ms\`)), ms);
  });
  try {
    return await Promise.race([promise, timeout]);
  } finally {
    clearTimeout(timer);
  }
}

withTimeout(Promise.resolve("ok"), 100).then(console.log);
`,
    tags: ["async", "utilities", "node"],
    createdAt: "2026-12-05T17:45:00Z",
  },
];

export const INITIAL_EXECUTIONS: ExecutionRecord[] = [
  {
    id: "exec_94a1f0",
    userId: "usr_demo_01",
    projectId: "prj_rate_limiter",
    projectName: "token-bucket-limiter",
    language: "python",
    sourceCode: INITIAL_PROJECTS[0].files[0].sourceCode,
    stdin: "",
    status: "completed",
    stdout:
      "req #1: ALLOWED (rem=4.00)\nreq #2: ALLOWED (rem=3.00)\nreq #3: ALLOWED (rem=2.00)\nreq #4: ALLOWED (rem=1.00)\nreq #5: ALLOWED (rem=0.00)\nreq #6: RATE_LIMITED (rem=0.00)\nreq #7: RATE_LIMITED (rem=0.00)\n",
    stderr: "",
    exitCode: 0,
    executionTimeMs: 42,
    memoryKb: 14820,
    createdAt: "2026-12-09T18:42:00Z",
  },
  {
    id: "exec_94a1c2",
    userId: "usr_demo_01",
    projectId: "prj_lru_cache",
    projectName: "lru-cache-cpp",
    language: "cpp",
    sourceCode: INITIAL_PROJECTS[1].files[0].sourceCode,
    stdin: "",
    status: "completed",
    stdout: "get(1) = 100\nget(2) = -1 (evicted)\nget(3) = 300\n",
    stderr: "",
    exitCode: 0,
    executionTimeMs: 184,
    memoryKb: 9410,
    createdAt: "2026-12-08T21:10:00Z",
  },
  {
    id: "exec_949e88",
    userId: "usr_demo_01",
    projectId: "prj_ring_buffer",
    projectName: "ring-buffer-c",
    language: "c",
    sourceCode: `#include <stdio.h>\nint main(void) { printf("%d\\n", missing_var); return 0; }`,
    stdin: "",
    status: "compile_error",
    stdout: "",
    stderr:
      "main.c: In function 'main':\nmain.c:2:36: error: 'missing_var' undeclared (first use in this function)\n    2 | int main(void) { printf(\"%d\\n\", missing_var); return 0; }\n      |                                    ^~~~~~~~~~~\n",
    exitCode: 1,
    executionTimeMs: 96,
    memoryKb: 4200,
    createdAt: "2026-12-07T16:15:00Z",
  },
  {
    id: "exec_949c10",
    userId: "usr_demo_01",
    projectId: "prj_scheduler_java",
    projectName: "dag-task-runner",
    language: "java",
    sourceCode: INITIAL_PROJECTS[3].files[0].sourceCode,
    stdin: "",
    status: "completed",
    stdout:
      "Build Pipeline Stages:\n - compile          <- root\n - unit-tests       <- [compile]\n - container-image  <- [compile, unit-tests]\n - deploy           <- [container-image]\n",
    stderr: "",
    exitCode: 0,
    executionTimeMs: 412,
    memoryKb: 52400,
    createdAt: "2026-12-06T12:05:00Z",
  },
];

export const INITIAL_ACTIVITIES: ActivityEvent[] = [
  {
    id: "act_1",
    type: "execution",
    message: "Python program executed successfully (token-bucket-limiter).",
    language: "python",
    status: "completed",
    timestamp: "2026-12-09T18:42:00Z",
  },
  {
    id: "act_2",
    type: "project",
    message: "C++ project updated (lru-cache-cpp).",
    language: "cpp",
    timestamp: "2026-12-08T21:10:00Z",
  },
  {
    id: "act_3",
    type: "execution",
    message: "C compilation exited with code 1 (ring-buffer-c).",
    language: "c",
    status: "compile_error",
    timestamp: "2026-12-07T16:15:00Z",
  },
  {
    id: "act_4",
    type: "snippet",
    message: "JavaScript snippet saved (Promise Timeout Wrapper).",
    language: "javascript",
    timestamp: "2026-12-05T17:45:00Z",
  },
];

export const EXAMPLE_PROGRAMS: ExampleProgram[] = [
  {
    id: "ex_beginner_stdin",
    title: "Formatted CLI Greeter with STDIN",
    description:
      "Reads structured input from standard input with fallback defaults and formatted stdout.",
    category: "Beginner Programs",
    language: "python",
    difficulty: "Intro",
    sourceCode: `import sys


def main() -> None:
    raw = sys.stdin.read().strip()
    name = raw if raw else "Developer"
    print(f"Hello, {name}.")
    print("Welcome to CodeForge isolated execution.")


if __name__ == "__main__":
    main()
`,
    expectedOutput:
      "Hello, Developer.\nWelcome to CodeForge isolated execution.",
  },
  {
    id: "ex_ds_min_heap",
    title: "Priority Queue & Top-K Elements",
    description:
      "Maintains a bounded min-heap to compute the K largest latencies in O(n log k) time.",
    category: "Data Structures",
    language: "python",
    difficulty: "Intermediate",
    sourceCode: `import heapq


def top_k(values: list[int], k: int) -> list[int]:
    heap: list[int] = []
    for v in values:
        if len(heap) < k:
            heapq.heappush(heap, v)
        elif v > heap[0]:
            heapq.heapreplace(heap, v)
    return sorted(heap, reverse=True)


samples = [18, 92, 44, 105, 63, 77, 12, 88]
print("Top 3 latencies:", top_k(samples, 3))
`,
    expectedOutput: "Top 3 latencies: [105, 92, 88]",
  },
  {
    id: "ex_algo_dijkstra",
    title: "Dijkstra Shortest Path",
    description:
      "Computes minimum edge weights from a source vertex using an adjacency list and priority queue.",
    category: "Algorithms",
    language: "cpp",
    difficulty: "Advanced",
    sourceCode: `#include <iostream>
#include <limits>
#include <queue>
#include <vector>

int main() {
    const int n = 4;
    const int INF = std::numeric_limits<int>::max();
    std::vector<std::vector<std::pair<int, int>>> adj(n);
    adj[0].push_back({1, 4});
    adj[0].push_back({2, 1});
    adj[2].push_back({1, 2});
    adj[1].push_back({3, 1});
    adj[2].push_back({3, 5});

    std::vector<int> dist(n, INF);
    std::priority_queue<std::pair<int, int>, std::vector<std::pair<int, int>>, std::greater<>> pq;
    dist[0] = 0;
    pq.push({0, 0});

    while (!pq.empty()) {
        auto [d, u] = pq.top();
        pq.pop();
        if (d > dist[u]) continue;
        for (auto [v, w] : adj[u]) {
            if (dist[u] + w < dist[v]) {
                dist[v] = dist[u] + w;
                pq.push({dist[v], v});
            }
        }
    }

    for (int i = 0; i < n; ++i) {
        std::cout << "0 -> " << i << " = " << dist[i] << "\\n";
    }
    return 0;
}
`,
    expectedOutput: "0 -> 0 = 0\n0 -> 1 = 3\n0 -> 2 = 1\n0 -> 3 = 4",
  },
  {
    id: "ex_math_sieve",
    title: "Sieve of Eratosthenes",
    description:
      "Generates all prime numbers up to N using a compact boolean bitset in C.",
    category: "Mathematics",
    language: "c",
    difficulty: "Intro",
    sourceCode: `#include <stdbool.h>
#include <stdio.h>

int main(void) {
    const int N = 50;
    bool is_prime[51];
    for (int i = 0; i <= N; i++) is_prime[i] = true;
    is_prime[0] = is_prime[1] = false;

    for (int p = 2; p * p <= N; p++) {
        if (is_prime[p]) {
            for (int m = p * p; m <= N; m += p) {
                is_prime[m] = false;
            }
        }
    }

    printf("Primes <= %d: ", N);
    for (int i = 2; i <= N; i++) {
        if (is_prime[i]) printf("%d ", i);
    }
    printf("\\n");
    return 0;
}
`,
    expectedOutput:
      "Primes <= 50: 2 3 5 7 11 13 17 19 23 29 31 37 41 43 47",
  },
  {
    id: "ex_string_kmp",
    title: "Balanced Brackets & Lexer Scan",
    description:
      "Validates nested delimiter tokens and reports the exact mismatch index if invalid.",
    category: "String Operations",
    language: "javascript",
    difficulty: "Intermediate",
    sourceCode: `function validateDelimiters(input) {
  const pairs = { ")": "(", "]": "[", "}": "{" };
  const openers = new Set(["(", "[", "{"]);
  const stack = [];

  for (let i = 0; i < input.length; i++) {
    const ch = input[i];
    if (openers.has(ch)) {
      stack.push({ ch, i });
    } else if (pairs[ch]) {
      const top = stack.pop();
      if (!top || top.ch !== pairs[ch]) {
        return \`Invalid token '\${ch}' at index \${i}\`;
      }
    }
  }
  return stack.length === 0 ? "Balanced" : \`Unclosed '\${stack[0].ch}'\`;
}

console.log(validateDelimiters("fn main() { return [1, (2 + 3)]; }"));
console.log(validateDelimiters("const x = [1, 2);"));
`,
    expectedOutput: "Balanced\nInvalid token ')' at index 15",
  },
  {
    id: "ex_file_csv",
    title: "In-Memory CSV Stream Parser",
    description:
      "Parses structured CSV records using temporary sandbox storage without external dependencies.",
    category: "File Handling",
    language: "python",
    difficulty: "Intermediate",
    sourceCode: `import csv
import io
from pathlib import Path

SAMPLE_CSV = """service,latency_ms,status
api,18,200
worker,64,200
db,12,200
"""

tmp_file = Path("/tmp/metrics.csv")
tmp_file.write_text(SAMPLE_CSV, encoding="utf-8")

with tmp_file.open("r", encoding="utf-8") as handle:
    reader = csv.DictReader(handle)
    for row in reader:
        print(f"{row['service']:<8} | {row['latency_ms']:>3} ms | HTTP {row['status']}")
`,
    expectedOutput:
      "api      |  18 ms | HTTP 200\nworker   |  64 ms | HTTP 200\ndb       |  12 ms | HTTP 200",
  },
  {
    id: "ex_oop_state_machine",
    title: "Polymorphic Pipeline State Machine",
    description:
      "Demonstrates sealed interfaces and records in Java 21 for clean state transitions.",
    category: "Object-Oriented Programming",
    language: "java",
    difficulty: "Intermediate",
    sourceCode: `public class Main {
    sealed interface JobState permits Queued, Running, Completed {}
    record Queued(String id) implements JobState {}
    record Running(String id, int workerPid) implements JobState {}
    record Completed(String id, int exitCode) implements JobState {}

    static String describe(JobState state) {
        if (state instanceof Queued q) return "Job " + q.id() + " waiting in queue";
        if (state instanceof Running r) return "Job " + r.id() + " executing (pid=" + r.workerPid() + ")";
        if (state instanceof Completed c) return "Job " + c.id() + " finished (exit=" + c.exitCode() + ")";
        return "Unknown";
    }

    public static void main(String[] args) {
        System.out.println(describe(new Queued("exec_101")));
        System.out.println(describe(new Running("exec_101", 4092)));
        System.out.println(describe(new Completed("exec_101", 0)));
    }
}
`,
    expectedOutput:
      "Job exec_101 waiting in queue\nJob exec_101 executing (pid=4092)\nJob exec_101 finished (exit=0)",
  },
];

export const DEFAULT_LANGUAGE_CONFIGS: AdminLanguageConfig[] = [
  {
    id: "python",
    name: "Python",
    version: "3.12-slim",
    dockerImage: "python:3.12-slim",
    enabled: true,
    timeoutSeconds: 5,
    memoryLimitMb: 128,
  },
  {
    id: "c",
    name: "C",
    version: "GCC 13",
    dockerImage: "codeforge-c:latest",
    enabled: true,
    timeoutSeconds: 5,
    memoryLimitMb: 128,
  },
  {
    id: "cpp",
    name: "C++",
    version: "G++ 13 (C++20)",
    dockerImage: "codeforge-cpp:latest",
    enabled: true,
    timeoutSeconds: 5,
    memoryLimitMb: 128,
  },
  {
    id: "java",
    name: "Java",
    version: "OpenJDK 21",
    dockerImage: "codeforge-java:latest",
    enabled: true,
    timeoutSeconds: 8,
    memoryLimitMb: 256,
  },
  {
    id: "javascript",
    name: "JavaScript",
    version: "Node 20",
    dockerImage: "codeforge-node:latest",
    enabled: true,
    timeoutSeconds: 5,
    memoryLimitMb: 128,
  },
];

export const PREVIEW_ADMIN_STATS: AdminStats = {
  totalUsers: 0,
  activeUsers: 0,
  totalExecutions: 0,
  successfulExecutions: 0,
  failedExecutions: 0,
  systemAvailability: 0,
  workerQueueDepth: 0,
  isMockData: true,
};
