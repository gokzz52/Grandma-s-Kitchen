import { Link } from 'react-router-dom'
import Logo from '../components/Logo'

const FEATURES = [
  { icon: '💬', title: 'Gentle Interview',      desc: 'One warm question at a time, piecing together your memory like a family story being retold.' },
  { icon: '📜', title: 'Recipe Reconstruction', desc: 'Every ingredient reconstructed with honest confidence scores. No guessing without telling you.' },
  { icon: '🌿', title: 'Kitchen Scent Profile', desc: 'DIY essential oil blend to recreate the exact smell of that kitchen at home.' },
  { icon: '📦', title: 'Save & Share',          desc: 'Store your memories forever. Your kitchen, your stories, always yours.' },
]

const STEPS = [
  { n: '01', icon: '🗣️', title: 'Tell us what you remember',  desc: 'A dish name, a smell, a Sunday afternoon — any starting point works.' },
  { n: '02', icon: '🤝', title: 'Answer gentle questions',    desc: '8–10 conversational questions that pull out the details you forgot you knew.' },
  { n: '03', icon: '✨', title: 'Get your recipe + scent',    desc: 'A reconstructed recipe, taste analysis, and a DIY oil blend to bring the smell home.' },
]

const CHAT_DEMO = [
  { role: 'ai',   text: "Hi there. I'm here to help you bring back a recipe you thought was lost. Tell me — what dish are you thinking about?" },
  { role: 'user', text: "My grandmother used to make this yellow rice on Sundays. Sweet but not too sweet, with nuts on top." },
  { role: 'ai',   text: "That sounds lovely. Were the nuts whole or sliced? And do you remember if they were toasted — brown on the edges?" },
  { role: 'user', text: "Sliced almonds, yes. Definitely toasted. The whole kitchen smelled incredible." },
  { role: 'ai',   text: "Beautiful. That colour — was it the deep orange-gold that saffron gives, or more of a pale turmeric yellow?" },
]

const DARK_BG = { background: 'linear-gradient(160deg, #2C1810 0%, #4A1C0A 35%, #6B2D0F 65%, #3D1505 100%)' }

