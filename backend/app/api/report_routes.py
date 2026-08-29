from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func
from app.database.database import get_db
from app.database.models import Student, User
from app.auth.dependencies import get_current_active_user

router = APIRouter(prefix="/reports", tags=["reports"])

@router.get("")
def get_reports(db: Session = Depends(get_db), current_user: User = Depends(get_current_active_user)):
    total = db.query(Student).count()
    placed = db.query(Student).filter(Student.is_placed == True).count()
    
    # Department stats
    dept_stats_query = db.query(Student.department, func.count(Student.id)).group_by(Student.department).all()
    dept_stats = [{"department": d[0], "count": d[1]} for d in dept_stats_query]
    
    # Company stats
    company_stats_query = db.query(Student.placed_company, func.count(Student.id)).filter(Student.is_placed == True).group_by(Student.placed_company).all()
    company_stats = [{"company": d[0] if d[0] else 'Unknown', "count": d[1]} for d in company_stats_query]
    
    return {
        "total_students": total,
        "placed_students": placed,
        "unplaced_students": total - placed,
        "department_stats": dept_stats,
        "company_stats": company_stats
    }
