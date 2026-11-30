import {
  ArrowRight, BookOpen, CheckCircle2, Coins, Compass, Flame,
  GraduationCap, ListChecks, Lock, PlayCircle, Puzzle, ShoppingCart, Sparkles,
  Zap, type LucideIcon,
} from 'lucide-react'
import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useStore } from '../../store/StoreContext'
import { AreaChartCard, DonutChartCard } from '../../components/charts'
import {
  Avatar, EmptyState, GlassCard, PageHeader, ProgressBar, SearchBar,
  SectionTitle, StatCard, Tabs,
} from '../../components/ui'
import { cx, formatDate, levelFromXp, pct, timeAgo } from '../../lib/utils'

export { default as GamesHub } from '../games/GamesHub'
export { default as ExercisesHub } from '../exercises/ExercisesHub'

/* ---------------- DASHBOARD ---------------- */
export function StudentDashboard() {
  const { currentUser, users, courses, lessons, topics, transactions, achievements, claimDaily, lastDailyClaim, settings } = useStore()
  if (!currentUser) return null

  const level = levelFromXp(currentUser.xp, settings.levelStep)
  const xpInLevel = currentUser.xp % settings.levelStep
  const myCourses = courses.filter((c) => currentUser.courseIds.includes(c.id))
  const myLessons = lessons.filter((l) => myCourses.some((c) => c.id === l.courseId))
  const courseProgress = myCourses.map((c) => {
    const ls = myLessons.filter((l) => l.courseId === c.id)
    const done = ls.filter((l) => currentUser.completedLessons.includes(l.id)).length
    return { course: c, value: pct(done, ls.length), total: ls.length, done }
  })
  const overallProgress = pct(currentUser.completedTopics.length, topics.length)
  const today = new Date().toISOString().slice(0, 10)
  const canClaim = lastDailyClaim[currentUser.id] !== today
  const weekData = [
    { name: 'Du', value: 12 }, { name: 'Se', value: 26 }, { name: 'Ch', value: 18 },
    { name: 'Pa', value: 34 }, { name: 'Ju', value: 28 }, { name: 'Sh', value: 44 }, { name: 'Ya', value: 31 },
  ]
  const donutData = [
    { name: 'Yakunlangan', value: currentUser.completedTopics.length, color: '#ff6b35' },
    { name: 'Qoldi', value: Math.max(0, topics.length - currentUser.completedTopics.length), color: '#8b5cf6' },
  ]
  const leaders = users.filter((u) => u.role === 'student')
    .sort((a, b) => b.xp - a.xp).slice(0, 5)
  const myAchievements = achievements.filter((a) => currentUser.achievements.includes(a.id))
  const recent = transactions.filter((t) => t.userId === currentUser.id).slice(0, 5)

  return (
    <div className="space-y-6">
      {/* WELCOME */}
      <div className="reveal relative overflow-hidden rounded-3xl p-6 md:p-9 glass neon-border">
        <div className="absolute -right-16 -top-16 w-72 h-72 rounded-full bg-flame/10 blur-3xl" />
        <div className="absolute right-10 bottom-0 mars-planet !w-40 !h-40 opacity-25 blur-[1px]" />
        <div className="relative flex flex-wrap items-center gap-6">
          <Avatar name={currentUser.name} size="xl" color={settings.accent} />
          <div className="min-w-0">
            <p className="text-[11px] uppercase tracking-[.22em] text-cyber mb-2">Mission control</p>
            <h1 className="font-display text-2xl md:text-4xl font-bold tracking-tight">
              Xush kelibsiz, <span className="text-flame">{currentUser.name}</span> 👋
            </h1>
            <p className="text-sm text-slate-400 mt-2">Bugun ham yangi kosmik bilimlarni kashf eting.</p>
            <div className="flex flex-wrap gap-2 mt-4">
              <span className="badge badge-orange">Level {level}</span>
              <span className="badge badge-purple"><Zap size={12} /> {currentUser.xp} XP</span>
              <span className="badge badge-cyan"><Coins size={12} /> {currentUser.coins} coin</span>
              <span className="badge badge-green"><Flame size={12} /> {currentUser.streak} kun</span>
            </div>
          </div>
          <div className="ml-auto w-full md:w-64">
            <div className="flex justify-between text-xs mb-2"><span className="text-slate-400">Level progress</span><span className="text-flame font-bold">{xpInLevel}/{settings.levelStep}</span></div>
            <ProgressBar value={xpInLevel} total={settings.levelStep} />
            <Link to="/student/courses" className="btn btn-primary w-full mt-5">Missiyani davom ettirish <ArrowRight size={16} /></Link>
          </div>
        </div>
      </div>

      {/* STATS */}
      <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard label="Umumiy progress" value={`${overallProgress}%`} icon={Compass} tone="orange" hint={`${currentUser.completedTopics.length}/${topics.length} mavzu`} trend="Faol" />
        <StatCard label="Kurslarim" value={myCourses.length} icon={BookOpen} tone="purple" hint={`${currentUser.completedCourses.length} ta yakunlangan`} />
        <StatCard label="Coin balansi" value={currentUser.coins} icon={Coins} tone="cyan" hint="Shopda ishlatishingiz mumkin" />
        <StatCard label="Mashqlar" value={currentUser.completedExercises.length} icon={Puzzle} tone="green" hint="To‘g‘ri bajarilgan" />
      </div>

      {/* DAILY QUEST */}
      <GlassCard className="p-5 md:p-6">
        <div className="flex flex-wrap items-center gap-5">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-flame/25 to-nebula/15 border border-flame/25 flex items-center justify-center text-2xl">🎯</div>
          <div className="min-w-0 flex-1">
            <SectionTitle title="Kunlik missiya" hint="Kuniga bir marta bonus oling" />
            <div className="flex flex-wrap gap-2 mt-2">
              <span className="badge badge-orange">+{settings.dailyCoins} coin</span>
              <span className="badge badge-purple">+{settings.dailyXp} XP</span>
            </div>
          </div>
          <button className={cx('btn', canClaim ? 'btn-primary' : 'btn-cyan')} disabled={!canClaim} onClick={() => claimDaily(currentUser.id)}>
            {canClaim ? <><Sparkles size={16} /> Bonusni olish</> : <><CheckCircle2 size={16} /> Bugun olindi</>}
          </button>
        </div>
      </GlassCard>

      <div className="grid xl:grid-cols-3 gap-5">
        <div className="xl:col-span-2 space-y-5">
          <GlassCard className="p-5 md:p-6">
            <SectionTitle title="Kurslaringiz" hint="Davom etish uchun kursni tanlang" action={<Link to="/student/courses" className="text-xs text-flame hover:underline">Barchasi →</Link>} />
            <div className="grid sm:grid-cols-2 gap-4">
              {courseProgress.map(({ course, value, done, total }) => (
                <Link key={course.id} to={`/student/courses/${course.id}`} className="group rounded-2xl border border-white/8 bg-white/[.02] p-4 hover:border-flame/35 hover:bg-flame/[.04] transition-all">
                  <div className="flex items-start gap-3">
                    <span className="text-3xl">{course.cover}</span>
                    <div className="min-w-0 flex-1">
                      <p className="font-display font-semibold text-sm group-hover:text-flame transition-colors truncate">{course.title}</p>
                      <p className="text-[11px] text-slate-500 mt-1">{done}/{total} dars yakunlandi</p>
                    </div>
                  </div>
                  <ProgressBar value={value} className="mt-4" />
                  <p className="text-right text-[10px] text-slate-500 mt-1.5">{value}%</p>
                </Link>
              ))}
              {courseProgress.length === 0 && <p className="text-sm text-slate-500 col-span-full py-6 text-center">Sizga kurs tayinlanmagan</p>}
            </div>
          </GlassCard>

          <AreaChartCard title="Haftalik faoliyat" data={weekData} color="#ff6b35" />

          <GlassCard className="p-5 md:p-6">
            <SectionTitle title="Oxirgi faoliyat" hint="Coin va XP harakati" action={<Link to="/student/profile" className="text-xs text-flame hover:underline">Batafsil →</Link>} />
            <div className="space-y-2">
              {recent.map((t) => (
                <div key={t.id} className="flex items-center gap-3 rounded-xl border border-white/6 bg-white/[.02] px-4 py-3">
                  <div className="w-8 h-8 rounded-lg bg-flame/10 text-flame flex items-center justify-center"><Zap size={14} /></div>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-semibold truncate">{t.reason}</p>
                    <p className="text-[10px] text-slate-600">{timeAgo(t.date)}</p>
                  </div>
                  <span className="text-xs font-bold text-emerald-400">+{t.amount}</span>
                </div>
              ))}
              {recent.length === 0 && <p className="text-sm text-slate-500 text-center py-6">Hozircha faoliyat yo‘q</p>}
            </div>
          </GlassCard>
        </div>

        <div className="space-y-5">
          <GlassCard className="p-5">
            <SectionTitle title="Reyting" hint="Top 5 o‘quvchi" />
            <div className="space-y-2">
              {leaders.map((u, i) => (
                <div key={u.id} className={cx('flex items-center gap-3 rounded-xl px-3 py-2.5', u.id === currentUser.id ? 'bg-flame/10 border border-flame/25' : 'bg-white/[.02] border border-white/5')}>
                  <span className={cx('font-display font-bold text-sm w-5', i === 0 ? 'text-flame' : i === 1 ? 'text-nebula' : i === 2 ? 'text-cyber' : 'text-slate-600')}>{i + 1}</span>
                  <Avatar name={u.name} size="sm" color={u.id === currentUser.id ? settings.accent : '#8b5cf6'} />
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-semibold truncate">{u.name}</p>
                    <p className="text-[10px] text-slate-600">Level {levelFromXp(u.xp, settings.levelStep)}</p>
                  </div>
                  <span className="text-xs text-nebula font-bold">{u.xp}</span>
                </div>
              ))}
              <Link to="/student/leaderboard" className="btn btn-ghost w-full mt-2 !py-2">To‘liq reyting <ArrowRight size={14} /></Link>
            </div>
          </GlassCard>

          <DonutChartCard title="Mavzu progressi" data={donutData} />

          <GlassCard className="p-5">
            <SectionTitle title="Yutuqlarim" hint={`${myAchievements.length}/${achievements.length}`} action={<Link to="/student/achievements" className="text-xs text-flame hover:underline">Barchasi →</Link>} />
            <div className="grid grid-cols-3 gap-2">
              {achievements.map((a) => {
                const has = currentUser.achievements.includes(a.id)
                return <div key={a.id} title={`${a.name} — ${a.description}`} className={cx('rounded-xl border p-3 text-center', has ? 'border-flame/30 bg-flame/10' : 'border-white/6 bg-white/[.02] opacity-35')}>
                  <div className="text-xl">{a.icon}</div>
                  <p className="text-[9px] text-slate-400 mt-1 truncate">{a.name}</p>
                </div>
              })}
            </div>
          </GlassCard>

          <GlassCard className="p-5 bg-gradient-to-br from-nebula/15 to-cyber/5">
            <p className="font-display font-semibold text-sm">Kosmos kashfiyoti</p>
            <p className="text-[11px] text-slate-500 mt-2 leading-5">Har bir yangi mavzu — yangi sayyora. Oldinga intiling!</p>
            <Link to="/student/topics" className="btn btn-purple w-full mt-4 !py-2">Mavzularga borish</Link>
          </GlassCard>
        </div>
      </div>
    </div>
  )
}

