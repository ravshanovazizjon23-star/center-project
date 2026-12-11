import {
  ArrowLeft, ArrowRight, Award, BookOpen, CalendarDays, Check, CheckCircle2, ClipboardCheck, ClipboardList, Clock, Coins,
  Compass, Flame, GraduationCap, ListChecks, Lock, PlayCircle, Puzzle, Send, ShoppingCart, Sparkles, Users,
  X, Zap, type LucideIcon,
} from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useStore } from '../../store/StoreContext'
import { AreaChartCard, DonutChartCard } from '../../components/charts'
import { StudentFeedbackPrompt } from './StudentFeedback'
import {
  Avatar, DataTable, EmptyState, GlassCard, Modal, PageHeader, ProgressBar, SearchBar,
  SectionTitle, StatCard, Tabs, type Column,
} from '../../components/ui'
import { cx, formatDate, levelFromXp, pct, timeAgo } from '../../lib/utils'
import {
  courseGroups, formatLessonDate, formatLessonTime, isCourseForStudent, lessonStatus, sortLessons,
  statusBadgeClass, statusLabels, studentCourses,
} from '../../lib/courses'
import { WEEKDAYS, type Exam, type ExamSubmission, type Homework, type HomeworkSubmission, type Lesson } from '../../types'

export { default as GamesHub } from '../games/GamesHub'
export { default as ExercisesHub } from '../exercises/ExercisesHub'

