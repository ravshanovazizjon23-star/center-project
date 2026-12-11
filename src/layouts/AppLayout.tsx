import { AnimatePresence, motion } from 'framer-motion'
import {
  Award, BarChart3, Bell, BookOpen, CalendarCheck, ClipboardList, Coins, Gamepad2, GraduationCap,
  LayoutDashboard, ListChecks, LogOut, Mail, Menu, MessageSquareText, Puzzle, Settings, ShieldCheck,
  ShoppingCart, Sparkles, Trophy, User, Users, X, Zap, type LucideIcon,
} from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { useStore } from '../store/StoreContext'
import { Avatar, ProgressBar } from '../components/ui'
import { cx, levelFromXp, timeAgo } from '../lib/utils'
import type { Role } from '../types'

type NavItem = { to: string; label: string; icon: LucideIcon; end?: boolean }
type RoleMenus = Record<Role, NavItem[]>

const menus: RoleMenus = {
  student: [
    { to: '/student', label: 'Dashboard', icon: LayoutDashboard, end: true },
    { to: '/student/courses', label: 'Mening kurslarim', icon: BookOpen },
    { to: '/student/lessons', label: 'Darslar', icon: ListChecks },
    { to: '/student/topics', label: 'Mavzular', icon: GraduationCap },
    { to: '/student/schedule', label: 'Dars jadvali', icon: CalendarCheck },
    { to: '/student/games', label: 'O‘yinlar', icon: Gamepad2 },
    { to: '/student/exercises', label: 'Mashqlar', icon: Puzzle },
    { to: '/student/homework', label: 'Uyga vazifa', icon: BookOpen },
    { to: '/student/exams', label: 'Imtihonlar', icon: ClipboardList },
    { to: '/student/leaderboard', label: 'Reyting', icon: Trophy },
    { to: '/student/feedback', label: 'Feedback', icon: MessageSquareText },
    { to: '/student/achievements', label: 'Yutuqlar', icon: Award },
    { to: '/student/shop', label: 'Coin shop', icon: ShoppingCart },
    { to: '/student/profile', label: 'Profil', icon: User },
    { to: '/student/settings', label: 'Sozlamalar', icon: Settings },
  ],
  teacher: [
    { to: '/teacher', label: 'Dashboard', icon: LayoutDashboard, end: true },
    { to: '/teacher/groups', label: 'Guruhlar', icon: Users },
    { to: '/teacher/students', label: 'Mening o‘quvchilarim', icon: GraduationCap },
    { to: '/teacher/courses', label: 'Kurslar', icon: BookOpen },
    { to: '/teacher/lessons', label: 'Darslar', icon: ListChecks },
    { to: '/teacher/topics', label: 'Mavzular', icon: GraduationCap },
    { to: '/teacher/schedule', label: 'Dars jadvali', icon: CalendarCheck },
    { to: '/teacher/exercises', label: 'Mashqlar', icon: Puzzle },
    { to: '/teacher/homework', label: 'Uyga vazifa', icon: BookOpen },
    { to: '/teacher/exams', label: 'Test va imtihonlar', icon: ClipboardList },
    { to: '/teacher/attendance', label: 'Davomat', icon: CalendarCheck },
    { to: '/teacher/results', label: 'Natijalar', icon: BarChart3 },
    { to: '/teacher/feedback', label: 'Feedback', icon: MessageSquareText },
    { to: '/teacher/messages', label: 'Xabarlar', icon: Mail },
    { to: '/teacher/profile', label: 'Profil', icon: User },
  ],
  admin: [
    { to: '/admin', label: 'Overview', icon: LayoutDashboard, end: true },
    { to: '/admin/students', label: 'Students', icon: GraduationCap },
    { to: '/admin/teachers', label: 'Teachers', icon: Award },
    { to: '/admin/parents', label: 'Ota-onalar', icon: Users },
    { to: '/admin/groups', label: 'Guruhlar', icon: Users },
    { to: '/admin/schedule', label: 'Dars jadvali', icon: CalendarCheck },
    { to: '/admin/courses', label: 'Courses', icon: BookOpen },
    { to: '/admin/lessons', label: 'Lessons', icon: ListChecks },
    { to: '/admin/topics', label: 'Topics', icon: ShieldCheck },
    { to: '/admin/games', label: 'Games', icon: Gamepad2 },
    { to: '/admin/exercises', label: 'Exercises', icon: Puzzle },
    { to: '/admin/homework', label: 'Uyga vazifa', icon: BookOpen },
    { to: '/admin/feedback', label: 'Feedback', icon: MessageSquareText },
    { to: '/admin/coins', label: 'Coins & Rewards', icon: Coins },
    { to: '/admin/statistics', label: 'Statistics', icon: BarChart3 },
    { to: '/admin/notifications', label: 'Xabarlar', icon: Bell },
    { to: '/admin/settings', label: 'Settings', icon: Settings },
  ],
  parent: [
    { to: '/parent', label: 'Dashboard', icon: LayoutDashboard, end: true },
    { to: '/parent/schedule', label: 'Dars jadvali', icon: CalendarCheck },
    { to: '/parent/rating', label: 'Reyting', icon: BarChart3 },
    { to: '/parent/attendance', label: 'Davomat', icon: ClipboardList },
    { to: '/parent/homework', label: 'Uyga vazifa', icon: BookOpen },
    { to: '/parent/feedback', label: 'Teacher feedback', icon: MessageSquareText },
    { to: '/parent/grades', label: 'Baholar', icon: GraduationCap },
    { to: '/parent/profile', label: 'Profil', icon: User },
    { to: '/parent/settings', label: 'Sozlamalar', icon: Settings },
  ],
}

