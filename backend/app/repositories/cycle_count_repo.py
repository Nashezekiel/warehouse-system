from __future__ import annotations

from sqlalchemy.orm import Session

from app.db.models.cycle_count import CycleCountSession


class CycleCountRepository:
    def __init__(self, db: Session) -> None:
        self.db = db

    def list(self, limit: int = 50) -> list[CycleCountSession]:
        return (
            self.db.query(CycleCountSession)
            .order_by(CycleCountSession.created_at.desc())
            .limit(limit)
            .all()
        )

    def create(self, session: CycleCountSession) -> CycleCountSession:
        self.db.add(session)
        self.db.commit()
        self.db.refresh(session)
        return session