/* ---------------- COURSES ---------------- */
export function CoursesPage() {
  const { courses, lessons, users, currentUser } = useStore()
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('all')
  const categories = ['all', ...Array.from(new Set(courses.map((c) => c.category)))]
  const visible = courses.filter((c) =>
    c.active &&
    (category === 'all' || c.category === category) &&
    (c.title.toLowerCase().includes(search.toLowerCase()) || c.description.toLowerCase().includes(search.toLowerCase())),
  )

  return (
    <div>
      <PageHeader eyebrow="Learning path" title="Mening kurslarim" subtitle="Bilim sayohatingizni tanlang va davom eting." />
      <div className="flex flex-col md:flex-row gap-4 mb-6">
        <SearchBar value={search} onChange={setSearch} placeholder="Kurs qidirish..." className="md:w-72" />
        <Tabs tabs={categories.map((c) => ({ id: c, label: c === 'all' ? 'Barchasi' : c }))} active={category} onChange={setCategory} />
      </div>
      <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-5">
        {visible.map((c) => {
          const ls = lessons.filter((l) => l.courseId === c.id)
          const done = ls.filter((l) => currentUser?.completedLessons.includes(l.id)).length
          const progress = pct(done, ls.length)
          const teacher = users.find((u) => u.id === c.teacherId)
          return (
            <Link key={c.id} to={`/student/courses/${c.id}`} className="group">
              <GlassCard className="overflow-hidden h-full flex flex-col">
                <div className="h-36 relative flex items-center justify-center text-6xl overflow-hidden" style={{ background: `linear-gradient(135deg, rgba(255,107,53,.22), rgba(139,92,246,.2))` }}>
                  <span className="group-hover:scale-125 transition-transform duration-500">{c.cover}</span>
                  <span className="absolute top-3 right-3 badge badge-orange">{c.category}</span>
                  <div className="absolute inset-0 scan-line opacity-40" />
                </div>
                <div className="p-5 flex-1 flex flex-col">
                  <h3 className="font-display font-bold text-lg group-hover:text-flame transition-colors">{c.title}</h3>
                  <p className="text-xs text-slate-500 mt-2 leading-6 flex-1">{c.description}</p>
                  <div className="flex items-center gap-2 mt-4 text-[11px] text-slate-500">
                    <Avatar name={teacher?.name ?? 'Ustoz'} size="sm" />
                    <span>{teacher?.name ?? 'Ustoz'}</span>
                    <span className="ml-auto flex items-center gap-1"><BookOpen size={12} /> {ls.length} dars</span>
                  </div>
                  <div className="mt-4">
                    <div className="flex justify-between text-[11px] mb-1.5"><span className="text-slate-500">Progress</span><span className="text-flame font-bold">{progress}%</span></div>
                    <ProgressBar value={progress} />
                  </div>
                  <span className="btn btn-primary w-full mt-5 justify-center">Kursga kirish <ArrowRight size={15} /></span>
                </div>
              </GlassCard>
            </Link>
          )
        })}
      </div>
      {visible.length === 0 && <EmptyState icon="🛰️" title="Kurs topilmadi" hint="Boshqa qidiruv yoki kategoriyani sinang." />}
    </div>
  )
}

