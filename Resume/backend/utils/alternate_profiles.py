# utils/alternate_profiles.py
from dotenv import load_dotenv
import google.generativeai as genai
import os
import json
import re

load_dotenv()
genai.configure(api_key=os.getenv("GEMINI_API_KEY"))

model = genai.GenerativeModel("gemini-2.5-flash")

def get_alternate_profiles(resume_text):

    prompt = f"""
    You are a professional career intelligence system.

    Analyze the following RESUME and determine the domain, strongest skills,
    and experience level. Then output EXACTLY 5 job roles that are highly
    relevant to the resume (do NOT output unrelated roles).

    RULES:
    - Roles must be grounded in resume skills (no hallucination).
    - Match % must be 80–100 for relevant roles.
    - Output ONLY a JSON array with 5 objects in this format:
      [{{"job_title":"Role 1","match":95}}, ...]
    - No additional text outside JSON.

    Resume:
    {resume_text}
    """

    try:
        response = model.generate_content(
            prompt,
            generation_config={"response_mime_type": "application/json"}
        )

        # Try direct JSON
        try:
            profiles = json.loads(response.text)
        except Exception:
            # fallback: extract first JSON array from text
            m = re.search(r"\[.*\]", response.text, re.S)
            if m:
                profiles = json.loads(m.group(0))
            else:
                profiles = []

        # Normalize result: ensure list of objects with job_title and match
        normalized = []
        for p in profiles:
            if isinstance(p, dict) and "job_title" in p:
                # Clip match to int 0..100
                mval = int(float(p.get("match", 0))) if p.get("match") is not None else 0
                mval = max(0, min(100, mval))
                normalized.append({"job_title": str(p["job_title"]), "match": mval})
        if not normalized:
            normalized = [{"job_title": "No roles found", "match": 0}]

        return normalized

    except Exception as e:
        return [{"job_title": f"Error generating alternates: {e}", "match": 0}]
