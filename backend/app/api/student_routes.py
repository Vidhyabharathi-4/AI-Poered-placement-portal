from fastapi import APIRouter, Depends, UploadFile, File, HTTPException, status, Query
from sqlalchemy.orm import Session
from typing import List, Optional
from app.database.database import get_db
from app.schemas.student import StudentCreate, StudentUpdate, StudentResponse
from app.services import student_service
from app.auth.dependencies import get_current_active_user
from app.database.models import User

router = APIRouter(prefix="/students", tags=["students"])

@router.get("", response_model=List[StudentResponse])
def get_students(
    skip: int = 0, 
    limit: int = 100, 
    search: Optional[str] = None, 
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    return student_service.get_students(db, skip=skip, limit=limit, search=search)

@router.get("/search", response_model=List[StudentResponse])
def search_students(
    query: str = Query(..., min_length=1),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    return student_service.get_students(db, skip=0, limit=100, search=query)

@router.get("/{student_id}", response_model=StudentResponse)
def get_student(student_id: int, db: Session = Depends(get_db), current_user: User = Depends(get_current_active_user)):
    student = student_service.get_student(db, student_id)
    if not student:
        raise HTTPException(status_code=404, detail="Student not found")
    return student

@router.post("", response_model=StudentResponse, status_code=status.HTTP_201_CREATED)
def create_student(student: StudentCreate, db: Session = Depends(get_db), current_user: User = Depends(get_current_active_user)):
    return student_service.create_student(db, student)

@router.put("/{student_id}", response_model=StudentResponse)
def update_student(student_id: int, student: StudentUpdate, db: Session = Depends(get_db), current_user: User = Depends(get_current_active_user)):
    return student_service.update_student(db, student_id, student)

@router.delete("/{student_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_student(student_id: int, db: Session = Depends(get_db), current_user: User = Depends(get_current_active_user)):
    student_service.delete_student(db, student_id)
    return None

@router.post("/import-excel")
async def import_excel(file: UploadFile = File(...), db: Session = Depends(get_db), current_user: User = Depends(get_current_active_user)):
    if not file.filename.endswith(('.xlsx', '.xls')):
        raise HTTPException(status_code=400, detail="Invalid file type. Only .xlsx and .xls are allowed.")
    
    content = await file.read()
    return student_service.process_excel_import(db, content)
