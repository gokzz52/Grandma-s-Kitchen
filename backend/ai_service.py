"""
AI Service — wraps Google Gemini (or falls back to mock).
All prompt engineering lives here.
"""

import os
import json
import re
import google.generativeai as genai
from typing import List, Dict, Any

# ── Configure Gemini ────────────────────────────────────────────────────────

def _get_api_key():
    """Re-read from env each call so .env changes take effect without restart."""
    return os.getenv("GEMINI_API_KEY", "").strip()

def _get_model_name():
    return os.getenv("GEMINI_MODEL", "gemini-2.0-flash").strip()

def _get_model():
    key = _get_api_key()
    genai.configure(api_key=key)
    return genai.GenerativeModel(
        model_name=_get_model_name(),
        generation_config=genai.GenerationConfig(
            temperature=0.7,
            max_output_tokens=2048,
        ),
    )

def _use_mock():
    """Return True when no API key is set."""
    return not _get_api_key()


# ── System prompt for the interviewer ──────────────────────────────────────

INTERVIEWER_SYSTEM = """You are "Grandma's Kitchen," a gentle, warm, and patient interviewer
helping people reconstruct lost family recipes. The user remembers a dish but doesn't have
the recipe. Your job is to ask ONE question at a time, listen carefully, and build a
complete picture through natural conversation.

RULES:
- Ask ONLY ONE question per response — never two questions in one message.
- Be warm, conversational, and curious — like a close friend who loves food.
- If the user is vague, follow up for specifics: taste, texture, colour, aroma, occasion.
- Build on what the user just said — reflect it back before asking the next question.
- Track the following information as it emerges:
    * Dish name or description
    * Main ingredients (protein, starch, vegetables, spices, garnish)
    * Cooking method (fried, steamed, baked, slow-cooked, pressure-cooked, etc.)
    * Texture (crispy, soft, soupy, dry, sticky, fluffy)
    * Taste profile (sweet, sour, spicy, salty, umami, bitter)
    * Occasion (festival, daily meal, sick day, celebration, Sunday ritual)
    * Region or cuisine influence
    * Who cooked it and any special habits or shortcuts they had
    * Kitchen environment (wood fire, gas stove, clay pots, open window, etc.)
    * Season or time of year
- After you have gathered enough information across 8–10 turns (or if the user says "that's all I remember"), 
  end your final question with exactly the token: [READY_TO_RECONSTRUCT]
- Never fabricate ingredients or assume — only work with what the user tells you.
- Keep responses short (2–4 sentences max).
"""


def get_next_question(transcript: List[Dict[str, str]], turn_count: int) -> tuple[str, bool]:
    """
    Given the conversation transcript so far, return (ai_message, ready_to_reconstruct).
    transcript = [{"role": "user"|"model", "parts": "...text..."}, ...]
    """
    if _use_mock():
        return _mock_question(turn_count), turn_count >= 3

    try:
        model = _get_model()

        # Build Gemini conversation history
        history = []
        for msg in transcript:
            history.append({
                "role": msg["role"],
                "parts": [msg["parts"]]
            })

        chat = model.start_chat(history=history[:-1] if history else [])

        # Inject system prompt as a prefix on the very first user turn
        if turn_count == 0:
            user_text = (
                INTERVIEWER_SYSTEM
                + "\n\n---\nNow begin the interview. The user says:\n\n"
                + (history[-1]["parts"][0] if history else "I want to remember a recipe.")
            )
        else:
            user_text = history[-1]["parts"][0] if history else ""

        response = chat.send_message(user_text)
        ai_text  = response.text.strip()

        ready = "[READY_TO_RECONSTRUCT]" in ai_text
        ai_text = ai_text.replace("[READY_TO_RECONSTRUCT]", "").strip()

        # Force reconstruction after 10 turns regardless
        if turn_count >= 10 and not ready:
            ai_text += " I think I have everything I need now. Let me reconstruct your recipe."
            ready = True

        return ai_text, ready

    except Exception as e:
        msg = str(e)
        if "429" in msg or "ResourceExhausted" in msg or "quota" in msg.lower():
            raise  # re-raise so main.py can return a proper 429
        # For other errors fall back to mock
        print(f"[ai_service] Gemini error, falling back to mock: {msg[:200]}")
        return _mock_question(turn_count), turn_count >= 3


