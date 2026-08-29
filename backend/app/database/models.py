from sqlalchemy import Column, Integer, String, Float, Boolean, DateTime, ForeignKey
from sqlalchemy.sql import func
from app.database.database import Base

class User(Base):
    __tablename__ = "users"
    id = Column(Integer, primary_key=True, index=True)
    username = Column(String, unique=True, index=True)
    hashed_password = Column(String)

class Student(Base):
    __tablename__ = "students"
    id = Column(Integer, primary_key=True, index=True)
    registration_number = Column(String, unique=True, index=True)
    name = Column(String)
    email = Column(String, unique=True, index=True)
    phone = Column(String)
    department = Column(String)
    gender = Column(String)
    accommodation = Column(String)
    
    sslc_percentage = Column(Float)
    hsc_percentage = Column(Float)
    ug_percentage = Column(Float)
    pg_percentage = Column(Float, nullable=True)
    
    github_id = Column(String, nullable=True)
    linkedin_id = Column(String, nullable=True)
    portfolio_link = Column(String, nullable=True)
    photo_link = Column(String, nullable=True)
    resume_link = Column(String, nullable=True)
    self_intro_video_link = Column(String, nullable=True)
    projects = Column(String, nullable=True)
    achievements = Column(String, nullable=True)
    
    year_of_study = Column(Integer)
    graduation_year = Column(Integer)
    cgpa = Column(Float)
    skills = Column(String, nullable=True)
    
    is_placed = Column(Boolean, default=False)
    placed_company = Column(String, nullable=True)
    placed_ctc = Column(Float, nullable=True)
    
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now(), server_default=func.now())

class Recruiter(Base):
    __tablename__ = "recruiters"
    id = Column(Integer, primary_key=True, index=True)
    company_name = Column(String, index=True)
    recruiter_name = Column(String)
    email = Column(String, nullable=True)
    phone = Column(String, nullable=True)
    job_role = Column(String, nullable=True)
    package_ctc = Column(Float, nullable=True)
    location = Column(String, nullable=True)
    drive_date = Column(DateTime, nullable=True)
    eligibility = Column(String, nullable=True)
    openings = Column(Integer, nullable=True)
    status = Column(String, default="Upcoming") # Upcoming, In Progress, Completed
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now(), server_default=func.now())

class PlacementTeam(Base):
    __tablename__ = "placement_team"
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, index=True)
    role = Column(String, nullable=True)
    email = Column(String, nullable=True)
    phone = Column(String, nullable=True)
    department = Column(String, nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now(), server_default=func.now())
