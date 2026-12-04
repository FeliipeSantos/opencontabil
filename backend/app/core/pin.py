"""PIN of the Gestão Contábil (Clientes, Recebimentos, Geração de DAS).

The PIN is set in Ajustes > Perfil (it asks for the account password) and stored like a
password (scrypt). The Gestão Contábil starts locked; typing the PIN opens it for the current
login session only. The screen locks it again when the user leaves the Gestão Contábil, reloads
or closes the page; the server also closes it after PIN_IDLE_MS without use, on logout and when
the PIN changes.
While closed, every call under /api/clients answers 423.
"""

import re

from flask import request
from sqlalchemy import update

from app.core.auth import COOKIE_NAME, _token_hash
from app.core.database import now_ms
from app.core.models import Session, User
from app.extensions import db

PIN_PATTERN = re.compile(r"^\d{4,8}$")
PIN_FORMAT_MESSAGE = "O PIN precisa ter de 4 a 8 números."
LOCKED_MESSAGE = "A Gestão Contábil está bloqueada. Digite o PIN para abrir."
# fecha sozinho depois de 30 minutos sem usar a Gestão Contábil
PIN_IDLE_MS = 30 * 60 * 1000
# renova o prazo no banco no máximo uma vez por minuto
RENEW_AFTER_MS = 60 * 1000
# API da Gestão Contábil: clientes, recebimentos (com tipos de serviço) e DAS
PROTECTED_PREFIX = "/api/clients"


def current_session() -> Session | None:
    token = request.cookies.get(COOKIE_NAME)
    return db.session.get(Session, _token_hash(token)) if token else None


def pin_enabled(username: str) -> bool:
    user = db.session.get(User, username)
    return bool(user and user.pin_hash)


def is_unlocked(session: Session | None, now: int | None = None) -> bool:
    if session is None or session.pin_unlocked_at is None:
        return False
    return (now or now_ms()) - session.pin_unlocked_at < PIN_IDLE_MS


def unlock(session: Session | None) -> None:
    if session is not None:
        session.pin_unlocked_at = now_ms()


def lock_all(username: str) -> None:
    """Closes the Gestão Contábil in every session of the user (PIN changed or removed)."""
    db.session.execute(update(Session).where(Session.username == username).values(pin_unlocked_at=None))


def blocked(path: str, username: str) -> bool:
    """True when this API call belongs to the Gestão Contábil and the PIN was not typed.
    An open session has its idle time renewed."""
    if path != PROTECTED_PREFIX and not path.startswith(PROTECTED_PREFIX + "/"):
        return False
    if not pin_enabled(username):
        return False
    session = current_session()
    now = now_ms()
    if not is_unlocked(session, now):
        return True
    if now - session.pin_unlocked_at >= RENEW_AFTER_MS:
        session.pin_unlocked_at = now
        db.session.commit()
    return False


def status(username: str) -> dict:
    enabled = pin_enabled(username)
    return {"enabled": enabled, "unlocked": not enabled or is_unlocked(current_session())}


def valid_pin(pin) -> bool:
    return isinstance(pin, str) and bool(PIN_PATTERN.match(pin))
