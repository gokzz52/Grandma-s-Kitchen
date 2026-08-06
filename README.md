# 🍲 Grandma's Kitchen

> Reconstruct lost family recipes using AI. Rediscover the taste — and the smell — of your most treasured food memories.

---

## What it does

1. **Memory Interview** — A conversational AI asks warm, one-at-a-time follow-up questions about a dish you remember.
2. **Recipe Reconstruction** — After 8–10 questions, the AI reconstructs the probable recipe with per-ingredient confidence scores.
3. **Kitchen Scent Profile** — A detailed description of what the kitchen smelled like, plus a DIY essential oil blending guide to recreate the aroma at home.
4. **Save & revisit** — All your reconstructed memories live in "My Kitchen".

---

## Tech Stack

| Layer    | Technology                        |
|----------|-----------------------------------|
| Frontend | React 18 + Vite + Tailwind CSS    |
| Backend  | Python 3.11+ + FastAPI            |
| AI       | Google Gemini 1.5 Flash (free tier) |
| Database | SQLite (local, zero setup)        |

---

## Quick Start

### 1. Get a free Gemini API key

Go to [Google AI Studio](https://aistudio.google.com/app/apikey) and create a free API key.
The free tier gives you 60 requests/minute — more than enough.

### 2. Start the backend

```bash
cd backend

# Create and activate a virtual environment
python -m venv venv
venv\Scripts\activate          # Windows
# source venv/bin/activate     # Mac/Linux

# Install dependencies
pip install -r requirements.txt

# Set your API key
copy .env.example .env
# Edit .env and paste your GEMINI_API_KEY

# Start the server
uvicorn main:app --reload --port 8000
```

The API will be live at **http://localhost:8000**  
Interactive docs: **http://localhost:8000/docs**

> **No API key?** The app still works — it uses built-in mock responses so you can explore the full UI without any AI calls.

### 3. Start the frontend

```bash
cd frontend

npm install
npm run dev
```

Open **http://localhost:5173** in your browser.

---

## Project Structure

```
Grandma's Kitchen/
├── backend/
│   ├── main.py          # FastAPI app + all API routes
│   ├── ai_service.py    # Gemini prompts (interview, recipe, scent)
│   ├── database.py      # SQLite schema + connection helpers
│   ├── models.py        # Pydantic request/response models
│   ├── requirements.txt
│   └── .env.example
│
└── frontend/
    ├── src/
    │   ├── App.jsx              # Router
    │   ├── api/client.js        # All backend API calls
    │   ├── components/          # Navbar, TasteChart, ConfidenceBadge…
    │   └── pages/
    │       ├── Home.jsx         # Landing page
    │       ├── Interview.jsx    # Conversational chat UI
    │       ├── RecipeView.jsx   # Recipe card + editor
    │       ├── ScentLab.jsx     # Oil blend visualiser
    │       └── MyKitchen.jsx    # Saved memories gallery
    ├── index.html
    ├── vite.config.js
    └── tailwind.config.js
```

---

## API Endpoints

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/interview/start` | POST | Start new interview, get first question |
| `/interview/{id}/message` | POST | Send a message, get next AI question |
| `/interview/{id}/reconstruct` | POST | Generate recipe + scent profile |
| `/recipes/{id}` | GET | Fetch a reconstructed recipe |
| `/recipes/{id}` | PUT | Save user edits to a recipe |
| `/scent-profiles/{id}` | GET | Fetch a scent profile |
| `/memories` | POST | Save a memory |
| `/memories` | GET | List saved memories |
| `/memories/{id}` | DELETE | Delete a memory |

---

## Ethics & Safety

- Recipes are labelled as **probable reconstructions** — never as authoritative.
- Confidence scores are shown per-ingredient and per-step.
- Essential oil safety notes (pets, children, allergies) are included in every blend.
- No data is sent to third parties except your configured AI provider.
- Users can delete all their data at any time.

---

## Deploying

**Frontend → Vercel**
```bash
cd frontend && npm run build
# Push to GitHub, connect to Vercel — it auto-detects Vite.
```

**Backend → Render / Railway**
- Add your `GEMINI_API_KEY` as an environment variable in the dashboard.
- Start command: `uvicorn main:app --host 0.0.0.0 --port $PORT`
- Update `VITE_API_URL` in your frontend `.env` to point to the deployed backend URL.
