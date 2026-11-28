# DermAI: AI-Powered Skin Disease Detection Platform

College project (MCA). Patients upload a skin image and receive an AI
classification. Doctors review cases through a role-based dashboard.

> Research prototype. Not for clinical use or medical diagnosis.

## Features
- 7-class skin lesion classification on the HAM10000 dataset (fine-tuned MobileNetV2)
- FastAPI backend with JWT authentication and patient/doctor roles
- React frontend with a doctor dashboard

## Tech stack
Python, FastAPI, TensorFlow, MobileNetV2, React.js, SQLite, JWT

## Configuration
Set the `SECRET_KEY` environment variable to a long random string before
running the backend outside of local development.

## Dataset and model
The dataset and trained model are not included because of their size.
Download HAM10000 from Kaggle or Harvard Dataverse.