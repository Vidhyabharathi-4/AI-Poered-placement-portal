from sqlalchemy.orm import Session
from sqlalchemy import or_
from fastapi import HTTPException
from typing import List, Optional
import math
from app.database.models import Student
from app.schemas.student import StudentCreate, StudentUpdate
import openpyxl
from io import BytesIO

def get_students(db: Session, skip: int = 0, limit: int = 100, search: Optional[str] = None):
    query = db.query(Student)
    if search:
        search_filter = f"%{search}%"
        query = query.filter(
            or_(
                Student.name.ilike(search_filter),
                Student.registration_number.ilike(search_filter),
                Student.email.ilike(search_filter),
                Student.department.ilike(search_filter)
            )
        )
    return query.offset(skip).limit(limit).all()

def get_student(db: Session, student_id: int):
    return db.query(Student).filter(Student.id == student_id).first()

def create_student(db: Session, student: StudentCreate):
    if db.query(Student).filter(Student.registration_number == student.registration_number).first():
        raise HTTPException(status_code=400, detail=f"Duplicate registration number: {student.registration_number}")
    if db.query(Student).filter(Student.email == student.email).first():
        raise HTTPException(status_code=400, detail=f"Duplicate email: {student.email}")
        
    db_student = Student(**student.model_dump())
    db.add(db_student)
    try:
        db.commit()
        db.refresh(db_student)
        return db_student
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=400, detail=str(e))

def update_student(db: Session, student_id: int, student: StudentUpdate):
    db_student = get_student(db, student_id)
    if not db_student:
        raise HTTPException(status_code=404, detail="Student not found")
        
    update_data = student.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        setattr(db_student, key, value)
        
    try:
        db.commit()
        db.refresh(db_student)
        return db_student
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=400, detail=str(e))

def delete_student(db: Session, student_id: int):
    db_student = get_student(db, student_id)
    if not db_student:
        raise HTTPException(status_code=404, detail="Student not found")
        
    db.delete(db_student)
    db.commit()
    return True

def safe_float(val):
    if val is None or val == "":
        return None
    try:
        return float(val)
    except:
        return None

def safe_int(val):
    if val is None or val == "":
        return None
    try:
        return int(val)
    except:
        return None

