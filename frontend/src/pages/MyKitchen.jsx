import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { listMemories, deleteMemory } from '../api/client'
import LoadingSpinner from '../components/LoadingSpinner'

/* ── Memory card ─────────────────────────────────────────────────────────── */
function MemoryCard({ memory, onDelete }) {
  const recipe = memory.recipe || {}
  const [confirmDelete, setConfirm] = useState(false)
  const [deleting, setDeleting]     = useState(false)

  const confidence = recipe.confidence_score
  const confColor  = confidence >= 70 ? 'text-green-600' : confidence >= 40 ? 'text-amber-600' : 'text-red-500'

  async function handleDelete() {
    setDeleting(true)
    try {
      await deleteMemory(memory.memory_id)
      onDelete(memory.memory_id)
    } catch {
      setDeleting(false)
      setConfirm(false)
    }
  }

  return (
    <div className="card hover:shadow-md transition-shadow duration-200 space-y-4 animate-fade-in">
      {/* Title row */}
      <div className="flex items-start justify-between gap-2">
        <div>
          <h3 className="font-serif text-lg text-smoke leading-tight">
            {recipe.dish_name || 'Unnamed dish'}
          </h3>
          <p className="text-xs text-smoke/40 mt-0.5">
            Saved {new Date(memory.created_at).toLocaleDateString('en-GB', {
              day: 'numeric', month: 'short', year: 'numeric',
            })}
          </p>
        </div>
        {confidence != null && (
          <span className={`text-sm font-bold flex-shrink-0 ${confColor}`}>
            {confidence}%
          </span>
        )}
      </div>

      {/* Cultural context snippet */}
      {recipe.cultural_context && (
        <p className="text-sm text-smoke/60 leading-relaxed line-clamp-2">
          {recipe.cultural_context}
        </p>
      )}

      {/* Taste dots */}
      {recipe.taste_profile && (
        <div className="flex gap-1.5 flex-wrap">
          {Object.entries(recipe.taste_profile)
            .filter(([, v]) => v >= 5)
            .map(([k, v]) => (
              <span key={k} className="text-xs bg-amber-50 border border-amber-100
                                       text-smoke/70 px-2 py-0.5 rounded-full capitalize">
                {k} {v}/10
              </span>
            ))}
        </div>
      )}

      {/* Personal note */}
      {memory.personal_note && (
        <p className="text-sm italic text-smoke/50 border-l-2 border-saffron/30 pl-3">
          {memory.personal_note}
        </p>
      )}

      {/* Action row */}
      <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-amber-50">
        {memory.recipe_id && (
          <Link
            to={`/recipe/${memory.recipe_id}`}
            className="text-sm text-saffron font-medium hover:underline"
          >
            View Recipe →
          </Link>
        )}
        {memory.scent_profile_id && (
          <Link
            to={`/scent/${memory.scent_profile_id}`}
            className="text-sm text-sage font-medium hover:underline"
          >
            🌿 Scent Lab →
          </Link>
        )}
        <div className="ml-auto">
          {!confirmDelete ? (
            <button
              onClick={() => setConfirm(true)}
              className="text-xs text-smoke/30 hover:text-spice transition-colors"
            >
              Delete
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <span className="text-xs text-smoke/50">Sure?</span>
              <button
                onClick={handleDelete}
                disabled={deleting}
                className="text-xs text-spice font-medium hover:underline disabled:opacity-50"
              >
                {deleting ? 'Deleting…' : 'Yes, delete'}
              </button>
              <button
                onClick={() => setConfirm(false)}
                className="text-xs text-smoke/50 hover:underline"
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

/* ── Empty state ─────────────────────────────────────────────────────────── */
function EmptyKitchen() {
  return (
    <div className="text-center py-24 space-y-6 animate-fade-in">
      <span className="text-7xl block">🏚️</span>
      <div className="space-y-2">
        <h2 className="text-2xl font-serif text-smoke">Your kitchen is empty</h2>
        <p className="text-smoke/60 max-w-xs mx-auto text-sm leading-relaxed">
          Reconstruct a recipe and save it here. Your memories are waiting to be recovered.
        </p>
      </div>
      <Link to="/interview" className="btn-primary inline-block">
        Start your first memory →
      </Link>
    </div>
  )
}

/* ── Main My Kitchen page ────────────────────────────────────────────────── */
export default function MyKitchen() {
  const [memories, setMemories] = useState([])
  const [loading, setLoading]   = useState(true)
  const [error, setError]       = useState('')

  useEffect(() => {
    listMemories()
      .then(data => {
        setMemories(data)
        setLoading(false)
      })
      .catch(() => {
        setError('Could not load memories. Is the backend running?')
        setLoading(false)
      })
  }, [])

  function handleDelete(id) {
    setMemories(prev => prev.filter(m => m.memory_id !== id))
  }

  if (loading) return <LoadingSpinner message="Loading your kitchen…" />

  return (
    <div className="max-w-4xl mx-auto px-4 py-10 animate-fade-in">

      {/* Header */}
      <div className="flex items-center justify-between mb-8 flex-wrap gap-4">
        <div>
          <h1 className="text-4xl font-serif text-smoke">My Kitchen</h1>
          <p className="text-smoke/60 mt-1 text-sm">
            {memories.length === 0
              ? 'No saved memories yet'
              : `${memories.length} saved memor${memories.length === 1 ? 'y' : 'ies'}`}
          </p>
        </div>
        <Link to="/interview" className="btn-primary">
          + New Memory
        </Link>
      </div>

      {error && (
        <div className="card bg-red-50 border-red-100 text-spice text-sm mb-6">
          {error}
        </div>
      )}

      {memories.length === 0 && !error ? (
        <EmptyKitchen />
      ) : (
        <div className="grid sm:grid-cols-2 gap-5">
          {memories.map(m => (
            <MemoryCard key={m.memory_id} memory={m} onDelete={handleDelete} />
          ))}
        </div>
      )}

      {/* Data note */}
      {memories.length > 0 && (
        <p className="text-center text-xs text-smoke/30 mt-10 italic">
          All memories are stored locally on your server. You own your data.
        </p>
      )}
    </div>
  )
}
