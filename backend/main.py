from datetime import datetime, timezone
import random

from fastapi import FastAPI, Depends, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials

from sqlalchemy.orm import Session
from sqlalchemy.exc import IntegrityError
from sqlalchemy import func

from sqlalchemy.dialects.postgresql import insert
from training_content import TRAINING_MODULES

from database import Base, engine, get_db

from models import (
    User,
    Question,
    AssessmentResult,
    AssessmentAnswer,
    AssessmentSession,
    TrainingProgress
)

from schemas import (
    UserRegister,
    UserLogin,
    UserResponse,
    TokenResponse,
    QuestionResponse,
    AssessmentSessionResponse,
    AssessmentSubmit,
    AssessmentResultResponse,
    DetailedAssessmentResultResponse,
    TrainingAction
)

from auth import (
    hash_password,
    verify_password,
    create_access_token,
    decode_access_token
)


# =====================================
# DATABASE INITIALIZATION
# =====================================

Base.metadata.create_all(bind=engine)


# =====================================
# FASTAPI APPLICATION
# =====================================

app = FastAPI(
    title="HumanShield API",
    description="Cybersecurity Awareness Platform Backend",
    version="1.0.0"
)


# =====================================
# CORS CONFIGURATION
# =====================================

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "https://human-shield-omega.vercel.app",
        "http://localhost:5173",
        "http://localhost:5174",
        "http://localhost:5175",
        "http://localhost:5176",
        "http://127.0.0.1:5173",
        "http://127.0.0.1:5174",
        "http://127.0.0.1:5175",
        "http://127.0.0.1:5176"
    ],
    allow_credentials=False,
    allow_methods=["GET", "POST"],
    allow_headers=["Authorization", "Content-Type"],
)

security = HTTPBearer()


# =====================================
# ASSESSMENT CONFIGURATION
# =====================================

ASSESSMENT_CATEGORIES = [
    "Phishing",
    "Password Security",
    "Social Engineering",
    "Safe Browsing"
]

QUESTIONS_PER_CATEGORY = 5


# =====================================
# HOME API
# =====================================

@app.get("/")
def home():
    return {
        "message": "Welcome to HumanShield Backend!"
    }


# =====================================
# HEALTH CHECK API
# =====================================

@app.get("/health")
def health_check():
    return {
        "status": "success",
        "message": "HumanShield API is working"
    }


# =====================================
# USER REGISTRATION
# =====================================

@app.post(
    "/register",
    response_model=UserResponse,
    status_code=status.HTTP_201_CREATED
)
def register(
    user: UserRegister,
    db: Session = Depends(get_db)
):

    email = str(user.email).lower()

    existing_user = db.query(User).filter(
        User.email == email
    ).first()

    if existing_user:
        raise HTTPException(
            status_code=409,
            detail="Email already registered"
        )

    new_user = User(
        name=user.name.strip(),
        email=email,
        password_hash=hash_password(user.password),
        role="user"
    )

    db.add(new_user)

    try:
        db.commit()

    except IntegrityError:
        db.rollback()

        raise HTTPException(
            status_code=409,
            detail="Email already registered"
        )

    db.refresh(new_user)

    return new_user


# =====================================
# USER LOGIN
# =====================================

@app.post("/login", response_model=TokenResponse)
def login(
    user: UserLogin,
    db: Session = Depends(get_db)
):

    email = str(user.email).lower()

    db_user = db.query(User).filter(
        User.email == email
    ).first()

    if not db_user or not verify_password(
        user.password,
        db_user.password_hash
    ):
        raise HTTPException(
            status_code=401,
            detail="Invalid email or password"
        )

    token = create_access_token(db_user.id)

    return {
        "access_token": token,
        "token_type": "bearer"
    }


# =====================================
# CURRENT USER AUTHENTICATION
# =====================================

def get_current_user(
    credentials: HTTPAuthorizationCredentials = Depends(security),
    db: Session = Depends(get_db)
):

    payload = decode_access_token(
        credentials.credentials
    )

    if payload is None:
        raise HTTPException(
            status_code=401,
            detail="Invalid or expired token"
        )

    try:
        user_id = int(payload["sub"])

    except (KeyError, ValueError, TypeError):
        raise HTTPException(
            status_code=401,
            detail="Invalid token payload"
        )

    user = db.get(User, user_id)

    if not user:
        raise HTTPException(
            status_code=401,
            detail="User not found"
        )

    return user


