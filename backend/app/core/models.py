"""Core tables: users, login sessions and installation settings (prefix core_)."""

from sqlalchemy import ForeignKey, Index, Integer, LargeBinary, Text
from sqlalchemy.orm import Mapped, mapped_column

from app.extensions import db


class User(db.Model):
    """User account; the password is stored as scrypt$<salt>$<hash>."""

    __tablename__ = "core_users"

    username: Mapped[str] = mapped_column(Text, primary_key=True)
    password_hash: Mapped[str] = mapped_column(Text, nullable=False)
    created_at: Mapped[str] = mapped_column(Text, nullable=False)
    updated_at: Mapped[str] = mapped_column(Text, nullable=False)
    # perfil (Meu perfil): nome de exibição e avatar; sem avatar, a tela usa as iniciais
    display_name: Mapped[str | None] = mapped_column(Text)
    # "preset:<semente>" (ilustração gerada na tela) ou "image" (foto enviada, em avatar_image)
    avatar: Mapped[str | None] = mapped_column(Text)
    avatar_image: Mapped[bytes | None] = mapped_column(LargeBinary, deferred=True)
    avatar_mime: Mapped[str | None] = mapped_column(Text)
    # PIN da Gestão Contábil (Ajustes > Perfil), guardado como a senha: scrypt$<salt>$<hash>
    pin_hash: Mapped[str | None] = mapped_column(Text)


class Session(db.Model):
    """Login session; only the SHA-256 of the token is stored. Times in milliseconds."""

    __tablename__ = "core_sessions"
    __table_args__ = (Index("core_sessions_expires_at", "expires_at"),)

    token_hash: Mapped[str] = mapped_column(Text, primary_key=True)
    username: Mapped[str] = mapped_column(Text, ForeignKey("core_users.username", ondelete="CASCADE", onupdate="CASCADE"), nullable=False)
    created_at: Mapped[int] = mapped_column(Integer, nullable=False)
    expires_at: Mapped[int] = mapped_column(Integer, nullable=False)
    # quando o PIN da Gestão Contábil foi digitado (ou usado pela última vez) nesta sessão
    pin_unlocked_at: Mapped[int | None] = mapped_column(Integer)


class NotificationState(db.Model):
    """When the user last opened the notification center: items after it count as new."""

    __tablename__ = "core_notification_state"

    username: Mapped[str] = mapped_column(Text, ForeignKey("core_users.username", ondelete="CASCADE", onupdate="CASCADE"), primary_key=True)
    seen_at: Mapped[str] = mapped_column(Text, nullable=False)


class AppSetting(db.Model):
    """Setting of the whole installation, changed on the screen (e.g. the AI API key in Integrações).
    Values are kept as text; secrets are never sent back to the screen."""

    __tablename__ = "core_settings"

    key: Mapped[str] = mapped_column(Text, primary_key=True)
    value: Mapped[str] = mapped_column(Text, nullable=False)
    updated_at: Mapped[str] = mapped_column(Text, nullable=False)
    updated_by: Mapped[str | None] = mapped_column(Text, ForeignKey("core_users.username", ondelete="SET NULL", onupdate="CASCADE"))
