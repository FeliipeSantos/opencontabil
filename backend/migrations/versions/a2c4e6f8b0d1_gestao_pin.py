"""gestao pin: PIN of the Gestão Contábil and its unlock per session

Revision ID: a2c4e6f8b0d1
Revises: f7a9b1c3d5e8
Create Date: 2026-12-04 10:00:00.000000

"""

import sqlalchemy as sa
from alembic import op

# revision identifiers, used by Alembic.
revision = "a2c4e6f8b0d1"
down_revision = "f7a9b1c3d5e8"
branch_labels = None
depends_on = None


def upgrade():
    with op.batch_alter_table("core_users") as batch_op:
        batch_op.add_column(sa.Column("pin_hash", sa.Text(), nullable=True))
    with op.batch_alter_table("core_sessions") as batch_op:
        batch_op.add_column(sa.Column("pin_unlocked_at", sa.Integer(), nullable=True))


def downgrade():
    # DROP COLUMN direto (SQLite 3.35+), como em 4c7e1f2a9b3d: recriar a tabela esbarra nas chaves estrangeiras
    op.drop_column("core_sessions", "pin_unlocked_at")
    op.drop_column("core_users", "pin_hash")
