from fastapi import APIRouter, Depends, status

from app.api import deps
from app.schemas.receipt import ReceiptCreate, ReceiptRead
from app.services.receipt_service import ReceiptService

router = APIRouter()


def get_receipt_service(db=Depends(deps.get_db)) -> ReceiptService:
    return ReceiptService(db)


@router.get("/", response_model=list[ReceiptRead])
def list_receipts(
    _: deps.ActiveUser,
    limit: int = 100,
    service: ReceiptService = Depends(get_receipt_service),
):
    return service.list_receipts(limit=limit)


@router.post("/", response_model=ReceiptRead, status_code=status.HTTP_201_CREATED)
def create_receipt(
    payload: ReceiptCreate,
    _: deps.ActiveUser,
    service: ReceiptService = Depends(get_receipt_service),
):
    return service.create_receipt(payload)
