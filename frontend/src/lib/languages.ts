import { LanguageId } from "@/types";

export interface LanguageMeta {
  id: LanguageId;
  name: string;
  shortName: string;
  monacoId: string;
  extension: string;
  defaultFilename: string;
  version: string;
  runtimeLabel: string;
  dockerImage: string;
  compiled: boolean;
  accentColor: string;
  starterCode: string;
}

export const SUPPORTED_LANGUAGES: Record<LanguageId, LanguageMeta> = {
  python: {
    id: "python",
    name: "Python",
    shortName: "PY",
    monacoId: "python",
    extension: ".py",
    defaultFilename: "main.py",
    version: "3.12",
    runtimeLabel: "CPython 3.12.x",
    dockerImage: "python:3.12-slim",
    compiled: false,
    accentColor: "#5B9DFF",
    starterCode: `from dataclasses import dataclass


@dataclass
class Task:
    name: str
    duration_ms: int


def summarize_pipeline(tasks: list[Task]) -> None:
    total = sum(task.duration_ms for task in tasks)
    print(f"CodeForge Pipeline Summary ({len(tasks)} steps)")
    print("-" * 42)
    for idx, task in enumerate(tasks, start=1):
        share = (task.duration_ms / total) * 100
        print(f"{idx}. {task.name:<22} {task.duration_ms:>4} ms ({share:5.1f}%)")
    print("-" * 42)
    print(f"Total runtime: {total} ms")


if __name__ == "__main__":
    steps = [
        Task("Lex & Parse", 14),
        Task("Sandbox Mount", 28),
        Task("Isolated Execution", 64),
    ]
    summarize_pipeline(steps)
`,
  },
  c: {
    id: "c",
    name: "C",
    shortName: "C",
    monacoId: "c",
    extension: ".c",
    defaultFilename: "main.c",
    version: "GCC 13",
    runtimeLabel: "GCC C17 (-O2)",
    dockerImage: "codeforge-c:latest",
    compiled: true,
    accentColor: "#929AAA",
    starterCode: `#include <stdio.h>
#include <stdint.h>

static uint64_t fibonacci(unsigned int n) {
    uint64_t a = 0, b = 1;
    for (unsigned int i = 0; i < n; i++) {
        uint64_t next = a + b;
        a = b;
        b = next;
    }
    return a;
}

int main(void) {
    printf("Fibonacci sequence (0..12)\\n");
    for (unsigned int i = 0; i <= 12; i++) {
        printf("F(%2u) = %llu\\n", i, (unsigned long long)fibonacci(i));
    }
    return 0;
}
`,
  },
  cpp: {
    id: "cpp",
    name: "C++",
    shortName: "C++",
    monacoId: "cpp",
    extension: ".cpp",
    defaultFilename: "main.cpp",
    version: "G++ 13 (C++20)",
    runtimeLabel: "G++ C++20 (-O2)",
    dockerImage: "codeforge-cpp:latest",
    compiled: true,
    accentColor: "#8B7CFF",
    starterCode: `#include <algorithm>
#include <iostream>
#include <numeric>
#include <vector>

int main() {
    std::vector<int> latencies = {42, 19, 31, 27, 54, 22, 38};
    std::sort(latencies.begin(), latencies.end());

    const double sum = std::accumulate(latencies.begin(), latencies.end(), 0.0);
    const double mean = sum / static_cast<double>(latencies.size());
    const int p95 = latencies[static_cast<size_t>(latencies.size() * 0.95) - 1];

    std::cout << "Latency Distribution (ms)\\n";
    std::cout << "Samples : " << latencies.size() << "\\n";
    std::cout << "Min     : " << latencies.front() << " ms\\n";
    std::cout << "Mean    : " << mean << " ms\\n";
    std::cout << "P95     : " << p95 << " ms\\n";
    return 0;
}
`,
  },
  java: {
    id: "java",
    name: "Java",
    shortName: "JV",
    monacoId: "java",
    extension: ".java",
    defaultFilename: "Main.java",
    version: "OpenJDK 21",
    runtimeLabel: "OpenJDK 21 LTS",
    dockerImage: "codeforge-java:latest",
    compiled: true,
    accentColor: "#E9B45D",
    starterCode: `import java.util.List;

public class Main {
    record ServiceNode(String name, String region, boolean healthy) {}

    public static void main(String[] args) {
        List<ServiceNode> nodes = List.of(
            new ServiceNode("api-gateway", "us-east-1", true),
            new ServiceNode("worker-pool-01", "us-east-1", true),
            new ServiceNode("worker-pool-02", "us-east-1", true)
        );

        long healthyCount = nodes.stream().filter(ServiceNode::healthy).count();
        System.out.printf("Cluster Status: %d/%d nodes operational%n", healthyCount, nodes.size());
        for (ServiceNode node : nodes) {
            System.out.printf(" - %-16s [%s] %s%n",
                node.name(), node.region(), node.healthy() ? "READY" : "DEGRADED");
        }
    }
}
`,
  },
  javascript: {
    id: "javascript",
    name: "JavaScript",
    shortName: "JS",
    monacoId: "javascript",
    extension: ".js",
    defaultFilename: "main.js",
    version: "Node 20 LTS",
    runtimeLabel: "Node.js 20.x",
    dockerImage: "codeforge-node:latest",
    compiled: false,
    accentColor: "#35C98A",
    starterCode: `const benchmarks = [
  { runtime: "Python 3.12", coldStartMs: 44, memoryMb: 28 },
  { runtime: "Node.js 20", coldStartMs: 31, memoryMb: 34 },
  { runtime: "GCC 13", coldStartMs: 12, memoryMb: 8 },
  { runtime: "OpenJDK 21", coldStartMs: 89, memoryMb: 64 },
];

console.log("CodeForge Runtime Telemetry");
console.log("=".repeat(44));
for (const entry of benchmarks) {
  console.log(
    \`\${entry.runtime.padEnd(14)} | start: \${String(entry.coldStartMs).padStart(3)}ms | mem: \${entry.memoryMb}MB\`
  );
}
`,
  },
};

export const LANGUAGE_LIST: LanguageMeta[] = Object.values(SUPPORTED_LANGUAGES);

export function getLanguageMeta(id: LanguageId): LanguageMeta {
  return SUPPORTED_LANGUAGES[id] ?? SUPPORTED_LANGUAGES.python;
}