# =====================================
# USER PROFILE
# =====================================

@app.get("/me", response_model=UserResponse)
def get_profile(
    current_user: User = Depends(get_current_user)
):
    return current_user


# =====================================
# AWARENESS LEVEL CALCULATION
# =====================================

def get_awareness_level(score):

    if score < 40:
        return "Very Weak"

    elif score < 60:
        return "Weak"

    elif score < 80:
        return "Moderate"

    elif score < 100:
        return "Strong"

    return "Excellent"


# =====================================
# TRAINING PRIORITY CALCULATION
# =====================================

def get_training_priority(score):

    if score < 60:
        return "High"

    elif score < 80:
        return "Medium"

    return "Low"


# =====================================
# START ASSESSMENT SESSION
# =====================================

@app.post(
    "/assessment/start",
    response_model=AssessmentSessionResponse,
    status_code=201
)
def start_assessment(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):

    selected_questions = []

    for category in ASSESSMENT_CATEGORIES:

        questions = (
            db.query(Question)
            .filter(Question.category == category)
            .order_by(func.random())
            .limit(QUESTIONS_PER_CATEGORY)
            .all()
        )

        if len(questions) != QUESTIONS_PER_CATEGORY:

            raise HTTPException(
                status_code=503,
                detail=f"Not enough questions in {category}"
            )

        selected_questions.extend(questions)

    random.shuffle(selected_questions)

    question_ids = [
        question.id
        for question in selected_questions
    ]

    assessment_session = AssessmentSession(
        user_id=current_user.id,
        question_ids=question_ids,
        status="in_progress"
    )

    db.add(assessment_session)
    db.commit()
    db.refresh(assessment_session)

    return {
        "session_id": assessment_session.id,
        "total_questions": len(selected_questions),
        "status": assessment_session.status,
        "created_at": assessment_session.created_at,
        "questions": selected_questions
    }


# =====================================
# GET EXISTING ASSESSMENT QUESTIONS
# =====================================

@app.get(
    "/assessment/questions",
    response_model=AssessmentSessionResponse
)
def get_assessment_questions(
    session_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):

    assessment_session = (
        db.query(AssessmentSession)
        .filter(
            AssessmentSession.id == session_id,
            AssessmentSession.user_id == current_user.id
        )
        .first()
    )

    if not assessment_session:
        raise HTTPException(
            status_code=404,
            detail="Assessment session not found"
        )

    if assessment_session.status != "in_progress":
        raise HTTPException(
            status_code=409,
            detail="Assessment already completed"
        )

    questions = (
        db.query(Question)
        .filter(
            Question.id.in_(
                assessment_session.question_ids
            )
        )
        .all()
    )

    question_map = {
        question.id: question
        for question in questions
    }

    if set(question_map) != set(
        assessment_session.question_ids
    ):
        raise HTTPException(
            status_code=409,
            detail="Assessment questions are unavailable"
        )

    ordered_questions = [
        question_map[question_id]
        for question_id in assessment_session.question_ids
    ]

    return {
        "session_id": assessment_session.id,
        "total_questions": len(ordered_questions),
        "status": assessment_session.status,
        "created_at": assessment_session.created_at,
        "questions": ordered_questions
    }


# =====================================
# SUBMIT ASSESSMENT
# =====================================

