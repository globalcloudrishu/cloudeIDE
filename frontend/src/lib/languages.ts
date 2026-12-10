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
    starterCode: "",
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
    starterCode: "",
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
    starterCode: "",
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
    starterCode: "",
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
    starterCode: "",
  },
};

export const LANGUAGE_LIST: LanguageMeta[] = Object.values(SUPPORTED_LANGUAGES);

export function getLanguageMeta(id: LanguageId): LanguageMeta {
  return SUPPORTED_LANGUAGES[id] ?? SUPPORTED_LANGUAGES.python;
}