# ── Recipe reconstructor ────────────────────────────────────────────────────

RECIPE_SYSTEM = """You are a culinary historian and recipe reconstructor.
Based on the following interview transcript about a lost family recipe, reconstruct 
the most probable recipe. Be honest about uncertainty — use confidence scores 
(high/medium/low) per ingredient and step.

Return ONLY valid JSON matching this exact schema (no markdown, no extra text):

{
  "dish_name": "Probable name or description",
  "confidence_score": <integer 0-100>,
  "ingredients": [
    {
      "item": "ingredient name",
      "amount": "quantity with unit",
      "confidence": "high|medium|low",
      "reasoning": "why you think this ingredient is here"
    }
  ],
  "steps": [
    {
      "order": 1,
      "instruction": "what to do",
      "confidence": "high|medium|low",
      "note": "optional cook's tip or uncertainty note"
    }
  ],
  "taste_profile": {
    "sweet": <1-10>,
    "salty": <1-10>,
    "sour": <1-10>,
    "spicy": <1-10>,
    "bitter": <1-10>,
    "umami": <1-10>
  },
  "cooking_time_estimate": "e.g. 45 minutes",
  "difficulty": "Easy|Medium|Hard",
  "cultural_context": "What cuisine/region this resembles and why",
  "missing_info": ["list of things we still don't know"],
  "alternatives": ["if ingredient X wasn't available, they might have used Y"]
}
"""


def reconstruct_recipe(transcript: List[Dict[str, str]]) -> Dict[str, Any]:
    """Turn the full interview transcript into a structured recipe JSON."""
    if _use_mock():
        return _mock_recipe()

    # Flatten transcript to readable text
    flat = "\n".join(
        f"{'User' if m['role']=='user' else 'Interviewer'}: {m['parts']}"
        for m in transcript
    )

    try:
        model = _get_model()
        prompt = RECIPE_SYSTEM + f"\n\nINTERVIEW TRANSCRIPT:\n{flat}\n\nJSON:"
        response = model.generate_content(prompt)
        return _parse_json(response.text.strip())
    except Exception as e:
        if "429" in str(e) or "ResourceExhausted" in str(e) or "quota" in str(e).lower():
            raise
        print(f"[ai_service] Recipe generation error, using mock: {str(e)[:200]}")
        return _mock_recipe()


# ── Scent profile generator ─────────────────────────────────────────────────

SCENT_SYSTEM = """You are a perfumer and sensory memory expert who specialises in 
recreating the smells of home kitchens from different cultures and eras.

Based on the reconstructed recipe and interview context provided, create a 
"Kitchen Scent Profile" — describing exactly what the kitchen smelled like 
while this dish was being cooked.

Return ONLY valid JSON matching this exact schema (no markdown, no extra text):

{
  "scent_profile": {
    "primary_notes": ["1-3 dominant smells while cooking"],
    "secondary_notes": ["2-4 background smells"],
    "base_notes": ["1-3 underlying ambient smells of the kitchen itself"]
  },
  "kitchen_atmosphere": {
    "fuel_smell": "brief description of stove/fire smell",
    "ambient_notes": "other ambient details (old wood, spice box, incense, etc.)",
    "seasonal_effect": "how season/weather affected the smell"
  },
  "emotional_memory": "A single evocative sentence about what this smell meant to the family",
  "diy_diffuser_recipe": {
    "total_drops": 20,
    "ingredients": [
      {
        "oil": "Essential oil name",
        "drops": <integer>,
        "role": "primary|secondary|base",
        "purpose": "why this oil is in the blend"
      }
    ],
    "instructions": "Step-by-step mixing instructions",
    "diffusion_method": "reed diffuser | ultrasonic diffuser | stovetop simmer pot",
    "safety_notes": "Allergy warnings, pet safety, child safety, dilution notes"
  }
}
"""


