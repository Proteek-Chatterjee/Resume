# app.py
from fastapi import FastAPI, UploadFile, Form
from fastapi.middleware.cors import CORSMiddleware
from utils.resume_parser import parse_resume
from utils.jd_analyzer import extract_keywords
from utils.ats_scoring import ats_score
from utils.optimizer import optimize_resume
from utils.alternate_profiles import get_alternate_profiles
import io

app = FastAPI(title="AI ATS Resume Optimizer API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

def _normalize_response(score, keywords, suggestions, alternates):
    return {
        "ats_score": 0 if score is None else score,
        "keywords": keywords or [],
        "suggestions": suggestions if suggestions is not None else "No suggestions available.",
        "alternate_profiles": alternates or []
    }

@app.post("/process_all")
async def process_all(resume_file: UploadFile, jd_text: str = Form(...)):
    try:
        resume_file.file.seek(0)
        content = await resume_file.read()
        b = io.BytesIO(content)
        b.name = resume_file.filename 

        resume_text = parse_resume(b)

        # ATS
        keywords = extract_keywords(jd_text) if jd_text else []
        score = ats_score(resume_text, jd_text) if jd_text else 0

        # Optimize
        suggestions = None
        try:
            suggestions = optimize_resume(resume_text, jd_text)
        except Exception as e:
            suggestions = f"⚠️ Optimization error: {e}"

        # Alternates
        alternates = []
        try:
            alternates = get_alternate_profiles(resume_text)
            if not isinstance(alternates, list):
                alternates = []
        except Exception:
            alternates = []

        return _normalize_response(score, keywords, suggestions, alternates)

    except Exception as e:
        return _normalize_response(0, [], f"⚠️ Server error: {e}", [])

@app.post("/analyze")
async def analyze_resume(resume_file: UploadFile, jd_text: str = Form(...)):
    try:
        resume_file.file.seek(0)
        content = await resume_file.read()
        b = io.BytesIO(content)
        b.name = resume_file.filename
        resume_text = parse_resume(b)
        keywords = extract_keywords(jd_text) if jd_text else []
        score = ats_score(resume_text, jd_text) if jd_text else 0
        return {"ats_score": score, "keywords": keywords}
    except Exception as e:
        return {"error": f"server error: {e}"}

@app.post("/optimize")
async def optimize(resume_file: UploadFile, jd_text: str = Form(...)):
    try:
        resume_file.file.seek(0)
        content = await resume_file.read()
        b = io.BytesIO(content)
        b.name = resume_file.filename
        resume_text = parse_resume(b)
        suggestions = optimize_resume(resume_text, jd_text)
        return {"suggestions": suggestions or "No suggestions available."}
    except Exception as e:
        return {"suggestions": f"⚠️ Server error: {e}"}

@app.post("/alternates")
async def alternates(resume_file: UploadFile):
    try:
        resume_file.file.seek(0)
        content = await resume_file.read()
        b = io.BytesIO(content)
        b.name = resume_file.filename
        resume_text = parse_resume(b)
        profiles = get_alternate_profiles(resume_text)
        return {"profiles": profiles or []}
    except Exception as e:
        return {"profiles": [{"job_title": f"⚠️ Error: {e}", "match": 0}]}

@app.get("/")
def root():
    return {"message": "AI ATS Resume Optimizer API is running"}
