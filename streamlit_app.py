import streamlit as st
import pandas as pd
import sqlite3
from sqlalchemy import create_engine, Column, Integer, String, Float, Boolean, ForeignKey, DateTime
from sqlalchemy.orm import declarative_base, sessionmaker, relationship
import datetime
import random
import plotly.express as px
import fitz  # PyMuPDF
import re
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity
import io

# --- Config & Setup ---
st.set_page_config(page_title="PlaceTrack", layout="wide", page_icon="🎓")

# Custom CSS for Glassmorphism & styling
st.markdown("""
<style>
    @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;600;700&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap');
    html, body, [class*="css"] {
        font-family: 'Plus Jakarta Sans', sans-serif;
    }
    h1, h2, h3, h4, h5, h6 {
        font-family: 'Outfit', sans-serif;
    }
    .hero-banner {
        background: linear-gradient(135deg, #1e3a8a 0%, #0f172a 100%);
        padding: 35px;
        border-radius: 16px;
        border-left: 6px solid #3b82f6;
        box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.4);
        margin-bottom: 30px;
    }
    .hero-title {
        color: #ffffff !important;
        font-weight: 700;
        margin-top: 0;
        margin-bottom: 5px;
        font-size: 32px;
    }
    .hero-subtitle {
        color: #94a3b8 !important;
        font-size: 16px;
        margin: 0;
    }
    .glass-card {
        background: rgba(30, 41, 59, 0.5);
        backdrop-filter: blur(12px);
        -webkit-backdrop-filter: blur(12px);
        border-radius: 14px;
        border-left: 6px solid #3b82f6; /* Modern Blue border */
        border-top: 1px solid rgba(255, 255, 255, 0.05);
        border-right: 1px solid rgba(255, 255, 255, 0.05);
        border-bottom: 1px solid rgba(255, 255, 255, 0.05);
        padding: 24px;
        margin-bottom: 20px;
        box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.3);
    }
    .glass-card h1, .glass-card h2, .glass-card h3, .glass-card h4 {
        color: #f8fafc !important;
        margin-top: 0;
    }
    .glass-card p {
        color: #cbd5e1 !important;
    }
</style>
""", unsafe_allow_html=True)


# --- Database Setup ---
Base = declarative_base()
engine = create_engine('sqlite:///placetrack.db', connect_args={"check_same_thread": False})
Session = sessionmaker(bind=engine)
session = Session()

class User(Base):
    __tablename__ = 'users'
    __table_args__ = {'extend_existing': True}
    id = Column(Integer, primary_key=True)
    username = Column(String, unique=True)
    role = Column(String)

class Student(Base):
    __tablename__ = 'students'
    __table_args__ = {'extend_existing': True}
    id = Column(Integer, primary_key=True)
    reg_no = Column(String, unique=True)
    name = Column(String)
    department = Column(String)
    email = Column(String)
    is_deleted = Column(Boolean, default=False)
    deleted_by = Column(String, nullable=True) # Name + Role

class Company(Base):
    __tablename__ = 'companies'
    __table_args__ = {'extend_existing': True}
    id = Column(Integer, primary_key=True)
    name = Column(String)
    status = Column(String) # HOT, WARM, COLD, COMPLETED, PENDING (for approval)
    submitted_by = Column(String, nullable=True)

class Drive(Base):
    __tablename__ = 'drives'
    __table_args__ = {'extend_existing': True}
    id = Column(Integer, primary_key=True)
    company_id = Column(Integer, ForeignKey('companies.id'))
    status = Column(String) # Scheduled, Completed
    company = relationship("Company")

class Placement(Base):
    __tablename__ = 'placements'
    __table_args__ = {'extend_existing': True}
    id = Column(Integer, primary_key=True)
    student_id = Column(Integer, ForeignKey('students.id'))
    company_id = Column(Integer, ForeignKey('companies.id'))
    ctc = Column(Float)

Base.metadata.create_all(engine)

