import { AnimatePresence, motion } from 'framer-motion'
import { AlertTriangle, ChevronLeft, ChevronRight, Search, X, type LucideIcon } from 'lucide-react'
import { useEffect, useState, type ReactNode } from 'react'
import { cx, initials, pct } from '../lib/utils'

export function GlassCard({ children, className, hover = true }: { children: ReactNode; className?: string; hover?: boolean }) {
  return <div className={cx('glass rounded-2xl', hover && 'card-tilt neon-border', className)}>{children}</div>
}

export function PageHeader({ eyebrow, title, subtitle, actions }: { eyebrow?: string; title: string; subtitle?: string; actions?: ReactNode }) {
  return (
    <div className="reveal flex flex-wrap items-end justify-between gap-4 mb-7">
      <div>
        {eyebrow && <p className="text-[11px] font-bold uppercase tracking-[.22em] text-cyber mb-2">{eyebrow}</p>}
        <h1 className="font-display text-2xl md:text-3xl font-bold tracking-tight text-starlight">{title}</h1>
        {subtitle && <p className="text-sm text-slate-400 mt-2 max-w-2xl">{subtitle}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  )
}

export function SectionTitle({ title, hint, action }: { title: string; hint?: string; action?: ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-3 mb-4">
      <div>
        <h2 className="font-display font-semibold text-lg text-starlight">{title}</h2>
        {hint && <p className="text-xs text-slate-500 mt-1">{hint}</p>}
      </div>
      {action}
    </div>
  )
}

export function StatCard({ label, value, icon: Icon, hint, tone = 'orange', trend }: {
  label: string; value: string | number; icon: LucideIcon; hint?: string;
  tone?: 'orange' | 'purple' | 'cyan' | 'green'; trend?: string
}) {
  const tones = {
    orange: 'from-flame/25 text-flame border-flame/25',
    purple: 'from-nebula/25 text-nebula border-nebula/25',
    cyan: 'from-cyber/25 text-cyber border-cyber/25',
    green: 'from-emerald-500/20 text-emerald-300 border-emerald-500/25',
  }
  return (
    <GlassCard className="p-5">
      <div className="flex items-start justify-between">
        <div className={cx('w-11 h-11 rounded-xl border bg-gradient-to-br to-transparent flex items-center justify-center', tones[tone])}>
          <Icon size={20} />
        </div>
        {trend && <span className="badge badge-green">{trend}</span>}
      </div>
      <p className="text-xs text-slate-400 mt-4">{label}</p>
      <p className="font-display text-2xl font-bold mt-1 text-starlight">{value}</p>
      {hint && <p className="text-[11px] text-slate-600 mt-1.5">{hint}</p>}
    </GlassCard>
  )
}

export function ProgressBar({ value, total = 100, className }: { value: number; total?: number; className?: string }) {
  const width = total > 100 || total < 0 ? Math.max(0, Math.min(100, value)) : pct(value, total)
  return <div className={cx('progress-track', className)}><div className="progress-fill" style={{ width: `${width}%` }} /></div>
}

export function Avatar({ name, size = 'md', color }: { name: string; size?: 'sm' | 'md' | 'lg' | 'xl'; color?: string }) {
  const sizes = { sm: 'w-8 h-8 text-xs', md: 'w-10 h-10 text-sm', lg: 'w-14 h-14 text-lg', xl: 'w-20 h-20 text-2xl' }
  return (
    <div
      className={cx('rounded-xl flex items-center justify-center font-display font-bold text-white shrink-0 border border-white/15', sizes[size])}
      style={{ background: `linear-gradient(135deg, ${color ?? '#ff6b35'}, ${color ?? '#8b5cf6'})` }}
    >
      {initials(name)}
    </div>
  )
}

export function Modal({ open, onClose, title, subtitle, children, footer, width = 'max-w-lg' }: {
  open: boolean; onClose: () => void; title: string; subtitle?: string;
  children: ReactNode; footer?: ReactNode; width?: string
}) {
  useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [onClose])

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-black/70 backdrop-blur-md"
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          onMouseDown={(e) => { if (e.target === e.currentTarget) onClose() }}
        >
          <motion.div
            className={cx('glass-strong rounded-2xl w-full overflow-hidden neon-border', width)}
            initial={{ opacity: 0, y: 24, scale: .96 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 12, scale: .97 }}
            transition={{ type: 'spring', damping: 26, stiffness: 300 }}
          >
            <div className="flex items-start justify-between gap-4 p-5 md:p-6 border-b border-white/8">
              <div>
                <h3 className="font-display font-bold text-xl text-starlight">{title}</h3>
                {subtitle && <p className="text-xs text-slate-500 mt-1">{subtitle}</p>}
              </div>
              <button onClick={onClose} className="icon-btn" aria-label="Yopish"><X size={17} /></button>
            </div>
            <div className="p-5 md:p-6 max-h-[65vh] overflow-y-auto">{children}</div>
            {footer && <div className="flex flex-wrap justify-end gap-2 p-5 border-t border-white/8 bg-white/[.02]">{footer}</div>}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

export function ConfirmDialog({ open, message, onCancel, onConfirm }: { open: boolean; message: string; onCancel: () => void; onConfirm: () => void }) {
  return (
    <Modal open={open} onClose={onCancel} title="Tasdiqlang" width="max-w-md"
      footer={<>
        <button className="btn btn-ghost" onClick={onCancel}>Bekor qilish</button>
        <button className="btn btn-danger" onClick={() => { onConfirm(); onCancel() }}><AlertTriangle size={15} /> Ha, o‘chirish</button>
      </>}>
      <p className="text-sm text-slate-300 leading-7">{message}</p>
    </Modal>
  )
}

export function SearchBar({ value, onChange, placeholder = 'Qidirish...', className }: { value: string; onChange: (v: string) => void; placeholder?: string; className?: string }) {
  return (
    <div className={cx('relative', className)}>
      <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
      <input className="input pl-10" value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} />
    </div>
  )
}

