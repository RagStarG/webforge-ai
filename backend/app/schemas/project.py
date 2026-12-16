from datetime import datetime
from typing import Literal
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field


ProjectStatus = Literal["draft", "generated", "archived"]


class ProjectFileRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    project_id: UUID
    path: str
    content: str
    language: str
    updated_at: datetime


class ProjectFileInput(BaseModel):
    path: str = Field(min_length=1, max_length=255)
    content: str = Field(min_length=1, max_length=500000)
    language: str = Field(default="html", min_length=1, max_length=32)


class ProjectCreate(BaseModel):
    name: str = Field(min_length=1, max_length=120)
    description: str | None = Field(default=None, max_length=2000)
    prompt: str = Field(min_length=1, max_length=20000)
    framework: str = Field(default="nextjs", min_length=1, max_length=50)
    status: ProjectStatus = "draft"
    initial_files: list[ProjectFileInput] = Field(default_factory=list)


class ProjectUpdate(BaseModel):
    name: str | None = Field(default=None, min_length=1, max_length=120)
    description: str | None = Field(default=None, max_length=2000)
    prompt: str | None = Field(default=None, min_length=1, max_length=20000)
    status: ProjectStatus | None = None


class ProjectRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    owner_id: str
    name: str
    description: str | None
    prompt: str
    framework: str
    status: str
    created_at: datetime
    updated_at: datetime
    files: list[ProjectFileRead] = Field(default_factory=list)


class ProjectListResponse(BaseModel):
    items: list[ProjectRead]
    total: int
