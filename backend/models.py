from pydantic import BaseModel, Field
from typing import Optional, List, Any
from enum import Enum


# ── Enums ──────────────────────────────────────────────────────────────────

class InterviewStatus(str, Enum):
    in_progress = "in_progress"
    completed   = "completed"


# ── Request bodies ──────────────────────────────────────────────────────────

class StartInterviewRequest(BaseModel):
    user_name: str = Field(..., min_length=1, max_length=100)
    user_email: Optional[str] = None
    initial_message: Optional[str] = None  # User's opening line if they typed one


class ChatMessageRequest(BaseModel):
    user_message: str = Field(..., min_length=1, max_length=2000)


class EditRecipeRequest(BaseModel):
    final_recipe_json: dict


class SaveMemoryRequest(BaseModel):
    recipe_id:        str
    scent_profile_id: Optional[str] = None
    personal_note:    Optional[str] = None
    memory_photo_url: Optional[str] = None


# ── Response schemas ────────────────────────────────────────────────────────

class InterviewStartResponse(BaseModel):
    interview_id: str
    user_id:      str
    ai_message:   str


class ChatResponse(BaseModel):
    interview_id:  str
    ai_message:    str
    status:        InterviewStatus
    turn_count:    int
    ready_to_reconstruct: bool


class ReconstructResponse(BaseModel):
    interview_id:    str
    recipe_id:       str
    scent_profile_id: str
    recipe:          dict
    scent_profile:   dict


class RecipeResponse(BaseModel):
    recipe_id:       str
    interview_id:    str
    recipe:          dict
    user_edited:     bool
    final_recipe:    Optional[dict]
    confidence_score: Optional[int]
    generated_at:    str


class ScentProfileResponse(BaseModel):
    scent_profile_id: str
    recipe_id:        str
    scent_profile:    dict
    created_at:       str


class MemoryResponse(BaseModel):
    memory_id:        str
    recipe_id:        Optional[str]
    scent_profile_id: Optional[str]
    personal_note:    Optional[str]
    memory_photo_url: Optional[str]
    created_at:       str
    recipe:           Optional[dict] = None
    scent_profile:    Optional[dict] = None


class ErrorResponse(BaseModel):
    detail: str