/* ---------------- COURSE DETAILS ---------------- */
export function CourseDetails() {
  const { id } = useParams()
  const { courses, lessons, topics, currentUser } = useStore()
  const course = courses.find((c) => c.id === id)
  if (!course) return <EmptyState icon="🛰️" title="Kurs topilmadi" />
  const ls = lessons.filter((l) => l.courseId === course.id)
  const done = ls.filter((l) => currentUser?.completedLessons.includes(l.id)).length
  const progress = pct(done, ls.length)
  const topicsCount = topics.filter((t) => t.courseId === course.id).length

  return (
    <div>
      <Link to="/student/courses" className="text-xs text-slate-500 hover:text-flame">← Kurslarga qaytish</Link>
      <div className="mt-4 relative overflow-hidden rounded-3xl glass neon-border p-6 md:p-9 mb-6">
        <div className="absolute -right-10 -top-20 text-[200px] opacity-10">{course.cover}</div>
        <div className="relative">
          <span className="badge badge-orange">{course.category}</span>
          <h1 className="font-display text-3xl md:text-4xl font-bold mt-4">{course.title}</h1>
          <p className="text-slate-400 mt-3 max-w-2xl leading-7">{course.description}</p>
          <div className="flex flex-wrap gap-4 mt-6 text-xs">
            <span className="badge badge-purple"><BookOpen size={12} /> {ls.length} dars</span>
            <span className="badge badge-cyan"><GraduationCap size={12} /> {topicsCount} mavzu</span>
            <span className="badge badge-green"><CheckCircle2 size={12} /> {done} yakunlandi</span>
          </div>
          <div className="max-w-md mt-6">
            <div className="flex justify-between text-xs mb-2"><span className="text-slate-400">Kurs progressi</span><span className="text-flame font-bold">{progress}%</span></div>
            <ProgressBar value={progress} />
          </div>
        </div>
      </div>

      <GlassCard className="p-5 md:p-6">
        <SectionTitle title="Darslar" hint="Kurs tarkibi" />
        <div className="space-y-3">
          {ls.map((l) => {
            const locked = l.locked
            const completed = currentUser?.completedLessons.includes(l.id)
            const lessonTopics = topics.filter((t) => t.lessonId === l.id)
            const tDone = lessonTopics.filter((t) => currentUser?.completedTopics.includes(t.id)).length
            return (
              <Link key={l.id} to={locked ? '#' : `/student/lessons/${l.id}`} onClick={(e) => locked && e.preventDefault()}
                className={cx('flex items-center gap-4 rounded-2xl border p-4 transition-all', locked ? 'border-white/5 bg-white/[.01] opacity-55 cursor-not-allowed' : 'border-white/8 bg-white/[.02] hover:border-flame/35 hover:bg-flame/[.04]')}>
                <div className={cx('w-11 h-11 rounded-xl flex items-center justify-center shrink-0', completed ? 'bg-emerald-500/15 text-emerald-400' : locked ? 'bg-white/5 text-slate-600' : 'bg-flame/15 text-flame')}>
                  {locked ? <Lock size={18} /> : completed ? <CheckCircle2 size={20} /> : <PlayCircle size={20} />}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-display font-semibold text-sm">#{l.order} · {l.title}</p>
                  <p className="text-[11px] text-slate-500 mt-1">{l.description}</p>
                  <p className="text-[10px] text-slate-600 mt-1.5">{tDone}/{lessonTopics.length} mavzu</p>
                </div>
                <span className={cx('badge', completed ? 'badge-green' : locked ? '' : 'badge-orange')}>{completed ? 'Yakunlandi' : locked ? 'Qulflangan' : 'Ochiq'}</span>
                <ArrowRight size={16} className="text-slate-600" />
              </Link>
            )
          })}
          {ls.length === 0 && <p className="text-sm text-slate-500 text-center py-8">Darslar hozircha qo‘shilmagan</p>}
        </div>
      </GlassCard>
    </div>
  )
}

