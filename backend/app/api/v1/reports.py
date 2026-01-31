from fastapi import APIRouter

router = APIRouter()


@router.get("/kpis")
def list_kpis():
    return {"items": []}
