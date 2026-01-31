from __future__ import annotations

from typing import Any

from sqlalchemy.orm import Session

from app.db.models.system_setting import StockRule, SystemSetting, UnitOfMeasure
from app.repositories.system_setting_repo import (
    StockRuleRepository,
    SystemSettingRepository,
    UnitOfMeasureRepository,
)
from app.schemas.settings import (
    SettingUpdateItem,
    StockRuleCreate,
    StockRuleUpdate,
    UnitOfMeasureCreate,
    UnitOfMeasureUpdate,
)


DEFAULT_SECTIONS: list[dict[str, Any]] = [
    {
        "id": "general",
        "title": "General Settings",
        "iconType": "sliders",
        "settings": [
            {"key": "company_name", "label": "Company Name", "type": "text", "value": "Global Warehouse Inc."},
            {"key": "warehouse_code", "label": "Warehouse Code", "type": "text", "value": "WH-001"},
            {
                "key": "timezone",
                "label": "Timezone",
                "type": "select",
                "value": "UTC-05:00",
                "options": ["UTC-05:00", "UTC-08:00", "UTC+00:00", "UTC+05:30"],
            },
        ],
    },
    {
        "id": "stock",
        "title": "Stock Management",
        "iconType": "database",
        "settings": [
            {"key": "auto_reorder", "label": "Enable Auto Reorder", "type": "toggle", "value": True},
            {"key": "stock_alert_threshold", "label": "Stock Alert Threshold (%)", "type": "number", "value": 20},
            {"key": "allow_negative_stock", "label": "Allow Negative Stock", "type": "toggle", "value": False},
        ],
    },
    {
        "id": "security",
        "title": "Security Settings",
        "iconType": "shield",
        "settings": [
            {"key": "password_min_length", "label": "Password Minimum Length", "type": "number", "value": 8},
            {"key": "session_timeout", "label": "Session Timeout (minutes)", "type": "number", "value": 30},
            {"key": "require_2fa", "label": "Require Two-Factor Authentication", "type": "toggle", "value": False},
        ],
    },
    {
        "id": "operations",
        "title": "Operational Parameters",
        "iconType": "zap",
        "settings": [
            {"key": "barcode_format", "label": "Barcode Format", "type": "select", "value": "EAN-13", "options": ["EAN-13", "Code128", "QR Code"]},
            {"key": "batch_processing", "label": "Enable Batch Processing", "type": "toggle", "value": True},
            {"key": "audit_retention", "label": "Audit Log Retention (days)", "type": "number", "value": 365},
        ],
    },
]

DEFAULT_UOMS = [
    {"code": "pcs", "name": "Pieces", "category": "Count"},
    {"code": "kg", "name": "Kilogram", "category": "Weight"},
    {"code": "m", "name": "Meter", "category": "Length"},
    {"code": "box", "name": "Box", "category": "Container"},
    {"code": "ltr", "name": "Liter", "category": "Volume"},
    {"code": "hr", "name": "Hour", "category": "Time"},
]

DEFAULT_STOCK_RULES = [
    {"sku": "SKU-001", "min_level": 100, "max_level": 500, "reorder_qty": 200, "lead_time_days": 7},
    {"sku": "SKU-002", "min_level": 80, "max_level": 400, "reorder_qty": 150, "lead_time_days": 7},
    {"sku": "SKU-003", "min_level": 20, "max_level": 100, "reorder_qty": 50, "lead_time_days": 14},
]

DEFAULT_CHANGE_LOG = [
    {"key": "auto_reorder", "label": "Enable Auto Reorder", "value": "Enabled", "timestamp": "Dec 15, 2024 14:32"},
    {"key": "password_min_length", "label": "Password Minimum Length", "value": "Increased to 10", "timestamp": "Dec 15, 2024 09:18"},
    {"key": "audit_retention", "label": "Audit Log Retention", "value": "540 days", "timestamp": "Dec 14, 2024 18:02"},
]

DEFAULT_INTEGRATIONS = [
    {"name": "NetSuite ERP", "status": "connected", "lastSync": "2 mins ago", "description": "Inventory & purchasing sync via webhook"},
    {"name": "Shopify Plus", "status": "degraded", "lastSync": "18 mins ago", "description": "Order ingest slowed due to rate limiting"},
    {"name": "Okta", "status": "connected", "lastSync": "Just now", "description": "SCIM provisioning + SSO"},
    {"name": "PowerBI", "status": "offline", "lastSync": "4 hrs ago", "description": "Manual refresh required"},
]

