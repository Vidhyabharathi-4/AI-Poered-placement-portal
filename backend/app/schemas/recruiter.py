from pydantic import BaseModel, EmailStr, ConfigDict
from typing import Optional
from datetime import datetime

class RecruiterBase(BaseModel):
    company_name: str
    recruiter_name: str
    email: Optional[EmailStr] = None
    phone: Optional[str] = None
    job_role: Optional[str] = None
    package_ctc: Optional[float] = None
    location: Optional[str] = None
    drive_date: Optional[datetime] = None
    eligibility: Optional[str] = None
    openings: Optional[int] = None
    status: Optional[str] = None

class RecruiterCreate(RecruiterBase):
    pass

class RecruiterUpdate(BaseModel):
    company_name: Optional[str] = None
    recruiter_name: Optional[str] = None
    email: Optional[EmailStr] = None
    phone: Optional[str] = None
    job_role: Optional[str] = None
    package_ctc: Optional[float] = None
    location: Optional[str] = None
    drive_date: Optional[datetime] = None
    eligibility: Optional[str] = None
    openings: Optional[int] = None
    status: Optional[str] = None

class RecruiterResponse(RecruiterBase):
    id: int
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None
    model_config = ConfigDict(from_attributes=True)
