import os
import sys
import json
from google.generativeai import configure, GenerativeModel
from dotenv import load_dotenv

# Load environment variables
load_dotenv()
configure(api_key=os.getenv("GEMINI_API_KEY"))
gemini = GenerativeModel("gemini-1.5-flash")

# Read skills JSON from stdin
try:
    input_str = sys.stdin.read()
    skills_json = json.loads(input_str)  # Expecting {"skills": [...]}
    print("✅ Skills input received:", skills_json, file=sys.stderr)
except Exception as e:
    print(f"❌ Failed to parse input: {e}", file=sys.stderr)
    sys.exit(1)

skills = skills_json.get("skills", [])
if not isinstance(skills, list) or not skills:
    print("❌ No skills provided or invalid format", file=sys.stderr)
    sys.exit(1)

# Add aptitude topics
# all_topics = skills + ["quantitative", "verbal", "logical"]
all_topics = skills[:3]
print("📚 All topics to generate:", all_topics, file=sys.stderr)

def generate_questions(topic: str) -> list:
    try:
        prompt = f"""Generate medium to hard level professional multiple-choice questions about {topic} in this exact JSON format and following all the rules. :
[
    {{
        "question": "What does HTML stand for?",
        "options": ["A) Hyper Text Markup Language", "B) Home Tool Markup Language", "C) Hyperlinks and Text Markup Language", "D) Hyper Transfer Markup Language"],
        "answer": "A",
        "explanation": "HTML is the standard markup language for web pages.",
        "difficulty": "easy"
    }}

    Rules:
    1. For technical topics (HTML/MySQL/etc): Focus on practical applications. Can include code snippets or questions from Data Structure and Algorithms.
    2. For quantitative: Include calculations/word problems
    3. For verbal: Test grammar/vocab in IT context
    4. For logical: Use puzzles/pattern recognition
    5. All questions must be original and range between medium to hard level especially for technical topics.
    6. All the questions should be formed remembering that they are for a professional level quiz for the hiring process in IT jobs.
]
Return ONLY the JSON array, nothing else."""

        print(f"💡 Generating for topic: {topic}", file=sys.stderr)
        response = gemini.generate_content(prompt)

        print(f"⚡ Gemini raw response for {topic}:", response.text, file=sys.stderr)

        clean_json = response.text.replace("```json", "").replace("```", "").strip()
        return json.loads(clean_json)

    except Exception as e:
        print(f"❌ Error in Gemini generation for topic '{topic}':", str(e), file=sys.stderr)
        print(f"🧪 Gemini response was: {getattr(response, 'text', 'No response')}", file=sys.stderr)
        return []

# Generate questions
question_bank = []
for topic in all_topics:
    questions = generate_questions(topic)
    if questions:
        for q in questions:
            q["topic"] = topic
            q["time_limit"] = 90 if topic in skills else 60
        question_bank.extend(questions)

# Fallback if nothing generated
if not question_bank:
    print("❌ No questions were generated for any topic", file=sys.stderr)

# Output JSON to stdout
output = {
    "metadata": {
        "total_questions": len(question_bank),
        "topics_covered": list(set(q["topic"] for q in question_bank))
    },
    "questions": question_bank
}

print(json.dumps(output))
