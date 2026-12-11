import { motion } from 'framer-motion'
import { ArrowRight, Check, Eye, EyeOff, GraduationCap, LockKeyhole, Orbit, ShieldCheck, Sparkles, UserRound, Users } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { useStore } from '../../store/StoreContext'
import { legacyIdMap } from '../../data/seed'
import { cx } from '../../lib/utils'

const demos = [
  { role: 'student', label: 'O‘quvchi', id: 'stu583', pass: '082378', icon: GraduationCap, color: 'text-flame' },
  { role: 'teacher', label: 'O‘qituvchi', id: 'tch418', pass: '408765', icon: Sparkles, color: 'text-cyber' },
  { role: 'admin', label: 'Administrator', id: 'adm204', pass: '590347', icon: ShieldCheck, color: 'text-nebula' },
  { role: 'parent', label: 'Ota-ona', id: 'par501', pass: '314159', icon: Users, color: 'text-emerald-400' },
]

export default function Login() {
  const { login, claimDaily, notify, currentUser } = useStore()
  const navigate = useNavigate()
  const [id, setId] = useState(() => {
    const saved = localStorage.getItem('mars_remember')
    return saved ? (legacyIdMap[saved] ?? saved) : ''
  })
  const [password, setPassword] = useState('')
  const [show, setShow] = useState(false)
  const [remember, setRemember] = useState(Boolean(localStorage.getItem('mars_remember')))
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  if (currentUser) return <Navigate to={`/${currentUser.role}`} replace />

  const submit = (e: FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    window.setTimeout(() => {
      const result = login(id, password)
      if (!result.ok) {
        setError(result.message)
        setLoading(false)
        return
      }
      if (remember) localStorage.setItem('mars_remember', id)
      else localStorage.removeItem('mars_remember')
      if (result.message === 'student') {
        const got = claimDaily(id)
        if (got) notify('Kunlik bonus olindi', 'Hisobingizga kunlik coin va XP qo‘shildi.', id)
      }
      navigate(`/${result.message}`, { replace: true })
    }, 850)
  }

  const fillDemo = (demoId: string, pass: string) => {
    setId(demoId); setPassword(pass); setError('')
  }

  return (
    <div className="relative min-h-screen flex items-center justify-center p-4 md:p-8 overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(139,92,246,.16),transparent_40%),radial-gradient(circle_at_80%_70%,rgba(255,107,53,.14),transparent_40%)]" />
      <div className="relative z-10 w-full max-w-6xl grid lg:grid-cols-2 gap-8 items-center">
        {/* LEFT — space visual */}
        <motion.div initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: .7 }}
          className="hidden lg:flex flex-col items-center justify-center relative min-h-[560px]">
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="orbit-ring w-[430px] h-[430px] border-flame/20" />
            <div className="orbit-ring w-[580px] h-[580px] border-nebula/15" style={{ animationDuration: '60s' }} />
            <div className="orbit-ring w-[720px] h-[720px] border-cyber/10" style={{ animationDuration: '80s', animationDirection: 'reverse' }} />
          </div>
          <div className="mars-planet z-10" />
          <motion.div className="absolute left-8 top-24 glass rounded-xl px-4 py-3 flex items-center gap-3 float-slow"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: .4 }}>
            <Orbit className="text-cyber" size={18} />
            <div><p className="text-[10px] uppercase tracking-widest text-slate-500">Orbita</p><p className="text-xs font-semibold">Faol missiya</p></div>
          </motion.div>
          <motion.div className="absolute right-4 bottom-28 glass rounded-xl px-4 py-3 flex items-center gap-3 float-slow"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: .6 }}>
            <Sparkles className="text-nebula" size={18} />
            <div><p className="text-[10px] uppercase tracking-widest text-slate-500">Missiya</p><p className="text-xs font-semibold">Bilim sari sayohat</p></div>
          </motion.div>
          <div className="text-center z-10 mt-12">
            <h1 className="font-display text-5xl xl:text-6xl font-bold tracking-tight glow-text">MARS <span className="text-flame">SPACE</span></h1>
            <p className="text-slate-400 text-sm mt-3 tracking-wide">Kelajak sari bilim bilan · Game + LMS platformasi</p>
          </div>
        </motion.div>

        {/* RIGHT — form */}
        <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .6, delay: .1 }}
          className="glass-strong rounded-3xl p-6 md:p-9 neon-border w-full max-w-md mx-auto lg:mx-0 lg:ml-auto">
          <div className="flex items-center gap-3 lg:hidden mb-6">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-flame to-orange-400 flex items-center justify-center font-display font-bold text-[#1b0901]">M</div>
            <h1 className="font-display text-xl font-bold">MARS <span className="text-flame">SPACE</span></h1>
          </div>
          <p className="text-[11px] uppercase tracking-[.22em] text-cyber mb-2">Platformaga kirish</p>
          <h2 className="font-display text-2xl font-bold text-starlight">Xush kelibsiz, sayohatchi</h2>
          <p className="text-sm text-slate-500 mt-2">ID va parolingizni kiriting.</p>

          <form onSubmit={submit} className="mt-7 space-y-4">
            <div>
              <label className="field-label">ID</label>
              <div className="relative">
                <UserRound className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" size={17} />
                <input className="input pl-11" value={id} onChange={(e) => setId(e.target.value)} placeholder="stu583" required autoComplete="username" />
              </div>
            </div>
            <div>
              <label className="field-label">Parol</label>
              <div className="relative">
                <LockKeyhole className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" size={17} />
                <input className="input pl-11 pr-11" type={show ? 'text' : 'password'} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" required autoComplete="current-password" />
                <button type="button" onClick={() => setShow((v) => !v)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white" aria-label="Parolni ko‘rsatish">
                  {show ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
            </div>
            <div className="flex items-center justify-between">
              <label className="flex items-center gap-2 text-xs text-slate-400 cursor-pointer">
                <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} className="w-4 h-4 accent-[#ff6b35]" />
                Meni eslab qolish
              </label>
              <span className="text-[11px] text-slate-600">Demo rejim</span>
            </div>
            {error && <motion.p initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} className="text-xs text-rose-400 bg-rose-500/10 border border-rose-500/20 rounded-lg px-3 py-2">{error}</motion.p>}
            <button type="submit" disabled={loading} className="btn btn-primary w-full py-3.5 justify-center font-display font-bold">
              {loading ? <><span className="w-4 h-4 rounded-full border-2 border-[#1b0901]/30 border-t-[#1b0901] animate-spin" /> Kirilmoqda...</> : <>Platformaga kirish <ArrowRight size={17} /></>}
            </button>
          </form>

          <div className="divider my-6" />
          <p className="text-[11px] uppercase tracking-widest text-slate-500 mb-3">Demo akkauntlar</p>
          <div className="space-y-2">
            {demos.map((d) => {
              const Icon = d.icon
              return (
                <button key={d.id} onClick={() => fillDemo(d.id, d.pass)}
                  className={cx('w-full flex items-center gap-3 rounded-xl border border-white/8 bg-white/[.02] px-3 py-2.5 text-left hover:border-flame/30 hover:bg-flame/[.05] transition-all')}>
                  <Icon size={16} className={d.color} />
                  <span className="text-xs font-semibold text-slate-200 w-24">{d.label}</span>
                  <span className="text-[11px] text-slate-500 font-mono">{d.id} / {d.pass}</span>
                  <Check size={14} className="ml-auto text-slate-700" />
                </button>
              )
            })}
          </div>
        </motion.div>
      </div>
    </div>
  )
}
