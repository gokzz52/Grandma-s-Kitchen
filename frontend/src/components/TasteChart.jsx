const TASTES = [
  { key: 'sweet',  emoji: '🍯', color: 'bg-amber-400' },
  { key: 'salty',  emoji: '🧂', color: 'bg-blue-400' },
  { key: 'sour',   emoji: '🍋', color: 'bg-lime-400' },
  { key: 'spicy',  emoji: '🌶️', color: 'bg-red-400' },
  { key: 'bitter', emoji: '☕', color: 'bg-stone-400' },
  { key: 'umami',  emoji: '🍄', color: 'bg-purple-400' },
]

export default function TasteChart({ profile }) {
  if (!profile) return null
  return (
    <div className="space-y-2">
      {TASTES.map(({ key, emoji, color }) => {
        const val = profile[key] ?? 0
        return (
          <div key={key} className="flex items-center gap-3">
            <span className="w-20 text-sm capitalize flex items-center gap-1.5">
              {emoji} {key}
            </span>
            <div className="flex-1 bg-smoke/10 rounded-full h-2 overflow-hidden">
              <div
                className={`h-2 rounded-full ${color} transition-all duration-700`}
                style={{ width: `${val * 10}%` }}
              />
            </div>
            <span className="text-xs text-smoke/60 w-6 text-right">{val}</span>
          </div>
        )
      })}
    </div>
  )
}