# --- Seeding ---
def seed_db():
    if session.query(Student).count() < 1:
        st.info("Seeding database... Please wait. This may take a moment to generate 3000 students.")
        # Seed Users
        users = [
            User(username="sivasubramaniyam", role="ADMIN"),
            User(username="jeyakannan", role="MANAGER"),
        ]
        for i in range(1, 11):
            users.append(User(username=f"member{i}", role="LEAD"))
        session.add_all(users)
        
        # Seed 3000 Students
        depts = ["CS", "IT", "EC", "EE", "ME"]
        students = []
        for i in range(1, 3001):
            reg = f"713522{random.choice(depts)}{str(i).zfill(4)}"
            students.append(Student(reg_no=reg, name=f"Student {i}", department=random.choice(depts), email=f"student{i}@college.edu"))
        session.bulk_save_objects(students)

        # Seed 67 Companies
        statuses = ["HOT", "WARM", "COLD", "COMPLETED"]
        comps = []
        for i in range(1, 68):
            comps.append(Company(name=f"Company {i}", status=random.choice(statuses)))
        session.add_all(comps)
        session.commit()
        
        # Seed Drives
        all_comps = session.query(Company).all()
        drives = []
        for i in range(20):
            drives.append(Drive(company_id=all_comps[i].id, status="Completed" if i < 15 else "Scheduled"))
        session.add_all(drives)
        
        # Seed Placements
        all_studs = session.query(Student).all()
        placements = []
        for i in range(442):
            placements.append(Placement(student_id=all_studs[i].id, company_id=random.choice(all_comps).id, ctc=round(random.uniform(3.5, 34.0), 2)))
        session.add_all(placements)
        session.commit()
        st.success("Database Seeded Successfully! Refresh to continue.")

seed_db()

# --- Auth ---
def authenticate(username):
    # Username Normalization: Trim whitespace, ignore case, remove internal spaces
    norm_user = username.strip().lower().replace(" ", "")
    user = session.query(User).filter(User.username == norm_user).first()
    return user

if "user" not in st.session_state:
    st.session_state.user = None

if not st.session_state.user:
    st.markdown("""
    <div style="display: flex; justify-content: center; align-items: center; padding: 40px 0 10px 0;">
        <div style="background: rgba(30, 41, 59, 0.75); border-left: 8px solid #3b82f6; border-radius: 16px; box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.4); padding: 40px; width: 100%; max-width: 480px; text-align: center; border-top: 1px solid rgba(255, 255, 255, 0.05); border-right: 1px solid rgba(255, 255, 255, 0.05); border-bottom: 1px solid rgba(255, 255, 255, 0.05);">
            <div style="font-size: 50px; margin-bottom: 15px;">🎓</div>
            <h1 style="color: #ffffff; font-weight: 700; margin: 0 0 8px 0; font-size: 28px; letter-spacing: -0.5px;">PlaceTrack</h1>
            <p style="color: #94a3b8; font-size: 14px; margin: 0 0 30px 0; font-weight: 500;">Smart Placement Cell Management System</p>
            <div style="background: rgba(59, 130, 246, 0.08); padding: 12px; border-radius: 8px; font-size: 13px; color: #93c5fd; text-align: left; margin-bottom: 5px; border: 1px solid rgba(59, 130, 246, 0.15);">
                🔒 <b>Auth Rule Normalization:</b> Username check ignores spacing, case, and trims whitespace.
                <br><br>
                💡 <b>Available Demo Users:</b>
                <ul style="margin: 5px 0 0 15px; padding: 0;">
                    <li>Admin: <code>sivasubramaniyam</code></li>
                    <li>Manager: <code>jeyakannan</code></li>
                    <li>Lead: <code>member1</code> (up to 10)</li>
                </ul>
            </div>
        </div>
    </div>
    """, unsafe_allow_html=True)
    col1, col2, col3 = st.columns([1,1.5,1])
    with col2:
        username_input = st.text_input("Username", placeholder="Enter Username (e.g. sivasubramaniyam)", label_visibility="collapsed")
        if st.button("Authenticate & Log In", use_container_width=True, type="primary"):
            user = authenticate(username_input)
            if user:
                st.session_state.user = {"username": user.username, "role": user.role}
                st.rerun()
            else:
                st.error("❌ Username not found. Check casing or spelling.")
    st.stop()

# --- Main App ---
st.sidebar.markdown(f"### Welcome, {st.session_state.user['username']}")
st.sidebar.markdown(f"**Role:** {st.session_state.user['role']}")
if st.sidebar.button("Logout"):
    st.session_state.user = None
    st.rerun()

