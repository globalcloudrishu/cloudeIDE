import {
  AdminLanguageConfig,
  AdminStats,
  ExecutionRecord,
  LanguageId,
  Project,
  Snippet,
  User,
  UserSettings,
} from "@/types";
import {
  DEFAULT_LANGUAGE_CONFIGS,
  DEFAULT_USER_SETTINGS,
  INITIAL_EXECUTIONS,
  INITIAL_PROJECTS,
  INITIAL_SNIPPETS,
} from "./mockData";
import { getLanguageMeta } from "@/lib/languages";

const API_BASE =
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000/api/v1";

const STORAGE_KEYS = {
  token: "codeforge_access_token",
  user: "codeforge_user",
  projects: "codeforge_projects",
  snippets: "codeforge_snippets",
  executions: "codeforge_executions",
  settings: "codeforge_settings",
  languages: "codeforge_admin_languages",
};

function isBrowser(): boolean {
  return typeof window !== "undefined";
}

function readStorage<T>(key: string, fallback: T): T {
  if (!isBrowser()) return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeStorage<T>(key: string, value: T): void {
  if (!isBrowser()) return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore quota errors in restricted browsers
  }
}

export function getAuthToken(): string | null {
  if (!isBrowser()) return null;
  return window.localStorage.getItem(STORAGE_KEYS.token);
}

export function setAuthSession(token: string, user: User): void {
  if (!isBrowser()) return;
  window.localStorage.setItem(STORAGE_KEYS.token, token);
  writeStorage(STORAGE_KEYS.user, user);
}

export function clearAuthSession(): void {
  if (!isBrowser()) return;
  window.localStorage.removeItem(STORAGE_KEYS.token);
  window.localStorage.removeItem(STORAGE_KEYS.user);
}

export function getStoredUser(): User | null {
  return readStorage<User | null>(STORAGE_KEYS.user, null);
}

async function apiRequest<T>(
  path: string,
  options: RequestInit = {}
): Promise<{ ok: true; data: T } | { ok: false; error: string; status: number }> {
  const token = getAuthToken();
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(options.headers as Record<string, string> | undefined),
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  try {
    const res = await fetch(`${API_BASE}${path}`, {
      ...options,
      headers,
    });
    if (!res.ok) {
      let detail = `Request failed with status ${res.status}`;
      try {
        const body = (await res.json()) as { detail?: string };
        if (body?.detail) detail = body.detail;
      } catch {
        // Non-JSON error body
      }
      return { ok: false, error: detail, status: res.status };
    }
    if (res.status === 204) {
      return { ok: true, data: undefined as T };
    }
    const data = (await res.json()) as T;
    return { ok: true, data };
  } catch {
    return {
      ok: false,
      error: "Backend API unreachable",
      status: 0,
    };
  }
}

export const authService = {
  async login(email: string, password: string) {
    const res = await apiRequest<{ access_token: string; user: User }>(
      "/auth/login",
      {
        method: "POST",
        body: JSON.stringify({ email, password }),
      }
    );
    if (res.ok) {
      setAuthSession(res.data.access_token, res.data.user);
    }
    return res;
  },

  async register(name: string, email: string, password: string) {
    const res = await apiRequest<{ access_token: string; user: User }>(
      "/auth/register",
      {
        method: "POST",
        body: JSON.stringify({ name, email, password }),
      }
    );
    if (res.ok) {
      setAuthSession(res.data.access_token, res.data.user);
    }
    return res;
  },

  async fetchMe() {
    return apiRequest<User>("/users/me");
  },

  async requestPasswordReset(email: string) {
    return apiRequest<{ message: string }>("/auth/forgot-password", {
      method: "POST",
      body: JSON.stringify({ email }),
    });
  },

  async resetPassword(token: string, newPassword: string) {
    return apiRequest<{ message: string }>("/auth/reset-password", {
      method: "POST",
      body: JSON.stringify({ token, new_password: newPassword }),
    });
  },

  logout() {
    clearAuthSession();
  },
};

