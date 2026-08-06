import grandmaLogo from '../assets/grandma-logo.png.png'

export default function Logo({ size = 40, className = '' }) {
  return (
    <img
      src={grandmaLogo}
      alt="Grandma's Kitchen"
      width={size}
      height={size}
      className={className}
      style={{ objectFit: 'contain', display: 'inline-block', mixBlendMode: 'multiply' }}
    />
  )
}
