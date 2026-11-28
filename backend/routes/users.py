from fastapi import APIRouter, Depends, HTTPException, File, UploadFile, Form
from fastapi.responses import FileResponse
from sqlalchemy.orm import Session
from database import get_db, User, Scan
from auth import hash_password, verify_password, create_token, get_current_patient
from model import predict
from reportlab.lib.pagesizes import A4
from reportlab.lib import colors
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Image, Table, TableStyle
from reportlab.lib.units import inch
from pydantic import BaseModel
from datetime import datetime
import json
import os

router = APIRouter()
UPLOAD_DIR = "uploads"
os.makedirs(UPLOAD_DIR, exist_ok=True)


class SignupRequest(BaseModel):
    name: str
    email: str
    password: str
    role: str = "patient"


class LoginRequest(BaseModel):
    email: str
    password: str


@router.post("/auth/signup")
def signup(data: SignupRequest, db: Session = Depends(get_db)):
    existing = db.query(User).filter(User.email == data.email).first()
    if existing:
        raise HTTPException(status_code=400, detail="Email already registered")
    user = User(
        name=data.name,
        email=data.email,
        hashed_password=hash_password(data.password),
        role=data.role
    )
    db.add(user)
    db.commit()
    db.refresh(user)
    token = create_token({"sub": user.email, "role": user.role})
    return {"token": token, "role": user.role, "name": user.name}


@router.post("/auth/login")
def login(data: LoginRequest, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == data.email).first()
    if not user or not verify_password(data.password, user.hashed_password):
        raise HTTPException(status_code=401, detail="Invalid email or password")
    token = create_token({"sub": user.email, "role": user.role})
    return {"token": token, "role": user.role, "name": user.name}


@router.post("/patient/scan")
async def create_scan(
    file: UploadFile = File(...),
    symptoms: str = Form(""),
    current_user: User = Depends(get_current_patient),
    db: Session = Depends(get_db)
):
    contents = await file.read()
    result = predict(contents)

    filename = f"{current_user.id}_{datetime.utcnow().timestamp()}.jpg"
    filepath = os.path.join(UPLOAD_DIR, filename)
    with open(filepath, "wb") as f:
        f.write(contents)

    scan = Scan(
        patient_id=current_user.id,
        patient_name=current_user.name,
        patient_email=current_user.email,
        image_path=filepath,
        symptoms=symptoms,
        prediction=result["prediction"],
        confidence=result["confidence"],
        severity=result["severity"],
        disease_info=json.dumps(result["disease_info"]),
    )
    db.add(scan)
    db.commit()
    db.refresh(scan)

    return {
        "success": True,
        "scan_id": scan.id,
        "data": result
    }


@router.get("/patient/history")
def get_history(
    current_user: User = Depends(get_current_patient),
    db: Session = Depends(get_db)
):
    scans = db.query(Scan).filter(
        Scan.patient_id == current_user.id
    ).order_by(Scan.created_at.desc()).all()
    return [
        {
            "id": s.id,
            "prediction": s.prediction,
            "confidence": s.confidence,
            "severity": s.severity,
            "symptoms": s.symptoms,
            "prescription": s.prescription,
            "reviewed": s.reviewed,
            "created_at": s.created_at.isoformat()
        }
        for s in scans
    ]


@router.get("/patient/scan/{scan_id}/pdf")
def download_pdf(
    scan_id: int,
    current_user: User = Depends(get_current_patient),
    db: Session = Depends(get_db)
):
    scan = db.query(Scan).filter(
        Scan.id == scan_id,
        Scan.patient_id == current_user.id
    ).first()
    if not scan:
        raise HTTPException(status_code=404, detail="Scan not found")

    pdf_path = f"uploads/report_{scan_id}.pdf"
    doc = SimpleDocTemplate(pdf_path, pagesize=A4)
    styles = getSampleStyleSheet()

    title_style = ParagraphStyle(
        "title", fontSize=24, fontName="Helvetica-Bold",
        textColor=colors.HexColor("#0071e3"), spaceAfter=6
    )
    heading_style = ParagraphStyle(
        "heading", fontSize=14, fontName="Helvetica-Bold",
        textColor=colors.HexColor("#1d1d1f"), spaceAfter=4
    )
    body_style = ParagraphStyle(
        "body", fontSize=11, fontName="Helvetica",
        textColor=colors.HexColor("#3d3d3f"), spaceAfter=4, leading=16
    )

    story = []
    story.append(Paragraph("DermAI — Skin Analysis Report", title_style))
    story.append(Paragraph(
        f"Generated on {datetime.utcnow().strftime('%B %d, %Y at %H:%M UTC')}",
        body_style
    ))
    story.append(Spacer(1, 0.2 * inch))

    data = [
        ["Patient Name", current_user.name],
        ["Email", current_user.email],
        ["Date", scan.created_at.strftime("%B %d, %Y")],
        ["Scan ID", f"#{scan.id}"],
    ]
    t = Table(data, colWidths=[2 * inch, 4 * inch])
    t.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (0, -1), colors.HexColor("#f5f5f7")),
        ("TEXTCOLOR", (0, 0), (-1, -1), colors.HexColor("#1d1d1f")),
        ("FONTNAME", (0, 0), (0, -1), "Helvetica-Bold"),
        ("FONTSIZE", (0, 0), (-1, -1), 11),
        ("BOX", (0, 0), (-1, -1), 0.5, colors.HexColor("#d2d2d7")),
        ("INNERGRID", (0, 0), (-1, -1), 0.25, colors.HexColor("#e5e5ea")),
        ("PADDING", (0, 0), (-1, -1), 8),
    ]))
    story.append(t)
    story.append(Spacer(1, 0.3 * inch))

    if os.path.exists(scan.image_path):
        story.append(Paragraph("Uploaded Image", heading_style))
        img = Image(scan.image_path, width=3 * inch, height=3 * inch)
        story.append(img)
        story.append(Spacer(1, 0.2 * inch))

    story.append(Paragraph("AI Diagnosis", heading_style))
    story.append(Paragraph(f"Condition: <b>{scan.prediction}</b>", body_style))
    story.append(Paragraph(f"Confidence: <b>{scan.confidence * 100:.1f}%</b>", body_style))
    story.append(Paragraph(f"Severity: <b>{scan.severity.upper()}</b>", body_style))
    story.append(Spacer(1, 0.2 * inch))

    if scan.symptoms:
        story.append(Paragraph("Reported Symptoms", heading_style))
        story.append(Paragraph(scan.symptoms, body_style))
        story.append(Spacer(1, 0.2 * inch))

    disease_info = json.loads(scan.disease_info) if scan.disease_info else {}
    if disease_info:
        story.append(Paragraph("About This Condition", heading_style))
        story.append(Paragraph(disease_info.get("description", ""), body_style))
        story.append(Paragraph("Advice", heading_style))
        story.append(Paragraph(disease_info.get("advice", ""), body_style))
        story.append(Spacer(1, 0.2 * inch))

    if scan.prescription:
        story.append(Paragraph("Doctor's Prescription", heading_style))
        story.append(Paragraph(scan.prescription, body_style))

    story.append(Spacer(1, 0.3 * inch))
    story.append(Paragraph("Disclaimer", heading_style))
    story.append(Paragraph(
        "This report is AI-generated and for informational purposes only. "
        "Always consult a qualified dermatologist for accurate diagnosis and treatment.",
        body_style
    ))

    doc.build(story)
    return FileResponse(
        pdf_path,
        media_type="application/pdf",
        filename=f"DermAI_Report_{scan_id}.pdf"
    )