export default function LoadingSpinner({ message = 'Working on it…' }) {
  return (
    <div className="flex flex-col items-center justify-center gap-4 py-16">
      <div className="relative w-16 h-16">
        <div className="absolute inset-0 rounded-full border-4 border-amber-100" />
        <div className="absolute inset-0 rounded-full border-4 border-saffron border-t-transparent animate-spin" />
        <span className="absolute inset-0 flex items-center justify-center text-2xl">🍲</span>
      </div>
      <p className="text-smoke/60 text-sm">{message}</p>
    </div>
  )
}
