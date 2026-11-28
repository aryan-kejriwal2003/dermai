from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager
import uvicorn
import os
from database import init_db
from model import load_model
from routes.users import router as users_router
from routes.doctors import router as doctors_router


@asynccontextmanager
async def lifespan(app: FastAPI):
    print("Starting DermAI server...")
    init_db()
    print("Database initialized.")
    try:
        load_model()
        print("AI Model loaded.")
    except FileNotFoundError:
        print("Model not found. Run train.py first.")
    yield


app = FastAPI(
    title="DermAI API",
    version="2.0.0",
    lifespan=lifespan
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

os.makedirs("uploads", exist_ok=True)

app.include_router(users_router)
app.include_router(doctors_router)


@app.get("/")
def root():
    return {"status": "ok", "message": "DermAI API v2.0 running"}


@app.get("/health")
def health():
    return {"status": "healthy"}


if __name__ == "__main__":
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)