export const projectService = {
  async list(): Promise<{ items: Project[]; source: "api" | "local" }> {
    const res = await apiRequest<Project[]>("/projects");
    if (res.ok) {
      return { items: res.data, source: "api" };
    }
    return {
      items: readStorage<Project[]>(STORAGE_KEYS.projects, INITIAL_PROJECTS),
      source: "local",
    };
  },

  async getById(id: string): Promise<Project | null> {
    const res = await apiRequest<Project>(`/projects/${id}`);
    if (res.ok) return res.data;
    const local = readStorage<Project[]>(
      STORAGE_KEYS.projects,
      INITIAL_PROJECTS
    );
    return local.find((p) => p.id === id) ?? null;
  },

  async create(input: {
    name: string;
    language: LanguageId;
    sourceCode?: string;
  }): Promise<Project> {
    const meta = getLanguageMeta(input.language);
    const code = input.sourceCode ?? meta.starterCode;
    const res = await apiRequest<Project>("/projects", {
      method: "POST",
      body: JSON.stringify({
        name: input.name,
        language: input.language,
        files: [{ filename: meta.defaultFilename, sourceCode: code }],
      }),
    });
    if (res.ok) return res.data;

    const now = new Date().toISOString();
    const projectId = `prj_${Date.now().toString(36)}`;
    const newProject: Project = {
      id: projectId,
      userId: getStoredUser()?.id ?? "usr_demo_01",
      name: input.name,
      language: input.language,
      executionCount: 0,
      createdAt: now,
      updatedAt: now,
      files: [
        {
          id: `file_${Date.now().toString(36)}`,
          projectId,
          filename: meta.defaultFilename,
          sourceCode: code,
          createdAt: now,
          updatedAt: now,
        },
      ],
    };
    const current = readStorage<Project[]>(
      STORAGE_KEYS.projects,
      INITIAL_PROJECTS
    );
    writeStorage(STORAGE_KEYS.projects, [newProject, ...current]);
    return newProject;
  },

  async update(
    id: string,
    patch: {
      name?: string;
      language?: LanguageId;
      files?: Array<{ filename: string; sourceCode: string }>;
    }
  ): Promise<Project | null> {
    const res = await apiRequest<Project>(`/projects/${id}`, {
      method: "PUT",
      body: JSON.stringify(patch),
    });
    if (res.ok) return res.data;

    const current = readStorage<Project[]>(
      STORAGE_KEYS.projects,
      INITIAL_PROJECTS
    );
    let updated: Project | null = null;
    const next = current.map((proj) => {
      if (proj.id !== id) return proj;
      const now = new Date().toISOString();
      updated = {
        ...proj,
        name: patch.name ?? proj.name,
        language: patch.language ?? proj.language,
        updatedAt: now,
        files: patch.files
          ? patch.files.map((f, idx) => ({
              id: proj.files[idx]?.id ?? `file_${Date.now()}_${idx}`,
              projectId: proj.id,
              filename: f.filename,
              sourceCode: f.sourceCode,
              createdAt: proj.files[idx]?.createdAt ?? now,
              updatedAt: now,
            }))
          : proj.files,
      };
      return updated;
    });
    writeStorage(STORAGE_KEYS.projects, next);
    return updated;
  },

  async remove(id: string): Promise<boolean> {
    const res = await apiRequest<void>(`/projects/${id}`, {
      method: "DELETE",
    });
    if (res.ok) return true;
    const current = readStorage<Project[]>(
      STORAGE_KEYS.projects,
      INITIAL_PROJECTS
    );
    writeStorage(
      STORAGE_KEYS.projects,
      current.filter((p) => p.id !== id)
    );
    return true;
  },
};

export const snippetService = {
  async list(): Promise<{ items: Snippet[]; source: "api" | "local" }> {
    const res = await apiRequest<Snippet[]>("/snippets");
    if (res.ok) return { items: res.data, source: "api" };
    return {
      items: readStorage<Snippet[]>(STORAGE_KEYS.snippets, INITIAL_SNIPPETS),
      source: "local",
    };
  },

  async create(input: {
    title: string;
    description: string;
    language: LanguageId;
    sourceCode: string;
    tags: string[];
  }): Promise<Snippet> {
    const res = await apiRequest<Snippet>("/snippets", {
      method: "POST",
      body: JSON.stringify(input),
    });
    if (res.ok) return res.data;

    const item: Snippet = {
      id: `snp_${Date.now().toString(36)}`,
      userId: getStoredUser()?.id ?? "usr_demo_01",
      title: input.title,
      description: input.description,
      language: input.language,
      sourceCode: input.sourceCode,
      tags: input.tags,
      createdAt: new Date().toISOString(),
    };
    const current = readStorage<Snippet[]>(
      STORAGE_KEYS.snippets,
      INITIAL_SNIPPETS
    );
    writeStorage(STORAGE_KEYS.snippets, [item, ...current]);
    return item;
  },

  async update(
    id: string,
    patch: Partial<Omit<Snippet, "id" | "userId" | "createdAt">>
  ): Promise<Snippet | null> {
    const res = await apiRequest<Snippet>(`/snippets/${id}`, {
      method: "PUT",
      body: JSON.stringify(patch),
    });
    if (res.ok) return res.data;

    const current = readStorage<Snippet[]>(
      STORAGE_KEYS.snippets,
      INITIAL_SNIPPETS
    );
    let updated: Snippet | null = null;
    const next = current.map((s) => {
      if (s.id !== id) return s;
      updated = { ...s, ...patch };
      return updated;
    });
    writeStorage(STORAGE_KEYS.snippets, next);
    return updated;
  },

  async remove(id: string): Promise<boolean> {
    const res = await apiRequest<void>(`/snippets/${id}`, {
      method: "DELETE",
    });
    if (res.ok) return true;
    const current = readStorage<Snippet[]>(
      STORAGE_KEYS.snippets,
      INITIAL_SNIPPETS
    );
    writeStorage(
      STORAGE_KEYS.snippets,
      current.filter((s) => s.id !== id)
    );
    return true;
  },
};

