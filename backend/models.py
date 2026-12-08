from datetime import datetime, timezone

from sqlalchemy import (
    Column,
    Integer,
    String,
    DateTime,
    ForeignKey,
    Text,
    Boolean,
    Float,
    UniqueConstraint
)

from sqlalchemy.dialects.postgresql import JSONB

from database import Base


# =====================================
# USER MODEL
# =====================================

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)

    name = Column(String(100), nullable=False)

    email = Column(
        String(255),
        unique=True,
        index=True,
        nullable=False
    )

    password_hash = Column(String(255), nullable=False)

    role = Column(
        String(20),
        nullable=False,
        default="user"
    )

    created_at = Column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        nullable=False
    )


# =====================================
# QUESTION MODEL
# =====================================

class Question(Base):
    __tablename__ = "questions"

    id = Column(Integer, primary_key=True, index=True)

    question_code = Column(
        String(20),
        unique=True,
        nullable=False
    )

    category = Column(String(100), nullable=False)

    subcategory = Column(String(255), nullable=False)

    difficulty = Column(String(50), nullable=False)

    question_text = Column(Text, nullable=False)

    option_a = Column(Text, nullable=False)

    option_b = Column(Text, nullable=False)

    option_c = Column(Text, nullable=False)

    option_d = Column(Text, nullable=False)

    correct_answer = Column(String(1), nullable=False)

    explanation = Column(Text, nullable=False)

    knowledge_gap = Column(Text, nullable=False)

    distractor_analysis = Column(Text, nullable=False)

    recommended_training = Column(Text, nullable=False)


# =====================================
# ASSESSMENT RESULT MODEL
# =====================================

class AssessmentResult(Base):
    __tablename__ = "assessment_results"

    id = Column(Integer, primary_key=True, index=True)

    user_id = Column(
        Integer,
        ForeignKey("users.id"),
        nullable=False
    )

    total_questions = Column(Integer, nullable=False)

    correct_answers = Column(Integer, nullable=False)

    score = Column(Float, nullable=False)

    created_at = Column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        nullable=False
    )


# =====================================
# ASSESSMENT ANSWER MODEL
# =====================================

class AssessmentAnswer(Base):
    __tablename__ = "assessment_answers"

    id = Column(Integer, primary_key=True, index=True)

    assessment_id = Column(
        Integer,
        ForeignKey("assessment_results.id"),
        nullable=False
    )

    question_id = Column(
        Integer,
        ForeignKey("questions.id"),
        nullable=False
    )

    selected_answer = Column(String(1), nullable=False)

    is_correct = Column(Boolean, nullable=False)


# =====================================
# ASSESSMENT SESSION MODEL
# =====================================

class AssessmentSession(Base):
    __tablename__ = "assessment_sessions"

    id = Column(
        Integer,
        primary_key=True,
        index=True
    )

    user_id = Column(
        Integer,
        ForeignKey("users.id"),
        nullable=False,
        index=True
    )

    question_ids = Column(
        JSONB,
        nullable=False
    )

    status = Column(
        String(20),
        default="in_progress",
        nullable=False
    )

    created_at = Column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        nullable=False
    )

    submitted_at = Column(
        DateTime(timezone=True),
        nullable=True
    )

    result_id = Column(
        Integer,
        ForeignKey("assessment_results.id"),
        unique=True,
        nullable=True
    )


# =====================================
# TRAINING PROGRESS MODEL
# =====================================

class TrainingProgress(Base):
    __tablename__ = "training_progress"

    __table_args__ = (
        UniqueConstraint(
            "user_id",
            "category",
            name="uq_user_training_category"
        ),
    )

    id = Column(
        Integer,
        primary_key=True,
        index=True
    )

    user_id = Column(
        Integer,
        ForeignKey("users.id"),
        nullable=False,
        index=True
    )

    category = Column(
        String(100),
        nullable=False
    )

    is_completed = Column(
        Boolean,
        default=False,
        nullable=False
    )

    started_at = Column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        nullable=False
    )

    completed_at = Column(
        DateTime(timezone=True),
        nullable=True
    )