const roleTitles: Record<Role, string> = { student: 'O‘QUVCHI', teacher: 'O‘QITUVCHI', admin: 'ADMIN', parent: 'OTA-ONA' }

function Sidebar({ role, onNavigate }: { role: Role; onNavigate?: () => void }) {
  const { settings } = useStore()
  const items = menus[role]
  return (
    <div className="flex flex-col h-full">
      <div className="px-5 py-6 flex items-center gap-3 border-b border-white/8">
        <div className="w-11 h-11 rounded-xl flex items-center justify-center font-display font-bold text-lg text-[#1b0901] shadow-lg"
          style={{ background: `linear-gradient(135deg, ${settings.accent}, #ffb066)` }}>{settings.logo}</div>
        <div>
          <p className="font-display font-bold tracking-tight leading-none">{settings.platformName}</p>
          <p className="text-[10px] text-slate-500 tracking-[.16em] uppercase mt-1.5">{roleTitles[role]} SPACE</p>
        </div>
      </div>
      <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-1 no-scrollbar">
        {items.map((item) => {
          const Icon = item.icon
          return (
            <NavLink key={item.to} to={item.to} end={item.end} onClick={onNavigate}
              className={({ isActive }) => cx(
                'group flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200',
                isActive
                  ? 'text-white bg-gradient-to-r from-flame/20 to-nebula/10 border border-flame/30 shadow-[0_0_20px_rgba(255,107,53,.12)]'
                  : 'text-slate-400 hover:text-white hover:bg-white/[.05] border border-transparent',
              )}>
              {({ isActive }) => <>
                <Icon size={17} className={cx('transition-transform group-hover:scale-110', isActive ? 'text-flame' : 'text-slate-500 group-hover:text-flame')} />
                <span className="truncate">{item.label}</span>
                {isActive && <span className="ml-auto w-1.5 h-1.5 rounded-full bg-flame pulse-dot" />}
              </>}
            </NavLink>
          )
        })}
      </nav>
      <div className="p-3 border-t border-white/8">
        <div className="rounded-xl p-3 bg-gradient-to-br from-nebula/15 to-cyber/5 border border-nebula/20">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-200">
            <Sparkles size={14} className="text-nebula" /> Mars Academy
          </div>
          <p className="text-[11px] text-slate-500 mt-1.5 leading-5">Bilim — eng katta kosmik kuch.</p>
        </div>
      </div>
    </div>
  )
}

