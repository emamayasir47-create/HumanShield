
import re
from pathlib import Path
from collections import Counter

from sqlalchemy.orm import Session
from database import engine
from models import Question


BASE_DIR = Path(__file__).resolve().parent
QUESTION_BANK_DIR = BASE_DIR / "question_bank"


FILES = {
    "phishing_mcqs.txt": "Phishing",
    "password_security_mcqs.txt": "Password Security",
    "social_engineering_mcqs.txt": "Social Engineering",
    "safe_browsing_mcqs.txt": "Safe Browsing"
}


FIELDS = {
    "Question ID": "question_code",
    "Category": "category",
    "Subcategory": "subcategory",
    "Difficulty": "difficulty",
    "Question": "question_text",
    "A": "option_a",
    "B": "option_b",
    "C": "option_c",
    "D": "option_d",
    "Correct Answer": "correct_answer",
    "Explanation": "explanation",
    "Knowledge Gap": "knowledge_gap",
    "Distractor Analysis": "distractor_analysis",
    "Recommended Training": "recommended_training"
}


def parse_file(file_path, expected_category):

    content = file_path.read_text(encoding="utf-8-sig")

    # Remove Markdown bold formatting
    content = content.replace("**", "")

    blocks = re.split(
        r"(?m)^\s*Question ID\s*:",
        content
    )[1:]

    questions = []

    pattern = re.compile(
        r"(?m)^[ \t]*("
        r"Question ID|Category|Subcategory|Difficulty|"
        r"Question|Correct Answer|Explanation|"
        r"Knowledge Gap|Distractor Analysis|"
        r"Recommended Training"
        r")[ \t]*:[ \t]*"
        r"|^[ \t]*([ABCD])[.)][ \t]*"
    )

    for block in blocks:

        block = "Question ID:" + block

        matches = list(pattern.finditer(block))

        data = {}

        for i, match in enumerate(matches):

            label = match.group(1) or match.group(2)

            start = match.end()

            end = (
                matches[i + 1].start()
                if i + 1 < len(matches)
                else len(block)
            )

            value = block[start:end].strip()

            value = re.sub(
                r"(?m)^\s*---+\s*$",
                "",
                value
            ).strip()

            data[FIELDS[label]] = value

        missing = [
            field for field in FIELDS.values()
            if not data.get(field)
        ]

        if missing:
            raise ValueError(
                f"{file_path.name}: "
                f"{data.get('question_code', 'Unknown ID')} "
                f"missing fields: {missing}"
            )

        data["correct_answer"] = (
            data["correct_answer"].strip().upper()
        )

        if data["correct_answer"] not in ["A", "B", "C", "D"]:
            raise ValueError(
                f"Invalid answer: {data['question_code']}"
            )

        if data["category"] != expected_category:
            raise ValueError(
                f"Invalid category: {data['question_code']}"
            )

        options = [
            data["option_a"],
            data["option_b"],
            data["option_c"],
            data["option_d"]
        ]

        if len(set(options)) != 4:
            raise ValueError(
                f"Repeated options: {data['question_code']}"
            )

        questions.append(data)

    if len(questions) != 100:
        raise ValueError(
            f"{file_path.name}: Expected 100 questions, "
            f"found {len(questions)}"
        )

    print(f"{file_path.name}: 100 questions loaded")

    return questions


def seed_questions():

    all_questions = []

    print("\nReading question bank...\n")

    for filename, category in FILES.items():

        file_path = QUESTION_BANK_DIR / filename

        if not file_path.exists():
            raise FileNotFoundError(
                f"File not found: {file_path}"
            )

        questions = parse_file(file_path, category)

        all_questions.extend(questions)

    # Validate total question count
    if len(all_questions) != 400:
        raise ValueError("Expected exactly 400 questions")

    # Check duplicate question IDs
    codes = [
        q["question_code"]
        for q in all_questions
    ]

    if len(codes) != len(set(codes)):
        raise ValueError("Duplicate question IDs found")

    # Check repeated question text
    question_texts = [
        " ".join(q["question_text"].lower().split())
        for q in all_questions
    ]

    duplicate_count = (
        len(question_texts) - len(set(question_texts))
    )

    print(f"\nTotal questions: {len(all_questions)}")
    print(f"Exact duplicate questions: {duplicate_count}")

    if duplicate_count:
        print("WARNING: Repeated question text detected.")

    inserted = 0
    skipped = 0

    with Session(engine) as db:

        try:

            for data in all_questions:

                existing = db.query(Question).filter(
                    Question.question_code ==
                    data["question_code"]
                ).first()

                if existing:
                    skipped += 1
                    continue

                db.add(Question(**data))

                inserted += 1

            db.commit()

        except Exception:

            db.rollback()

            raise

    print("\nQUESTION BANK IMPORT SUCCESSFUL")
    print(f"Questions inserted: {inserted}")
    print(f"Questions skipped: {skipped}")

    print("\nCategory-wise summary:")

    categories = Counter(
        q["category"] for q in all_questions
    )

    for category, count in categories.items():
        print(f"{category}: {count}")


if __name__ == "__main__":
    seed_questions()