/* ---------------- LESSONS ---------------- */
export function LessonsPage() {
  const { lessons, courses, currentUser } = useStore()
  const [filter, setFilter] = useState('all')
  const visible = lessons.filter((l) => filter === 'all' || (filter === 'done' ? currentUser?.completedLessons.includes(l.id) : filter === 'open' ? !l.locked && !currentUser?.completedLessons.includes(l.id) : l.locked))
  const tabs = [{ id: 'all', label: 'Barchasi' }, { id: 'open', label: 'Ochiq' }, { id: 'done', label: 'Yakunlangan' }, { id: 'locked', label: 'Qulflangan' }]

  return (
    <div>
      <PageHeader eyebrow="Study plan" title="Darslar" subtitle="Barcha darslar va ularning holati." />
      <div className="mb-5"><Tabs tabs={tabs} active={filter} onChange={setFilter} /></div>
      <div className="space-y-3">
        {visible.map((l) => {
          const course = courses.find((c) => c.id === l.courseId)
          const completed = currentUser?.completedLessons.includes(l.id)
          return (
            <Link key={l.id} to={`/student/lessons/${l.id}`} className="block">
              <GlassCard className="p-4 md:p-5 flex flex-wrap items-center gap-4">
                <div className={cx('w-11 h-11 rounded-xl flex items-center justify-center', completed ? 'bg-emerald-500/15 text-emerald-400' : l.locked ? 'bg-white/5 text-slate-600' : 'bg-flame/15 text-flame')}>
                  {l.locked ? <Lock size={18} /> : completed ? <CheckCircle2 size={20} /> : <ListChecks size={20} />}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-display font-semibold text-sm">{l.title}</p>
                  <p className="text-[11px] text-slate-500 mt-1">{l.description}</p>
                  <p className="text-[10px] text-cyber mt-1.5">{course?.title ?? 'Kurs'}</p>
                </div>
                <span className="badge">#{l.order}</span>
                <span className={cx('badge', completed ? 'badge-green' : l.locked ? 'badge-red' : 'badge-orange')}>{completed ? 'Yakunlandi' : l.locked ? 'Qulflangan' : 'Jarayonda'}</span>
                <ArrowRight size={16} className="text-slate-600" />
              </GlassCard>
            </Link>
          )
        })}
        {visible.length === 0 && <EmptyState icon="📚" title="Dars topilmadi" />}
      </div>
    </div>
  )
}