function Topbar({ role, onMenu }: { role: Role; onMenu: () => void }) {
  const { currentUser, notifications, markRead, markAllRead, logout } = useStore()
  const navigate = useNavigate()
  const location = useLocation()
  const [openNotif, setOpenNotif] = useState(false)
  const myNotifications = notifications.filter((n) => !n.userId || n.userId === currentUser?.id)
  const unread = myNotifications.filter((n) => !n.read).length
  const current = menus[role].find((m) => m.to === location.pathname) ?? menus[role][0]
  const xpInLevel = currentUser ? currentUser.xp % 100 : 0

  return (
    <header className="sticky top-0 z-30 glass border-b border-white/8 px-4 md:px-7 py-3.5 flex items-center gap-3">
      <button className="icon-btn lg:hidden" onClick={onMenu} aria-label="Menyu"><Menu size={18} /></button>
      <div className="min-w-0">
        <p className="text-[10px] uppercase tracking-[.18em] text-slate-500">{roleTitles[role]} / MARS SPACE</p>
        <h2 className="font-display font-semibold text-base md:text-lg truncate">{current.label}</h2>
      </div>
      <div className="ml-auto flex items-center gap-2 md:gap-3">
        {role !== 'admin' && role !== 'parent' && currentUser && (
          <div className="hidden md:flex items-center gap-3 px-3 py-1.5 rounded-xl bg-white/[.03] border border-white/8">
            <span className="text-xs font-bold text-cyber flex items-center gap-1"><Coins size={14} /> {currentUser.coins}</span>
            <span className="text-xs font-bold text-nebula flex items-center gap-1"><Zap size={14} /> {currentUser.xp}</span>
          </div>
        )}
        <div className="relative">
          <button className="icon-btn relative" onClick={() => setOpenNotif((v) => !v)} aria-label="Bildirishnomalar">
            <Bell size={17} />
            {unread > 0 && <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-flame text-[9px] font-bold text-white flex items-center justify-center">{unread}</span>}
          </button>
          <AnimatePresence>
            {openNotif && (
              <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}
                className="glass-strong absolute right-0 mt-2 w-[300px] rounded-2xl overflow-hidden neon-border">
                <div className="flex items-center justify-between p-4 border-b border-white/8">
                  <p className="font-display font-semibold text-sm">Bildirishnomalar</p>
                  <button className="text-[11px] text-flame hover:underline" onClick={() => markAllRead(currentUser?.id)}>Barchasini o‘qish</button>
                </div>
                <div className="max-h-72 overflow-y-auto">
                  {myNotifications.slice(0, 8).map((n) => (
                    <button key={n.id} onClick={() => markRead(n.id)}
                      className={cx('w-full text-left px-4 py-3 border-b border-white/5 hover:bg-white/[.04]', !n.read && 'bg-flame/[.04]')}>
                      <div className="flex items-center gap-2">
                        <span className={cx('w-1.5 h-1.5 rounded-full', n.read ? 'bg-slate-600' : 'bg-flame pulse-dot')} />
                        <p className="text-xs font-semibold text-slate-200">{n.title}</p>
                        <span className="ml-auto text-[10px] text-slate-600">{timeAgo(n.date)}</span>
                      </div>
                      <p className="text-[11px] text-slate-500 mt-1 pl-3.5">{n.body}</p>
                    </button>
                  ))}
                  {myNotifications.length === 0 && <p className="p-5 text-center text-xs text-slate-500">Bildirishnoma yo‘q</p>}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
        {currentUser && (
          <button onClick={() => { logout(); navigate('/login') }} className="icon-btn" aria-label="Chiqish"><LogOut size={17} /></button>
        )}
        {currentUser && (
          <button onClick={() => navigate(`/${role}/profile`)} className="flex items-center gap-2.5 ml-1">
            <Avatar name={currentUser.name} size="sm" color={role === 'admin' ? '#8b5cf6' : role === 'teacher' ? '#22d3ee' : role === 'parent' ? '#10b981' : '#ff6b35'} />
            <div className="hidden sm:block text-left">
              <p className="text-xs font-semibold leading-tight max-w-[110px] truncate">{currentUser.name}</p>
              <p className="text-[10px] text-slate-500">{role === 'parent' ? 'Ota-ona' : `Level ${levelFromXp(currentUser.xp, 100)}`}</p>
            </div>
          </button>
        )}
      </div>
      {role !== 'admin' && role !== 'parent' && currentUser && (
        <div className="hidden xl:block w-28 ml-2">
          <ProgressBar value={xpInLevel} />
          <p className="text-[9px] text-slate-600 mt-1">XP progress</p>
        </div>
      )}
    </header>
  )
}

export function AppLayout({ role }: { role: Role }) {
  const [mobileOpen, setMobileOpen] = useState(false)
  const location = useLocation()

  return (
    <div className={cx('relative z-10 flex min-h-screen', role === 'parent' && 'parent-theme')}>
      <aside className="hidden lg:flex w-[248px] shrink-0 glass-strong border-r border-white/8 sticky top-0 h-screen">
        <div className="w-full"><Sidebar role={role} /></div>
      </aside>
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div className="fixed inset-0 z-40 bg-black/70 backdrop-blur-sm lg:hidden" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setMobileOpen(false)} />
            <motion.aside className="fixed inset-y-0 left-0 z-50 w-[270px] glass-strong border-r border-white/10 lg:hidden"
              initial={{ x: -300 }} animate={{ x: 0 }} exit={{ x: -300 }} transition={{ type: 'spring', damping: 28, stiffness: 280 }}>
              <button className="absolute top-4 right-3 icon-btn z-10" onClick={() => setMobileOpen(false)}><X size={16} /></button>
              <Sidebar role={role} onNavigate={() => setMobileOpen(false)} />
            </motion.aside>
          </>
        )}
      </AnimatePresence>
      <div className="flex-1 min-w-0">
        <Topbar role={role} onMenu={() => setMobileOpen(true)} />
        <main className="p-4 md:p-7 max-w-[1600px] mx-auto">
          <AnimatePresence mode="wait">
            <motion.div key={location.pathname} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: .24 }}>
              <Outlet />
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
    </div>
  )
}

