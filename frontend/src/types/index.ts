export type LanguageId = "python" | "c" | "cpp" | "java" | "javascript";

export type ExecutionStatus =
  | "queued"
  | "running"
  | "completed"
  | "failed"
  | "timeout"
  | "compile_error";

export type UserRole = "user" | "admin";

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  createdAt: string;
}

export interface ProjectFile {
  id: string;
  projectId: string;
  filename: string;
  sourceCode: string;
  createdAt: string;
  updatedAt: string;
}

export interface Project {
  id: string;
  userId: string;
  name: string;
  language: LanguageId;
  executionCount: number;
  files: ProjectFile[];
  createdAt: string;
  updatedAt: string;
}

export interface Snippet {
  id: string;
  userId: string;
  title: string;
  description: string;
  language: LanguageId;
  sourceCode: string;
  tags: string[];
  createdAt: string;
}

export interface ExecutionRecord {
  id: string;
  userId: string;
  projectId?: string | null;
  projectName?: string;
  language: LanguageId;
  sourceCode: string;
  stdin: string;
  status: ExecutionStatus;
  stdout: string;
  stderr: string;
  exitCode: number | null;
  executionTimeMs: number;
  memoryKb?: number | null;
  createdAt: string;
}

export interface UserSettings {
  id: string;
  userId: string;
  theme: "codeforge-dark" | "vs-dark" | "hc-black";
  editorFontSize: number;
  tabSize: number;
  defaultLanguage: LanguageId;
  wordWrap: boolean;
  minimap: boolean;
  keybindings: "standard" | "vim";
}

export interface ExampleProgram {
  id: string;
  title: string;
  description: string;
  category:
    | "Beginner Programs"
    | "Data Structures"
    | "Algorithms"
    | "Mathematics"
    | "String Operations"
    | "File Handling"
    | "Object-Oriented Programming";
  language: LanguageId;
  sourceCode: string;
  expectedOutput: string;
  difficulty: "Intro" | "Intermediate" | "Advanced";
}

export interface AdminLanguageConfig {
  id: LanguageId;
  name: string;
  version: string;
  dockerImage: string;
  enabled: boolean;
  timeoutSeconds: number;
  memoryLimitMb: number;
}

export interface AdminStats {
  totalUsers: number;
  activeUsers: number;
  totalExecutions: number;
  successfulExecutions: number;
  failedExecutions: number;
  systemAvailability: number;
  workerQueueDepth: number;
  isMockData?: boolean;
}

export interface ActivityEvent {
  id: string;
  type: "execution" | "project" | "snippet";
  message: string;
  language: LanguageId;
  status?: ExecutionStatus;
  timestamp: string;
}