def process_excel_import(db: Session, file_content: bytes):
    try:
        wb = openpyxl.load_workbook(filename=BytesIO(file_content), data_only=True)
        sheet = wb.active
    except Exception as e:
        raise HTTPException(status_code=400, detail="Invalid Excel file format")
        
    rows = list(sheet.iter_rows(values_only=True))
    if not rows or len(rows) < 2:
        raise HTTPException(status_code=400, detail="Excel file is empty or missing data rows")
        
    headers = [str(h).strip().lower() for h in rows[0] if h is not None]
    
    header_mapping = {
        'reg no': 'registration_number', 'registration number': 'registration_number', 'registration_number': 'registration_number',
        'name': 'name', 'student name': 'name',
        'email': 'email', 'email id': 'email',
        'phone': 'phone', 'contact no': 'phone', 'contact number': 'phone',
        'department': 'department', 'dept': 'department',
        'gender': 'gender',
        'accommodation': 'accommodation', 'hostel/day scholar': 'accommodation', 'hostel / day scholar': 'accommodation',
        'sslc %': 'sslc_percentage', 'sslc percentage': 'sslc_percentage', 'sslc_percentage': 'sslc_percentage',
        'hsc %': 'hsc_percentage', 'hsc percentage': 'hsc_percentage', 'hsc_percentage': 'hsc_percentage',
        'ug %': 'ug_percentage', 'ug percentage': 'ug_percentage', 'ug_percentage': 'ug_percentage',
        'pg %': 'pg_percentage', 'pg percentage': 'pg_percentage', 'pg_percentage': 'pg_percentage',
        'github id': 'github_id', 'github_id': 'github_id',
        'linkedin id': 'linkedin_id', 'linkedin_id': 'linkedin_id',
        'portfolio link': 'portfolio_link', 'portfolio_link': 'portfolio_link',
        'photo link': 'photo_link', 'photo link (drive)': 'photo_link', 'photo_link': 'photo_link',
        'resume link': 'resume_link', 'resume_link': 'resume_link',
        'self intro video link': 'self_intro_video_link', 'self introduction video link': 'self_intro_video_link', 'self_intro_video_link': 'self_intro_video_link',
        'graduation year': 'graduation_year', 'year of graduation': 'graduation_year', 'graduation_year': 'graduation_year',
        'year of study': 'year_of_study', 'year_of_study': 'year_of_study',
        'cgpa': 'cgpa',
        'skills': 'skills',
        'projects': 'projects',
        'achievements': 'achievements',
    }
    
    mapped_headers = []
    for h in headers:
        mapped_headers.append(header_mapping.get(h, h))
        
    required_cols = ['registration_number', 'name', 'email', 'department']
    missing_cols = [col for col in required_cols if col not in mapped_headers]
    if missing_cols:
        raise HTTPException(status_code=400, detail=f"Missing required columns: {', '.join(missing_cols)}")
        
    imported = 0
    skipped = 0
    errors = []
    
    for idx, row in enumerate(rows[1:], start=2):
        row_data = dict(zip(mapped_headers, row))
        
        # Skip empty rows completely
        if not any(row_data.values()):
            continue
            
        try:
            reg_no = str(row_data.get('registration_number', '')).strip()
            email = str(row_data.get('email', '')).strip()
            
            if not reg_no or not email:
                errors.append({"row": idx, "error": "Missing registration_number or email"})
                skipped += 1
                continue
                
            if db.query(Student).filter(Student.registration_number == reg_no).first():
                errors.append({"row": idx, "error": f"Duplicate registration number: {reg_no}"})
                skipped += 1
                continue
                
            if db.query(Student).filter(Student.email == email).first():
                errors.append({"row": idx, "error": f"Duplicate email: {email}"})
                skipped += 1
                continue
                
            student = Student(
                registration_number=reg_no,
                name=str(row_data.get('name', '')).strip(),
                email=email,
                phone=str(row_data.get('phone', '')) if row_data.get('phone') else None,
                department=str(row_data.get('department', '')).strip(),
                gender=str(row_data.get('gender', '')) if row_data.get('gender') else None,
                accommodation=str(row_data.get('accommodation', '')) if row_data.get('accommodation') else None,
                sslc_percentage=safe_float(row_data.get('sslc_percentage')),
                hsc_percentage=safe_float(row_data.get('hsc_percentage')),
                ug_percentage=safe_float(row_data.get('ug_percentage')),
                pg_percentage=safe_float(row_data.get('pg_percentage')),
                github_id=str(row_data.get('github_id', '')) if row_data.get('github_id') else None,
                linkedin_id=str(row_data.get('linkedin_id', '')) if row_data.get('linkedin_id') else None,
                portfolio_link=str(row_data.get('portfolio_link', '')) if row_data.get('portfolio_link') else None,
                photo_link=str(row_data.get('photo_link', '')) if row_data.get('photo_link') else None,
                resume_link=str(row_data.get('resume_link', '')) if row_data.get('resume_link') else None,
                self_intro_video_link=str(row_data.get('self_intro_video_link', '')) if row_data.get('self_intro_video_link') else None,
                year_of_study=safe_int(row_data.get('year_of_study')),
                graduation_year=safe_int(row_data.get('graduation_year')),
                cgpa=safe_float(row_data.get('cgpa')),
                skills=str(row_data.get('skills', '')) if row_data.get('skills') else None,
                projects=str(row_data.get('projects', '')) if row_data.get('projects') else None,
                achievements=str(row_data.get('achievements', '')) if row_data.get('achievements') else None,
            )
            
            db.add(student)
            db.commit()
            imported += 1
        except Exception as e:
            db.rollback()
            errors.append({"row": idx, "error": str(e)})
            skipped += 1
            
    return {
        "message": "Excel import completed",
        "total_rows": imported + skipped,
        "imported": imported,
        "skipped": skipped,
        "errors": errors
    }
