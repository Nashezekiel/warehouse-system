from fastapi import APIRouter

from . import (
    auth,
    products,
    suppliers,
    customers,
    locations,
    receipts,
    putaway,
    inventory,
    transfers,
    picking,
    dispatch,
    reports,
    audit,
    cycle_counts,
    users,
    settings,
)

router = APIRouter()

router.include_router(auth.router, prefix="/auth", tags=["Auth"])
router.include_router(products.router, prefix="/products", tags=["Products"])
router.include_router(suppliers.router, prefix="/suppliers", tags=["Suppliers"])
router.include_router(customers.router, prefix="/customers", tags=["Customers"])
router.include_router(locations.router, prefix="/locations", tags=["Locations"])
router.include_router(receipts.router, prefix="/receipts", tags=["Receipts"])
router.include_router(putaway.router, prefix="/putaway", tags=["Putaway"])
router.include_router(inventory.router, prefix="/inventory", tags=["Inventory"])
router.include_router(transfers.router, prefix="/transfers", tags=["Transfers"])
router.include_router(picking.router, prefix="/picking", tags=["Picking"])
router.include_router(dispatch.router, prefix="/dispatch", tags=["Dispatch"])
router.include_router(reports.router, prefix="/reports", tags=["Reports"])
router.include_router(cycle_counts.router, prefix="/cycle-counts", tags=["Cycle Counts"])
router.include_router(audit.router, prefix="/audit", tags=["Audit"])
router.include_router(users.router, prefix="/users", tags=["Users"])
router.include_router(settings.router, prefix="/settings", tags=["Settings"])