/* ---------------- LESSON DETAILS ---------------- */
export function LessonDetails() {
  const { id } = useParams()
  const { lessons, courses, topics, currentUser } = useStore()
  const lesson = lessons.find((l) => l.id === id)
  if (!lesson) return <EmptyState icon="🛰️" title="Dars topilmadi" />
  const course = courses.find((c) => c.id === lesson.courseId)
  const ls = topics.filter((t) => t.lessonId === lesson.id)
  const done = ls.filter((t) => currentUser?.completedTopics.includes(t.id)).length

  return (
    <div>
      <Link to="/student/lessons" className="text-xs text-slate-500 hover:text-flame">← Darslarga qaytish</Link>
      <div className="mt-4 mb-6">
        <p className="text-[11px] uppercase tracking-[.2em] text-cyber mb-2">{course?.title ?? 'Kurs'} · Dars #{lesson.order}</p>
        <h1 className="font-display text-3xl md:text-4xl font-bold">{lesson.title}</h1>
        <p className="text-slate-400 mt-3">{lesson.description}</p>
        <div className="max-w-md mt-5">
          <div className="flex justify-between text-xs mb-2"><span className="text-slate-500">Mavzu progressi</span><span className="text-flame font-bold">{done}/{ls.length}</span></div>
          <ProgressBar value={pct(done, ls.length)} />
        </div>
      </div>
      <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4">
        {ls.map((t) => {
          const completed = currentUser?.completedTopics.includes(t.id)
          return (
            <Link key={t.id} to={`/topic/${t.id}`}>
              <GlassCard className="p-5 h-full">
                <div className="flex items-start justify-between gap-3">
                  <span className="text-2xl">{completed ? '✅' : '📄'}</span>
                  <span className={cx('badge', completed ? 'badge-green' : 'badge-purple')}>#{t.order}</span>
                </div>
                <h3 className="font-display font-semibold mt-4">{t.title}</h3>
                <p className="text-xs text-slate-500 mt-2 leading-6">{t.description}</p>
                <span className="text-xs text-flame flex items-center gap-1 mt-4">Mavzuni ochish <ArrowRight size={13} /></span>
              </GlassCard>
            </Link>
          )
        })}
        {ls.length === 0 && <div className="col-span-full"><EmptyState icon="📄" title="Bu darsda mavzu yo‘q" /></div>}
      </div>
    </div>
  )
}