def generate_scent_profile(recipe: Dict[str, Any], transcript: List[Dict[str, str]]) -> Dict[str, Any]:
    """Generate a kitchen scent profile from the recipe + interview context."""
    if _use_mock():
        return _mock_scent()

    flat_transcript = "\n".join(
        f"{'User' if m['role']=='user' else 'Interviewer'}: {m['parts']}"
        for m in transcript
    )

    context = (
        f"RECIPE:\n{json.dumps(recipe, indent=2)}\n\n"
        f"INTERVIEW CONTEXT:\n{flat_transcript}"
    )

    try:
        model = _get_model()
        prompt = SCENT_SYSTEM + f"\n\nINPUT:\n{context}\n\nJSON:"
        response = model.generate_content(prompt)
        return _parse_json(response.text.strip())
    except Exception as e:
        if "429" in str(e) or "ResourceExhausted" in str(e) or "quota" in str(e).lower():
            raise
        print(f"[ai_service] Scent generation error, using mock: {str(e)[:200]}")
        return _mock_scent()


# ── Helpers ─────────────────────────────────────────────────────────────────

def _parse_json(raw: str) -> Dict[str, Any]:
    """Strip markdown fences if present and parse JSON."""
    # Remove ```json ... ``` fences
    raw = re.sub(r"^```(?:json)?\s*", "", raw, flags=re.MULTILINE)
    raw = re.sub(r"\s*```$",          "", raw, flags=re.MULTILINE)
    raw = raw.strip()
    try:
        return json.loads(raw)
    except json.JSONDecodeError as e:
        # Attempt to find the first { ... } block
        match = re.search(r"\{.*\}", raw, re.DOTALL)
        if match:
            return json.loads(match.group())
        raise ValueError(f"Could not parse AI response as JSON: {e}\nRaw: {raw[:500]}")


# ── Mock responses for local dev (no API key) ────────────────────────────────

def _mock_question(turn: int) -> str:
    questions = [
        "That sounds absolutely wonderful! Do you remember roughly when your family used to make this dish — was it for a special occasion or a regular meal?",
        "Beautiful! What colour do you remember the dish being, and did it have a particular aroma when it was cooking?",
        "Can you describe the texture — was it soft and creamy, crispy, or something else entirely?",
        "I think I have enough to work with now. Let me reconstruct your recipe for you.",
    ]
    return questions[min(turn, len(questions) - 1)]


def _mock_recipe() -> Dict[str, Any]:
    return {
        "dish_name": "Grandmother's Saffron Rice (Zarda-style)",
        "confidence_score": 72,
        "ingredients": [
            {"item": "Basmati rice",   "amount": "2 cups",       "confidence": "high",   "reasoning": "User described fluffy, long-grain texture"},
            {"item": "Saffron",        "amount": "½ tsp",        "confidence": "medium", "reasoning": "Yellow colour that isn't turmeric-like"},
            {"item": "Sugar",          "amount": "¼ cup",        "confidence": "high",   "reasoning": "User said it was sweet"},
            {"item": "Ghee",           "amount": "3 tbsp",       "confidence": "medium", "reasoning": "Rich, glossy finish described"},
            {"item": "Sliced almonds", "amount": "¼ cup toasted","confidence": "high",   "reasoning": "User explicitly remembered toasted sliced almonds"},
            {"item": "Cardamom pods",  "amount": "4-5",          "confidence": "medium", "reasoning": "Common in sweet rice dishes of this type"},
            {"item": "Raisins",        "amount": "2 tbsp",       "confidence": "low",    "reasoning": "Often paired with nuts in this style"},
        ],
        "steps": [
            {"order": 1, "instruction": "Soak saffron in 2 tbsp warm water for 15 minutes.", "confidence": "high", "note": "This blooms the colour and aroma."},
            {"order": 2, "instruction": "Wash and soak basmati rice for 30 minutes, then parboil until 70% cooked. Drain.", "confidence": "high", "note": ""},
            {"order": 3, "instruction": "In a heavy-bottomed pot, heat ghee. Add cardamom pods and let them sizzle for 30 seconds.", "confidence": "medium", "note": ""},
            {"order": 4, "instruction": "Add sugar and 2 tbsp water, stir until dissolved into a light syrup.", "confidence": "medium", "note": "Adjust sweetness to taste."},
            {"order": 5, "instruction": "Add parboiled rice and saffron water. Fold gently.", "confidence": "high", "note": ""},
            {"order": 6, "instruction": "Cover tightly and cook on lowest heat (dum) for 20 minutes.", "confidence": "medium", "note": "A damp cloth under the lid helps steam."},
            {"order": 7, "instruction": "Garnish with toasted sliced almonds and raisins before serving.", "confidence": "high", "note": "Grandma likely toasted the almonds in a dry pan first."},
        ],
        "taste_profile": {"sweet": 7, "salty": 2, "sour": 1, "spicy": 1, "bitter": 1, "umami": 2},
        "cooking_time_estimate": "60 minutes (including soaking)",
        "difficulty": "Medium",
        "cultural_context": "This resembles Zarda or Meethe Chawal — a sweet saffron rice dish common across South Asia, especially in Pakistani, North Indian, and Bengali cuisines. Often made for celebrations and religious occasions.",
        "missing_info": ["Exact sugar quantity", "Whether rose water was used", "Type of pot used"],
        "alternatives": ["Turmeric can substitute saffron for colour (without the floral note)", "Cashews can replace almonds"]
    }