/* ---------------- DASHBOARD ---------------- */
export function StudentDashboard() {
  const { currentUser, users, courses, groups, lessons, topics, transactions, achievements, claimDaily, lastDailyClaim, settings } = useStore()
  if (!currentUser) return null

  const level = levelFromXp(currentUser.xp, settings.levelStep)
  const xpInLevel = currentUser.xp % settings.levelStep
  const myCourses = studentCourses(courses, currentUser, groups)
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

      <StudentFeedbackPrompt />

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
  const { courses, lessons, users, groups, currentUser } = useStore()
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('all')
  const myCourses = currentUser ? studentCourses(courses, currentUser, groups) : []
  const categories = ['all', ...Array.from(new Set(myCourses.map((c) => c.category)))]
  const visible = myCourses.filter((c) =>
    (category === 'all' || c.category === category) &&
    (c.title.toLowerCase().includes(search.toLowerCase()) || c.description.toLowerCase().includes(search.toLowerCase())),
  )

  return (
    <div>
      <PageHeader
        eyebrow="Learning path"
        title="Mening kurslarim"
        subtitle={`${currentUser?.group || 'Guruhingiz'} uchun biriktirilgan kurslar, mavzular va dars jadvali.`}
        actions={<span className="badge badge-cyan"><Users size={12} /> {currentUser?.group || 'Guruh yo‘q'}</span>}
      />
      <div className="flex flex-col md:flex-row md:items-center gap-4 mb-6">
        <SearchBar value={search} onChange={setSearch} placeholder="Kurs qidirish..." className="md:w-72" />
        <Tabs tabs={categories.map((c) => ({ id: c, label: c === 'all' ? 'Barchasi' : c }))} active={category} onChange={setCategory} />
      </div>
      <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-5">
        {visible.map((c) => {
          const ls = sortLessons(lessons.filter((l) => l.courseId === c.id))
          const done = ls.filter((l) => currentUser?.completedLessons.includes(l.id)).length
          const progress = pct(done, ls.length)
          const teacher = users.find((u) => u.id === c.teacherId)
          const activeLesson = ls.find((l) => lessonStatus(l) === 'active')
          const nextLesson = activeLesson ?? ls.find((l) => lessonStatus(l) === 'upcoming')
          const groupsForCourse = courseGroups(c, groups)
          return (
            <Link key={c.id} to={`/student/courses/${c.id}`} className="group">
              <GlassCard className="overflow-hidden h-full flex flex-col">
                <div className="h-36 relative flex items-center justify-center text-6xl overflow-hidden" style={{ background: `linear-gradient(135deg, rgba(255,107,53,.22), rgba(139,92,246,.2))` }}>
                  <span className="group-hover:scale-125 transition-transform duration-500">{c.cover}</span>
                  <span className="absolute top-3 right-3 badge badge-orange">{c.category}</span>
                  {activeLesson && <span className="absolute top-3 left-3 badge badge-green"><span className="pulse-dot w-1.5 h-1.5 rounded-full bg-emerald-400" /> Aktiv dars</span>}
                  <div className="absolute inset-0 scan-line opacity-40" />
                </div>
                <div className="p-5 flex-1 flex flex-col">
                  <h3 className="font-display font-bold text-lg group-hover:text-flame transition-colors">{c.title}</h3>
                  <p className="text-xs text-slate-500 mt-2 leading-6 max-h-[72px] overflow-hidden flex-1">{c.description}</p>

                  <div className="flex flex-wrap gap-2 mt-3">
                    <span className="badge"><Clock size={11} /> {c.duration || 'Vaqt yo‘q'}</span>
                    <span className="badge badge-cyan"><BookOpen size={11} /> {c.lessonsCount || ls.length} dars</span>
                    <span className="badge badge-purple"><CalendarDays size={11} /> {c.monthlyPlan.length} oy</span>
                  </div>

                  <div className={cx('rounded-xl border p-3 mt-4', activeLesson ? 'border-flame/40 bg-flame/[.05]' : 'border-white/8 bg-white/[.02]')}>
                    <p className="text-[10px] uppercase tracking-widest text-slate-500">{activeLesson ? 'Aktiv dars' : 'Keyingi dars'}</p>
                    {nextLesson ? (
                      <>
                        <p className="text-xs font-semibold mt-1 truncate">{nextLesson.topicTitle || nextLesson.title}</p>
                        <p className="text-[11px] text-slate-500 mt-0.5">{formatLessonDate(nextLesson.date)} · {formatLessonTime(nextLesson)}</p>
                      </>
                    ) : <p className="text-[11px] text-slate-600 mt-1">Dars jadvali kiritilmagan</p>}
                  </div>

                  <div className="flex items-center gap-2 mt-4 text-[11px] text-slate-500">
                    <Avatar name={teacher?.name ?? 'Ustoz'} size="sm" />
                    <span>{teacher?.name ?? 'Ustoz'}</span>
                    <span className="ml-auto flex items-center gap-1">{groupsForCourse.map((g) => g.name).join(', ') || 'Guruh yo‘q'}</span>
                  </div>
                  <div className="mt-3">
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
      {visible.length === 0 && <EmptyState icon="🛰️" title="Kurs topilmadi" hint="Guruhingizga kurs biriktirilmagan yoki qidiruv natijasi yo‘q." />}
    </div>
  )
}

/* ---------------- COURSE DETAILS ---------------- */
export function CourseDetails() {
  const { id } = useParams()
  const { courses, lessons, topics, users, groups, currentUser } = useStore()
  const course = courses.find((c) => c.id === id)
  if (!course) return <EmptyState icon="🛰️" title="Kurs topilmadi" hint="Bu kurs mavjud emas yoki o‘chirilgan." />
  if (!course.active) return <EmptyState icon="🔒" title="Kurs nofaol" hint="Bu kurs vaqtincha o‘chirilgan. Administratorga murojaat qiling." />
  if (!currentUser || !isCourseForStudent(course, currentUser, groups)) {
    return <EmptyState icon="🔒" title="Ruxsat yo‘q" hint="Bu kurs sizning guruhingizga biriktirilmagan." />
  }

  const ls = sortLessons(lessons.filter((l) => l.courseId === course.id))
  const done = ls.filter((l) => currentUser.completedLessons.includes(l.id)).length
  const progress = pct(done, ls.length)
  const topicsCount = topics.filter((t) => t.courseId === course.id).length
  const teacher = users.find((u) => u.id === course.teacherId)
  const groupsForCourse = courseGroups(course, groups)

  const active = ls.filter((l) => lessonStatus(l) === 'active')
  const upcoming = ls.filter((l) => lessonStatus(l) === 'upcoming')
  const past = [...ls].filter((l) => lessonStatus(l) === 'past').reverse()

  const renderLesson = (lesson: Lesson) => {
    const status = lessonStatus(lesson)
    const locked = lesson.locked
    const completed = currentUser.completedLessons.includes(lesson.id)
    const lessonTopics = topics.filter((t) => t.lessonId === lesson.id)
    const tDone = lessonTopics.filter((t) => currentUser.completedTopics.includes(t.id)).length
    const card = (
      <div className={cx(
        'rounded-2xl border p-4 transition-all',
        status === 'active'
          ? 'border-flame/50 bg-flame/[.07] shadow-[0_0_30px_rgba(255,107,53,.14)]'
          : locked
            ? 'border-white/5 bg-white/[.01] opacity-60'
            : 'border-white/8 bg-white/[.02] hover:border-flame/35 hover:bg-flame/[.04]',
      )}>
        <div className="flex flex-wrap items-center gap-3">
          <div className={cx('w-12 h-12 rounded-xl flex items-center justify-center shrink-0',
            status === 'active' ? 'bg-flame/20 text-flame' : completed ? 'bg-emerald-500/15 text-emerald-400' : locked ? 'bg-white/5 text-slate-600' : 'bg-flame/15 text-flame')}>
            {status === 'active' ? <Clock size={20} /> : locked ? <Lock size={18} /> : completed ? <CheckCircle2 size={20} /> : <PlayCircle size={20} />}
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <p className="font-display font-semibold text-sm">#{lesson.order} · {lesson.title}</p>
              <span className={cx('badge', statusBadgeClass[status])}>{statusLabels[status]}</span>
              {completed && <span className="badge badge-green">Yakunlandi</span>}
            </div>
            <p className="text-[11px] text-slate-500 mt-1">{lesson.topicTitle || lesson.description || 'Mavzu kiritilmagan'}</p>
            <div className="flex flex-wrap gap-3 mt-1.5 text-[10px] text-slate-500">
              <span className="flex items-center gap-1"><CalendarDays size={11} /> {formatLessonDate(lesson.date)}</span>
              <span className="flex items-center gap-1"><Clock size={11} /> {formatLessonTime(lesson)}</span>
              <span>{tDone}/{lessonTopics.length} mavzu</span>
            </div>
          </div>
          {!locked && <ArrowRight size={16} className="text-slate-600" />}
        </div>
      </div>
    )
    return locked
      ? <div key={lesson.id}>{card}</div>
      : <Link key={lesson.id} to={`/student/lessons/${lesson.id}`} className="block">{card}</Link>
  }

  const sections = [
    { key: 'active', title: 'Aktiv darslar', hint: 'Hozir davom etayotgan darslar', items: active },
    { key: 'upcoming', title: 'Kelgusi darslar', hint: 'Rejalashtirilgan darslar', items: upcoming },
    { key: 'past', title: 'O‘tgan darslar', hint: 'Yakunlangan darslar', items: past },
  ]

  return (
    <div>
      <Link to="/student/courses" className="text-xs text-slate-500 hover:text-flame">← Kurslarga qaytish</Link>
      <div className="mt-4 relative overflow-hidden rounded-3xl glass neon-border p-6 md:p-9 mb-6">
        <div className="absolute -right-10 -top-20 text-[200px] opacity-10">{course.cover}</div>
        <div className="relative">
          <div className="flex flex-wrap items-center gap-2">
            <span className="badge badge-orange">{course.category}</span>
            {active.length > 0 && <span className="badge badge-green"><span className="pulse-dot w-1.5 h-1.5 rounded-full bg-emerald-400" /> {active.length} aktiv dars</span>}
          </div>
          <h1 className="font-display text-3xl md:text-4xl font-bold mt-4">{course.title}</h1>
          <p className="text-slate-400 mt-3 max-w-2xl leading-7">{course.description}</p>
          <div className="flex flex-wrap gap-3 mt-6 text-xs">
            <span className="badge badge-purple"><Clock size={12} /> {course.duration || 'Vaqt belgilanmagan'}</span>
            <span className="badge badge-cyan"><BookOpen size={12} /> {course.lessonsCount || ls.length} dars</span>
            <span className="badge"><CalendarDays size={12} /> {course.monthlyPlan.length} oylik reja</span>
            <span className="badge badge-cyan"><GraduationCap size={12} /> {topicsCount} mavzu</span>
            <span className="badge badge-green"><CheckCircle2 size={12} /> {done} yakunlandi</span>
          </div>
          <div className="flex flex-wrap items-center gap-3 mt-5 text-xs text-slate-400">
            <Avatar name={teacher?.name ?? 'Ustoz'} size="sm" color="#22d3ee" />
            <span>{teacher?.name ?? 'Ustoz'}</span>
            <span className="text-slate-600">·</span>
            <span>{groupsForCourse.map((g) => g.name).join(', ') || 'Guruh biriktirilmagan'}</span>
          </div>
          <div className="max-w-md mt-6">
            <div className="flex justify-between text-xs mb-2"><span className="text-slate-400">Kurs progressi</span><span className="text-flame font-bold">{progress}%</span></div>
            <ProgressBar value={progress} />
          </div>
        </div>
      </div>

      <div className="grid xl:grid-cols-3 gap-5">
        <div className="xl:col-span-2 space-y-5">
          {sections.map((section) => (
            <GlassCard key={section.key} className={cx('p-5 md:p-6', section.key === 'active' && section.items.length > 0 && 'border-flame/35')} hover={section.key === 'active' && section.items.length > 0}>
              <SectionTitle title={section.title} hint={`${section.hint} · ${section.items.length} ta`} />
              <div className="space-y-3">
                {section.items.map(renderLesson)}
                {section.items.length === 0 && <p className="text-xs text-slate-600 text-center py-5">{section.key === 'active' ? 'Hozir aktiv dars yo‘q.' : 'Darslar topilmadi.'}</p>}
              </div>
            </GlassCard>
          ))}
        </div>

        <div className="space-y-5">
          <GlassCard className="p-5 md:p-6">
            <SectionTitle title="Monthly lesson plan" hint="Admin tasdiqlagan oylik reja" />
            {course.monthlyPlan.length === 0 ? (
              <p className="text-xs text-slate-500">Oylik reja hali kiritilmagan.</p>
            ) : (
              <div className="space-y-3">
                {course.monthlyPlan.map((item) => (
                  <div key={item.id} className="rounded-xl border border-white/8 bg-white/[.02] p-3.5">
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-xs font-semibold leading-5">{item.title || 'Oylik reja'}</p>
                      <span className="badge badge-purple shrink-0">{item.month}</span>
                    </div>
                    <div className="flex flex-wrap gap-1.5 mt-2">
                      {item.lessons.map((lessonTitle, index) => <span key={`${item.id}-${index}`} className="badge">{lessonTitle}</span>)}
                      {item.lessons.length === 0 && <span className="text-[10px] text-slate-600">Darslar kiritilmagan</span>}
                    </div>
                    {item.note && <p className="text-[10px] text-slate-500 mt-2">{item.note}</p>}
                  </div>
                ))}
              </div>
            )}
          </GlassCard>

          <GlassCard className="p-5 md:p-6">
            <SectionTitle title="Information" hint="O‘qituvchi ma’lumoti" />
            <p className="text-xs text-slate-400 leading-7">{course.teacherInfo || 'Qo‘shimcha ma’lumot hali kiritilmagan.'}</p>
            <div className="flex flex-wrap gap-2 mt-4">
              <span className="badge"><ListChecks size={11} /> {ls.length} dars jadvalda</span>
              <span className="badge badge-cyan"><CalendarDays size={11} /> {upcoming.length} kelgusi</span>
              <span className="badge badge-green"><CheckCircle2 size={11} /> {past.length} o‘tgan</span>
            </div>
          </GlassCard>
        </div>
      </div>
    </div>
  )
}

/* ---------------- LESSONS ---------------- */
export function LessonsPage() {
  const { lessons, courses, groups, currentUser } = useStore()
  const [filter, setFilter] = useState<'all' | 'active' | 'upcoming' | 'past'>('all')
  const myCourses = currentUser ? studentCourses(courses, currentUser, groups) : []
  const myCourseIds = myCourses.map((c) => c.id)
  const visible = sortLessons(lessons.filter((l) => myCourseIds.includes(l.courseId)))
    .filter((l) => filter === 'all' || lessonStatus(l) === filter)
  const tabs = [
    { id: 'all', label: 'Barchasi' },
    { id: 'active', label: 'Aktiv darslar' },
    { id: 'upcoming', label: 'Kelgusi' },
    { id: 'past', label: 'O‘tgan' },
  ]

  return (
    <div>
      <PageHeader eyebrow="Study plan" title="Darslar" subtitle="Guruhingizga biriktirilgan kurslarning dars jadvali." />
      <div className="mb-5"><Tabs tabs={tabs} active={filter} onChange={(id) => setFilter(id as typeof filter)} /></div>
      <div className="space-y-3">
        {visible.map((l) => {
          const course = myCourses.find((c) => c.id === l.courseId)
          const completed = currentUser?.completedLessons.includes(l.id)
          const status = lessonStatus(l)
          const card = (
            <GlassCard className={cx('p-4 md:p-5 flex flex-wrap items-center gap-4', status === 'active' && 'border-flame/45')}>
              <div className={cx('w-11 h-11 rounded-xl flex items-center justify-center', status === 'active' ? 'bg-flame/20 text-flame' : completed ? 'bg-emerald-500/15 text-emerald-400' : l.locked ? 'bg-white/5 text-slate-600' : 'bg-flame/15 text-flame')}>
                {status === 'active' ? <Clock size={20} /> : l.locked ? <Lock size={18} /> : completed ? <CheckCircle2 size={20} /> : <ListChecks size={20} />}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="font-display font-semibold text-sm">{l.title}</p>
                  <span className={cx('badge', statusBadgeClass[status])}>{statusLabels[status]}</span>
                  {completed && <span className="badge badge-green">Yakunlandi</span>}
                </div>
                <p className="text-[11px] text-slate-500 mt-1">{l.topicTitle || l.description || 'Mavzu kiritilmagan'}</p>
                <div className="flex flex-wrap gap-3 mt-1.5 text-[10px] text-slate-500">
                  <span className="flex items-center gap-1 text-cyber"><BookOpen size={11} /> {course?.title ?? 'Kurs'}</span>
                  <span className="flex items-center gap-1"><CalendarDays size={11} /> {formatLessonDate(l.date)}</span>
                  <span className="flex items-center gap-1"><Clock size={11} /> {formatLessonTime(l)}</span>
                </div>
              </div>
              <span className="badge">#{l.order}</span>
              {!l.locked && <ArrowRight size={16} className="text-slate-600" />}
            </GlassCard>
          )
          return l.locked
            ? <div key={l.id}>{card}</div>
            : <Link key={l.id} to={`/student/lessons/${l.id}`} className="block">{card}</Link>
        })}
        {visible.length === 0 && <EmptyState icon="📚" title="Dars topilmadi" hint="Bu holatda darslar yo‘q yoki kurs biriktirilmagan." />}
      </div>
    </div>
  )
}

/* ---------------- LESSON DETAILS ---------------- */
export function LessonDetails() {
  const { id } = useParams()
  const { lessons, courses, topics, groups, currentUser } = useStore()
  const lesson = lessons.find((l) => l.id === id)
  if (!lesson) return <EmptyState icon="🛰️" title="Dars topilmadi" />
  const course = courses.find((c) => c.id === lesson.courseId)
  if (!course || !currentUser || !isCourseForStudent(course, currentUser, groups)) {
    return <EmptyState icon="🔒" title="Ruxsat yo‘q" hint="Bu dars sizning guruhingizga biriktirilmagan." />
  }
  const ls = topics.filter((t) => t.lessonId === lesson.id)
  const done = ls.filter((t) => currentUser.completedTopics.includes(t.id)).length
  const status = lessonStatus(lesson)

  return (
    <div>
      <Link to={`/student/courses/${course.id}`} className="text-xs text-slate-500 hover:text-flame">← {course.title}</Link>
      <div className="mt-4 mb-6">
        <p className="text-[11px] uppercase tracking-[.2em] text-cyber mb-2">{course.title} · Dars #{lesson.order}</p>
        <h1 className="font-display text-3xl md:text-4xl font-bold">{lesson.title}</h1>
        <p className="text-slate-400 mt-3">{lesson.topicTitle || lesson.description}</p>
        <div className="flex flex-wrap gap-2 mt-4">
          <span className={cx('badge', statusBadgeClass[status])}>{statusLabels[status]}</span>
          <span className="badge"><CalendarDays size={11} /> {formatLessonDate(lesson.date)}</span>
          <span className="badge badge-cyan"><Clock size={11} /> {formatLessonTime(lesson)}</span>
        </div>
        <div className="max-w-md mt-5">
          <div className="flex justify-between text-xs mb-2"><span className="text-slate-500">Mavzu progressi</span><span className="text-flame font-bold">{done}/{ls.length}</span></div>
          <ProgressBar value={pct(done, ls.length)} />
        </div>
      </div>
      <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4">
        {ls.map((t) => {
          const completed = currentUser.completedTopics.includes(t.id)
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
  const { topics, courses, groups, currentUser } = useStore()
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('all')
  const myCourses = currentUser ? studentCourses(courses, currentUser, groups) : []
  const myCourseIds = myCourses.map((c) => c.id)
  const categories = ['all', ...Array.from(new Set(myCourses.map((c) => c.category)))]
  const visible = topics.filter((t) => {
    const course = myCourses.find((c) => c.id === t.courseId)
    return myCourseIds.includes(t.courseId) &&
      (category === 'all' || course?.category === category) &&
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
          const course = myCourses.find((c) => c.id === t.courseId)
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

/* ---------------- HOMEWORK ---------------- */
export function StudentHomework() {
  const { currentUser, users, homework, homeworkSubmissions, submitHomework } = useStore()
  const [solving, setSolving] = useState<string | null>(null)
  const [answers, setAnswers] = useState<Record<string, string>>({})
  const [error, setError] = useState('')
  const [viewing, setViewing] = useState<string | null>(null)
  const [justSubmitted, setJustSubmitted] = useState('')

  if (!currentUser) return null

  const mySubs = homeworkSubmissions.filter((s) => s.studentId === currentUser.id)
  const solvingSub = mySubs.find((s) => s.id === solving)
  const solvingHw = solvingSub ? homework.find((h) => h.id === solvingSub.homeworkId) : null
  const viewingSub = mySubs.find((s) => s.id === viewing)
  const viewingHw = viewingSub ? homework.find((h) => h.id === viewingSub.homeworkId) : null
  const teacherOf = (h: Homework) => users.find((u) => u.id === h.teacherId)

  const openSolve = (sub: HomeworkSubmission) => {
    setAnswers({ ...sub.answers })
    setError('')
    setSolving(sub.id)
  }

  const submit = () => {
    if (!solvingSub || !solvingHw) return
    const missing = solvingHw.questions.filter((q) => !answers[q.id])
    if (missing.length) { setError(`Barcha savollarga javob bering · ${missing.length} ta qoldi`); return }
    if (submitHomework(solvingSub.id, answers)) {
      setJustSubmitted(`«${solvingHw.title}» ustozga yuborildi`)
      setSolving(null)
      window.setTimeout(() => setJustSubmitted(''), 4500)
    }
  }

  const statusBadge = (s: HomeworkSubmission) => {
    if (s.status === 'done') return <span className="badge badge-green"><Check size={11} /> Qabul qilindi</span>
    if (s.status === 'not_done') return <span className="badge badge-red"><X size={11} /> Qilinmadi</span>
    if (s.status === 'submitted') return <span className="badge badge-purple">Ustozga yuborildi</span>
    return <span className="badge badge-orange">Bajarish kerak</span>
  }

  const columns: Column<HomeworkSubmission>[] = [
    { key: 'hw', label: 'Uyga vazifa', render: (s) => {
      const h = homework.find((x) => x.id === s.homeworkId)
      return <div><p className="text-xs font-semibold">{h?.title ?? '—'}</p><p className="text-[10px] text-slate-600 truncate max-w-[240px]">{h?.description}</p></div>
    } },
    { key: 'teacher', label: 'O‘qituvchi', render: (s) => {
      const h = homework.find((x) => x.id === s.homeworkId)
      return <span className="text-xs text-slate-400">{h ? teacherOf(h)?.name ?? '—' : '—'}</span>
    } },
    { key: 'due', label: 'Muddat', render: (s) => {
      const h = homework.find((x) => x.id === s.homeworkId)
      return <span className="text-[11px] text-slate-500">{h ? formatDate(h.dueDate) : '—'}</span>
    } },
    { key: 'result', label: 'Natija', render: (s) => s.status === 'assigned'
      ? <span className="text-xs text-slate-600">—</span>
      : <span className="text-xs font-bold text-nebula">{s.correct}/{s.total} · {s.percent}%</span> },
    { key: 'points', label: 'Ball', render: (s) => <span className={cx('text-xs font-bold', s.points != null ? 'text-flame' : 'text-slate-600')}>{s.points != null ? s.points : '—'}</span> },
    { key: 'status', label: 'Holat', render: (s) => statusBadge(s) },
    { key: 'action', label: '', render: (s) => s.status === 'assigned'
      ? <button className="btn btn-primary !py-1.5 !px-3" onClick={() => openSolve(s)}>Bajarish</button>
      : <button className="btn btn-ghost !py-1.5 !px-3" onClick={() => setViewing(s.id)}>Ko‘rish</button> },
  ]

  if (solvingSub && solvingHw) {
    return (
      <div>
        <button className="flex items-center gap-2 text-xs text-slate-500 hover:text-flame mb-5" onClick={() => { setSolving(null); setError('') }}><ArrowLeft size={14} /> Vazifalarga qaytish</button>
        <PageHeader eyebrow="Homework" title={solvingHw.title} subtitle={solvingHw.description || 'Savollarga javob bering va ustozga yuboring.'} />
        <div className="max-w-3xl space-y-4">
          {solvingHw.questions.map((q, qi) => (
            <GlassCard key={q.id} className="p-5 md:p-6">
              <div className="flex items-start gap-3 mb-4">
                <span className="badge badge-cyan shrink-0">{qi + 1}</span>
                <p className="font-display font-semibold text-sm md:text-base">{q.question}</p>
              </div>
              <div className="grid sm:grid-cols-2 gap-2">
                {q.options.map((opt) => (
                  <label key={opt} className={cx('flex items-center gap-3 rounded-xl border px-4 py-3 cursor-pointer transition-all text-sm',
                    answers[q.id] === opt ? 'border-flame/50 bg-flame/10 text-starlight' : 'border-white/8 bg-white/[.02] text-slate-400 hover:border-white/20')}>
                    <input type="radio" name={q.id} className="accent-flame" checked={answers[q.id] === opt} onChange={() => { setAnswers((a) => ({ ...a, [q.id]: opt })); setError('') }} />
                    {opt}
                  </label>
                ))}
              </div>
            </GlassCard>
          ))}
          {error && <p className="text-xs text-rose-400 px-1">{error}</p>}
          <div className="flex flex-wrap items-center gap-3">
            <button className="btn btn-primary" onClick={submit}><Send size={15} /> Ustozga yuborish</button>
            <span className="text-[11px] text-slate-600">Yuborgach ustoz natijani ko‘rib, ball qo‘yadi.</span>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div>
      <PageHeader eyebrow="Homework" title="Uyga vazifalar" subtitle="Ustoz bergan vazifalarni bajaring, natija va ballni kuzating." />
      {justSubmitted && <div className="mb-5 flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-300"><CheckCircle2 size={16} /> {justSubmitted}</div>}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard label="Jami vazifa" value={mySubs.length} icon={BookOpen} tone="orange" />
        <StatCard label="Bajarish kerak" value={mySubs.filter((s) => s.status === 'assigned').length} icon={ClipboardCheck} tone="cyan" />
        <StatCard label="Yuborildi" value={mySubs.filter((s) => s.status === 'submitted').length} icon={Send} tone="purple" />
        <StatCard label="O‘rtacha ball" value={mySubs.filter((s) => s.points != null).length ? Math.round(mySubs.filter((s) => s.points != null).reduce((a, s) => a + (s.points ?? 0), 0) / mySubs.filter((s) => s.points != null).length) : '—'} icon={Award} tone="green" />
      </div>
      <DataTable rows={mySubs} columns={columns} pageSize={10} empty="Sizga uyga vazifa belgilanmagan" />

      <Modal open={viewingSub != null} onClose={() => setViewing(null)} title={viewingHw?.title ?? 'Natija'}
        subtitle={viewingSub ? `${viewingSub.correct}/${viewingSub.total} to‘g‘ri · ${viewingSub.percent}% · ${viewingSub.points ?? '—'} ball` : ''}>
        {viewingSub && viewingHw && (
          <div className="space-y-5">
            <div>{statusBadge(viewingSub)}</div>
            <div className="space-y-3">
              {viewingHw.questions.map((q, qi) => {
                const given = viewingSub.answers[q.id] ?? '—'
                const ok = given === q.answer
                return (
                  <div key={q.id} className="rounded-xl border border-white/8 bg-white/[.02] p-4">
                    <div className="flex items-start gap-2">
                      <span className="badge badge-cyan shrink-0">{qi + 1}</span>
                      <p className="text-xs font-semibold flex-1">{q.question}</p>
                      <span className={cx('shrink-0', ok ? 'text-emerald-400' : 'text-rose-400')}>{ok ? <Check size={15} /> : <X size={15} />}</span>
                    </div>
                    <div className="grid grid-cols-2 gap-2 mt-3 text-[11px]">
                      <p className="text-slate-500">Sizning javobingiz: <span className={ok ? 'text-emerald-300' : 'text-rose-300'}>{given}</span></p>
                      <p className="text-slate-500">To‘g‘ri javob: <span className="text-slate-300">{q.answer}</span></p>
                    </div>
                  </div>
                )
              })}
            </div>
            {viewingSub.feedback && <div className="rounded-xl border border-nebula/25 bg-nebula/[.07] p-4"><p className="text-[10px] uppercase tracking-widest text-nebula font-bold mb-1">Ustoz izohi</p><p className="text-xs text-slate-300">{viewingSub.feedback}</p></div>}
            <p className="text-[11px] text-slate-600">Baholangan: {viewingSub.gradedAt ? formatDate(viewingSub.gradedAt) : 'hali baholanmadi'}</p>
          </div>
        )}
      </Modal>
    </div>
  )
}

/* ---------------- STUDENT SCHEDULE ---------------- */
export function StudentSchedule() {
  const { schedule, groups, users, currentUser } = useStore()
  if (!currentUser) return null
  const group = groups.find((g) => g.name === currentUser.group)
  const mySlots = schedule
    .filter((s) => s.groupId === group?.id)
    .sort((a, b) => WEEKDAYS.indexOf(a.day) - WEEKDAYS.indexOf(b.day) || a.startTime.localeCompare(b.startTime))
  const teacherName = (id: string) => users.find((u) => u.id === id)?.name ?? '—'
  const hours = mySlots.reduce((sum, s) => sum + Math.max(0, (Number(s.endTime.slice(0, 2)) * 60 + Number(s.endTime.slice(3)) - Number(s.startTime.slice(0, 2)) * 60 - Number(s.startTime.slice(3))) / 60), 0)

  return (
    <div>
      <PageHeader eyebrow="Schedule" title="Dars jadvali" subtitle={`Faqat ${group?.name ?? 'sizning guruhingiz'} uchun tuzilgan haftalik dars jadvali.`} />
      {!group && <div className="mb-5 rounded-xl border border-amber-500/25 bg-amber-500/10 px-4 py-3 text-xs text-amber-300">Siz hali guruhga joylashtirilmaganingiz. Admin guruh tayinlagach jadval paydo bo‘ladi.</div>}
      <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-6">
        <StatCard label="Guruh" value={group?.name ?? '—'} icon={Users} tone="orange" />
        <StatCard label="Haftalik dars" value={mySlots.length} icon={ClipboardList} tone="purple" />
        <StatCard label="Soat" value={hours.toFixed(1)} icon={Clock} tone="cyan" />
        <StatCard label="Ustozlar" value={new Set(mySlots.map((s) => s.teacherId)).size} icon={Award} tone="green" />
      </div>
      <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-4">
        {WEEKDAYS.map((day) => {
          const lessons = mySlots.filter((s) => s.day === day)
          return (
            <GlassCard key={day} className={cx('p-4', lessons.length === 0 && 'opacity-60')}>
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-display font-bold text-sm">{day}</h3>
                <span className="badge badge-cyan">{lessons.length}</span>
              </div>
              <div className="space-y-2">
                {lessons.map((s) => (
                  <div key={s.id} className="rounded-xl border border-flame/20 bg-flame/[.05] p-3">
                    <p className="text-xs font-bold">{s.subject}</p>
                    <p className="text-[11px] text-flame mt-1 flex items-center gap-1"><Clock size={11} /> {s.startTime} – {s.endTime}</p>
                    <p className="text-[10px] text-slate-500 mt-2">{teacherName(s.teacherId)} · {s.room || 'Xona yo‘q'}</p>
                    {s.note && <p className="text-[10px] text-slate-600 mt-1">{s.note}</p>}
                  </div>
                ))}
                {lessons.length === 0 && <p className="text-[11px] text-slate-600 py-4 text-center">Bu kuni dars yo‘q</p>}
              </div>
            </GlassCard>
          )
        })}
      </div>
    </div>
  )
}

/* ---------------- STUDENT EXAMS ---------------- */
const examClock = (seconds: number) => `${String(Math.floor(Math.max(0, seconds) / 60)).padStart(2, '0')}:${String(Math.max(0, seconds) % 60).padStart(2, '0')}`

export function StudentExams() {
  const { exams, examSubmissions, groups, users, currentUser, submitExam } = useStore()
  if (!currentUser) return null
  const group = groups.find((g) => g.name === currentUser.group)
  const availableExams = exams.filter((e) => e.active && e.groupId === group?.id)
  const mySubs = examSubmissions.filter((s) => s.studentId === currentUser.id && availableExams.some((e) => e.id === s.examId))
  const teacherName = (id: string) => users.find((u) => u.id === id)?.name ?? '—'

  const [activeExam, setActiveExam] = useState<Exam | null>(null)
  const [answers, setAnswers] = useState<Record<string, string | string[]>>({})
  const answersRef = useRef<Record<string, string | string[]>>({})
  const [startedAt, setStartedAt] = useState('')
  const [deadline, setDeadline] = useState(0)
  const [now, setNow] = useState(Date.now())
  const [result, setResult] = useState<ExamSubmission | null>(null)
  const [viewing, setViewing] = useState<ExamSubmission | null>(null)
  const submittingRef = useRef(false)

  const setAnswer = (questionId: string, value: string | string[]) => {
    setAnswers((prev) => {
      const next = { ...prev, [questionId]: value }
      answersRef.current = next
      return next
    })
  }
  const finish = (finalAnswers: Record<string, string | string[]>) => {
    if (!activeExam || submittingRef.current) return
    submittingRef.current = true
    const submitted = submitExam(activeExam.id, currentUser.id, finalAnswers, startedAt)
    submittingRef.current = false
    setResult(submitted)
    setActiveExam(null)
  }
  const start = (exam: Exam) => {
    if (mySubs.some((s) => s.examId === exam.id)) return
    submittingRef.current = false
    setAnswers({}); answersRef.current = {}
    setStartedAt(new Date().toISOString())
    setDeadline(Date.now() + exam.durationMinutes * 60000)
    setNow(Date.now())
    setResult(null)
    setActiveExam(exam)
  }

  useEffect(() => {
    if (!activeExam || result) return
    const id = window.setInterval(() => setNow(Date.now()), 1000)
    return () => window.clearInterval(id)
  }, [activeExam?.id, result])

  useEffect(() => {
    if (activeExam && !result && deadline > 0 && now >= deadline) finish(answersRef.current)
  }, [now, deadline, activeExam?.id, result])

  if (result) {
    return (
      <div>
        <button className="flex items-center gap-2 text-xs text-slate-500 hover:text-flame mb-5" onClick={() => setResult(null)}><ArrowLeft size={14} /> Imtihonlar ro‘yxatiga qaytish</button>
        <PageHeader eyebrow="Exam result" title="Imtihon yakunlandi" subtitle={`${availableExams.find((e) => e.id === result.examId)?.title ?? 'Imtihon'} bo‘yicha natijangiz avtomatik hisoblandi.`} />
        <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-6">
          <StatCard label="To‘g‘ri" value={result.correct} icon={CheckCircle2} tone="green" />
          <StatCard label="Noto‘g‘ri" value={result.total - result.correct} icon={X} tone="orange" />
          <StatCard label="Foiz" value={`${result.percent}%`} icon={Award} tone="purple" />
          <StatCard label="Umumiy ball" value={result.score} icon={ClipboardCheck} tone="cyan" />
        </div>
        <GlassCard className="p-6 max-w-3xl">
          <p className="font-display font-semibold text-lg">Natija: <span className="text-flame">{result.percent}%</span></p>
          <p className="text-xs text-slate-400 mt-2">{result.correct} ta to‘g‘ri, {result.total - result.correct} ta noto‘g‘ri javob · jami {result.total} savol</p>
          <ProgressBar value={result.percent} className="mt-4" />
          <button className="btn btn-primary mt-6" onClick={() => setResult(null)}>Imtihonlarga qaytish</button>
        </GlassCard>
      </div>
    )
  }

  if (activeExam) {
    const remaining = Math.ceil((deadline - now) / 1000)
    return (
      <div>
        <button className="flex items-center gap-2 text-xs text-slate-500 hover:text-flame mb-5" onClick={() => setActiveExam(null)}><ArrowLeft size={14} /> Imtihonlarga qaytish</button>
        <PageHeader eyebrow="Exam in progress" title={activeExam.title} subtitle={activeExam.description || 'Savollarga javob bering va vaqt tugaguncha yakunlang.'}
          actions={<span className={cx('badge !px-4 !py-2 text-sm', remaining <= 60 ? 'badge-red' : 'badge-orange')}><Clock size={14} className="mr-1" /> {examClock(remaining)}</span>} />
        <p className="text-[11px] text-slate-600 mb-5">Jami {activeExam.questions.length} savol · {activeExam.durationMinutes} daqiqa · Vaqt tugaganda javoblar avtomatik yuboriladi.</p>
        <div className="max-w-3xl space-y-4">
          {activeExam.questions.map((q, qi) => (
            <GlassCard key={q.id} className="p-5">
              <div className="flex items-start gap-3 mb-4">
                <span className="badge badge-cyan shrink-0">{qi + 1}</span>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold">{q.question}</p>
                  <p className="text-[10px] text-slate-600 mt-1">{q.kind === 'multi' ? 'Bir nechta javob tanlang' : q.kind === 'tf' ? 'To‘g‘ri yoki noto‘g‘ri' : 'Bitta javob tanlang'}</p>
                </div>
              </div>
              <div className="grid sm:grid-cols-2 gap-2">
                {q.options.filter(Boolean).map((opt) => {
                  const multi = Array.isArray(answers[q.id]) ? answers[q.id] as string[] : []
                  const checked = q.kind === 'multi' ? multi.includes(opt) : answers[q.id] === opt
                  return (
                    <label key={opt} className={cx('flex items-center gap-3 rounded-xl border px-4 py-3 cursor-pointer transition-all text-sm',
                      checked ? 'border-flame/50 bg-flame/10 text-starlight' : 'border-white/8 bg-white/[.02] text-slate-400 hover:border-white/20')}>
                      <input type={q.kind === 'multi' ? 'checkbox' : 'radio'} name={q.id} className="accent-flame"
                        checked={checked}
                        onChange={() => {
                          if (q.kind === 'multi') setAnswer(q.id, checked ? multi.filter((x) => x !== opt) : [...multi, opt])
                          else setAnswer(q.id, opt)
                        }} />
                      {opt}
                    </label>
                  )
                })}
              </div>
            </GlassCard>
          ))}
          <button className="btn btn-primary" onClick={() => finish(answersRef.current)}><Send size={15} /> Javoblarni yuborish</button>
        </div>
      </div>
    )
  }

  const columns: Column<Exam>[] = [
    { key: 'title', label: 'Imtihon', render: (e) => <div><p className="text-xs font-semibold">{e.title}</p><p className="text-[10px] text-slate-600 truncate max-w-[240px]">{e.description}</p></div> },
    { key: 'teacher', label: 'Ustoz', render: (e) => <span className="text-xs text-slate-400">{teacherName(e.teacherId)}</span> },
    { key: 'questions', label: 'Savollar', render: (e) => <span className="badge badge-purple">{e.questions.length}</span> },
    { key: 'time', label: 'Vaqt', render: (e) => <span className="text-xs text-slate-300">{e.durationMinutes} daqiqa</span> },
    { key: 'status', label: 'Holat', render: (e) => {
      const sub = mySubs.find((s) => s.examId === e.id)
      return sub
        ? <span className="badge badge-green">{sub.percent}% · {sub.score} ball</span>
        : <span className="badge badge-orange">Topshirilmagan</span>
    } },
    { key: 'action', label: '', render: (e) => {
      const sub = mySubs.find((s) => s.examId === e.id)
      return sub
        ? <button className="btn btn-ghost !py-1.5 !px-3" onClick={() => setViewing(sub)}>Natija</button>
        : <button className="btn btn-primary !py-1.5 !px-3" onClick={() => start(e)}><PlayCircle size={14} /> Boshlash</button>
    } },
  ]

  const viewingExam = viewing ? availableExams.find((e) => e.id === viewing.examId) : null

  return (
    <div>
      <PageHeader eyebrow="Assessment" title="Imtihonlar" subtitle={`Faqat ${group?.name ?? 'guruhingiz'} uchun berilgan testlar. Vaqt tugagach natija avtomatik hisoblanadi.`} />
      <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-6">
        <StatCard label="Imtihonlar" value={availableExams.length} icon={ClipboardList} tone="orange" />
        <StatCard label="Topshirilgan" value={mySubs.length} icon={CheckCircle2} tone="green" />
        <StatCard label="Kutilayotgan" value={availableExams.length - mySubs.length} icon={Clock} tone="cyan" />
        <StatCard label="O‘rtacha ball" value={mySubs.length ? Math.round(mySubs.reduce((a, s) => a + s.score, 0) / mySubs.length) : '—'} icon={Award} tone="purple" />
      </div>
      <DataTable rows={availableExams} columns={columns} pageSize={10} empty="Sizning guruhingizga imtihon berilmagan" />

      <Modal open={viewing !== null} onClose={() => setViewing(null)} title={viewingExam?.title ?? 'Natija'}
        subtitle={viewing ? `${viewing.correct}/${viewing.total} to‘g‘ri · ${viewing.percent}% · ${viewing.score} ball` : ''}>
        {viewing && (
          <div className="grid grid-cols-2 gap-3 text-center">
            <div className="rounded-xl border border-emerald-500/25 bg-emerald-500/[.06] p-4"><p className="text-[10px] text-slate-500">To‘g‘ri</p><p className="font-display text-xl font-bold text-emerald-300">{viewing.correct}</p></div>
            <div className="rounded-xl border border-rose-500/25 bg-rose-500/[.06] p-4"><p className="text-[10px] text-slate-500">Noto‘g‘ri</p><p className="font-display text-xl font-bold text-rose-300">{viewing.total - viewing.correct}</p></div>
            <div className="rounded-xl border border-white/8 p-4"><p className="text-[10px] text-slate-500">Foiz</p><p className="font-display text-xl font-bold text-nebula">{viewing.percent}%</p></div>
            <div className="rounded-xl border border-white/8 p-4"><p className="text-[10px] text-slate-500">Ball</p><p className="font-display text-xl font-bold text-flame">{viewing.score}</p></div>
            <p className="col-span-2 text-[11px] text-slate-600 mt-2">Topshirilgan: {new Date(viewing.submittedAt).toLocaleString('uz-UZ')}</p>
          </div>
        )}
      </Modal>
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
