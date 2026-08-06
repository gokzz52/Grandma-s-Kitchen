import { useState, useRef, useEffect } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import TypingIndicator from '../components/TypingIndicator'
import Logo from '../components/Logo'
import { startInterview, sendMessage, reconstructRecipe } from '../api/client'

/* ── Onboarding gate ─────────────────────────────────────────────────────── */
function OnboardingForm({ onStart, loading: submitting, error: submitError }) {
  const [name, setName]       = useState('')
  const [email, setEmail]     = useState('')
  const [opening, setOpening] = useState('')
  const [error, setError]     = useState('')

  function handleSubmit(e) {
    e.preventDefault()
    if (!name.trim()) { setError('Please enter your name.'); return }
    setError('')
    onStart(name.trim(), email.trim() || null, opening.trim() || null)
  }

  const labelStyle = { display: 'block', fontSize: '0.875rem', fontWeight: 500, color: '#3D2B1F', marginBottom: '0.375rem' }
  const inputStyle = {
    width: '100%', border: '1px solid #F5E6CC', borderRadius: '0.875rem',
    padding: '0.75rem 1rem', fontSize: '0.875rem', color: '#3D2B1F',
    background: 'white', outline: 'none', boxSizing: 'border-box',
    transition: 'border-color 0.2s',
  }

  return (
    <div style={{ minHeight: '100vh', background: 'linear-gradient(135deg, #FDF6EC 0%, #F5E6CC 50%, #FDF0E0 100%)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem' }}>
      <div style={{ background: 'white', borderRadius: '1.5rem', padding: '2.5rem',
                    boxShadow: '0 8px 40px rgba(61,43,31,0.12)', border: '1px solid rgba(245,230,204,0.7)',
                    width: '100%', maxWidth: '26rem' }}>

        {/* Back */}
        <Link
          to="/"
          style={{
            display: 'inline-flex', alignItems: 'center', gap: '0.5rem',
            textDecoration: 'none', marginBottom: '1.5rem',
            background: 'linear-gradient(to right, #F5E6CC, #FDF6EC)',
            border: '1.5px solid #E8A020',
            color: '#C07010',
            fontWeight: 600, fontSize: '0.875rem',
            padding: '0.5rem 1rem', borderRadius: '0.75rem',
            boxShadow: '0 2px 8px rgba(232,160,32,0.18)',
            transition: 'all 0.2s',
          }}
          onMouseEnter={e => {
            e.currentTarget.style.background = 'linear-gradient(to right, #E8A020, #D4840A)'
            e.currentTarget.style.color = 'white'
            e.currentTarget.style.boxShadow = '0 4px 16px rgba(232,160,32,0.35)'
          }}
          onMouseLeave={e => {
            e.currentTarget.style.background = 'linear-gradient(to right, #F5E6CC, #FDF6EC)'
            e.currentTarget.style.color = '#C07010'
            e.currentTarget.style.boxShadow = '0 2px 8px rgba(232,160,32,0.18)'
          }}
        >
          ← Back to Home
        </Link>

        {/* Logo + heading */}
        <div style={{ textAlign: 'center', marginBottom: '1.75rem' }}>
          <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '0.75rem' }}>
            <Logo size={70} />
          </div>
          <h1 className="font-serif" style={{ fontSize: '1.75rem', fontWeight: 700, color: '#3D2B1F', marginBottom: '0.5rem' }}>
            Let's begin
          </h1>
          <p style={{ fontSize: '0.875rem', color: 'rgba(61,43,31,0.6)', lineHeight: 1.6 }}>
            Tell me your name and the dish you're thinking of. I'll take it from there.
          </p>
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {/* Name */}
          <div>
            <label style={labelStyle}>Your name <span style={{ color: '#C0392B' }}>*</span></label>
            <input
              value={name}
              onChange={e => setName(e.target.value)}
              placeholder="e.g. Priya"
              style={inputStyle}
              onFocus={e => e.target.style.borderColor = '#E8A020'}
              onBlur={e => e.target.style.borderColor = '#F5E6CC'}
            />
          </div>

          {/* Email */}
          <div>
            <label style={labelStyle}>
              Email <span style={{ color: 'rgba(61,43,31,0.4)', fontWeight: 400 }}>(optional)</span>
            </label>
            <input
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              placeholder="you@example.com"
              style={inputStyle}
              onFocus={e => e.target.style.borderColor = '#E8A020'}
              onBlur={e => e.target.style.borderColor = '#F5E6CC'}
            />
          </div>

          {/* Opening dish */}
          <div>
            <label style={labelStyle}>
              What dish are you thinking of? <span style={{ color: 'rgba(61,43,31,0.4)', fontWeight: 400 }}>(optional)</span>
            </label>
            <textarea
              value={opening}
              onChange={e => setOpening(e.target.value)}
              placeholder="e.g. My grandmother's yellow sweet rice with nuts on top…"
              rows={3}
              style={{ ...inputStyle, resize: 'none' }}
              onFocus={e => e.target.style.borderColor = '#E8A020'}
              onBlur={e => e.target.style.borderColor = '#F5E6CC'}
            />
          </div>

          {(error || submitError) && (
            <p style={{ fontSize: '0.875rem', color: '#C0392B', background: '#FEF2F2',
                        border: '1px solid #FECACA', borderRadius: '0.75rem', padding: '0.625rem 1rem' }}>
              {error || submitError}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            style={{
              background: submitting ? '#D4A060' : 'linear-gradient(to right, #E8A020, #D4840A)',
              color: 'white', fontWeight: 600, fontSize: '1rem',
              padding: '0.875rem 1.5rem', borderRadius: '1rem', border: 'none',
              cursor: submitting ? 'not-allowed' : 'pointer', width: '100%',
              boxShadow: '0 4px 20px rgba(232,160,32,0.35)',
              transition: 'all 0.2s',
            }}
          >
            {submitting ? 'Starting…' : 'Begin the conversation →'}
          </button>
        </form>
      </div>
    </div>
  )
}