/* ---------------- TOPICS ---------------- */
export function TopicsPage() {
  const { topics, courses, currentUser } = useStore()
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('all')
  const categories = ['all', ...Array.from(new Set(courses.map((c) => c.category)))]
  const visible = topics.filter((t) => {
    const course = courses.find((c) => c.id === t.courseId)
    return (category === 'all' || course?.category === category) &&
      (t.title.toLowerCase().includes(search.toLowerCase()) || t.description.toLowerCase().includes(search.toLowerCase()))
  })

  return (
    <div>
      <PageHeader eyebrow="Knowledge base" title="Mavzular" subtitle="Kichik, aniq va to‘liq dars materiallari." />
      <div className="flex flex-col md:flex-row gap-4 mb-6">
        <SearchBar value={search} onChange={setSearch} placeholder="Mavzu qidirish..." className="md:w-72" />
        <Tabs tabs={categories.map((c) => ({ id: c, label: c === 'all' ? 'Barchasi' : c }))} active={category} onChange={setCategory} />
      </div>
      <GlassCard className="overflow-hidden" hover={false}>
        {visible.map((t, i) => {
          const course = courses.find((c) => c.id === t.courseId)
          const completed = currentUser?.completedTopics.includes(t.id)
          return (
            <Link key={t.id} to={`/topic/${t.id}`} className={cx('flex items-center gap-3 md:gap-4 px-4 md:px-5 py-3.5 border-b border-white/5 last:border-0 hover:bg-white/[.04] transition-all group', completed && 'bg-emerald-500/[.03]')}>
              <span className="w-7 h-7 rounded-lg bg-white/[.04] border border-white/8 flex items-center justify-center text-[10px] text-slate-500 shrink-0">{i + 1}</span>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold group-hover:text-flame transition-colors truncate">{t.title}</p>
                <p className="text-[11px] text-slate-500 truncate mt-0.5 hidden sm:block">{t.description}</p>
              </div>
              <span className="badge badge-purple hidden md:inline-flex">{course?.category ?? 'Umumiy'}</span>
              <span className="badge badge-cyan hidden sm:inline-flex">{course?.title ?? '—'}</span>
              <span className={cx('badge', completed ? 'badge-green' : '')}>{completed ? 'Yakunlandi' : 'Yangi'}</span>
              <ArrowRight size={15} className="text-slate-600 group-hover:text-flame transition-colors shrink-0" />
            </Link>
          )
        })}
        {visible.length === 0 && <p className="text-center text-sm text-slate-500 py-12">Mavzu topilmadi</p>}
      </GlassCard>
    </div>
  )
}

