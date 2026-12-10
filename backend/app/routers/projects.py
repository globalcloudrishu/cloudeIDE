from fastapi import APIRouter, Depends, HTTPException, Response, status
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.models import Project, ProjectFile, User
from app.schemas import (
    ProjectCreateRequest,
    ProjectFileOut,
    ProjectOut,
    ProjectUpdateRequest,
)
from app.services.deps import get_current_user

router = APIRouter(prefix="/projects", tags=["projects"])


def _to_project_out(proj: Project) -> ProjectOut:
    return ProjectOut(
        id=proj.id,
        userId=proj.user_id,
        name=proj.name,
        language=proj.language,
        executionCount=proj.execution_count,
        createdAt=proj.created_at,
        updatedAt=proj.updated_at,
        files=[
            ProjectFileOut(
                id=f.id,
                projectId=f.project_id,
                filename=f.filename,
                sourceCode=f.source_code,
                createdAt=f.created_at,
                updatedAt=f.updated_at,
            )
            for f in proj.files
        ],
    )


@router.get("", response_model=list[ProjectOut])
def list_projects(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> list[ProjectOut]:
    rows = (
        db.query(Project)
        .filter(Project.user_id == current_user.id)
        .order_by(Project.updated_at.desc())
        .all()
    )
    return [_to_project_out(p) for p in rows]


@router.post("", response_model=ProjectOut, status_code=status.HTTP_201_CREATED)
def create_project(
    payload: ProjectCreateRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> ProjectOut:
    proj = Project(
        user_id=current_user.id,
        name=payload.name.strip(),
        language=payload.language,
    )
    db.add(proj)
    db.flush()

    for f in payload.files:
        db.add(
            ProjectFile(
                project_id=proj.id,
                filename=f.filename.strip(),
                source_code=f.sourceCode,
            )
        )

    db.commit()
    db.refresh(proj)
    return _to_project_out(proj)


@router.get("/{project_id}", response_model=ProjectOut)
def get_project(
    project_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> ProjectOut:
    proj = (
        db.query(Project)
        .filter(Project.id == project_id, Project.user_id == current_user.id)
        .first()
    )
    if not proj:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Project not found."
        )
    return _to_project_out(proj)


@router.put("/{project_id}", response_model=ProjectOut)
def update_project(
    project_id: str,
    payload: ProjectUpdateRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> ProjectOut:
    proj = (
        db.query(Project)
        .filter(Project.id == project_id, Project.user_id == current_user.id)
        .first()
    )
    if not proj:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Project not found."
        )

    if payload.name is not None:
        proj.name = payload.name.strip()
    if payload.language is not None:
        proj.language = payload.language
    if payload.files is not None:
        db.query(ProjectFile).filter(ProjectFile.project_id == proj.id).delete()
        for f in payload.files:
            db.add(
                ProjectFile(
                    project_id=proj.id,
                    filename=f.filename.strip(),
                    source_code=f.sourceCode,
                )
            )

    db.commit()
    db.refresh(proj)
    return _to_project_out(proj)


@router.delete("/{project_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_project(
    project_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> Response:
    proj = (
        db.query(Project)
        .filter(Project.id == project_id, Project.user_id == current_user.id)
        .first()
    )
    if not proj:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Project not found."
        )
    db.delete(proj)
    db.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)
