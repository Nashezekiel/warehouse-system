from typing import Any, Literal

from pydantic import BaseModel


class SettingField(BaseModel):
    key: str
    label: str
    type: Literal["text", "number", "toggle", "select"]
    value: Any
    options: list[str] | None = None


class SettingsSection(BaseModel):
    id: str
    title: str
    iconType: str
    settings: list[SettingField]


class UnitOfMeasureRead(BaseModel):
    id: int
    code: str
    name: str
    category: str


class UnitOfMeasureCreate(BaseModel):
    code: str
    name: str
    category: str


class UnitOfMeasureUpdate(BaseModel):
    code: str
    name: str
    category: str


class StockRuleRead(BaseModel):
    id: int
    sku: str
    minLevel: float
    maxLevel: float
    reorderQty: float
    leadTime: int


class StockRuleCreate(BaseModel):
    sku: str
    minLevel: float
    maxLevel: float
    reorderQty: float
    leadTime: int


class StockRuleUpdate(BaseModel):
    sku: str
    minLevel: float
    maxLevel: float
    reorderQty: float
    leadTime: int


class ChangeLogEntry(BaseModel):
    key: str
    label: str
    value: str
    timestamp: str


class IntegrationStatus(BaseModel):
    name: str
    status: Literal["connected", "degraded", "offline"]
    lastSync: str
    description: str


class DeploymentRecord(BaseModel):
    id: str
    summary: str
    actor: str
    timestamp: str
    environment: Literal["production", "staging"]


class SettingUpdateItem(BaseModel):
    key: str
    value: Any


class SettingsUpdateRequest(BaseModel):
    updates: list[SettingUpdateItem]


class SettingsResponse(BaseModel):
    sections: list[SettingsSection]
    uoms: list[UnitOfMeasureRead]
    stockRules: list[StockRuleRead]
    changeLog: list[ChangeLogEntry]
    integrations: list[IntegrationStatus]
    deployments: list[DeploymentRecord]