/* ---------------- LEADERBOARD ---------------- */
export function Leaderboard() {
  const { users, currentUser, settings } = useStore()
  const students = users.filter((u) => u.role === 'student' && u.status === 'active').sort((a, b) => b.xp - a.xp)
  const podium = students.slice(0, 3)

  return (
    <div>
      <PageHeader eyebrow="Space ranking" title="Reyting" subtitle="Eng faol kosmonavtlar ro‘yxati." />
      <div className="grid md:grid-cols-3 gap-4 mb-7">
        {podium.map((u, i) => (
          <GlassCard key={u.id} className={cx('p-6 text-center relative overflow-hidden', i === 0 && 'border-flame/40 glow-orange')}>
            <p className={cx('font-display text-2xl font-bold mb-3', i === 0 ? 'text-flame' : i === 1 ? 'text-nebula' : 'text-cyber')}>#{i + 1}</p>
            <div className="flex justify-center"><Avatar name={u.name} size="xl" color={i === 0 ? settings.accent : i === 1 ? '#8b5cf6' : '#22d3ee'} /></div>
            <h3 className="font-display font-bold text-lg mt-4">{u.name}</h3>
            <p className="text-[11px] text-slate-500 mt-1">{u.group || 'O‘quvchi'}</p>
            <div className="flex justify-center gap-2 mt-4">
              <span className="badge badge-purple"><Zap size={12} /> {u.xp} XP</span>
              <span className="badge badge-orange"><Coins size={12} /> {u.coins}</span>
            </div>
            <div className="text-3xl mt-3">{['🥇', '🥈', '🥉'][i]}</div>
          </GlassCard>
        ))}
      </div>
      <GlassCard className="overflow-hidden" hover={false}>
        <div className="grid grid-cols-[40px_1fr_80px_80px_80px] gap-3 px-5 py-3 border-b border-white/8 text-[10px] uppercase tracking-widest text-slate-500 font-bold">
          <span>#</span><span>O‘quvchi</span><span>Level</span><span>XP</span><span>Coin</span>
        </div>
        {students.map((u, i) => (
          <div key={u.id} className={cx('grid grid-cols-[40px_1fr_80px_80px_80px] gap-3 items-center px-5 py-3 border-b border-white/5 last:border-0 text-sm', u.id === currentUser?.id ? 'bg-flame/10' : 'hover:bg-white/[.03]')}>
            <span className="font-display font-bold text-slate-500">{i + 1}</span>
            <div className="flex items-center gap-3 min-w-0">
              <Avatar name={u.name} size="sm" color={u.id === currentUser?.id ? settings.accent : '#8b5cf6'} />
              <span className="font-semibold truncate">{u.name}{u.id === currentUser?.id && <span className="text-flame text-[10px] ml-2">(siz)</span>}</span>
            </div>
            <span className="text-cyber text-xs">{levelFromXp(u.xp, settings.levelStep)}</span>
            <span className="text-nebula font-bold text-xs">{u.xp}</span>
            <span className="text-flame font-bold text-xs">{u.coins}</span>
          </div>
        ))}
      </GlassCard>
    </div>
  )
}

