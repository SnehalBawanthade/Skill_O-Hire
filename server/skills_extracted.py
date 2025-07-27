import os
import sys
import pandas as pd
import spacy
import PyPDF2
import docx
import json

nlp = spacy.load("en_core_web_sm")

# Load and clean skills list
skills_df = pd.read_csv("clean_skills.csv", usecols=[0], header=None)
skills_set = set(str(skill).lower().strip() for skill in skills_df[0])

def extract_text(file_path):
    if file_path.endswith('.pdf'):
        with open(file_path, 'rb') as file:
            reader = PyPDF2.PdfReader(file)
            return " ".join([page.extract_text() for page in reader.pages if page.extract_text()])
    elif file_path.endswith('.docx'):
        doc = docx.Document(file_path)
        return " ".join(para.text for para in doc.paragraphs)
    else:
        raise ValueError("Unsupported file format")

def extract_skills(text):
    doc = nlp(text.lower())
    extracted = set()

    for token in doc:
        if token.text in skills_set:
            extracted.add(token.text)

    for chunk in doc.noun_chunks:
        chunk_text = chunk.text.lower().strip()
        if chunk_text in skills_set:
            extracted.add(chunk.text)

    return list(extracted)

# ---- ENTRY POINT ----
if __name__ == "__main__":
    if len(sys.argv) < 2:
        print(json.dumps({"error": "No file path provided"}))
        sys.exit(1)

    resume_path = sys.argv[1]

    if not os.path.exists(resume_path):
        print(json.dumps({"error": "File not found"}))
        sys.exit(1)

    try:
        text = extract_text(resume_path)
        skills = extract_skills(text)
        # Just print the skills list for Node.js to parse easily
        print(json.dumps(skills))
    except Exception as e:
        print(json.dumps({"error": str(e)}))
        sys.exit(1)