export const executionService = {
  /**
   * Executes code ONLY via the remote server compiler engine.
   * Never fabricates a successful execution result when the backend is offline.
   */
  async execute(payload: {
    language: LanguageId;
    sourceCode: string;
    stdin: string;
    projectId?: string | null;
    projectName?: string;
  }): Promise<
    | { ok: true; record: ExecutionRecord }
    | { ok: false; error: string; status: number }
  > {
    const res = await apiRequest<ExecutionRecord>("/executions", {
      method: "POST",
      body: JSON.stringify({
        language: payload.language,
        source_code: payload.sourceCode,
        stdin: payload.stdin,
        project_id: payload.projectId ?? null,
      }),
    });

    if (!res.ok) {
      return {
        ok: false,
        error:
          res.status === 0
            ? "Execution engine unreachable. Start the FastAPI backend and Docker worker on port 8000 to compile and run code remotely."
            : res.error,
        status: res.status,
      };
    }

    const record = res.data;
    const local = readStorage<ExecutionRecord[]>(
      STORAGE_KEYS.executions,
      INITIAL_EXECUTIONS
    );
    writeStorage(STORAGE_KEYS.executions, [record, ...local.slice(0, 49)]);
    return { ok: true, record };
  },

  async list(): Promise<{ items: ExecutionRecord[]; source: "api" | "local" }> {
    const res = await apiRequest<ExecutionRecord[]>("/executions");
    if (res.ok) return { items: res.data, source: "api" };
    return {
      items: readStorage<ExecutionRecord[]>(
        STORAGE_KEYS.executions,
        INITIAL_EXECUTIONS
      ),
      source: "local",
    };
  },
};

export const settingsService = {
  async get(): Promise<UserSettings> {
    const res = await apiRequest<UserSettings>("/users/me/settings");
    if (res.ok) return res.data;
    return readStorage<UserSettings>(
      STORAGE_KEYS.settings,
      DEFAULT_USER_SETTINGS
    );
  },

  async save(settings: UserSettings): Promise<UserSettings> {
    const res = await apiRequest<UserSettings>("/users/me/settings", {
      method: "PUT",
      body: JSON.stringify(settings),
    });
    if (res.ok) {
      writeStorage(STORAGE_KEYS.settings, res.data);
      return res.data;
    }
    writeStorage(STORAGE_KEYS.settings, settings);
    return settings;
  },
};

export const adminService = {
  async getHealth(): Promise<{
    reachable: boolean;
    status: string;
    dockerAvailable?: boolean;
  }> {
    const res = await apiRequest<{
      status: string;
      docker_available?: boolean;
    }>("/health");
    if (res.ok) {
      return {
        reachable: true,
        status: res.data.status,
        dockerAvailable: res.data.docker_available,
      };
    }
    return { reachable: false, status: "unreachable" };
  },

  async getStats(): Promise<{
    stats: AdminStats | null;
    error?: string;
  }> {
    const res = await apiRequest<AdminStats>("/admin/stats");
    if (res.ok) return { stats: res.data };
    return { stats: null, error: res.error };
  },

  async getUsers(): Promise<{ users: User[]; error?: string }> {
    const res = await apiRequest<User[]>("/admin/users");
    if (res.ok) return { users: res.data };
    return { users: [], error: res.error };
  },

  async getLanguages(): Promise<AdminLanguageConfig[]> {
    const res = await apiRequest<AdminLanguageConfig[]>("/admin/languages");
    if (res.ok) return res.data;
    return readStorage<AdminLanguageConfig[]>(
      STORAGE_KEYS.languages,
      DEFAULT_LANGUAGE_CONFIGS
    );
  },

  async updateLanguage(
    config: AdminLanguageConfig
  ): Promise<AdminLanguageConfig> {
    const res = await apiRequest<AdminLanguageConfig>("/admin/languages", {
      method: "POST",
      body: JSON.stringify(config),
    });
    if (res.ok) return res.data;

    const current = readStorage<AdminLanguageConfig[]>(
      STORAGE_KEYS.languages,
      DEFAULT_LANGUAGE_CONFIGS
    );
    const next = current.map((l) => (l.id === config.id ? config : l));
    writeStorage(STORAGE_KEYS.languages, next);
    return config;
  },
};
