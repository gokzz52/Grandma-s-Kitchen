import { useState, useEffect } from 'react'
import { useParams, useLocation, Link } from 'react-router-dom'
import { getScentProfile } from '../api/client'
import LoadingSpinner from '../components/LoadingSpinner'

/* ── Oil drop animation ───────────────────────────────────────────────────── */
const ROLE_COLORS = {
  primary:   'bg-amber-400',
  secondary: 'bg-orange-300',
  base:      'bg-stone-400',
}
const ROLE_RING = {
  primary:   'ring-amber-400',
  secondary: 'ring-orange-300',
  base:      'ring-stone-400',
}

function OilDrop({ oil, drops, role, purpose, totalDrops, index }) {
  const [hovered, setHovered] = useState(false)
  const pct = Math.round((drops / totalDrops) * 100)
  const size = 40 + pct * 1.2  // scale drop to percentage

  return (
    <div
      className="flex flex-col items-center gap-2 cursor-pointer group"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {/* Drop shape */}
      <div
        className={`relative transition-all duration-300 ${hovered ? 'scale-110' : 'scale-100'}`}
        style={{ width: size, height: size * 1.25 }}
      >
        <div
          className={`absolute inset-0 rounded-full rounded-tl-none rotate-45
                      ${ROLE_COLORS[role] || 'bg-amber-300'}
                      ring-2 ring-offset-2 ${ROLE_RING[role] || 'ring-amber-300'}
                      shadow-lg opacity-90`}
        />
        <span className="absolute inset-0 flex items-center justify-center
                         font-bold text-white text-sm z-10 -rotate-45">
          {drops}
        </span>
      </div>

      {/* Label */}
      <div className="text-center space-y-0.5 max-w-[80px]">
        <p className="text-xs font-medium text-smoke leading-tight">{oil}</p>
        <p className="text-xs text-smoke/40 capitalize">{role}</p>
      </div>

      {/* Tooltip */}
      {hovered && (
        <div className="absolute -top-16 left-1/2 -translate-x-1/2 z-20
                        bg-smoke text-white text-xs rounded-lg px-3 py-2
                        shadow-xl whitespace-nowrap max-w-[200px] text-center animate-fade-in">
          {purpose}
          <div className="absolute bottom-0 left-1/2 -translate-x-1/2 translate-y-full
                          w-0 h-0 border-l-4 border-r-4 border-t-4
                          border-l-transparent border-r-transparent border-t-smoke" />
        </div>
      )}
    </div>
  )
}

/* ── Note pill ───────────────────────────────────────────────────────────── */
function NotePill({ text, type }) {
  const styles = {
    primary:   'bg-amber-100 text-amber-900 border-amber-200',
    secondary: 'bg-orange-100 text-orange-900 border-orange-200',
    base:      'bg-stone-100 text-stone-700 border-stone-200',
  }
  return (
    <span className={`text-sm px-3 py-1.5 rounded-full border ${styles[type] || styles.base}`}>
      {text}
    </span>
  )
}

