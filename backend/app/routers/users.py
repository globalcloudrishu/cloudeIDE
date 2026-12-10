from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.models import User, UserSettings
from app.schemas import UserOut, UserSettingsSchema
from app.services.deps import get_current_user

router = APIRouter(prefix="/users", tags=["users"])


@router.get("/me", response_model=UserOut)
def read_me(current_user: User = Depends(get_current_user)) -> UserOut:
    return UserOut(
        id=current_user.id,
        name=current_user.name,
        email=current_user.email,
        role=current_user.role,
        createdAt=current_user.created_at,
    )


@router.get("/me/settings", response_model=UserSettingsSchema)
def read_settings(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> UserSettingsSchema:
    settings = (
        db.query(UserSettings).filter(UserSettings.user_id == current_user.id).first()
    )
    if not settings:
        settings = UserSettings(user_id=current_user.id)
        db.add(settings)
        db.commit()
        db.refresh(settings)

    return UserSettingsSchema(
        id=settings.id,
        userId=settings.user_id,
        theme=settings.theme,  # type: ignore[arg-type]
        editorFontSize=settings.editor_font_size,
        tabSize=settings.tab_size,
        defaultLanguage=settings.default_language,  # type: ignore[arg-type]
        wordWrap=settings.word_wrap,
        minimap=settings.minimap,
        keybindings="standard",
    )


@router.put("/me/settings", response_model=UserSettingsSchema)
def update_settings(
    payload: UserSettingsSchema,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> UserSettingsSchema:
    settings = (
        db.query(UserSettings).filter(UserSettings.user_id == current_user.id).first()
    )
    if not settings:
        settings = UserSettings(user_id=current_user.id)
        db.add(settings)

    settings.theme = payload.theme
    settings.editor_font_size = payload.editorFontSize
    settings.tab_size = payload.tabSize
    settings.default_language = payload.defaultLanguage
    settings.word_wrap = payload.wordWrap
    settings.minimap = payload.minimap
    db.commit()
    db.refresh(settings)

    return UserSettingsSchema(
        id=settings.id,
        userId=settings.user_id,
        theme=settings.theme,  # type: ignore[arg-type]
        editorFontSize=settings.editor_font_size,
        tabSize=settings.tab_size,
        defaultLanguage=settings.default_language,  # type: ignore[arg-type]
        wordWrap=settings.word_wrap,
        minimap=settings.minimap,
        keybindings=payload.keybindings,
    )
