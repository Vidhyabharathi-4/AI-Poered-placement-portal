from pydantic import BaseModel, EmailStr, ConfigDict
from typing import Optional
from datetime import datetime

class StudentBase(BaseModel):
    registration_number: str
    name: str
    email: EmailStr
    phone: Optional[str] = None
    department: str
    gender: Optional[str] = None
    accommodation: Optional[str] = None
    sslc_percentage: Optional[float] = None
    hsc_percentage: Optional[float] = None
    ug_percentage: Optional[float] = None
    pg_percentage: Optional[float] = None
    github_id: Optional[str] = None
    linkedin_id: Optional[str] = None
    portfolio_link: Optional[str] = None
    photo_link: Optional[str] = None
    resume_link: Optional[str] = None
    self_intro_video_link: Optional[str] = None
    year_of_study: Optional[int] = None
    graduation_year: Optional[int] = None
    cgpa: Optional[float] = None
    skills: Optional[str] = None
    projects: Optional[str] = None
    achievements: Optional[str] = None
    is_placed: Optional[bool] = False
    placed_company: Optional[str] = None
    placed_ctc: Optional[float] = None

class StudentCreate(StudentBase):
    pass

class StudentUpdate(BaseModel):
    registration_number: Optional[str] = None
    name: Optional[str] = None
    email: Optional[EmailStr] = None
    phone: Optional[str] = None
    department: Optional[str] = None
    gender: Optional[str] = None
    accommodation: Optional[str] = None
    sslc_percentage: Optional[float] = None
    hsc_percentage: Optional[float] = None
    ug_percentage: Optional[float] = None
    pg_percentage: Optional[float] = None
    github_id: Optional[str] = None
    linkedin_id: Optional[str] = None
    portfolio_link: Optional[str] = None
    photo_link: Optional[str] = None
    resume_link: Optional[str] = None
    self_intro_video_link: Optional[str] = None
    year_of_study: Optional[int] = None
    graduation_year: Optional[int] = None
    cgpa: Optional[float] = None
    skills: Optional[str] = None
    projects: Optional[str] = None
    achievements: Optional[str] = None
    is_placed: Optional[bool] = None
    placed_company: Optional[str] = None
    placed_ctc: Optional[float] = None

class StudentResponse(StudentBase):
    id: int
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None

    model_config = ConfigDict(from_attributes=True)
