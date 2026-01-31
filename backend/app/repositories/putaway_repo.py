from __future__ import annotations

from sqlalchemy.orm import Session

from app.db.models.putaway import PutawayTask


class PutawayRepository:
    def __init__(self, db: Session) -> None:
        self.db = db

    def list(self, limit: int = 50) -> list[PutawayTask]:
        return (
            self.db.query(PutawayTask)
            .order_by(PutawayTask.created_at.desc())
            .limit(limit)
            .all()
        )

    def create(self, task: PutawayTask) -> PutawayTask:
        self.db.add(task)
        self.db.commit()
        self.db.refresh(task)
        return task