@app.post(
    "/assessment/submit",
    response_model=DetailedAssessmentResultResponse
)
def submit_assessment(
    submission: AssessmentSubmit,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):

    # Verify session ownership and lock session

    assessment_session = (
        db.query(AssessmentSession)
        .filter(
            AssessmentSession.id == submission.session_id,
            AssessmentSession.user_id == current_user.id
        )
        .with_for_update()
        .first()
    )

    if not assessment_session:
        raise HTTPException(
            status_code=404,
            detail="Assessment session not found"
        )

    # Prevent duplicate submissions

    if assessment_session.status != "in_progress":
        raise HTTPException(
            status_code=409,
            detail="Assessment already submitted"
        )

    # Verify submitted question IDs

    expected_ids = set(
        assessment_session.question_ids
    )

    submitted_ids = {
        answer.question_id
        for answer in submission.answers
    }

    if expected_ids != submitted_ids:

        raise HTTPException(
            status_code=400,
            detail="Submitted questions do not match assessment session"
        )

    # Fetch original questions

    questions = (
        db.query(Question)
        .filter(Question.id.in_(expected_ids))
        .all()
    )

    question_map = {
        question.id: question
        for question in questions
    }

    if set(question_map) != expected_ids:

        raise HTTPException(
            status_code=409,
            detail="Assessment questions are unavailable"
        )

    # Initialize assessment calculations

    total_questions = len(submission.answers)

    correct_answers = 0

    question_feedback = []

    answer_records = []

    category_stats = {
        category: {
            "total": 0,
            "correct": 0
        }
        for category in ASSESSMENT_CATEGORIES
    }

    # Check each submitted answer

    for answer in submission.answers:

        question = question_map[
            answer.question_id
        ]

        is_correct = (
            answer.selected_answer
            == question.correct_answer
        )

        category_stats[
            question.category
        ]["total"] += 1

        if is_correct:

            correct_answers += 1

            category_stats[
                question.category
            ]["correct"] += 1

        answer_records.append({
            "question_id": question.id,
            "selected_answer": answer.selected_answer,
            "is_correct": is_correct
        })

        question_feedback.append({
            "question_id": question.id,
            "question_code": question.question_code,
            "category": question.category,
            "subcategory": question.subcategory,
            "difficulty": question.difficulty,
            "question_text": question.question_text,
            "selected_answer": answer.selected_answer,
            "correct_answer": question.correct_answer,
            "is_correct": is_correct,
            "explanation": question.explanation,
            "knowledge_gap": question.knowledge_gap,
            "distractor_analysis": question.distractor_analysis,
            "recommended_training": question.recommended_training
        })

    # Calculate overall score

    score = round(
        (correct_answers / total_questions) * 100,
        2
    )

    # Calculate category-wise scores

    category_results = []

    category_scores = {}

    for category, stats in category_stats.items():

        total = stats["total"]
        correct = stats["correct"]

        category_score = round(
            (correct / total) * 100,
            2
        ) if total else 0

        category_scores[category] = category_score

        category_results.append({
            "category": category,
            "total_questions": total,
            "correct_answers": correct,
            "incorrect_answers": total - correct,
            "score": category_score,
            "awareness_level": get_awareness_level(
                category_score
            )
        })

    # Generate personalized recommendations

    training_recommendations = []

    added_recommendations = set()

    for feedback in question_feedback:

        if feedback["is_correct"]:
            continue

        category = feedback["category"]

        recommendation_key = (
            category,
            feedback["subcategory"],
            feedback["knowledge_gap"],
            feedback["recommended_training"]
        )

        if recommendation_key in added_recommendations:
            continue

        added_recommendations.add(
            recommendation_key
        )

        training_recommendations.append({
            "category": category,
            "subcategory": feedback["subcategory"],
            "knowledge_gap": feedback["knowledge_gap"],
            "recommended_training": feedback[
                "recommended_training"
            ],
            "priority": get_training_priority(
                category_scores[category]
            )
        })

    priority_order = {
        "High": 0,
        "Medium": 1,
        "Low": 2
    }

    training_recommendations.sort(
        key=lambda item: priority_order[
            item["priority"]
        ]
    )

    # Save assessment result

    result = AssessmentResult(
        user_id=current_user.id,
        total_questions=total_questions,
        correct_answers=correct_answers,
        score=score
    )

    try:

        db.add(result)
        db.flush()

        # Save individual answers

        for record in answer_records:

            assessment_answer = AssessmentAnswer(
                assessment_id=result.id,
                question_id=record["question_id"],
                selected_answer=record["selected_answer"],
                is_correct=record["is_correct"]
            )

            db.add(assessment_answer)

        # Complete assessment session

        assessment_session.status = "completed"

        assessment_session.submitted_at = datetime.now(
            timezone.utc
        )

        assessment_session.result_id = result.id

        db.commit()
        db.refresh(result)

    except Exception:

        db.rollback()

        raise HTTPException(
            status_code=500,
            detail="Failed to save assessment result"
        )

    # Return complete assessment report

    return {
        "id": result.id,
        "user_id": result.user_id,
        "session_id": submission.session_id,
        "total_questions": total_questions,
        "correct_answers": correct_answers,
        "incorrect_answers": (
            total_questions - correct_answers
        ),
        "score": score,
        "created_at": result.created_at,
        "awareness_level": get_awareness_level(score),
        "category_results": category_results,
        "question_feedback": question_feedback,
        "training_recommendations": training_recommendations
    }