export function ParticleField() {
  return (
    <div className="space-bg" aria-hidden>
      <div className="orbit-ring w-[520px] h-[520px] -top-40 -right-40" />
      <div className="orbit-ring w-[760px] h-[760px] top-1/3 -left-96 opacity-60" />
      <motion.div className="absolute w-1.5 h-1.5 rounded-full bg-flame blur-[1px] top-1/4 left-1/3"
        animate={{ x: [0, 120, -40, 0], y: [0, -80, 60, 0], opacity: [.2, .9, .3, .2] }} transition={{ duration: 18, repeat: Infinity }} />
      <motion.div className="absolute w-1 h-1 rounded-full bg-cyber blur-[1px] top-2/3 right-1/4"
        animate={{ x: [0, -100, 70, 0], y: [0, 60, -50, 0], opacity: [.3, .8, .2, .3] }} transition={{ duration: 22, repeat: Infinity }} />
    </div>
  )
}

export function LoadingScreen({ onDone }: { onDone: () => void }) {
  const [progress, setProgress] = useState(0)
  const doneRef = useRef(onDone)
  useEffect(() => { doneRef.current = onDone }, [onDone])
  useEffect(() => {
    const start = Date.now()
    let doneTimer = 0
    const timer = window.setInterval(() => {
      const p = Math.min(100, Math.round(((Date.now() - start) / 1250) * 100))
      setProgress(p)
      if (p >= 100) {
        window.clearInterval(timer)
        doneTimer = window.setTimeout(() => doneRef.current(), 180)
      }
    }, 45)
    return () => { window.clearInterval(timer); window.clearTimeout(doneTimer) }
  }, [])
  return (
    <motion.div className="fixed inset-0 z-[500] flex flex-col items-center justify-center bg-void"
      exit={{ opacity: 0 }} transition={{ duration: .5 }}>
      <div className="relative w-40 h-40 flex items-center justify-center">
        <div className="orbit-ring absolute inset-0 border-flame/30" />
        <div className="orbit-ring absolute inset-6 border-nebula/30" style={{ animationDirection: 'reverse' }} />
        <div className="mars-planet !w-24 !h-24" />
      </div>
      <h1 className="font-display text-3xl font-bold tracking-tight mt-8">MARS <span className="text-flame">SPACE</span></h1>
      <p className="text-[11px] tracking-[.3em] uppercase text-slate-500 mt-2">Kosmik ta’lim platformasi</p>
      <div className="w-64 mt-8"><ProgressBar value={progress} /></div>
      <p className="text-[10px] text-slate-600 mt-3 font-mono">Yuklanmoqda... {progress}%</p>
    </motion.div>
  )
}