/* ── Chat bubble ─────────────────────────────────────────────────────────── */
function Bubble({ role, text }) {
  const isAI = role === 'ai'
  return (
    <div className={`flex ${isAI ? 'justify-start' : 'justify-end'} animate-slide-up`}>
      {isAI && (
        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-saffron/20 to-turmeric/20 flex items-center justify-center flex-shrink-0 mr-2 mt-1">
          <Logo size={32} />
        </div>
      )}
      <div className={`max-w-xs sm:max-w-sm lg:max-w-md px-4 py-3 rounded-2xl text-sm leading-relaxed ${
        isAI
          ? 'bg-white text-smoke rounded-bl-sm shadow-warm border border-parchment/60'
          : 'bg-gradient-to-r from-saffron to-turmeric text-white rounded-br-sm shadow-warm'
      }`}>
        {text}
      </div>
    </div>
  )
}

/* ── Progress bar ────────────────────────────────────────────────────────── */
function ProgressBar({ turn }) {
  const pct = Math.min((turn / 10) * 100, 100)
  return (
    <div className="space-y-1">
      <div className="flex justify-between text-xs text-smoke/40">
        <span>Building your memory…</span>
        <span>{turn}/10 questions</span>
      </div>
      <div className="h-1.5 bg-smoke/10 rounded-full overflow-hidden">
        <div
          className="h-full bg-saffron rounded-full transition-all duration-500"
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  )
}

