from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import FileResponse
from sqlalchemy.orm import Session
from database import get_db, Scan, User
from auth import get_current_doctor
from pydantic import BaseModel
import json
import os

router = APIRouter()


class PrescriptionRequest(BaseModel):
    prescription: str


@router.get("/doctor/patients")
def get_all_patients(
    current_user: User = Depends(get_current_doctor),
    db: Session = Depends(get_db)
):
    scans = db.query(Scan).order_by(Scan.created_at.desc()).all()
    return [
        {
            "id": s.id,
            "patient_name": s.patient_name,
            "patient_email": s.patient_email,
            "prediction": s.prediction,
            "confidence": s.confidence,
            "severity": s.severity,
            "symptoms": s.symptoms,
            "prescription": s.prescription,
            "reviewed": s.reviewed,
            "created_at": s.created_at.isoformat(),
            "has_image": os.path.exists(s.image_path)
        }
        for s in scans
    ]


@router.get("/doctor/scan/{scan_id}")
def get_scan_detail(
    scan_id: int,
    current_user: User = Depends(get_current_doctor),
    db: Session = Depends(get_db)
):
    scan = db.query(Scan).filter(Scan.id == scan_id).first()
    if not scan:
        raise HTTPException(status_code=404, detail="Scan not found")
    return {
        "id": scan.id,
        "patient_name": scan.patient_name,
        "patient_email": scan.patient_email,
        "prediction": scan.prediction,
        "confidence": scan.confidence,
        "severity": scan.severity,
        "symptoms": scan.symptoms,
        "disease_info": json.loads(scan.disease_info) if scan.disease_info else {},
        "prescription": scan.prescription,
        "reviewed": scan.reviewed,
        "created_at": scan.created_at.isoformat(),
    }


@router.get("/doctor/scan/{scan_id}/image")
def get_scan_image(
    scan_id: int,
    db: Session = Depends(get_db)
):
    scan = db.query(Scan).filter(Scan.id == scan_id).first()
    if not scan or not os.path.exists(scan.image_path):
        raise HTTPException(status_code=404, detail="Image not found")
    return FileResponse(scan.image_path, media_type="image/jpeg")


@router.post("/doctor/scan/{scan_id}/prescribe")
def write_prescription(
    scan_id: int,
    data: PrescriptionRequest,
    current_user: User = Depends(get_current_doctor),
    db: Session = Depends(get_db)
):
    scan = db.query(Scan).filter(Scan.id == scan_id).first()
    if not scan:
        raise HTTPException(status_code=404, detail="Scan not found")
    scan.prescription = data.prescription
    scan.reviewed = True
    db.commit()
    return {"success": True, "message": "Prescription saved successfully"}


@router.get("/doctor/stats")
def get_stats(
    current_user: User = Depends(get_current_doctor),
    db: Session = Depends(get_db)
):
    total = db.query(Scan).count()
    reviewed = db.query(Scan).filter(Scan.reviewed == True).count()
    high_risk = db.query(Scan).filter(Scan.severity == "high").count()
    patients = db.query(Scan.patient_email).distinct().count()
    return {
        "total_scans": total,
        "reviewed": reviewed,
        "pending": total - reviewed,
        "high_risk": high_risk,
        "total_patients": patients
    }