from datetime import datetime
from typing import Literal

from pydantic import BaseModel, ConfigDict, EmailStr, Field

LanguageId = Literal["python", "c", "cpp", "java", "javascript"]
ExecutionStatus = Literal[
    "queued", "running", "completed", "failed", "timeout", "compile_error"
]


class UserOut(BaseModel):
    id: str
    name: str
    email: EmailStr
    role: str
    createdAt: datetime


class RegisterRequest(BaseModel):
    name: str = Field(min_length=2, max_length=120)
    email: EmailStr
    password: str = Field(min_length=8, max_length=128)


class LoginRequest(BaseModel):
    email: EmailStr
    password: str = Field(min_length=1, max_length=128)


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserOut


class ForgotPasswordRequest(BaseModel):
    email: EmailStr


class ResetPasswordRequest(BaseModel):
    token: str = Field(min_length=6, max_length=256)
    new_password: str = Field(min_length=8, max_length=128)


class ProjectFileIn(BaseModel):
    filename: str = Field(min_length=1, max_length=140)
    sourceCode: str = Field(max_length=200_000)


class ProjectFileOut(BaseModel):
    id: str
    projectId: str
    filename: str
    sourceCode: str
    createdAt: datetime
    updatedAt: datetime


class ProjectCreateRequest(BaseModel):
    name: str = Field(min_length=1, max_length=140)
    language: LanguageId
    files: list[ProjectFileIn] = Field(min_length=1, max_length=20)


class ProjectUpdateRequest(BaseModel):
    name: str | None = Field(default=None, min_length=1, max_length=140)
    language: LanguageId | None = None
    files: list[ProjectFileIn] | None = Field(default=None, min_length=1, max_length=20)


class ProjectOut(BaseModel):
    id: str
    userId: str
    name: str
    language: str
    executionCount: int
    files: list[ProjectFileOut]
    createdAt: datetime
    updatedAt: datetime


class SnippetCreateRequest(BaseModel):
    title: str = Field(min_length=1, max_length=160)
    description: str = Field(default="", max_length=1000)
    language: LanguageId
    sourceCode: str = Field(min_length=1, max_length=100_000)
    tags: list[str] = Field(default_factory=list, max_length=15)


class SnippetUpdateRequest(BaseModel):
    title: str | None = Field(default=None, min_length=1, max_length=160)
    description: str | None = Field(default=None, max_length=1000)
    language: LanguageId | None = None
    sourceCode: str | None = Field(default=None, min_length=1, max_length=100_000)
    tags: list[str] | None = Field(default=None, max_length=15)


class SnippetOut(BaseModel):
    id: str
    userId: str
    title: str
    description: str
    language: str
    sourceCode: str
    tags: list[str]
    createdAt: datetime


class ExecutionCreateRequest(BaseModel):
    language: LanguageId
    source_code: str = Field(min_length=1, max_length=65_536)
    stdin: str = Field(default="", max_length=16_384)
    project_id: str | None = None


class ExecutionOut(BaseModel):
    id: str
    userId: str
    projectId: str | None = None
    projectName: str | None = None
    language: str
    sourceCode: str
    stdin: str
    status: str
    stdout: str
    stderr: str
    exitCode: int | None
    executionTimeMs: int
    createdAt: datetime


class UserSettingsSchema(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str = "set_default"
    userId: str = ""
    theme: Literal["codeforge-dark", "vs-dark", "hc-black"] = "codeforge-dark"
    editorFontSize: int = Field(default=13, ge=10, le=24)
    tabSize: int = Field(default=4, ge=2, le=8)
    defaultLanguage: LanguageId = "python"
    wordWrap: bool = False
    minimap: bool = False
    keybindings: Literal["standard", "vim"] = "standard"


class AdminLanguageConfigSchema(BaseModel):
    id: LanguageId
    name: str = Field(min_length=1, max_length=64)
    version: str = Field(min_length=1, max_length=64)
    dockerImage: str = Field(min_length=1, max_length=128)
    enabled: bool = True
    timeoutSeconds: int = Field(default=5, ge=1, le=30)
    memoryLimitMb: int = Field(default=128, ge=32, le=1024)


class AdminStatsOut(BaseModel):
    totalUsers: int
    activeUsers: int
    totalExecutions: int
    successfulExecutions: int
    failedExecutions: int
    systemAvailability: float
    workerQueueDepth: int