/* ── Main Interview page ─────────────────────────────────────────────────── */
export default function Interview() {
  const navigate = useNavigate()

  // Session state
  const [phase, setPhase]           = useState('onboarding') // onboarding | chat | reconstructing
  const [interviewId, setInterviewId] = useState(null)
  const [messages, setMessages]     = useState([])   // [{role, text}]
  const [turnCount, setTurnCount]   = useState(0)
  const [readyToReconstruct, setReady] = useState(false)

  // Input state
  const [input, setInput]           = useState('')
  const [loading, setLoading]       = useState(false)
  const [error, setError]           = useState('')

  const bottomRef  = useRef(null)
  const inputRef   = useRef(null)

  // Auto-scroll to bottom whenever messages change
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, loading])

  // Focus input when chat starts
  useEffect(() => {
    if (phase === 'chat') inputRef.current?.focus()
  }, [phase])

  /* ── Start interview ─────────────────────────────────────────── */
  async function handleStart(name, email, opening) {
    setLoading(true)
    setError('')
    try {
      const data = await startInterview(name, email, opening)
      setInterviewId(data.interview_id)

      const initialMessages = []
      if (opening) initialMessages.push({ role: 'user', text: opening })
      initialMessages.push({ role: 'ai', text: data.ai_message })

      setMessages(initialMessages)
      setPhase('chat')
    } catch (err) {
      const msg = err?.response?.data?.detail || err?.message || ''
      if (err?.response?.status === 429 || msg.toLowerCase().includes('quota')) {
        setError('⏳ Gemini API rate limit hit from the earlier failed attempts. Please wait 60 seconds and try again.')
      } else {
        setError('Could not connect to the server. Make sure the backend is running.')
      }
    } finally {
      setLoading(false)
    }
  }

  /* ── Send a message ──────────────────────────────────────────── */
  async function handleSend(e) {
    e?.preventDefault()
    const text = input.trim()
    if (!text || loading) return

    setInput('')
    setMessages(prev => [...prev, { role: 'user', text }])
    setLoading(true)
    setError('')

    try {
      const data = await sendMessage(interviewId, text)
      setMessages(prev => [...prev, { role: 'ai', text: data.ai_message }])
      setTurnCount(data.turn_count)

      if (data.ready_to_reconstruct) {
        setReady(true)
      }
    } catch (err) {
      const msg = err?.response?.data?.detail || err?.message || ''
      if (err?.response?.status === 429 || msg.toLowerCase().includes('quota')) {
        setError('⏳ API rate limit hit. Please wait 60 seconds and try again.')
      } else {
        setError('Something went wrong. Please try again.')
      }
      setMessages(prev => prev.slice(0, -1)) // remove user message on error
      setInput(text)
    } finally {
      setLoading(false)
    }
  }

  /* ── Reconstruct ─────────────────────────────────────────────── */
  async function handleReconstruct() {
    setPhase('reconstructing')
    setError('')
    try {
      const data = await reconstructRecipe(interviewId)
      // Navigate to the recipe page
      navigate(`/recipe/${data.recipe_id}`, {
        state: {
          recipe:          data.recipe,
          scent_profile:   data.scent_profile,
          scent_profile_id: data.scent_profile_id,
          recipe_id:       data.recipe_id,
          interview_id:    data.interview_id,
        }
      })
    } catch (err) {
      setError('Reconstruction failed. Please try again.')
      setPhase('chat')
    }
  }

  /* ── Render: onboarding ──────────────────────────────────────── */
  if (phase === 'onboarding') {
    return <OnboardingForm onStart={handleStart} loading={loading} error={error} />
  }

  /* ── Render: reconstructing ──────────────────────────────────── */
  if (phase === 'reconstructing') {
    return (
      <div className="min-h-screen bg-warm-gradient flex items-center justify-center px-4">
        <div className="text-center space-y-6 animate-fade-in">
          <div className="relative w-24 h-24 mx-auto">
            <div className="absolute inset-0 rounded-full border-4 border-parchment" />
            <div className="absolute inset-0 rounded-full border-4 border-saffron border-t-transparent animate-spin" />
            <div className="absolute inset-0 flex items-center justify-center">
              <Logo size={60} />
            </div>
          </div>
          <div className="space-y-2">
            <h2 className="text-2xl font-serif text-smoke">Reconstructing your recipe…</h2>
            <p className="text-smoke/60 text-sm">Piecing together the ingredients, the steps, and the smell of that kitchen.</p>
          </div>
          <div className="flex justify-center gap-3 text-2xl animate-pulse-slow">
            <span>🌿</span><span>🧂</span><span>🔥</span><span>✨</span>
          </div>
        </div>
      </div>
    )
  }

  /* ── Render: chat ────────────────────────────────────────────── */
  return (
    <div className="flex flex-col h-screen bg-warm-gradient">

      {/* Header */}
      <div className="bg-white/90 backdrop-blur-md border-b border-parchment px-4 py-3 space-y-2 shadow-warm">
        <div className="max-w-2xl mx-auto">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-3">
              <Link
                to="/"
                style={{
                  display: 'inline-flex', alignItems: 'center', gap: '0.5rem',
                  textDecoration: 'none',
                  background: 'linear-gradient(to right, #F5E6CC, #FDF6EC)',
                  border: '1.5px solid #E8A020',
                  color: '#C07010',
                  fontWeight: 600, fontSize: '0.8rem',
                  padding: '0.35rem 0.875rem', borderRadius: '0.75rem',
                  boxShadow: '0 2px 8px rgba(232,160,32,0.18)',
                  transition: 'all 0.2s',
                }}
                onMouseEnter={e => {
                  e.currentTarget.style.background = 'linear-gradient(to right, #E8A020, #D4840A)'
                  e.currentTarget.style.color = 'white'
                  e.currentTarget.style.boxShadow = '0 4px 16px rgba(232,160,32,0.35)'
                }}
                onMouseLeave={e => {
                  e.currentTarget.style.background = 'linear-gradient(to right, #F5E6CC, #FDF6EC)'
                  e.currentTarget.style.color = '#C07010'
                  e.currentTarget.style.boxShadow = '0 2px 8px rgba(232,160,32,0.18)'
                }}
              >
                ← Home
              </Link>
              <span className="text-smoke/20">|</span>
              <Logo size={32} />
              <span className="font-serif font-semibold text-smoke">Grandma's Kitchen</span>
            </div>
            <span className="text-xs text-smoke/40 bg-amber-50 px-2 py-1 rounded-full">
              Memory Interview
            </span>
          </div>
          <ProgressBar turn={turnCount} />
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-6">
        <div className="max-w-2xl mx-auto space-y-4">
          {messages.map((msg, i) => (
            <Bubble key={i} role={msg.role} text={msg.text} />
          ))}

          {loading && (
            <div className="flex justify-start">
              <div className="w-8 h-8 rounded-full bg-saffron/20 flex items-center justify-center
                              text-sm flex-shrink-0 mr-2 mt-1">
                🍲
              </div>
              <TypingIndicator />
            </div>
          )}

          {error && (
            <div className="text-center">
              <p className="text-spice text-sm bg-red-50 border border-red-100 rounded-xl
                            px-4 py-2 inline-block">
                {error}
              </p>
            </div>
          )}

          {/* Ready to reconstruct banner */}
          {readyToReconstruct && !loading && (
            <div className="flex justify-center animate-slide-up">
              <div className="card text-center max-w-sm space-y-3 border-saffron/30">
                <p className="text-2xl">✨</p>
                <p className="font-serif text-lg text-smoke">I have enough to work with.</p>
                <p className="text-sm text-smoke/60">
                  Ready to reconstruct your recipe and scent profile?
                </p>
                <button
                  onClick={handleReconstruct}
                  className="btn-primary w-full"
                >
                  Reconstruct my recipe →
                </button>
              </div>
            </div>
          )}

          <div ref={bottomRef} />
        </div>
      </div>

      {/* Input bar */}
      {!readyToReconstruct && (
        <div className="bg-white/90 backdrop-blur-md border-t border-parchment px-4 py-3">
          <form
            onSubmit={handleSend}
            className="max-w-2xl mx-auto flex gap-2 items-end"
          >
            <textarea
              ref={inputRef}
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => {
                if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend() }
              }}
              placeholder="Type your memory here… (Enter to send)"
              rows={2}
              disabled={loading}
              className="textarea flex-1 disabled:opacity-50"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="btn-primary py-3 px-5 flex-shrink-0 disabled:opacity-40 disabled:cursor-not-allowed"
            >
              Send
            </button>
          </form>
          <p className="text-center text-xs text-smoke/30 mt-2">
            Shift+Enter for new line • Enter to send
          </p>
        </div>
      )}

      {/* Manual reconstruct button (after 5+ turns if AI hasn't triggered it) */}
      {!readyToReconstruct && turnCount >= 5 && !loading && (
        <div className="bg-amber-50 border-t border-amber-100 px-4 py-2 text-center">
          <button
            onClick={handleReconstruct}
            className="text-sm text-saffron font-medium hover:underline"
          >
            I've shared enough — reconstruct my recipe now →
          </button>
        </div>
      )}
    </div>
  )
}