# =====================================
# GET LATEST ASSESSMENT RESULT
# =====================================

@app.get(
    "/assessment/latest",
    response_model=AssessmentResultResponse
)
def get_latest_assessment(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):

    result = (
        db.query(AssessmentResult)
        .filter(
            AssessmentResult.user_id == current_user.id
        )
        .order_by(
            AssessmentResult.created_at.desc(),
            AssessmentResult.id.desc()
        )
        .first()
    )

    if not result:

        raise HTTPException(
            status_code=404,
            detail="No assessment completed yet"
        )

    return result


# =====================================
# GET ASSESSMENT HISTORY
# =====================================

@app.get(
    "/assessment/history",
    response_model=list[AssessmentResultResponse]
)
def get_assessment_history(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):

    results = (
        db.query(AssessmentResult)
        .filter(
            AssessmentResult.user_id == current_user.id
        )
        .order_by(
            AssessmentResult.created_at.desc(),
            AssessmentResult.id.desc()
        )
        .all()
    )

    return results

# =====================================
# PERSONALIZED TRAINING APIs
# =====================================

def training_state(record):
    return {
        "status": "completed" if record and record.is_completed else (
            "in_progress" if record else "not_started"
        ),
        "is_completed": bool(record and record.is_completed),
        "started_at": record.started_at if record else None,
        "completed_at": record.completed_at if record else None
    }


def user_training_records(db, user_id):
    return {r.category: r for r in db.query(TrainingProgress).filter(
        TrainingProgress.user_id == user_id
    ).all()}