export type Column<T> = {
  key: string
  label: string
  render: (row: T) => ReactNode
  className?: string
}

export function DataTable<T extends { id: string }>({ rows, columns, pageSize = 8, empty = 'Ma’lumot topilmadi' }: {
  rows: T[]; columns: Column<T>[]; pageSize?: number; empty?: string
}) {
  const [page, setPage] = useState(1)
  const pages = Math.max(1, Math.ceil(rows.length / pageSize))
  useEffect(() => { setPage(1) }, [rows.length])
  const visible = rows.slice((page - 1) * pageSize, page * pageSize)

  return (
    <div>
      <div className="glass rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm min-w-[640px]">
            <thead>
              <tr className="border-b border-white/8 bg-white/[.02]">
                {columns.map((c) => <th key={c.key} className={cx('text-left text-[10px] uppercase tracking-widest text-slate-500 font-bold px-4 py-3.5 whitespace-nowrap', c.className)}>{c.label}</th>)}
              </tr>
            </thead>
            <tbody>
              {visible.length === 0 && <tr><td colSpan={columns.length} className="px-4 py-12 text-center text-slate-500">{empty}</td></tr>}
              {visible.map((row) => (
                <tr key={row.id} className="border-b border-white/5 last:border-0 hover:bg-white/[.025] transition-colors">
                  {columns.map((c) => <td key={c.key} className={cx('px-4 py-3.5 align-middle', c.className)}>{c.render(row)}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      {pages > 1 && (
        <div className="flex items-center justify-between mt-4 text-xs text-slate-500">
          <span>{rows.length} ta natija · {page}/{pages} sahifa</span>
          <div className="flex gap-2">
            <button className="icon-btn" disabled={page === 1} onClick={() => setPage((p) => p - 1)}><ChevronLeft size={16} /></button>
            <button className="icon-btn" disabled={page === pages} onClick={() => setPage((p) => p + 1)}><ChevronRight size={16} /></button>
          </div>
        </div>
      )}
    </div>
  )
}

export function EmptyState({ icon, title, hint }: { icon: ReactNode; title: string; hint?: string }) {
  return (
    <div className="glass rounded-2xl p-12 text-center">
      <div className="text-4xl mb-4">{icon}</div>
      <p className="font-display font-semibold text-starlight">{title}</p>
      {hint && <p className="text-sm text-slate-500 mt-2">{hint}</p>}
    </div>
  )
}

export function Tabs({ tabs, active, onChange }: { tabs: { id: string; label: string }[]; active: string; onChange: (id: string) => void }) {
  return (
    <div className="flex gap-1 p-1 rounded-xl bg-white/[.03] border border-white/8 overflow-x-auto no-scrollbar">
      {tabs.map((t) => (
        <button key={t.id} onClick={() => onChange(t.id)}
          className={cx('px-4 py-2 rounded-lg text-xs font-semibold whitespace-nowrap transition-all',
            active === t.id ? 'bg-gradient-to-r from-flame to-orange-400 text-[#180901] shadow-lg' : 'text-slate-400 hover:text-white')}>
          {t.label}
        </button>
      ))}
    </div>
  )
}
