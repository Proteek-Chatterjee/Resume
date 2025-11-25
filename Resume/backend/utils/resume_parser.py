# utils/resume_parser.py
import docx
import pdfplumber
import PyPDF2

def parse_resume(file):
    text = ""
    try:
        filename = getattr(file, "name", "").lower()

        if filename.endswith(".pdf"):
            try:
                # Try pdfplumber first
                with pdfplumber.open(file) as pdf:
                    for page in pdf.pages:
                        page_text = page.extract_text() or ""
                        text += page_text + "\n"
                file.seek(0)
            except Exception:
                # Now try PyPDF2
                try:
                    reader = PyPDF2.PdfReader(file)
                    for page in reader.pages:
                        txt = page.extract_text() or ""
                        text += txt + "\n"
                except Exception:
                    text = ""

        elif filename.endswith(".docx"):
            try:
                doc = docx.Document(file)
                for para in doc.paragraphs:
                    text += para.text + "\n"
            except Exception:
                text = ""
        else:
            try:
                with pdfplumber.open(file) as pdf:
                    for page in pdf.pages:
                        page_text = page.extract_text() or ""
                        text += page_text + "\n"
                file.seek(0)
            except Exception:
                try:
                    doc = docx.Document(file)
                    for para in doc.paragraphs:
                        text += para.text + "\n"
                except Exception:
                    text = ""

        file.seek(0)
    except Exception as e:
        text = f"⚠️ Error parsing resume: {e}"

    return text.strip()
