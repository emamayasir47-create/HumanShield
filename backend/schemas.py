from datetime import datetime
from typing import Literal

from pydantic import (
    BaseModel,
    EmailStr,
    Field,
    ConfigDict,
    model_validator
)


# =====================================
# USER REGISTRATION SCHEMA
# =====================================

class UserRegister(BaseModel):
    name: str = Field(min_length=2, max_length=100)
    email: EmailStr
    password: str = Field(min_length=8, max_length=128)


# =====================================
# USER LOGIN SCHEMA
# =====================================

class UserLogin(BaseModel):
    email: EmailStr
    password: str


# =====================================
# USER RESPONSE SCHEMA
# =====================================

class UserResponse(BaseModel):
    id: int
    name: str
    email: EmailStr
    role: str
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


# =====================================
# JWT TOKEN RESPONSE SCHEMA
# =====================================

class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"


# =====================================
# QUESTION RESPONSE SCHEMA
# =====================================

class QuestionResponse(BaseModel):
    id: int
    category: str
    question_text: str
    option_a: str
    option_b: str
    option_c: str
    option_d: str

    model_config = ConfigDict(from_attributes=True)


# =====================================
# ASSESSMENT SESSION RESPONSE
# =====================================

class AssessmentSessionResponse(BaseModel):
    session_id: int
    total_questions: int
    status: str
    created_at: datetime
    questions: list[QuestionResponse]


# =====================================
# INDIVIDUAL ANSWER SUBMISSION
# =====================================

class AnswerSubmit(BaseModel):
    question_id: int = Field(gt=0)
    selected_answer: Literal["A", "B", "C", "D"]


# =====================================
# COMPLETE ASSESSMENT SUBMISSION
# =====================================

class AssessmentSubmit(BaseModel):
    session_id: int = Field(gt=0)

    answers: list[AnswerSubmit] = Field(
        min_length=20,
        max_length=20
    )

    @model_validator(mode="after")
    def validate_unique_questions(self):

        question_ids = [
            answer.question_id
            for answer in self.answers
        ]

        if len(question_ids) != len(set(question_ids)):
            raise ValueError(
                "Duplicate question IDs are not allowed"
            )

        return self


# =====================================
# CATEGORY-WISE ASSESSMENT RESULT
# =====================================

class CategoryResult(BaseModel):
    category: str
    total_questions: int
    correct_answers: int
    incorrect_answers: int
    score: float

    awareness_level: Literal[
        "Very Weak",
        "Weak",
        "Moderate",
        "Strong",
        "Excellent"
    ]


# =====================================
# QUESTION FEEDBACK SCHEMA
# =====================================

class QuestionFeedback(BaseModel):
    question_id: int
    question_code: str
    category: str
    subcategory: str
    difficulty: str
    question_text: str

    selected_answer: Literal["A", "B", "C", "D"]
    correct_answer: Literal["A", "B", "C", "D"]

    is_correct: bool

    explanation: str
    knowledge_gap: str
    distractor_analysis: str
    recommended_training: str


# =====================================
# TRAINING RECOMMENDATION SCHEMA
# =====================================

class TrainingRecommendation(BaseModel):
    category: str
    subcategory: str
    knowledge_gap: str
    recommended_training: str

    priority: Literal[
        "High",
        "Medium",
        "Low"
    ]


# =====================================
# BASIC ASSESSMENT RESULT RESPONSE
# =====================================

class AssessmentResultResponse(BaseModel):
    id: int
    user_id: int
    total_questions: int
    correct_answers: int
    score: float
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


# =====================================
# DETAILED ASSESSMENT RESULT RESPONSE
# =====================================

class DetailedAssessmentResultResponse(
    AssessmentResultResponse
):
    session_id: int
    incorrect_answers: int

    awareness_level: Literal[
        "Very Weak",
        "Weak",
        "Moderate",
        "Strong",
        "Excellent"
    ]

    category_results: list[CategoryResult]

    question_feedback: list[QuestionFeedback]

    training_recommendations: list[
        TrainingRecommendation
    ]

class TrainingAction(BaseModel):
    category: Literal["Phishing", "Password Security", "Safe Browsing", "Social Engineering"]

