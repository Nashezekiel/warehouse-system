from __future__ import annotations

from sqlalchemy.orm import Session

from app.db.models.system_setting import StockRule, SystemSetting, UnitOfMeasure


class SystemSettingRepository:
    def __init__(self, db: Session) -> None:
        self.db = db

    def list(self) -> list[SystemSetting]:
        return (
            self.db.query(SystemSetting)
            .order_by(SystemSetting.section.asc(), SystemSetting.sort_order.asc())
            .all()
        )

    def count(self) -> int:
        return self.db.query(SystemSetting).count()

    def bulk_create(self, settings: list[SystemSetting]) -> None:
        self.db.add_all(settings)
        self.db.commit()

    def get_by_keys(self, keys: list[str]) -> list[SystemSetting]:
        if not keys:
            return []
        return (
            self.db.query(SystemSetting)
            .filter(SystemSetting.key.in_(keys))
            .all()
        )

    def commit(self) -> None:
        self.db.commit()


class UnitOfMeasureRepository:
    def __init__(self, db: Session) -> None:
        self.db = db

    def list(self) -> list[UnitOfMeasure]:
        return self.db.query(UnitOfMeasure).order_by(UnitOfMeasure.code.asc()).all()

    def count(self) -> int:
        return self.db.query(UnitOfMeasure).count()

    def bulk_create(self, uoms: list[UnitOfMeasure]) -> None:
        self.db.add_all(uoms)
        self.db.commit()

    def get(self, uom_id: int) -> UnitOfMeasure | None:
        return self.db.query(UnitOfMeasure).filter(UnitOfMeasure.id == uom_id).first()

    def get_by_code(self, code: str) -> UnitOfMeasure | None:
        return (
            self.db.query(UnitOfMeasure)
            .filter(UnitOfMeasure.code == code)
            .first()
        )

    def create(self, uom: UnitOfMeasure) -> UnitOfMeasure:
        self.db.add(uom)
        self.db.commit()
        self.db.refresh(uom)
        return uom

    def update(self, uom: UnitOfMeasure) -> UnitOfMeasure:
        self.db.commit()
        self.db.refresh(uom)
        return uom

    def delete(self, uom: UnitOfMeasure) -> None:
        self.db.delete(uom)
        self.db.commit()


class StockRuleRepository:
    def __init__(self, db: Session) -> None:
        self.db = db

    def list(self) -> list[StockRule]:
        return self.db.query(StockRule).order_by(StockRule.sku.asc()).all()

    def count(self) -> int:
        return self.db.query(StockRule).count()

    def bulk_create(self, rules: list[StockRule]) -> None:
        self.db.add_all(rules)
        self.db.commit()

    def get(self, rule_id: int) -> StockRule | None:
        return self.db.query(StockRule).filter(StockRule.id == rule_id).first()

    def get_by_sku(self, sku: str) -> StockRule | None:
        return (
            self.db.query(StockRule)
            .filter(StockRule.sku == sku)
            .first()
        )

    def create(self, rule: StockRule) -> StockRule:
        self.db.add(rule)
        self.db.commit()
        self.db.refresh(rule)
        return rule

    def update(self, rule: StockRule) -> StockRule:
        self.db.commit()
        self.db.refresh(rule)
        return rule

    def delete(self, rule: StockRule) -> None:
        self.db.delete(rule)
        self.db.commit()