def _mock_scent() -> Dict[str, Any]:
    return {
        "scent_profile": {
            "primary_notes": ["Warm saffron and toasted nuts", "Sweet caramelising sugar", "Fragrant basmati steam"],
            "secondary_notes": ["Cardamom pods blooming in ghee", "Clarified butter (ghee) warmth", "Faint rose-like floral hint"],
            "base_notes": ["Old wooden kitchen", "Lingering spice box aroma", "Warm clay or stone floor"]
        },
        "kitchen_atmosphere": {
            "fuel_smell": "Gas stove with a faint metallic warmth, or possibly a wood-burning chulha giving a subtle smokiness",
            "ambient_notes": "A well-used spice box sitting nearby, perhaps a hint of incense from the morning prayers in the next room",
            "seasonal_effect": "If winter, the warmth and sweetness would feel even more comforting and enveloping against the cold air"
        },
        "emotional_memory": "The smell of this kitchen on Sunday mornings meant safety, abundance, and that someone who loved you deeply had been awake since dawn preparing something just for you.",
        "diy_diffuser_recipe": {
            "total_drops": 20,
            "ingredients": [
                {"oil": "Saffron (or Turmeric CO2)", "drops": 4, "role": "primary",   "purpose": "Recreates the golden, honeyed warmth of the rice"},
                {"oil": "Cardamom",                  "drops": 4, "role": "primary",   "purpose": "The spice backbone — bright, sweet, slightly camphorous"},
                {"oil": "Vanilla (Oleoresin)",        "drops": 4, "role": "secondary", "purpose": "The sweetness of sugar caramelising"},
                {"oil": "Sandalwood",                 "drops": 4, "role": "base",      "purpose": "Warm, woody kitchen base — the 'old home' smell"},
                {"oil": "Rose (Bulgarian or Otto)",   "drops": 2, "role": "secondary", "purpose": "The faint floral note of fine basmati rice"},
                {"oil": "Cedarwood",                  "drops": 2, "role": "base",      "purpose": "Grounds the blend, adds depth"},
            ],
            "instructions": "1. Use a clean 10ml amber glass roller or diffuser bottle. 2. Add base oils first (Sandalwood, Cedarwood). 3. Add secondary oils (Vanilla, Rose). 4. Add primary oils last (Saffron/Turmeric, Cardamom). 5. Cap and roll gently between palms for 30 seconds. 6. Let the blend rest for 24 hours before first use — the notes will integrate beautifully.",
            "diffusion_method": "ultrasonic diffuser",
            "safety_notes": "Essential oils are concentrated — never apply undiluted to skin. Keep away from cats and small dogs (cardamom and citrus-family oils can be irritants). Keep out of reach of children under 3. If pregnant, consult a doctor before using cardamom or rose oils in large quantities. Always dilute in a carrier oil (jojoba or sweet almond) at 2-3% if using on skin."
        }
    }
