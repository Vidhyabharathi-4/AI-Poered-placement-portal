from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
from app.database.database import get_db
from app.schemas.recruiter import RecruiterCreate, RecruiterUpdate, RecruiterResponse
from app.database.models import Recruiter, User
from app.auth.dependencies import get_current_active_user

router = APIRouter(prefix="/recruiters", tags=["recruiters"])

@router.get("", response_model=List[RecruiterResponse])
def get_recruiters(db: Session = Depends(get_db), current_user: User = Depends(get_current_active_user)):
    return db.query(Recruiter).all()

@router.post("", response_model=RecruiterResponse)
def create_recruiter(data: RecruiterCreate, db: Session = Depends(get_db), current_user: User = Depends(get_current_active_user)):
    db_obj = Recruiter(**data.model_dump())
    db.add(db_obj)
    db.commit()
    db.refresh(db_obj)
    return db_obj

@router.put("/{id}", response_model=RecruiterResponse)
def update_recruiter(id: int, data: RecruiterUpdate, db: Session = Depends(get_db), current_user: User = Depends(get_current_active_user)):
    db_obj = db.query(Recruiter).filter(Recruiter.id == id).first()
    if not db_obj:
        raise HTTPException(status_code=404, detail="Not found")
    for key, value in data.model_dump(exclude_unset=True).items():
        setattr(db_obj, key, value)
    db.commit()
    db.refresh(db_obj)
    return db_obj

@router.delete("/{id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_recruiter(id: int, db: Session = Depends(get_db), current_user: User = Depends(get_current_active_user)):
    db_obj = db.query(Recruiter).filter(Recruiter.id == id).first()
    if not db_obj:
        raise HTTPException(status_code=404, detail="Not found")
    db.delete(db_obj)
    db.commit()
    return None
