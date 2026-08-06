import { useState, useEffect } from 'react'
import { useParams, useLocation, useNavigate, Link } from 'react-router-dom'
import { getRecipe, editRecipe, saveMemory } from '../api/client'
import ConfidenceBadge from '../components/ConfidenceBadge'
import TasteChart from '../components/TasteChart'
import LoadingSpinner from '../components/LoadingSpinner'

/* ── Confidence ring around overall score ───────────────────────────────── */
function ConfidenceRing({ score }) {
  const r    = 36
  const circ = 2 * Math.PI * r
  const fill = (score / 100) * circ
  const color = score >= 70 ? '#22c55e' : score >= 40 ? '#f59e0b' : '#ef4444'

  return (
    <div className="relative w-24 h-24 flex-shrink-0">
      <svg className="w-24 h-24 -rotate-90" viewBox="0 0 96 96">
        <circle cx="48" cy="48" r={r} fill="none" stroke="#f5f0e8" strokeWidth="8" />
        <circle
          cx="48" cy="48" r={r} fill="none"
          stroke={color} strokeWidth="8"
          strokeDasharray={`${fill} ${circ}`}
          strokeLinecap="round"
          style={{ transition: 'stroke-dasharray 1s ease' }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-xl font-bold text-smoke">{score}%</span>
        <span className="text-xs text-smoke/40">confidence</span>
      </div>
    </div>
  )
}

/* ── Editable ingredient row ─────────────────────────────────────────────── */
function IngredientRow({ ingredient, index, editing, onChange }) {
  if (!editing) {
    return (
      <div className="flex items-center justify-between py-2.5 border-b border-amber-50 last:border-0">
        <div className="flex items-center gap-3">
          <span className="w-2 h-2 rounded-full bg-saffron/60 flex-shrink-0" />
          <span className="text-sm font-medium text-smoke">{ingredient.item}</span>
          {ingredient.reasoning && (
            <span className="text-xs text-smoke/40 hidden sm:block italic">— {ingredient.reasoning}</span>
          )}
        </div>
        <div className="flex items-center gap-2 flex-shrink-0">
          <span className="text-sm text-smoke/70">{ingredient.amount}</span>
          <ConfidenceBadge level={ingredient.confidence} />
        </div>
      </div>
    )
  }

  return (
    <div className="flex items-center gap-2 py-2">
      <input
        className="flex-1 text-sm border border-amber-200 rounded-lg px-3 py-1.5
                   focus:outline-none focus:ring-2 focus:ring-saffron/30"
        value={ingredient.item}
        onChange={e => onChange(index, 'item', e.target.value)}
        placeholder="Ingredient"
      />
      <input
        className="w-28 text-sm border border-amber-200 rounded-lg px-3 py-1.5
                   focus:outline-none focus:ring-2 focus:ring-saffron/30"
        value={ingredient.amount}
        onChange={e => onChange(index, 'amount', e.target.value)}
        placeholder="Amount"
      />
    </div>
  )
}

/* ── Main Recipe page ────────────────────────────────────────────────────── */
export default function RecipeView() {
  const { recipeId }  = useParams()
  const location      = useLocation()
  const navigate      = useNavigate()

  const [recipe, setRecipe]         = useState(location.state?.recipe || null)
  const [scentProfileId, setScentId]= useState(location.state?.scent_profile_id || null)
  const [interviewId, setInterview] = useState(location.state?.interview_id || null)
  const [loading, setLoading]       = useState(!recipe)
  const [editing, setEditing]       = useState(false)
  const [editedRecipe, setEdited]   = useState(null)
  const [saving, setSaving]         = useState(false)
  const [saved, setSaved]           = useState(false)
  const [error, setError]           = useState('')

  // Fetch if navigated directly (no state)
  useEffect(() => {
    if (!recipe && recipeId) {
      getRecipe(recipeId)
        .then(data => {
          setRecipe(data.final_recipe || data.recipe)
          setLoading(false)
        })
        .catch(() => {
          setError('Recipe not found.')
          setLoading(false)
        })
    }
  }, [recipeId])

  function startEditing() {
    setEdited(JSON.parse(JSON.stringify(recipe)))
    setEditing(true)
  }

  function cancelEditing() {
    setEdited(null)
    setEditing(false)
  }

  function handleIngredientChange(idx, field, value) {
    setEdited(prev => {
      const updated = [...prev.ingredients]
      updated[idx] = { ...updated[idx], [field]: value }
      return { ...prev, ingredients: updated }
    })
  }

  function handleStepChange(idx, value) {
    setEdited(prev => {
      const updated = [...prev.steps]
      updated[idx] = { ...updated[idx], instruction: value }
      return { ...prev, steps: updated }
    })
  }

  async function handleSaveEdits() {
    setSaving(true)
    try {
      await editRecipe(recipeId, editedRecipe)
      setRecipe(editedRecipe)
      setEditing(false)
      setEdited(null)
    } catch {
      setError('Could not save edits.')
    } finally {
      setSaving(false)
    }
  }

  async function handleSaveMemory() {
    setSaving(true)
    try {
      await saveMemory({
        recipe_id:        recipeId,
        scent_profile_id: scentProfileId,
      })
      setSaved(true)
    } catch {
      setError('Could not save memory.')
    } finally {
      setSaving(false)
    }
  }

  const displayRecipe = editing ? editedRecipe : recipe

  if (loading) return <LoadingSpinner message="Loading your recipe…" />
  if (!recipe)  return (
    <div className="text-center py-20 text-smoke/60">
      {error || 'Recipe not found.'}
      <br /><Link to="/" className="text-saffron underline mt-2 inline-block">Go home</Link>
    </div>
  )

  return (
    <div className="max-w-3xl mx-auto px-4 py-10 animate-fade-in space-y-8">

      {/* ── Header ─────────────────────────────────────────────── */}
      <div className="card flex flex-col sm:flex-row items-start sm:items-center gap-6">
        <ConfidenceRing score={displayRecipe.confidence_score ?? 0} />
        <div className="flex-1 space-y-2">
          <h1 className="text-3xl font-serif text-smoke leading-tight">
            {displayRecipe.dish_name}
          </h1>
          <p className="text-sm text-smoke/60 leading-relaxed">
            {displayRecipe.cultural_context}
          </p>
          <div className="flex flex-wrap gap-2 pt-1">
            <span className="text-xs bg-amber-50 border border-amber-100 text-smoke/70
                             px-3 py-1 rounded-full">
              ⏱ {displayRecipe.cooking_time_estimate}
            </span>
            <span className="text-xs bg-amber-50 border border-amber-100 text-smoke/70
                             px-3 py-1 rounded-full">
              👨‍🍳 {displayRecipe.difficulty}
            </span>
          </div>
        </div>
      </div>

      {/* ── Action bar ─────────────────────────────────────────── */}
      <div className="flex flex-wrap gap-3">
        {!editing ? (
          <>
            <button onClick={startEditing} className="btn-secondary text-sm py-2 px-4">
              ✏️ Edit Recipe
            </button>
            {scentProfileId && (
              <Link
                to={`/scent/${scentProfileId}`}
                state={location.state}
                className="btn-secondary text-sm py-2 px-4"
              >
                🌿 View Scent Lab
              </Link>
            )}
            {!saved ? (
              <button
                onClick={handleSaveMemory}
                disabled={saving}
                className="btn-primary text-sm py-2 px-4 disabled:opacity-50"
              >
                {saving ? 'Saving…' : '📦 Save to My Kitchen'}
              </button>
            ) : (
              <span className="text-sm text-sage font-medium py-2 px-4">
                ✓ Saved to My Kitchen
              </span>
            )}
            <Link to="/kitchen" className="btn-ghost text-sm py-2">
              View My Kitchen →
            </Link>
          </>
        ) : (
          <>
            <button
              onClick={handleSaveEdits}
              disabled={saving}
              className="btn-primary text-sm py-2 px-4 disabled:opacity-50"
            >
              {saving ? 'Saving…' : '✓ Save Edits'}
            </button>
            <button onClick={cancelEditing} className="btn-secondary text-sm py-2 px-4">
              Cancel
            </button>
          </>
        )}
        {error && <p className="text-spice text-sm self-center">{error}</p>}
      </div>

      {/* ── Ingredients ────────────────────────────────────────── */}
      <div className="card space-y-1">
        <h2 className="text-xl font-serif text-smoke mb-4">Ingredients</h2>
        {displayRecipe.ingredients?.map((ing, i) => (
          <IngredientRow
            key={i}
            ingredient={ing}
            index={i}
            editing={editing}
            onChange={handleIngredientChange}
          />
        ))}
      </div>

      {/* ── Alternatives ───────────────────────────────────────── */}
      {displayRecipe.alternatives?.length > 0 && (
        <div className="card bg-amber-50 border-amber-200 space-y-2">
          <h3 className="font-semibold text-smoke text-sm flex items-center gap-2">
            🔄 Possible Substitutions
          </h3>
          <ul className="space-y-1">
            {displayRecipe.alternatives.map((alt, i) => (
              <li key={i} className="text-sm text-smoke/70 flex gap-2">
                <span className="text-smoke/30">•</span>{alt}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* ── Method ─────────────────────────────────────────────── */}
      <div className="card space-y-4">
        <h2 className="text-xl font-serif text-smoke">Method</h2>
        {displayRecipe.steps?.map((step, i) => (
          <div key={i} className="flex gap-4">
            <div className="w-8 h-8 rounded-full bg-saffron/10 flex items-center justify-center
                            text-sm font-bold text-saffron flex-shrink-0 mt-0.5">
              {step.order}
            </div>
            <div className="flex-1 space-y-1.5">
              {editing ? (
                <textarea
                  className="w-full text-sm border border-amber-200 rounded-lg px-3 py-2
                             focus:outline-none focus:ring-2 focus:ring-saffron/30 resize-none"
                  rows={2}
                  value={step.instruction}
                  onChange={e => handleStepChange(i, e.target.value)}
                />
              ) : (
                <p className="text-sm text-smoke leading-relaxed">{step.instruction}</p>
              )}
              <div className="flex items-center gap-2 flex-wrap">
                <ConfidenceBadge level={step.confidence} />
                {step.note && (
                  <span className="text-xs text-smoke/50 italic">💡 {step.note}</span>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* ── Taste profile ──────────────────────────────────────── */}
      <div className="card space-y-4">
        <h2 className="text-xl font-serif text-smoke">Taste Profile</h2>
        <TasteChart profile={displayRecipe.taste_profile} />
      </div>

      {/* ── Missing info ───────────────────────────────────────── */}
      {displayRecipe.missing_info?.length > 0 && (
        <div className="card bg-red-50 border-red-100 space-y-2">
          <h3 className="font-semibold text-smoke text-sm flex items-center gap-2">
            ❓ What we still don't know
          </h3>
          <ul className="space-y-1">
            {displayRecipe.missing_info.map((item, i) => (
              <li key={i} className="text-sm text-smoke/70 flex gap-2">
                <span className="text-smoke/30">•</span>{item}
              </li>
            ))}
          </ul>
          <p className="text-xs text-smoke/40 italic pt-1">
            These gaps are why confidence isn't 100%. The reconstruction is our best estimate.
          </p>
        </div>
      )}

      {/* ── Navigation ─────────────────────────────────────────── */}
      {scentProfileId && (
        <div className="text-center py-4">
          <Link
            to={`/scent/${scentProfileId}`}
            state={location.state}
            className="btn-primary inline-flex items-center gap-2"
          >
            🌿 Explore the Scent Lab →
          </Link>
        </div>
      )}
    </div>
  )
}