DEFAULT_DEPLOYMENTS = [
    {"id": "DEP-204", "summary": "Introduced warehouse zoning & alerts", "actor": "release-bot", "timestamp": "Dec 15, 2024 06:45", "environment": "production"},
    {"id": "DEP-203", "summary": "Patch: inbound ASN validation", "actor": "j.smith", "timestamp": "Dec 14, 2024 21:10", "environment": "production"},
    {"id": "DEP-202", "summary": "Feature flags cleanup", "actor": "release-bot", "timestamp": "Dec 13, 2024 11:31", "environment": "staging"},
]


class SettingsService:
    def __init__(self, db: Session) -> None:
        self.settings_repo = SystemSettingRepository(db)
        self.uom_repo = UnitOfMeasureRepository(db)
        self.stock_rule_repo = StockRuleRepository(db)

    def get_settings(self) -> dict[str, Any]:
        self._ensure_seed_data()

        sections = self._build_sections()
        uoms = [
            {"id": uom.id, "code": uom.code, "name": uom.name, "category": uom.category}
            for uom in self.uom_repo.list()
        ]
        stock_rules = [
            {
                "id": rule.id,
                "sku": rule.sku,
                "minLevel": float(rule.min_level),
                "maxLevel": float(rule.max_level),
                "reorderQty": float(rule.reorder_qty),
                "leadTime": rule.lead_time_days,
            }
            for rule in self.stock_rule_repo.list()
        ]

        return {
            "sections": sections,
            "uoms": uoms,
            "stockRules": stock_rules,
            "changeLog": DEFAULT_CHANGE_LOG,
            "integrations": DEFAULT_INTEGRATIONS,
            "deployments": DEFAULT_DEPLOYMENTS,
        }

    def _build_sections(self) -> list[dict[str, Any]]:
        rows = self.settings_repo.list()
        grouped: dict[str, list[SystemSetting]] = {}
        for row in rows:
            grouped.setdefault(row.section, []).append(row)

        sections: list[dict[str, Any]] = []
        for section in DEFAULT_SECTIONS:
            items = grouped.get(section["id"], [])
            settings_payload = [
                {
                    "key": item.key,
                    "label": item.label,
                    "type": item.field_type,
                    "value": item.value,
                    "options": item.options,
                }
                for item in items
            ]
            sections.append(
                {
                    "id": section["id"],
                    "title": section["title"],
                    "iconType": section["iconType"],
                    "settings": settings_payload,
                }
            )
        return sections

    def _ensure_seed_data(self) -> None:
        if self.settings_repo.count() == 0:
            entries = []
            for section in DEFAULT_SECTIONS:
                for sort_order, field in enumerate(section["settings"]):
                    entries.append(
                        SystemSetting(
                            key=field["key"],
                            label=field["label"],
                            section=section["id"],
                            field_type=field["type"],
                            value=field["value"],
                            options=field.get("options"),
                            sort_order=sort_order,
                        )
                    )
            self.settings_repo.bulk_create(entries)

        if self.uom_repo.count() == 0:
            self.uom_repo.bulk_create([UnitOfMeasure(**uom) for uom in DEFAULT_UOMS])

        if self.stock_rule_repo.count() == 0:
            self.stock_rule_repo.bulk_create([StockRule(**rule) for rule in DEFAULT_STOCK_RULES])

    def update_settings(self, updates: list[SettingUpdateItem]) -> dict[str, Any]:
        if not updates:
            return self.get_settings()

        keys = [item.key for item in updates]
        existing_rows = {row.key: row for row in self.settings_repo.get_by_keys(keys)}

        missing = sorted(set(keys) - set(existing_rows.keys()))
        if missing:
            raise ValueError(f"Unknown setting keys: {', '.join(missing)}")

        for item in updates:
            row = existing_rows[item.key]
            row.value = self._coerce_value(row.field_type, item.value, row.options)

        self.settings_repo.commit()
        return self.get_settings()

    def _coerce_value(self, field_type: str, value: Any, options: list[str] | None) -> Any:
        if field_type == "toggle":
            if isinstance(value, bool):
                return value
            if isinstance(value, str):
                lowered = value.strip().lower()
                if lowered in {"true", "1", "yes", "on"}:
                    return True
                if lowered in {"false", "0", "no", "off"}:
                    return False
                raise ValueError("Toggle values must be true/false")
            return bool(value)

        if field_type == "number":
            try:
                numeric_value = float(value)
            except (TypeError, ValueError):
                raise ValueError("Number fields require numeric values")
            if numeric_value.is_integer():
                return int(numeric_value)
            return numeric_value

        if field_type == "select":
            if options and value not in options:
                raise ValueError(f"Value '{value}' not allowed. Expected one of {options}")
            return str(value)

        # default to treating as text
        if value is None:
            raise ValueError("Text fields require a value")
        return str(value)

    def create_uom(self, payload: UnitOfMeasureCreate) -> dict[str, Any]:
        code = payload.code.strip()
        name = payload.name.strip()
        category = payload.category.strip()

        if not code or not name or not category:
            raise ValueError("Code, name, and category are required for units of measure")

        existing = self.uom_repo.get_by_code(code)
        if existing:
            raise ValueError(f"Unit of measure with code '{code}' already exists")

        self.uom_repo.create(
            UnitOfMeasure(
                code=code,
                name=name,
                category=category,
            )
        )
        return self.get_settings()

    def update_uom(self, uom_id: int, payload: UnitOfMeasureUpdate) -> dict[str, Any]:
        uom = self.uom_repo.get(uom_id)
        if not uom:
            raise ValueError("Unit of measure not found")

        code = payload.code.strip()
        name = payload.name.strip()
        category = payload.category.strip()

        if not code or not name or not category:
            raise ValueError("Code, name, and category are required for units of measure")

        existing = self.uom_repo.get_by_code(code)
        if existing and existing.id != uom_id:
            raise ValueError(f"Unit of measure with code '{code}' already exists")

        uom.code = code
        uom.name = name
        uom.category = category

        self.uom_repo.update(uom)
        return self.get_settings()

    def delete_uom(self, uom_id: int) -> dict[str, Any]:
        uom = self.uom_repo.get(uom_id)
        if not uom:
            raise ValueError("Unit of measure not found")

        self.uom_repo.delete(uom)
        return self.get_settings()

    def create_stock_rule(self, payload: StockRuleCreate) -> dict[str, Any]:
        data = self._prepare_stock_rule_payload(payload)

        existing = self.stock_rule_repo.get_by_sku(data["sku"])
        if existing:
            raise ValueError(f"Stock rule with SKU '{data['sku']}' already exists")

        self.stock_rule_repo.create(
            StockRule(
                sku=data["sku"],
                min_level=data["min_level"],
                max_level=data["max_level"],
                reorder_qty=data["reorder_qty"],
                lead_time_days=data["lead_time_days"],
            )
        )
        return self.get_settings()

    def update_stock_rule(self, rule_id: int, payload: StockRuleUpdate) -> dict[str, Any]:
        rule = self.stock_rule_repo.get(rule_id)
        if not rule:
            raise ValueError("Stock rule not found")

        data = self._prepare_stock_rule_payload(payload)

        existing = self.stock_rule_repo.get_by_sku(data["sku"])
        if existing and existing.id != rule_id:
            raise ValueError(f"Stock rule with SKU '{data['sku']}' already exists")

        rule.sku = data["sku"]
        rule.min_level = data["min_level"]
        rule.max_level = data["max_level"]
        rule.reorder_qty = data["reorder_qty"]
        rule.lead_time_days = data["lead_time_days"]

        self.stock_rule_repo.update(rule)
        return self.get_settings()

    def delete_stock_rule(self, rule_id: int) -> dict[str, Any]:
        rule = self.stock_rule_repo.get(rule_id)
        if not rule:
            raise ValueError("Stock rule not found")

        self.stock_rule_repo.delete(rule)
        return self.get_settings()

    def _prepare_stock_rule_payload(self, payload: StockRuleCreate | StockRuleUpdate) -> dict[str, Any]:
        sku = payload.sku.strip()
        if not sku:
            raise ValueError("SKU is required for stock rules")

        try:
            min_level = float(payload.minLevel)
            max_level = float(payload.maxLevel)
            reorder_qty = float(payload.reorderQty)
        except (TypeError, ValueError):
            raise ValueError("Stock levels and reorder quantity must be numeric values")

        try:
            lead_time_days = int(payload.leadTime)
        except (TypeError, ValueError):
            raise ValueError("Lead time must be an integer number of days")

        if min_level < 0 or max_level < 0:
            raise ValueError("Min and max levels must be zero or greater")
        if max_level < min_level:
            raise ValueError("Max level must be greater than or equal to min level")
        if reorder_qty <= 0:
            raise ValueError("Reorder quantity must be greater than zero")
        if lead_time_days <= 0:
            raise ValueError("Lead time must be greater than zero")

        return {
            "sku": sku,
            "min_level": min_level,
            "max_level": max_level,
            "reorder_qty": reorder_qty,
            "lead_time_days": lead_time_days,
        }