@app.get("/training/modules")
def get_training_modules(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    records = user_training_records(db, current_user.id)
    return [
        {**{k: module[k] for k in ("title", "category", "description", "duration", "difficulty")},
         **training_state(records.get(category))}
        for category, module in TRAINING_MODULES.items()
    ]


@app.get("/training/modules/{category}")
def get_training_module(category: str, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    if category not in TRAINING_MODULES:
        raise HTTPException(status_code=404, detail="Training module not found")
    records = user_training_records(db, current_user.id)
    return {**TRAINING_MODULES[category], **training_state(records.get(category))}


@app.get("/training/recommendations")
def get_training_recommendations(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    result = db.query(AssessmentResult).filter(
        AssessmentResult.user_id == current_user.id
    ).order_by(AssessmentResult.created_at.desc(), AssessmentResult.id.desc()).first()
    if not result:
        return {"assessment_id": None, "recommendations": []}
    rows = db.query(AssessmentAnswer, Question).join(
        Question, Question.id == AssessmentAnswer.question_id
    ).filter(AssessmentAnswer.assessment_id == result.id).all()
    records = user_training_records(db, current_user.id)
    recommendations = []
    for category in TRAINING_MODULES:
        answers = [(a, q) for a, q in rows if q.category == category]
        if not answers:
            continue
        wrong = [q for a, q in answers if not a.is_correct]
        if not wrong:
            continue
        score = round(100 * (len(answers) - len(wrong)) / len(answers), 2)
        recommendations.append({
            "category": category,
            "title": TRAINING_MODULES[category]["title"],
            "score": score,
            "priority": get_training_priority(score),
            "knowledge_gaps": sorted({q.knowledge_gap for q in wrong}),
            "recommended_training": sorted({q.recommended_training for q in wrong}),
            **training_state(records.get(category))
        })
    recommendations.sort(key=lambda item: item["score"])
    return {"assessment_id": result.id, "recommendations": recommendations}


@app.post("/training/start")
def start_training(action: TrainingAction, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    stmt = insert(TrainingProgress).values(
        user_id=current_user.id, category=action.category,
        is_completed=False, started_at=datetime.now(timezone.utc)
    ).on_conflict_do_nothing(index_elements=["user_id", "category"])
    db.execute(stmt)
    db.commit()
    record = user_training_records(db, current_user.id)[action.category]
    return {"category": action.category, **training_state(record)}


@app.post("/training/complete")
def complete_training(action: TrainingAction, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    record = db.query(TrainingProgress).filter(
        TrainingProgress.user_id == current_user.id,
        TrainingProgress.category == action.category
    ).with_for_update().first()
    if not record:
        raise HTTPException(status_code=409, detail="Start training first")
    if not record.is_completed:
        record.is_completed = True
        record.completed_at = datetime.now(timezone.utc)
    db.commit()
    db.refresh(record)
    return {"category": action.category, **training_state(record)}


@app.get("/training/progress")
def get_training_progress(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    records = user_training_records(db, current_user.id)
    modules = [{"category": category, **training_state(records.get(category))} for category in TRAINING_MODULES]
    completed = sum(item["is_completed"] for item in modules)
    return {"total_modules": len(modules), "completed_modules": completed,
            "progress_percentage": round(100 * completed / len(modules), 2), "modules": modules}

@app.get("/dashboard/summary")
def dashboard_summary(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    query = db.query(AssessmentResult).filter(AssessmentResult.user_id == current_user.id)
    total = query.count()
    latest = query.order_by(AssessmentResult.created_at.desc(), AssessmentResult.id.desc()).first()
    score = latest.score if latest else None
    categories = []
    if latest:
        rows = db.query(AssessmentAnswer, Question).join(Question, Question.id == AssessmentAnswer.question_id).filter(AssessmentAnswer.assessment_id == latest.id).all()
        for category in ASSESSMENT_CATEGORIES:
            answers = [a for a, q in rows if q.category == category]
            if answers:
                value = round(100 * sum(a.is_correct for a in answers) / len(answers), 2)
                categories.append({"category": category, "score": value, "awareness_level": get_awareness_level(value), "correct_answers": sum(a.is_correct for a in answers), "total_questions": len(answers)})
    return {"security_score": score, "risk_level": "Pending" if score is None else get_training_priority(score), "awareness_level": get_awareness_level(score) if score is not None else "Not assessed yet", "total_assessments": total, "category_results": categories, "training_progress": get_training_progress(current_user, db)}

# =====================================
# TASK 8: PROGRESS ANALYSIS
# =====================================

@app.get("/progress/analysis")
def get_progress_analysis(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    results = db.query(AssessmentResult).filter(
        AssessmentResult.user_id == current_user.id
    ).order_by(AssessmentResult.created_at.asc(), AssessmentResult.id.asc()).all()
    scores = [r.score for r in results]
    first = scores[0] if scores else None
    latest = scores[-1] if scores else None
    previous = scores[-2] if len(scores) >= 2 else None
    session_starts = {s.result_id: s.created_at for s in db.query(AssessmentSession).filter(AssessmentSession.user_id == current_user.id, AssessmentSession.status == "completed").all() if s.result_id is not None}
    history = [{"id": r.id, "attempt": i + 1, "score": r.score, "started_at": session_starts.get(r.id),
                "created_at": r.created_at, "correct_answers": r.correct_answers,
                "total_questions": r.total_questions} for i, r in enumerate(results)]

    def category_scores(result):
        if result is None:
            return {}
        rows = db.query(AssessmentAnswer, Question).join(
            Question, Question.id == AssessmentAnswer.question_id
        ).filter(AssessmentAnswer.assessment_id == result.id).all()
        values = {}
        for category in ASSESSMENT_CATEGORIES:
            answers = [a for a, q in rows if q.category == category]
            if answers:
                values[category] = round(100 * sum(a.is_correct for a in answers) / len(answers), 2)
        return values

    baseline = category_scores(results[0] if results else None)
    current = category_scores(results[-1] if results else None)
    categories = []
    for category in ASSESSMENT_CATEGORIES:
        a, b = baseline.get(category), current.get(category)
        categories.append({"category": category, "first_score": a, "latest_score": b,
                           "improvement": round(b - a, 2) if len(results) >= 2 and a is not None and b is not None else None})
    return {
        "total_assessments": len(results), "first_score": first, "latest_score": latest,
        "previous_score": previous, "best_score": max(scores) if scores else None,
        "average_score": round(sum(scores) / len(scores), 2) if scores else None,
        "overall_improvement": round(latest - first, 2) if len(scores) >= 2 else None,
        "latest_change": round(latest - previous, 2) if previous is not None else None,
        "history": history, "category_results": categories,
        "training_progress": get_training_progress(current_user, db)
    }
