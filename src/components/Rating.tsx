import { Star } from 'lucide-react'
import { cx } from '../lib/utils'
import { clampRating } from '../lib/feedback'

export function StarRating({ value, onChange, size = 22, disabled = false }: {
  value: number
  onChange?: (value: number) => void
  size?: number
  disabled?: boolean
}) {
  return (
    <div className="flex items-center gap-1">
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          type="button"
          key={n}
          disabled={disabled}
          onClick={() => onChange?.(n)}
          aria-label={`${n} yulduz`}
          className={cx('rounded-md p-0.5 transition-transform', disabled ? 'cursor-default' : 'hover:scale-110 active:scale-95')}
        >
          <Star
            size={size}
            className={cx(n <= clampRating(value) ? 'text-flame' : 'text-slate-600')}
            fill={n <= clampRating(value) ? 'currentColor' : 'none'}
          />
        </button>
      ))}
    </div>
  )
}

export function StarsDisplay({ value, size = 14, showValue = false }: { value: number; size?: number; showValue?: boolean }) {
  return (
    <span className="inline-flex items-center gap-1">
      <span className="inline-flex items-center gap-0.5">
        {[1, 2, 3, 4, 5].map((n) => (
          <Star key={n} size={size} className={n <= Math.round(value) ? 'text-flame' : 'text-slate-700'}
            fill={n <= Math.round(value) ? 'currentColor' : 'none'} />
        ))}
      </span>
      {showValue && <span className="text-[11px] font-semibold text-slate-400">{value ? value.toFixed(1) : '—'}</span>}
    </span>
  )
}

/** Kichik ball ko'rsatkichi (1–5) progress bilan. */
export function ScoreBar({ label, value, tone = 'orange' }: { label: string; value: number; tone?: 'orange' | 'purple' | 'cyan' | 'green' }) {
  const colors: Record<string, string> = {
    orange: 'bg-flame',
    purple: 'bg-nebula',
    cyan: 'bg-cyber',
    green: 'bg-emerald-400',
  }
  const width = value ? (value / 5) * 100 : 0
  return (
    <div>
      <div className="flex items-center justify-between text-[11px] mb-1.5">
        <span className="text-slate-400">{label}</span>
        <span className="font-bold text-slate-200">{value ? value.toFixed(1) : '—'}<span className="text-slate-600">/5</span></span>
      </div>
      <div className="h-1.5 rounded-full bg-white/8 overflow-hidden">
        <div className={cx('h-full rounded-full transition-all', colors[tone])} style={{ width: `${width}%` }} />
      </div>
    </div>
  )
}