tabs = st.tabs(["Analytics Dashboard", "Student Master", "Placement Drives", "Company Relations", "ATS & Reports"])

# TAB 1: Analytics
with tabs[0]:
    st.markdown('<div class="hero-banner"><h2 class="hero-title">📊 PlaceTrack Analytics</h2><p class="hero-subtitle">Enterprise Placement Cell Management System</p></div>', unsafe_allow_html=True)
    t_students = session.query(Student).count()
    t_companies = session.query(Company).count()
    t_drives = session.query(Drive).count()
    t_placed = session.query(Placement).count()

    st.markdown(f"""
    <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 20px; margin-bottom: 30px;">
        <div style="background: rgba(30, 41, 59, 0.45); padding: 20px; border-radius: 12px; border-left: 5px solid #3b82f6; box-shadow: 0 4px 6px rgba(0,0,0,0.15); border-top: 1px solid rgba(255,255,255,0.02); border-right: 1px solid rgba(255,255,255,0.02); border-bottom: 1px solid rgba(255,255,255,0.02);">
            <div style="font-size: 13px; color: #94a3b8; font-weight: 600; text-transform: uppercase; letter-spacing: 0.5px;">Total Students</div>
            <div style="font-size: 28px; color: #f8fafc; font-weight: 700; margin-top: 5px;">{t_students:,}</div>
            <div style="font-size: 11px; color: #60a5fa; margin-top: 5px;">👨‍🎓 Academic directory</div>
        </div>
        <div style="background: rgba(30, 41, 59, 0.45); padding: 20px; border-radius: 12px; border-left: 5px solid #10b981; box-shadow: 0 4px 6px rgba(0,0,0,0.15); border-top: 1px solid rgba(255,255,255,0.02); border-right: 1px solid rgba(255,255,255,0.02); border-bottom: 1px solid rgba(255,255,255,0.02);">
            <div style="font-size: 13px; color: #94a3b8; font-weight: 600; text-transform: uppercase; letter-spacing: 0.5px;">Corporate Partners</div>
            <div style="font-size: 28px; color: #f8fafc; font-weight: 700; margin-top: 5px;">{t_companies}</div>
            <div style="font-size: 11px; color: #34d399; margin-top: 5px;">🏢 Active pipeline</div>
        </div>
        <div style="background: rgba(30, 41, 59, 0.45); padding: 20px; border-radius: 12px; border-left: 5px solid #f59e0b; box-shadow: 0 4px 6px rgba(0,0,0,0.15); border-top: 1px solid rgba(255,255,255,0.02); border-right: 1px solid rgba(255,255,255,0.02); border-bottom: 1px solid rgba(255,255,255,0.02);">
            <div style="font-size: 13px; color: #94a3b8; font-weight: 600; text-transform: uppercase; letter-spacing: 0.5px;">Placement Drives</div>
            <div style="font-size: 28px; color: #f8fafc; font-weight: 700; margin-top: 5px;">{t_drives}</div>
            <div style="font-size: 11px; color: #fbbf24; margin-top: 5px;">⚡ Scheduled / Completed</div>
        </div>
        <div style="background: rgba(30, 41, 59, 0.45); padding: 20px; border-radius: 12px; border-left: 5px solid #8b5cf6; box-shadow: 0 4px 6px rgba(0,0,0,0.15); border-top: 1px solid rgba(255,255,255,0.02); border-right: 1px solid rgba(255,255,255,0.02); border-bottom: 1px solid rgba(255,255,255,0.02);">
            <div style="font-size: 13px; color: #94a3b8; font-weight: 600; text-transform: uppercase; letter-spacing: 0.5px;">Placed Candidates</div>
            <div style="font-size: 28px; color: #f8fafc; font-weight: 700; margin-top: 5px;">{t_placed}</div>
            <div style="font-size: 11px; color: #a78bfa; margin-top: 5px;">🎉 Offers secured</div>
        </div>
    </div>
    
    
    st.markdown("### System Insights")
    c1, c2 = st.columns(2)
    with c1:
        # Company Pipeline Donut
        comp_df = pd.read_sql(session.query(Company.status).statement, session.bind)
        fig1 = px.pie(comp_df, names='status', hole=0.4, title="Company Pipeline Stages")
        st.plotly_chart(fig1, use_container_width=True)
    with c2:
        # Dept Bar Chart
        stud_df = pd.read_sql(session.query(Student.department).statement, session.bind)
        fig2 = px.histogram(stud_df, x='department', title="Students by Department", color_discrete_sequence=['#1E3A8A'])
        st.plotly_chart(fig2, use_container_width=True)

# TAB 2: Student Master
with tabs[1]:
    st.markdown("### 🎓 Student Master")
    view_mode = st.radio("View Mode", ["Table View", "Grid View"], horizontal=True)
    
    active_students = session.query(Student).filter(Student.is_deleted == False).limit(100).all()
    
    if view_mode == "Table View":
        df = pd.DataFrame([{
            "S.No": i+1,
            "Student Name (Reg No)": f"{s.name} ({s.reg_no})",
            "Department": s.department,
            "Email ID": s.email
        } for i, s in enumerate(active_students)])
        st.dataframe(df, use_container_width=True)
    else:
        cols = st.columns(4)
        for i, s in enumerate(active_students[:20]): # Show first 20 in grid
            with cols[i % 4]:
                st.markdown(f"""
                <div style="background: rgba(30, 41, 59, 0.6); border-left: 6px solid #3b82f6; padding: 15px; border-radius: 10px; margin-bottom: 15px; box-shadow: 0 4px 6px rgba(0,0,0,0.15);">
                    <h4 style="color: #f8fafc; margin-top: 0; margin-bottom: 4px;">{s.name}</h4>
                    <p style="color: #94a3b8; font-size: 13px; margin: 0; font-family: monospace;">{s.reg_no}</p>
                    <div style="display: inline-block; margin-top: 8px; padding: 2px 8px; border-radius: 6px; background-color: rgba(59, 130, 246, 0.15); color: #60a5fa; font-size: 11px; font-weight: 600;">
                        {s.department}
                    </div>
                </div>
                """, unsafe_allow_html=True)
                
    st.markdown("#### 🗑️ Soft-Deleted Archive")
    deleted_students = session.query(Student).filter(Student.is_deleted == True).all()
    if deleted_students:
        for ds in deleted_students:
            col1, col2 = st.columns([3, 1])
            col1.write(f"**{ds.name}** ({ds.reg_no}) - Deleted By: {ds.deleted_by}")
            if col2.button("Restore", key=f"rest_{ds.id}"):
                ds.is_deleted = False
                session.commit()
                st.rerun()
    else:
        st.info("No records in archive.")

    st.markdown("#### ⚠️ Danger Zone (Demo)")
    del_reg = st.selectbox("Select Student to soft delete", [s.reg_no for s in active_students[:10]])
    if st.button("Soft Delete Student"):
        stud = session.query(Student).filter(Student.reg_no == del_reg).first()
        if stud:
            stud.is_deleted = True
            stud.deleted_by = f"{st.session_state.user['username']} ({st.session_state.user['role']})"
            session.commit()
            st.rerun()

# TAB 3: Placement Drives
with tabs[2]:
    st.markdown("### 🏢 Placement Drives")
    filter_stage = st.selectbox("Pipeline Filter", ["All", "Completed", "Scheduled"])
    
    q = session.query(Drive)
    if filter_stage != "All":
        q = q.filter(Drive.status == filter_stage)
    
    drives = q.limit(20).all()
    cols = st.columns(3)
    for i, d in enumerate(drives):
        with cols[i % 3]:
            bg_color = "rgba(22, 163, 74, 0.12)" if d.status == "Completed" else "rgba(234, 179, 8, 0.12)"
            border_color = "#16a34a" if d.status == "Completed" else "#eab308"
            text_color = "#4ade80" if d.status == "Completed" else "#fef08a"
            badge_bg = "rgba(22, 163, 74, 0.25)" if d.status == "Completed" else "rgba(234, 179, 8, 0.25)"
            
            st.markdown(f"""
            <div style="background-color: {bg_color}; border-left: 6px solid {border_color}; padding: 20px; border-radius: 12px; margin-bottom: 20px; box-shadow: 0 4px 6px rgba(0,0,0,0.15); border-top: 1px solid rgba(255,255,255,0.02); border-right: 1px solid rgba(255,255,255,0.02); border-bottom: 1px solid rgba(255,255,255,0.02);">
                <h4 style="color: #f8fafc; margin-top: 0; margin-bottom: 12px; font-weight: 600;">{d.company.name if d.company else 'Unknown'}</h4>
                <div style="display: inline-block; padding: 4px 12px; border-radius: 20px; background-color: {badge_bg}; color: {text_color}; font-size: 12px; font-weight: bold; text-transform: uppercase; letter-spacing: 0.5px;">
                    {d.status}
                </div>
            </div>
            """, unsafe_allow_html=True)

# TAB 4: Company Relations
with tabs[3]:
    st.markdown("### 🤝 Company Onboarding & Approval")
    uploaded_file = st.file_uploader("Upload JD Document (PDF) for Auto-Extraction", type=["pdf"])
    if uploaded_file is not None:
        try:
            doc = fitz.open(stream=uploaded_file.read(), filetype="pdf")
            text = ""
            for page in doc:
                text += page.get_text()
            
            emails = set(re.findall(r'[\w\.-]+@[\w\.-]+', text))
            st.success("PDF Extracted Successfully!")
            st.write("Extracted Contacts:", emails)
            if st.button("Submit Company to Admin (Pending Status)"):
                new_comp = Company(name=f"New Lead {random.randint(100,999)}", status="PENDING", submitted_by=st.session_state.user['username'])
                session.add(new_comp)
                session.commit()
                st.success("Submitted for Admin Approval! Backend email dispatch mocked.")
        except Exception as e:
            st.error(f"Error reading PDF: {e}")
            
    if st.session_state.user['role'] == "ADMIN":
        st.markdown("---")
        st.markdown("#### 🛡️ Admin Approval Desk")
        pending = session.query(Company).filter(Company.status == "PENDING").all()
        if not pending:
            st.info("No pending approvals.")
        for p in pending:
            st.markdown(f'<div class="glass-card" style="border-left: 6px solid orange;">', unsafe_allow_html=True)
            st.write(f"**{p.name}** (Submitted by {p.submitted_by})")
            colA, colB = st.columns(2)
            if colA.button("✅ Permit & Approve", key=f"app_{p.id}"):
                p.status = "HOT"
                session.commit()
                st.rerun()
            if colB.button("❌ Reject / Decline", key=f"rej_{p.id}"):
                session.delete(p)
                session.commit()
                st.rerun()
            st.markdown('</div>', unsafe_allow_html=True)

# TAB 5: ATS & Reports
with tabs[4]:
    st.markdown("### 🤖 ATS Resume Matcher (TF-IDF)")
    col1, col2 = st.columns(2)
    with col1:
        job_desc = st.text_area("Paste Job Description (JD)", height=150)
    with col2:
        res_text = st.text_area("Paste Candidate Resume Text", height=150)
    
    if st.button("Calculate Match Score", use_container_width=True):
        if job_desc and res_text:
            vectorizer = TfidfVectorizer()
            try:
                tfidf_matrix = vectorizer.fit_transform([job_desc, res_text])
                score = cosine_similarity(tfidf_matrix[0:1], tfidf_matrix[1:2])[0][0] * 100
                if score >= 80:
                    st.success(f"Excellent Match! Score: {score:.2f}%")
                elif score >= 61:
                    st.info(f"Good Match. Score: {score:.2f}%")
                else:
                    st.warning(f"Low Match. Score: {score:.2f}%")
            except ValueError:
                st.error("Please enter meaningful text for both fields.")
        else:
            st.error("Both fields are required.")
        
    st.markdown("---")
    st.markdown("### 📄 Export & Reports")
    if st.button("📥 Download Placement Master Excel Report"):
        df = pd.read_sql(session.query(Placement).statement, session.bind)
        output = io.BytesIO()
        with pd.ExcelWriter(output, engine='openpyxl') as writer:
            df.to_excel(writer, sheet_name='Placements', index=False)
        output.seek(0)
        st.download_button(
            label="Download Excel", 
            data=output, 
            file_name="PlaceTrack_Placements.xlsx", 
            mime="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
        )
