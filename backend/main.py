"""
Grandma's Kitchen — FastAPI Backend
Run:  uvicorn main:app --reload --port 8000
"""

# Load .env before anything else
from dotenv import load_dotenv
load_dotenv()

import json
import uuid
from datetime import datetime
from typing import List, Optional

from fastapi import FastAPI, HTTPException, Path
from fastapi.middleware.cors import CORSMiddleware

from database import init_db, get_db
from models import (
    StartInterviewRequest, ChatMessageRequest,
    EditRecipeRequest, SaveMemoryRequest,
    InterviewStartResponse, ChatResponse,
    ReconstructResponse, RecipeResponse,
    ScentProfileResponse, MemoryResponse,
    InterviewStatus,
)
from ai_service import get_next_question, reconstruct_recipe, generate_scent_profile

# ── App setup ────────────────────────────────────────────────────────────────

app = FastAPI(
    title="Grandma's Kitchen API",
    description="AI-powered lost recipe reconstructor with scent profiles",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # tighten in production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("startup")
def on_startup():
    init_db()


# ── Health check ─────────────────────────────────────────────────────────────

@app.get("/health")
def health():
    return {"status": "ok", "service": "Grandma's Kitchen"}


# ═══════════════════════════════════════════════════════════════════
# INTERVIEW ENDPOINTS
# ═══════════════════════════════════════════════════════════════════

@app.post("/interview/start", response_model=InterviewStartResponse)
def start_interview(body: StartInterviewRequest):
    """Create a new interview session and return the opening AI question."""
    user_id      = str(uuid.uuid4())
    interview_id = str(uuid.uuid4())

    # Build initial transcript with user's optional opening line
    transcript = []
    turn_count = 0

    if body.initial_message:
        transcript.append({"role": "user", "parts": body.initial_message})
        turn_count = 1

    try:
        ai_message, ready = get_next_question(transcript, turn_count)
    except Exception as e:
        msg = str(e)
        if "429" in msg or "ResourceExhausted" in msg or "quota" in msg.lower():
            raise HTTPException(status_code=429, detail="Gemini API quota exceeded. Please wait 1 minute and try again.")
        raise HTTPException(status_code=502, detail=f"AI service error: {msg}")

    if body.initial_message:
        transcript.append({"role": "model", "parts": ai_message})
    else:
        # Opening greeting — no user message yet
        transcript.append({"role": "model", "parts": ai_message})

    with get_db() as conn:
        # Reuse existing user if email already exists, otherwise create new
        if body.user_email:
            existing = conn.execute(
                "SELECT id FROM users WHERE email = ?", (body.user_email,)
            ).fetchone()
            if existing:
                user_id = existing["id"]
            else:
                conn.execute(
                    "INSERT INTO users (id, name, email) VALUES (?, ?, ?)",
                    (user_id, body.user_name, body.user_email),
                )
        else:
            conn.execute(
                "INSERT INTO users (id, name, email) VALUES (?, ?, ?)",
                (user_id, body.user_name, None),
            )
        conn.execute(
            "INSERT INTO interviews (id, user_id, transcript) VALUES (?, ?, ?)",
            (interview_id, user_id, json.dumps(transcript)),
        )

    return InterviewStartResponse(
        interview_id=interview_id,
        user_id=user_id,
        ai_message=ai_message,
    )


@app.post("/interview/{interview_id}/message", response_model=ChatResponse)
def chat_message(
    interview_id: str = Path(...),
    body: ChatMessageRequest = ...,
):
    """Send the next user message and receive the AI's follow-up question."""
    with get_db() as conn:
        row = conn.execute(
            "SELECT * FROM interviews WHERE id = ?", (interview_id,)
        ).fetchone()

        if not row:
            raise HTTPException(status_code=404, detail="Interview not found")

        if row["status"] == "completed":
            raise HTTPException(status_code=400, detail="Interview already completed")

        transcript = json.loads(row["transcript"])

        # Append user message
        transcript.append({"role": "user", "parts": body.user_message})
        turn_count = sum(1 for m in transcript if m["role"] == "user")

        try:
            ai_message, ready = get_next_question(transcript, turn_count)
        except Exception as e:
            msg = str(e)
            if "429" in msg or "ResourceExhausted" in msg or "quota" in msg.lower():
                raise HTTPException(status_code=429, detail="Gemini API quota exceeded. Please wait 1 minute and try again.")
            raise HTTPException(status_code=502, detail=f"AI service error: {msg}")
        transcript.append({"role": "model", "parts": ai_message})

        new_status = "completed" if ready else "in_progress"

        conn.execute(
            "UPDATE interviews SET transcript = ?, status = ? WHERE id = ?",
            (json.dumps(transcript), new_status, interview_id),
        )

    return ChatResponse(
        interview_id=interview_id,
        ai_message=ai_message,
        status=InterviewStatus(new_status),
        turn_count=turn_count,
        ready_to_reconstruct=ready,
    )


@app.post("/interview/{interview_id}/reconstruct", response_model=ReconstructResponse)
def reconstruct(interview_id: str = Path(...)):
    """
    End the interview and generate:
    1. A structured recipe with confidence scores
    2. A kitchen scent profile with DIY mixing instructions
    """
    with get_db() as conn:
        row = conn.execute(
            "SELECT * FROM interviews WHERE id = ?", (interview_id,)
        ).fetchone()

        if not row:
            raise HTTPException(status_code=404, detail="Interview not found")

        transcript = json.loads(row["transcript"])

        if not transcript:
            raise HTTPException(status_code=400, detail="No interview content to reconstruct from")

        # ── Generate recipe ───────────────────────────────────────
        try:
            recipe_data = reconstruct_recipe(transcript)
        except Exception as e:
            msg = str(e)
            if "429" in msg or "ResourceExhausted" in msg or "quota" in msg.lower():
                raise HTTPException(status_code=429, detail="Gemini API quota exceeded. Please wait a minute and try again.")
            raise HTTPException(status_code=502, detail=f"Recipe generation failed: {msg}")

        recipe_id        = str(uuid.uuid4())
        confidence_score = recipe_data.get("confidence_score", 0)

        conn.execute(
            """INSERT INTO recipes (id, interview_id, recipe_json, confidence_score)
               VALUES (?, ?, ?, ?)""",
            (recipe_id, interview_id, json.dumps(recipe_data), confidence_score),
        )

        # Update interview with dish name and mark completed
        conn.execute(
            "UPDATE interviews SET dish_name = ?, status = 'completed' WHERE id = ?",
            (recipe_data.get("dish_name", "Unknown"), interview_id),
        )

        # ── Generate scent profile ────────────────────────────────
        try:
            scent_data = generate_scent_profile(recipe_data, transcript)
        except Exception as e:
            raise HTTPException(status_code=502, detail=f"Scent profile generation failed: {str(e)}")

        scent_id = str(uuid.uuid4())
        conn.execute(
            """INSERT INTO scent_profiles (id, recipe_id, scent_json, diffuser_recipe_json)
               VALUES (?, ?, ?, ?)""",
            (
                scent_id,
                recipe_id,
                json.dumps(scent_data),
                json.dumps(scent_data.get("diy_diffuser_recipe", {})),
            ),
        )

    return ReconstructResponse(
        interview_id=interview_id,
        recipe_id=recipe_id,
        scent_profile_id=scent_id,
        recipe=recipe_data,
        scent_profile=scent_data,
    )


# ═══════════════════════════════════════════════════════════════════
# RECIPE ENDPOINTS
# ═══════════════════════════════════════════════════════════════════

@app.get("/recipes/{recipe_id}", response_model=RecipeResponse)
def get_recipe(recipe_id: str = Path(...)):
    with get_db() as conn:
        row = conn.execute(
            "SELECT * FROM recipes WHERE id = ?", (recipe_id,)
        ).fetchone()

    if not row:
        raise HTTPException(status_code=404, detail="Recipe not found")

    return RecipeResponse(
        recipe_id=row["id"],
        interview_id=row["interview_id"],
        recipe=json.loads(row["recipe_json"]),
        user_edited=bool(row["user_edited"]),
        final_recipe=json.loads(row["final_recipe_json"]) if row["final_recipe_json"] else None,
        confidence_score=row["confidence_score"],
        generated_at=row["generated_at"],
    )


@app.put("/recipes/{recipe_id}", response_model=RecipeResponse)
def edit_recipe(recipe_id: str = Path(...), body: EditRecipeRequest = ...):
    with get_db() as conn:
        row = conn.execute(
            "SELECT * FROM recipes WHERE id = ?", (recipe_id,)
        ).fetchone()

        if not row:
            raise HTTPException(status_code=404, detail="Recipe not found")

        conn.execute(
            """UPDATE recipes 
               SET final_recipe_json = ?, user_edited = 1 
               WHERE id = ?""",
            (json.dumps(body.final_recipe_json), recipe_id),
        )

    return RecipeResponse(
        recipe_id=row["id"],
        interview_id=row["interview_id"],
        recipe=json.loads(row["recipe_json"]),
        user_edited=True,
        final_recipe=body.final_recipe_json,
        confidence_score=row["confidence_score"],
        generated_at=row["generated_at"],
    )


# ═══════════════════════════════════════════════════════════════════
# SCENT PROFILE ENDPOINTS
# ═══════════════════════════════════════════════════════════════════

@app.get("/scent-profiles/{scent_id}", response_model=ScentProfileResponse)
def get_scent_profile(scent_id: str = Path(...)):
    with get_db() as conn:
        row = conn.execute(
            "SELECT * FROM scent_profiles WHERE id = ?", (scent_id,)
        ).fetchone()

    if not row:
        raise HTTPException(status_code=404, detail="Scent profile not found")

    return ScentProfileResponse(
        scent_profile_id=row["id"],
        recipe_id=row["recipe_id"],
        scent_profile=json.loads(row["scent_json"]),
        created_at=row["created_at"],
    )


# ═══════════════════════════════════════════════════════════════════
# MEMORIES ENDPOINTS
# ═══════════════════════════════════════════════════════════════════

@app.post("/memories", response_model=MemoryResponse)
def save_memory(body: SaveMemoryRequest):
    memory_id = str(uuid.uuid4())

    with get_db() as conn:
        # Validate recipe exists
        row = conn.execute(
            "SELECT user_id FROM recipes r JOIN interviews i ON r.interview_id = i.id WHERE r.id = ?",
            (body.recipe_id,),
        ).fetchone()

        if not row:
            raise HTTPException(status_code=404, detail="Recipe not found")

        user_id = row["user_id"]

        conn.execute(
            """INSERT INTO saved_memories
               (id, user_id, recipe_id, scent_profile_id, personal_note, memory_photo_url)
               VALUES (?, ?, ?, ?, ?, ?)""",
            (
                memory_id,
                user_id,
                body.recipe_id,
                body.scent_profile_id,
                body.personal_note,
                body.memory_photo_url,
            ),
        )

    return MemoryResponse(
        memory_id=memory_id,
        recipe_id=body.recipe_id,
        scent_profile_id=body.scent_profile_id,
        personal_note=body.personal_note,
        memory_photo_url=body.memory_photo_url,
        created_at=datetime.utcnow().isoformat(),
    )


@app.get("/memories", response_model=List[MemoryResponse])
def list_memories(user_id: Optional[str] = None):
    with get_db() as conn:
        if user_id:
            rows = conn.execute(
                "SELECT * FROM saved_memories WHERE user_id = ? ORDER BY created_at DESC",
                (user_id,),
            ).fetchall()
        else:
            rows = conn.execute(
                "SELECT * FROM saved_memories ORDER BY created_at DESC LIMIT 50"
            ).fetchall()

        result = []
        for row in rows:
            recipe = None
            scent  = None

            if row["recipe_id"]:
                r = conn.execute(
                    "SELECT recipe_json, final_recipe_json FROM recipes WHERE id = ?",
                    (row["recipe_id"],),
                ).fetchone()
                if r:
                    recipe = json.loads(r["final_recipe_json"] or r["recipe_json"])

            if row["scent_profile_id"]:
                s = conn.execute(
                    "SELECT scent_json FROM scent_profiles WHERE id = ?",
                    (row["scent_profile_id"],),
                ).fetchone()
                if s:
                    scent = json.loads(s["scent_json"])

            result.append(
                MemoryResponse(
                    memory_id=row["id"],
                    recipe_id=row["recipe_id"],
                    scent_profile_id=row["scent_profile_id"],
                    personal_note=row["personal_note"],
                    memory_photo_url=row["memory_photo_url"],
                    created_at=row["created_at"],
                    recipe=recipe,
                    scent_profile=scent,
                )
            )

    return result


@app.delete("/memories/{memory_id}")
def delete_memory(memory_id: str = Path(...)):
    with get_db() as conn:
        result = conn.execute(
            "DELETE FROM saved_memories WHERE id = ?", (memory_id,)
        )
        if result.rowcount == 0:
            raise HTTPException(status_code=404, detail="Memory not found")
    return {"deleted": memory_id}