/* ---------------- ACHIEVEMENTS ---------------- */
export function AchievementsPage() {
  const { achievements, currentUser, users, settings } = useStore()
  if (!currentUser) return null
  const progressFor = (a: typeof achievements[number]) => {
    if (a.id === 'a5') return Math.min(a.target, currentUser.coins)
    if (a.id === 'a6') return Math.min(a.target, levelFromXp(currentUser.xp, settings.levelStep))
    if (a.id === 'a3') return Math.min(a.target, users.find((u) => u.id === currentUser.id)?.completedExercises.length ?? 0)
    return Math.min(a.target, currentUser.completedTopics.length)
  }

  return (
    <div>
      <PageHeader eyebrow="Trophies" title="Yutuqlar" subtitle="Yangi cho‘qqilarga erishib, nishonlar qozoning." />
      <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-5">
        {achievements.map((a) => {
          const has = currentUser.achievements.includes(a.id)
          const value = progressFor(a)
          return (
            <GlassCard key={a.id} className={cx('p-6 relative overflow-hidden', has ? 'border-flame/35' : 'opacity-80')}>
              {has && <div className="absolute -right-8 -top-8 w-28 h-28 bg-flame/15 blur-2xl rounded-full" />}
              <div className="relative flex items-start gap-4">
                <div className={cx('w-14 h-14 rounded-2xl flex items-center justify-center text-3xl border', has ? 'bg-flame/15 border-flame/30' : 'bg-white/[.03] border-white/8 grayscale')}>{a.icon}</div>
                <div className="min-w-0">
                  <h3 className="font-display font-bold text-lg">{a.name}</h3>
                  <p className="text-xs text-slate-500 mt-1 leading-5">{a.description}</p>
                </div>
              </div>
              <div className="mt-5">
                <div className="flex justify-between text-[11px] mb-2"><span className="text-slate-500">{has ? 'Yakunlandi' : 'Progress'}</span><span className="text-flame font-bold">{Math.min(value, a.target)}/{a.target}</span></div>
                <ProgressBar value={pct(value, a.target)} />
              </div>
              <div className="flex items-center justify-between mt-4">
                <span className="badge badge-purple"><Zap size={12} /> +{a.rewardXp} XP</span>
                {has ? <span className="badge badge-green"><CheckCircle2 size={12} /> Qo‘lga kiritildi</span> : <span className="text-[11px] text-slate-600">Jarayonda</span>}
              </div>
            </GlassCard>
          )
        })}
      </div>
    </div>
  )
}

/* ---------------- SHOP ---------------- */
export function ShopPage() {
  const { shopItems, currentUser, purchase, transactions } = useStore()
  if (!currentUser) return null
  const myPurchases = transactions.filter((t) => t.userId === currentUser.id && t.type === 'purchase')

  return (
    <div>
      <PageHeader eyebrow="Cosmic store" title="Coin shop" subtitle="Coinlaringizni mukofotlarga almashtiring." actions={<span className="badge badge-orange !px-4 !py-2 text-sm"><Coins size={15} /> {currentUser.coins} coin</span>} />
      <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-5">
        {shopItems.map((item) => {
          const affordable = currentUser.coins >= item.price
          return (
            <GlassCard key={item.id} className="p-6 flex flex-col">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-flame/20 to-nebula/15 border border-white/10 flex items-center justify-center text-4xl">{item.icon}</div>
              <h3 className="font-display font-bold text-lg mt-5">{item.name}</h3>
              <p className="text-xs text-slate-500 mt-2 leading-6 flex-1">{item.description}</p>
              <div className="flex items-center justify-between mt-5">
                <span className="font-display font-bold text-flame flex items-center gap-1"><Coins size={15} /> {item.price}</span>
                <button disabled={!affordable} className={cx('btn', affordable ? 'btn-primary' : 'btn-ghost')}
                  onClick={() => purchase(currentUser.id, item.id)}>
                  <ShoppingCart size={15} /> {affordable ? 'Sotib olish' : 'Coin yetmadi'}
                </button>
              </div>
            </GlassCard>
          )
        })}
      </div>
      <div className="mt-7">
        <GlassCard className="p-5 md:p-6">
          <SectionTitle title="Xarid tarixi" hint="Sotib olingan mukofotlar" />
          {myPurchases.length === 0 && <p className="text-sm text-slate-500 text-center py-6">Hozircha xarid yo‘q</p>}
          <div className="space-y-2">
            {myPurchases.map((t) => (
              <div key={t.id} className="flex items-center justify-between rounded-xl border border-white/6 bg-white/[.02] px-4 py-3 text-xs">
                <div><p className="font-semibold">{t.reason}</p><p className="text-slate-600 mt-0.5">{formatDate(t.date)}</p></div>
                <span className="text-rose-400 font-bold">{t.amount} coin</span>
              </div>
            ))}
          </div>
        </GlassCard>
      </div>
    </div>
  )
}

/* keep icon types referenced for future extension without runtime cost */
export type StudentIcon = LucideIcon
