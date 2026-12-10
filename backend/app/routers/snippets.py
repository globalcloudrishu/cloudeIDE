from fastapi import APIRouter, Depends, HTTPException, Response, status
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.models import Snippet, User
from app.schemas import SnippetCreateRequest, SnippetOut, SnippetUpdateRequest
from app.services.deps import get_current_user

router = APIRouter(prefix="/snippets", tags=["snippets"])


def _to_snippet_out(s: Snippet) -> SnippetOut:
    tags = [t for t in s.tags.split(",") if t] if s.tags else []
    return SnippetOut(
        id=s.id,
        userId=s.user_id,
        title=s.title,
        description=s.description,
        language=s.language,
        sourceCode=s.source_code,
        tags=tags,
        createdAt=s.created_at,
    )


@router.get("", response_model=list[SnippetOut])
def list_snippets(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> list[SnippetOut]:
    rows = (
        db.query(Snippet)
        .filter(Snippet.user_id == current_user.id)
        .order_by(Snippet.created_at.desc())
        .all()
    )
    return [_to_snippet_out(s) for s in rows]


@router.post("", response_model=SnippetOut, status_code=status.HTTP_201_CREATED)
def create_snippet(
    payload: SnippetCreateRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> SnippetOut:
    snippet = Snippet(
        user_id=current_user.id,
        title=payload.title.strip(),
        description=payload.description.strip(),
        language=payload.language,
        source_code=payload.sourceCode,
        tags=",".join(t.strip() for t in payload.tags if t.strip()),
    )
    db.add(snippet)
    db.commit()
    db.refresh(snippet)
    return _to_snippet_out(snippet)


@router.put("/{snippet_id}", response_model=SnippetOut)
def update_snippet(
    snippet_id: str,
    payload: SnippetUpdateRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> SnippetOut:
    snippet = (
        db.query(Snippet)
        .filter(Snippet.id == snippet_id, Snippet.user_id == current_user.id)
        .first()
    )
    if not snippet:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Snippet not found."
        )

    if payload.title is not None:
        snippet.title = payload.title.strip()
    if payload.description is not None:
        snippet.description = payload.description.strip()
    if payload.language is not None:
        snippet.language = payload.language
    if payload.sourceCode is not None:
        snippet.source_code = payload.sourceCode
    if payload.tags is not None:
        snippet.tags = ",".join(t.strip() for t in payload.tags if t.strip())

    db.commit()
    db.refresh(snippet)
    return _to_snippet_out(snippet)


@router.delete("/{snippet_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_snippet(
    snippet_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> Response:
    snippet = (
        db.query(Snippet)
        .filter(Snippet.id == snippet_id, Snippet.user_id == current_user.id)
        .first()
    )
    if not snippet:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Snippet not found."
        )
    db.delete(snippet)
    db.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)
