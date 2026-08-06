import { Link, useLocation } from 'react-router-dom'
import Logo from './Logo'

export default function Navbar() {
  const { pathname } = useLocation()

  return (
    <nav style={{
      position: 'sticky', top: 0, zIndex: 50,
      background: 'rgba(255,255,255,0.9)', backdropFilter: 'blur(12px)',
      borderBottom: '1px solid #F5E6CC',
      boxShadow: '0 2px 16px rgba(61,43,31,0.07)',
    }}>
      <div style={{ maxWidth: '64rem', margin: '0 auto', padding: '0 1.5rem',
                    height: '4rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>

        {/* Logo */}
        <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: '0.625rem', textDecoration: 'none' }}>
          <Logo size={50} />
          <div style={{ lineHeight: 1.2 }}>
            <span className="font-serif" style={{ fontWeight: 700, color: '#3D2B1F', fontSize: '1rem', display: 'block' }}>
              Grandma's Kitchen
            </span>
            <span style={{ fontSize: '0.6rem', color: '#E8A020', fontWeight: 600, letterSpacing: '0.08em', textTransform: 'uppercase' }}>
              Recipe Reconstructor
            </span>
          </div>
        </Link>

        {/* Nav links */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
          {[
            { to: '/',        label: 'Home' },
            { to: '/kitchen', label: 'My Kitchen' },
          ].map(({ to, label }) => (
            <Link key={to} to={to} style={{
              padding: '0.5rem 0.875rem', borderRadius: '0.75rem', fontSize: '0.875rem',
              fontWeight: pathname === to ? 600 : 500, textDecoration: 'none',
              color: pathname === to ? '#E8A020' : 'rgba(61,43,31,0.6)',
              background: pathname === to ? 'rgba(232,160,32,0.08)' : 'transparent',
              transition: 'all 0.2s',
            }}>
              {label}
            </Link>
          ))}
          <Link to="/interview" className="btn-primary" style={{ marginLeft: '0.5rem', padding: '0.5rem 1.25rem', fontSize: '0.875rem' }}>
            + New Memory
          </Link>
        </div>
      </div>
    </nav>
  )
}