export default function Home() {
  return (
    <div>

      {/* ── Hero ─────────────────────────────────────────────── */}
      <section className="relative overflow-hidden flex items-center" style={{ ...DARK_BG, minHeight: '92vh' }}>

        {/* Radial glow */}
        <div className="absolute inset-0 pointer-events-none"
          style={{ background: 'radial-gradient(ellipse at 50% 50%, rgba(232,160,32,0.08) 0%, transparent 70%)' }} />

        <div className="relative w-full max-w-5xl mx-auto px-4 py-24"
          style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '4rem', alignItems: 'center' }}>

          {/* Left text */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>

            <div className="inline-flex items-center gap-2 w-fit"
              style={{ background: 'rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.2)',
                       color: '#E8A020', backdropFilter: 'blur(8px)', padding: '0.5rem 1rem',
                       borderRadius: '9999px', fontSize: '0.875rem', fontWeight: 500 }}>
              <span style={{ width: 8, height: 8, borderRadius: '50%', background: '#E8A020', display: 'inline-block' }} />
              AI-powered memory recovery
            </div>

            <h1 className="font-serif" style={{ fontSize: 'clamp(2.5rem, 6vw, 4.5rem)', fontWeight: 700, color: 'white', lineHeight: 1.05 }}>
              Bring Back a<br />
              <span style={{ background: 'linear-gradient(to right, #F4C842, #E8A020)',
                             WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', fontStyle: 'italic' }}>
                Lost Recipe
              </span>
            </h1>

            <p style={{ fontSize: '1.1rem', color: 'rgba(255,255,255,0.72)', lineHeight: 1.7, maxWidth: '28rem' }}>
              That dish your grandmother made — you never got the recipe.
              Tell us what you remember, and our AI will reconstruct it.{' '}
              <span style={{ color: '#E8A020' }}>Even the smell.</span>
            </p>

            <div className="flex flex-wrap gap-4">
              <Link to="/interview" className="btn-primary"
                style={{ fontSize: '1rem', padding: '0.875rem 2rem', boxShadow: '0 0 30px rgba(232,160,32,0.35)' }}>
                Start Remembering →
              </Link>
              <Link to="/kitchen"
                style={{ color: 'rgba(255,255,255,0.8)', border: '1px solid rgba(255,255,255,0.25)',
                         padding: '0.875rem 2rem', borderRadius: '1rem', fontSize: '1rem',
                         fontWeight: 500, textDecoration: 'none', display: 'inline-flex', alignItems: 'center' }}>
                View My Kitchen
              </Link>
            </div>

            <p style={{ fontSize: '0.875rem', fontStyle: 'italic', color: 'rgba(255,255,255,0.3)' }}>
              "I can still smell it, I just can't make it."
            </p>
          </div>

          {/* Right — chat preview card */}
          <div className="hidden lg:flex justify-center">
            <div style={{ position: 'relative', maxWidth: '360px', width: '100%' }}>
              <div style={{ position: 'absolute', inset: '-1rem', borderRadius: '1.5rem',
                            background: 'linear-gradient(135deg, rgba(232,160,32,0.15), rgba(192,57,43,0.15))',
                            filter: 'blur(20px)' }} />
              <div style={{ position: 'relative', background: 'rgba(255,255,255,0.92)', backdropFilter: 'blur(12px)',
                            borderRadius: '1.5rem', border: '1px solid rgba(255,255,255,0.5)',
                            boxShadow: '0 20px 60px rgba(0,0,0,0.25)', padding: '1.75rem',
                            display: 'flex', flexDirection: 'column', gap: '0.875rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.25rem' }}>
          <Logo size={48} />
                  <div>
                    <p className="font-serif" style={{ fontWeight: 600, fontSize: '0.875rem', color: '#3D2B1F' }}>Grandma's Kitchen</p>
                    <p style={{ fontSize: '0.7rem', color: '#7D6B52' }}>Memory Interview</p>
                  </div>
                </div>
                {CHAT_DEMO.slice(0, 3).map((msg, i) => (
                  <div key={i} style={{ display: 'flex', justifyContent: msg.role === 'user' ? 'flex-end' : 'flex-start' }}>
                    <div style={{
                      maxWidth: '85%', fontSize: '0.75rem', lineHeight: 1.6,
                      padding: '0.5rem 0.75rem', borderRadius: '1rem',
                      background: msg.role === 'ai' ? '#F8F0E3' : 'linear-gradient(to right, #E8A020, #D4840A)',
                      color: msg.role === 'ai' ? '#3D2B1F' : 'white',
                    }}>
                      {msg.text}
                    </div>
                  </div>
                ))}
                <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', paddingTop: '0.25rem' }}>
                  <div style={{ flex: 1, background: '#F5E6CC', borderRadius: '0.75rem',
                                padding: '0.5rem 0.75rem', fontSize: '0.75rem', color: 'rgba(61,43,31,0.3)' }}>
                    Share your memory…
                  </div>
                  <div style={{ width: 32, height: 32, borderRadius: '0.75rem',
                                background: 'linear-gradient(135deg, #E8A020, #D4840A)',
                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                                color: 'white', fontSize: '0.875rem' }}>→</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom fade */}
        <div className="absolute bottom-0 left-0 right-0 h-20"
          style={{ background: 'linear-gradient(to top, #FDF6EC, transparent)' }} />
      </section>

      {/* ── Stats strip ──────────────────────────────────────── */}
      <section style={{ background: 'rgba(245,230,204,0.35)', borderTop: '1px solid #F5E6CC', borderBottom: '1px solid #F5E6CC', padding: '1.75rem 1rem' }}>
        <div style={{ maxWidth: '56rem', margin: '0 auto', display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1rem', textAlign: 'center' }}>
          {[
            { n: '8–10',    label: 'Gentle questions' },
            { n: '100%',    label: 'Honest confidence scores' },
            { n: '20 drops',label: 'DIY scent recipe' },
          ].map(({ n, label }) => (
            <div key={label}>
              <p className="font-serif" style={{ fontSize: '1.5rem', fontWeight: 700, color: '#E8A020' }}>{n}</p>
              <p style={{ fontSize: '0.75rem', color: 'rgba(61,43,31,0.5)', marginTop: '0.2rem' }}>{label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── How it works ─────────────────────────────────────── */}
      <section style={{ padding: '5rem 1rem', maxWidth: '64rem', margin: '0 auto' }}>
        <h2 className="font-serif" style={{ fontSize: '2rem', textAlign: 'center', color: '#3D2B1F', marginBottom: '0.5rem' }}>
          How it works
        </h2>
        <p style={{ textAlign: 'center', color: 'rgba(61,43,31,0.55)', fontSize: '0.875rem', maxWidth: '28rem', margin: '0 auto 3rem' }}>
          Three steps to bring a lost recipe back to life.
        </p>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '2.5rem' }}>
          {STEPS.map(({ n, icon, title, desc }, i) => (
            <div key={n} style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem' }}>
              <div style={{ position: 'relative', width: 80, height: 80 }}>
                <div style={{ position: 'absolute', inset: 0, borderRadius: '1rem',
                              background: 'linear-gradient(135deg, rgba(232,160,32,0.18), rgba(212,132,10,0.08))' }} />
                <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '2rem' }}>
                  {icon}
                </div>
                <div style={{ position: 'absolute', top: -8, right: -8, width: 24, height: 24, borderRadius: '50%',
                              background: 'linear-gradient(135deg, #E8A020, #D4840A)', color: 'white',
                              display: 'flex', alignItems: 'center', justifyContent: 'center',
                              fontSize: '0.7rem', fontWeight: 700, boxShadow: '0 2px 8px rgba(61,43,31,0.2)' }}>
                  {i + 1}
                </div>
              </div>
              <h3 style={{ fontWeight: 600, color: '#3D2B1F', fontSize: '0.95rem' }}>{title}</h3>
              <p style={{ fontSize: '0.8rem', color: 'rgba(61,43,31,0.55)', lineHeight: 1.6 }}>{desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── Features grid ────────────────────────────────────── */}
      <section style={{ padding: '4rem 1rem', background: 'rgba(245,230,204,0.2)' }}>
        <div style={{ maxWidth: '56rem', margin: '0 auto' }}>
          <h2 className="font-serif" style={{ fontSize: '2rem', textAlign: 'center', color: '#3D2B1F', marginBottom: '2.5rem' }}>
            What you get
          </h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '1.25rem' }}>
            {FEATURES.map(({ icon, title, desc }) => (
              <div key={title} style={{ background: 'white', borderRadius: '1.5rem',
                                        boxShadow: '0 4px 24px rgba(61,43,31,0.08)', border: '1px solid rgba(245,230,204,0.7)',
                                        padding: '1.5rem', display: 'flex', gap: '1rem', alignItems: 'flex-start' }}>
                <div style={{ width: 48, height: 48, borderRadius: '1rem', flexShrink: 0,
                              background: 'linear-gradient(135deg, rgba(232,160,32,0.15), rgba(212,132,10,0.08))',
                              display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.5rem' }}>
                  {icon}
                </div>
                <div>
                  <h3 style={{ fontWeight: 600, color: '#3D2B1F', marginBottom: '0.3rem', fontSize: '0.95rem' }}>{title}</h3>
                  <p style={{ fontSize: '0.8rem', color: 'rgba(61,43,31,0.55)', lineHeight: 1.6 }}>{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Sample chat ───────────────────────────────────────── */}
      <section style={{ padding: '5rem 1rem', maxWidth: '42rem', margin: '0 auto' }}>
        <h2 className="font-serif" style={{ fontSize: '2rem', textAlign: 'center', color: '#3D2B1F', marginBottom: '0.5rem' }}>
          A glimpse of the conversation
        </h2>
        <p style={{ textAlign: 'center', color: 'rgba(61,43,31,0.55)', fontSize: '0.875rem', marginBottom: '2.5rem' }}>
          Warm, one question at a time. Never clinical.
        </p>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          {CHAT_DEMO.map((msg, i) => (
            <div key={i} style={{ display: 'flex', justifyContent: msg.role === 'user' ? 'flex-end' : 'flex-start', alignItems: 'flex-end', gap: '0.5rem' }}>
              {msg.role === 'ai' && (
                <div style={{ width: 44, height: 44, borderRadius: '50%', background: 'rgba(232,160,32,0.15)',
                              display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
          <Logo size={56} />
                </div>
              )}
              <div style={{
                maxWidth: '75%', padding: '0.75rem 1rem', borderRadius: '1.25rem', fontSize: '0.875rem', lineHeight: 1.6,
                background: msg.role === 'ai' ? 'white' : 'linear-gradient(to right, #E8A020, #D4840A)',
                color: msg.role === 'ai' ? '#3D2B1F' : 'white',
                boxShadow: '0 2px 12px rgba(61,43,31,0.08)',
                border: msg.role === 'ai' ? '1px solid rgba(245,230,204,0.7)' : 'none',
                borderBottomLeftRadius: msg.role === 'ai' ? '0.25rem' : '1.25rem',
                borderBottomRightRadius: msg.role === 'user' ? '0.25rem' : '1.25rem',
              }}>
                {msg.text}
              </div>
            </div>
          ))}
        </div>
        <div style={{ textAlign: 'center', marginTop: '3rem' }}>
          <Link to="/interview" className="btn-primary" style={{ fontSize: '1rem', padding: '0.875rem 2.5rem' }}>
            Start your own conversation →
          </Link>
        </div>
      </section>

      {/* ── CTA banner ───────────────────────────────────────── */}
      <section style={{ ...DARK_BG, padding: '5rem 1rem', position: 'relative', overflow: 'hidden' }}>
        <div style={{ position: 'relative', maxWidth: '42rem', margin: '0 auto', textAlign: 'center',
                      display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1.5rem' }}>
          <Logo size={80} />
          <h2 className="font-serif" style={{ fontSize: '2rem', fontWeight: 700, color: 'white' }}>
            Someone's recipe is waiting<br />
            <span style={{ color: '#E8A020', fontStyle: 'italic' }}>to be remembered.</span>
          </h2>
          <p style={{ fontSize: '0.875rem', color: 'rgba(255,255,255,0.55)', maxWidth: '28rem' }}>
            Reconstructions are clearly labelled as probable. Confidence scores on every ingredient.
          </p>
          <Link to="/interview" className="btn-primary" style={{ fontSize: '1rem', padding: '0.875rem 2.5rem' }}>
            Begin the interview →
          </Link>
        </div>
      </section>

      {/* ── Footer ───────────────────────────────────────────── */}
      <footer style={{ background: '#2C1810', padding: '2.5rem 1rem' }}>
        <div style={{ maxWidth: '56rem', margin: '0 auto', display: 'flex', flexWrap: 'wrap',
                      alignItems: 'center', justifyContent: 'space-between', gap: '1rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <Logo size={44} />
            <span className="font-serif" style={{ fontWeight: 600, color: 'rgba(255,255,255,0.85)' }}>Grandma's Kitchen</span>
          </div>
          <p style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.38)', textAlign: 'center' }}>
            Recipes are probable reconstructions based on your memories. Always label them as such. ♥
          </p>
        </div>
      </footer>

    </div>
  )
}
