# utils/ats_scoring.py

import json
import re
from sklearn.feature_extraction.text import TfidfVectorizer
import google.generativeai as genai
import os

genai.configure(api_key=os.getenv("GEMINI_API_KEY"))
model = genai.GenerativeModel("gemini-2.5-flash")

def keyword_score(resume_text, jd_text):
    try:
        docs = [jd_text, resume_text]
        tfidf = TfidfVectorizer().fit_transform(docs)
        cosine_sim = (tfidf * tfidf.T).A[0, 1]  # cosine similarity
        return round(cosine_sim * 100, 2)
    except:
        return 0


def ai_semantic_score(resume_text, jd_text):
    prompt = f"""
    You are a professional ATS scoring engine.

    Compare this RESUME and JOB DESCRIPTION and return ONLY a JSON object.

    Evaluate:
    - Domain match
    - Technical skill alignment
    - Relevant experience
    - Tools & frameworks overlap
    - Seniority match
    - Industry match

    Score rule:
    - 0–29 → Very poor match (different domains)
    - 30–59 → Weak match (some overlap)
    - 60–79 → Moderate match (partial alignment)
    - 80–100 → Strong match (good alignment)

    OUTPUT STRICTLY:
    {{"score": <0-100 number>}}

    Resume:
    {resume_text}

    Job Description:
    {jd_text}
    """

    try:
        res = model.generate_content(
            prompt,
            generation_config={"response_mime_type": "application/json"}
        )
        data = json.loads(res.text)
        return int(data.get("score", 0))
    except:
        return 0


def ats_score(resume_text, jd_text):
    kw = keyword_score(resume_text, jd_text)
    ai_score = ai_semantic_score(resume_text, jd_text)

    final = (ai_score * 0.7) + (kw * 0.3)
    return round(final, 2)