/* ── Main Scent Lab page ─────────────────────────────────────────────────── */
export default function ScentLab() {
  const { scentId }  = useParams()
  const location     = useLocation()

  const [scent, setScent]   = useState(location.state?.scent_profile || null)
  const [recipeId]          = useState(location.state?.recipe_id || null)
  const [loading, setLoading] = useState(!scent)
  const [error, setError]   = useState('')
  const [copiedStep, setCopied] = useState(null)

  useEffect(() => {
    if (!scent && scentId) {
      getScentProfile(scentId)
        .then(data => {
          setScent(data.scent_profile)
          setLoading(false)
        })
        .catch(() => {
          setError('Scent profile not found.')
          setLoading(false)
        })
    }
  }, [scentId])

  function copyStep(text, idx) {
    navigator.clipboard.writeText(text)
    setCopied(idx)
    setTimeout(() => setCopied(null), 1500)
  }

  if (loading) return <LoadingSpinner message="Preparing your scent lab…" />
  if (!scent)  return (
    <div className="text-center py-20 text-smoke/60">
      {error}
      <br /><Link to="/" className="text-saffron underline mt-2 inline-block">Go home</Link>
    </div>
  )

  const profile   = scent.scent_profile   || {}
  const atmo      = scent.kitchen_atmosphere || {}
  const diffuser  = scent.diy_diffuser_recipe || {}
  const oils      = diffuser.ingredients || []

  return (
    <div className="max-w-3xl mx-auto px-4 py-10 animate-fade-in space-y-8">

      {/* ── Header ─────────────────────────────────────────────── */}
      <div className="text-center space-y-3">
        <span className="text-5xl">🌿</span>
        <h1 className="text-4xl font-serif text-smoke">Scent Lab</h1>
        <p className="text-smoke/60 max-w-lg mx-auto text-sm leading-relaxed">
          This is what the kitchen smelled like. Recreate it at home with the
          essential oil blend below.
        </p>
      </div>

      {/* ── Emotional memory ───────────────────────────────────── */}
      {scent.emotional_memory && (
        <blockquote className="border-l-4 border-saffron pl-5 py-2 italic text-smoke/80
                               font-serif text-lg leading-relaxed">
          "{scent.emotional_memory}"
        </blockquote>
      )}

      {/* ── Scent notes ────────────────────────────────────────── */}
      <div className="card space-y-5">
        <h2 className="text-xl font-serif text-smoke">The Smell Breakdown</h2>

        {[
          { label: '🔥 Primary — what hit you first',         notes: profile.primary_notes,   type: 'primary' },
          { label: '🌸 Secondary — the warm middle notes',    notes: profile.secondary_notes, type: 'secondary' },
          { label: '🪵 Base — the soul of the kitchen',       notes: profile.base_notes,      type: 'base' },
        ].map(({ label, notes, type }) => (
          notes?.length > 0 && (
            <div key={type} className="space-y-2">
              <p className="text-sm font-medium text-smoke/60">{label}</p>
              <div className="flex flex-wrap gap-2">
                {notes.map((n, i) => <NotePill key={i} text={n} type={type} />)}
              </div>
            </div>
          )
        ))}
      </div>

      {/* ── Kitchen atmosphere ─────────────────────────────────── */}
      <div className="card bg-stone-50 border-stone-200 space-y-3">
        <h2 className="text-xl font-serif text-smoke">Kitchen Atmosphere</h2>
        <div className="grid sm:grid-cols-3 gap-4">
          {[
            { label: '🔥 Heat Source',    value: atmo.fuel_smell },
            { label: '🏡 Ambient',        value: atmo.ambient_notes },
            { label: '🌦 Season Effect',  value: atmo.seasonal_effect },
          ].map(({ label, value }) => value && (
            <div key={label} className="space-y-1">
              <p className="text-xs font-medium text-smoke/50">{label}</p>
              <p className="text-sm text-smoke/80 leading-relaxed">{value}</p>
            </div>
          ))}
        </div>
      </div>

      {/* ── Oil drop visualiser ────────────────────────────────── */}
      <div className="card space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-serif text-smoke">DIY Diffuser Blend</h2>
          <div className="text-right">
            <span className="text-2xl font-bold text-saffron">{diffuser.total_drops}</span>
            <span className="text-sm text-smoke/50 ml-1">total drops</span>
          </div>
        </div>

        {/* Visual drop chart */}
        <div className="relative flex flex-wrap justify-center gap-6 py-4 min-h-[120px]">
          {oils.map((oil, i) => (
            <div key={i} className="relative">
              <OilDrop
                oil={oil.oil}
                drops={oil.drops}
                role={oil.role}
                purpose={oil.purpose || oil.role}
                totalDrops={diffuser.total_drops || 20}
                index={i}
              />
            </div>
          ))}
        </div>

        {/* Legend */}
        <div className="flex flex-wrap gap-4 text-xs justify-center">
          {Object.entries(ROLE_COLORS).map(([role, cls]) => (
            <div key={role} className="flex items-center gap-1.5">
              <div className={`w-3 h-3 rounded-full ${cls}`} />
              <span className="capitalize text-smoke/60">{role}</span>
            </div>
          ))}
        </div>

        {/* Ingredient table */}
        <div className="border border-amber-100 rounded-xl overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-amber-50">
              <tr>
                <th className="text-left px-4 py-3 text-smoke/60 font-medium">Essential Oil</th>
                <th className="text-center px-4 py-3 text-smoke/60 font-medium">Drops</th>
                <th className="text-left px-4 py-3 text-smoke/60 font-medium hidden sm:table-cell">Role</th>
              </tr>
            </thead>
            <tbody>
              {oils.map((oil, i) => (
                <tr key={i} className="border-t border-amber-50 hover:bg-amber-50/50">
                  <td className="px-4 py-3 text-smoke">{oil.oil}</td>
                  <td className="px-4 py-3 text-center font-bold text-saffron">{oil.drops}</td>
                  <td className="px-4 py-3 text-smoke/60 capitalize hidden sm:table-cell">{oil.role}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* ── Mixing instructions ────────────────────────────────── */}
      {diffuser.instructions && (
        <div className="card space-y-4">
          <h2 className="text-xl font-serif text-smoke">How to Mix</h2>
          <div className="space-y-3">
            {diffuser.instructions.split(/\d+\.\s+/).filter(Boolean).map((step, i) => (
              <div key={i} className="flex gap-3 items-start">
                <div className="w-7 h-7 rounded-full bg-saffron/10 flex items-center justify-center
                                text-sm font-bold text-saffron flex-shrink-0 mt-0.5">
                  {i + 1}
                </div>
                <div className="flex-1 flex items-start justify-between gap-2">
                  <p className="text-sm text-smoke/80 leading-relaxed">{step.trim()}</p>
                  <button
                    onClick={() => copyStep(step.trim(), i)}
                    className="flex-shrink-0 text-xs text-smoke/30 hover:text-smoke/60 transition-colors"
                    title="Copy step"
                  >
                    {copiedStep === i ? '✓' : '⧉'}
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap gap-3 pt-2">
            <div className="flex items-center gap-2 bg-amber-50 rounded-xl px-4 py-2">
              <span className="text-lg">💧</span>
              <div>
                <p className="text-xs text-smoke/50">Method</p>
                <p className="text-sm font-medium text-smoke capitalize">
                  {diffuser.diffusion_method || 'ultrasonic diffuser'}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── Safety notes ───────────────────────────────────────── */}
      {diffuser.safety_notes && (
        <div className="card bg-yellow-50 border-yellow-200 space-y-2">
          <h3 className="font-semibold text-smoke text-sm flex items-center gap-2">
            ⚠️ Safety Notes
          </h3>
          <p className="text-sm text-smoke/70 leading-relaxed">{diffuser.safety_notes}</p>
        </div>
      )}

      {/* ── Navigation ─────────────────────────────────────────── */}
      <div className="flex flex-wrap gap-3 justify-center pt-4">
        {recipeId && (
          <Link
            to={`/recipe/${recipeId}`}
            state={location.state}
            className="btn-secondary"
          >
            ← Back to Recipe
          </Link>
        )}
        <Link to="/kitchen" className="btn-primary">
          📦 View My Kitchen
        </Link>
      </div>
    </div>
  )
}
