from fastapi import APIRouter
from app.api import auth_routes, student_routes, recruiter_routes, report_routes, placement_team_routes

router = APIRouter(prefix="/api/v1")

router.include_router(auth_routes.router)
router.include_router(student_routes.router)
router.include_router(recruiter_routes.router)
router.include_router(report_routes.router)
router.include_router(placement_team_routes.router)

@router.get("/ping")
def ping():
    return {"message": "pong", "status": "ok"}
