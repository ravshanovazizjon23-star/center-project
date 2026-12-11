import {
  BarChart3, BookOpen, CalendarDays, CheckCircle2, Clock, FileText, GraduationCap,
  MessageSquareText, Star, TrendingUp, XCircle,
} from 'lucide-react'
import { useEffect, useState } from 'react'
import { useStore } from '../../store/StoreContext'
import { Avatar, DataTable, EmptyState, GlassCard, PageHeader, SectionTitle, StatCard, type Column } from '../../components/ui'
import { ScoreBar } from '../../components/Rating'
import {
  attendanceLabels, attendanceStats, childOverview, groupRating, parentChildren, round1, studentPerformance,
} from '../../lib/feedback'
import { formatLessonDate, formatLessonTime, sortLessons, studentCourses } from '../../lib/courses'
import { formatDate } from '../../lib/utils'
import { type AttendanceStatus, type Homework, type TeacherFeedback, type User } from '../../types'

/* ---------------- SHARED PARENT CONTEXT ---------------- */
function useParentContext() {
  const store = useStore()
  const { currentUser, users, courses, groups } = store
  const children = parentChildren(currentUser, users)
  const storageKey = `mars_parent_child_${currentUser?.id ?? 'anon'}`
  const [childId, setChildId] = useState(() => localStorage.getItem(storageKey) || '')

  useEffect(() => {
    if (!children.length) return
    if (!children.some((c) => c.id === childId)) {
      setChildId(children[0].id)
      localStorage.setItem(storageKey, children[0].id)
    }
  }, [children, childId, storageKey])

  const child = children.find((c) => c.id === childId) ?? children[0] ?? null
  const select = (id: string) => { setChildId(id); localStorage.setItem(storageKey, id) }
  const overview = child ? childOverview(child, courses, groups) : { group: undefined, courses: [] }
  const myCourses = child ? studentCourses(courses, child, groups) : []
  const group = child ? groups.find((g) => g.name === child.group) : undefined

  return { ...store, children, child, select, overview, myCourses, group }
}

type ParentCtx = ReturnType<typeof useParentContext>

function ChildSwitcher({ ctx }: { ctx: ParentCtx }) {
  if (ctx.children.length <= 1) return null
  return (
    <div className="flex flex-wrap gap-2 mb-6">
      {ctx.children.map((c) => (
        <button key={c.id} onClick={() => ctx.select(c.id)}
          className={`flex items-center gap-2 px-3 py-2 rounded-xl border text-xs font-semibold transition-all ${ctx.child?.id === c.id ? 'bg-emerald-500/15 border-emerald-500/35 text-emerald-300' : 'bg-white/[.03] border-white/8 text-slate-400 hover:text-white'}`}>
          <Avatar name={c.name} size="sm" color={ctx.child?.id === c.id ? '#10b981' : '#64748b'} />
          <span>{c.name}</span>
        </button>
      ))}
    </div>
  )
}

function NoChild() {
  return <EmptyState icon="👨‍👩‍👧" title="Farzand bog‘lanmagan" hint="Administrator ota-ona akkauntiga farzandni bog‘lashi kerak." />
}

function childHomework(homework: Homework[], child: User, groupId?: string): Homework[] {
  return homework.filter((h) => h.active && (
    h.studentIds.includes(child.id) ||
    (h.targetType === 'student' && h.targetId === child.id) ||
    (h.targetType === 'group' && (h.targetId === groupId || h.targetId === child.group))
  ))
}

/* ---------------- 5.1 DASHBOARD ---------------- */
export function ParentDashboard() {
  const ctx = useParentContext()
  const { child, users, attendance, teacherFeedback, examSubmissions, homeworkSubmissions, homework, exams } = ctx
  if (!child) return <NoChild />

  const perf = studentPerformance(child.id, teacherFeedback)
  const att = attendanceStats(child.id, attendance)
  const latestTeacherFeedback = [...teacherFeedback].filter((f) => f.studentId === child.id).sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 3)
  const latestExams = examSubmissions.filter((s) => s.studentId === child.id).sort((a, b) => b.submittedAt.localeCompare(a.submittedAt)).slice(0, 3)
  const latestHw = homeworkSubmissions.filter((s) => s.studentId === child.id).sort((a, b) => (b.gradedAt ?? b.submittedAt ?? b.createdAt).localeCompare(a.gradedAt ?? a.submittedAt ?? a.createdAt)).slice(0, 3)
  const hwById = new Map(homework.map((h) => [h.id, h]))
  const examById = new Map(exams.map((e) => [e.id, e]))

  return (
    <div className="space-y-6">
      <div className="reveal rounded-3xl glass neon-border p-6 md:p-8 relative overflow-hidden">
        <div className="absolute -right-16 -top-16 w-72 h-72 rounded-full bg-emerald-500/10 blur-3xl" />
        <div className="relative flex flex-wrap items-center gap-5">
          <Avatar name={child.name} size="xl" color="#10b981" />
          <div className="min-w-0">
            <p className="text-[11px] uppercase tracking-[.22em] text-emerald-400 mb-2">Ota-ona kabineti</p>
            <h1 className="font-display text-2xl md:text-3xl font-bold">Farzand: <span className="text-emerald-400">{child.name}</span></h1>
            <p className="text-sm text-slate-400 mt-2">{child.group || 'Guruh belgilanmagan'} · {ctx.myCourses.length ? ctx.myCourses.map((c) => c.title).join(', ') : 'Kurs biriktirilmagan'}</p>
          </div>
        </div>
      </div>
      <ChildSwitcher ctx={ctx} />

      <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard label="Umumiy reyting" value={perf.overall ? perf.overall.toFixed(1) : '—'} icon={Star} tone="orange" hint={`${perf.count} ta o‘qituvchi bahosi`} />
        <StatCard label="Davomat" value={`${att.percent}%`} icon={CalendarDays} tone="green" hint={`${att.attended}/${att.total || 0} dars`} />
        <StatCard label="Kurslar" value={ctx.myCourses.length} icon={BookOpen} tone="purple" hint={child.group || 'Guruhsiz'} />
        <StatCard label="Oxirgi baholar" value={latestExams.length + latestHw.length} icon={TrendingUp} tone="cyan" hint="Imtihon + uy vazifa" />
      </div>

      <div className="grid xl:grid-cols-2 gap-5">
        <GlassCard className="p-5 md:p-6">
          <SectionTitle title="Oxirgi o‘qituvchi feedbacklari" hint="Farzandingiz haqida" />
          <div className="space-y-3">
            {latestTeacherFeedback.map((f) => {
              const teacher = users.find((u) => u.id === f.teacherId)
              return (
                <div key={f.id} className="rounded-xl border border-white/8 bg-white/[.02] p-4">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-semibold">{teacher?.name ?? 'O‘qituvchi'}</p>
                    <span className="badge badge-orange">{f.overallScore.toFixed(1)}/5</span>
                  </div>
                  <p className="text-[11px] text-slate-500 mt-1">{formatLessonDate(f.date)}</p>
                  <p className="text-xs text-slate-400 mt-2 line-clamp-2">{f.comment || f.strengths || 'Izoh yo‘q'}</p>
                </div>
              )
            })}
            {latestTeacherFeedback.length === 0 && <p className="text-sm text-slate-500">Hali feedback yo‘q.</p>}
          </div>
        </GlassCard>

        <GlassCard className="p-5 md:p-6">
          <SectionTitle title="Oxirgi baholar" hint="Imtihon va uy vazifalar" />
          <div className="space-y-2">
            {latestExams.map((s) => (
              <div key={s.id} className="flex items-center justify-between gap-3 rounded-xl border border-white/6 bg-white/[.02] px-4 py-3">
                <div>
                  <p className="text-xs font-semibold">{examById.get(s.examId)?.title ?? 'Imtihon natijasi'}</p>
                  <p className="text-[10px] text-slate-600">{formatDate(s.submittedAt)}</p>
                </div>
                <span className="badge badge-purple">{s.score}%</span>
              </div>
            ))}
            {latestHw.map((s) => {
              const hw = hwById.get(s.homeworkId)
              return (
                <div key={s.id} className="flex items-center justify-between gap-3 rounded-xl border border-white/6 bg-white/[.02] px-4 py-3">
                  <div>
                    <p className="text-xs font-semibold">{hw?.title ?? 'Uyga vazifa'}</p>
                    <p className="text-[10px] text-slate-600">{s.status === 'done' ? 'Bajarilgan' : s.status === 'not_done' ? 'Bajarilmagan' : s.status === 'submitted' ? 'Yuborilgan' : 'Berilgan'}</p>
                  </div>
                  <span className={`badge ${s.status === 'done' ? 'badge-green' : s.status === 'not_done' ? 'badge-red' : 'badge-cyan'}`}>{s.points != null ? `${s.points} ball` : `${s.percent || 0}%`}</span>
                </div>
              )
            })}
            {latestExams.length === 0 && latestHw.length === 0 && <p className="text-sm text-slate-500">Hali baholar yo‘q.</p>}
          </div>
        </GlassCard>
      </div>
    </div>
  )
}

/* ---------------- 5.2 SCHEDULE ---------------- */
export function ParentSchedule() {
  const ctx = useParentContext()
  const { child, courses, lessons, users, schedule, group, myCourses } = ctx
  if (!child) return <NoChild />

  const courseIds = new Set(myCourses.map((c) => c.id))
  const groupSchedule = schedule.filter((s) => group && s.groupId === group.id)
  const myLessons = sortLessons(lessons.filter((l) => courseIds.has(l.courseId)))
  const courseById = new Map(courses.map((c) => [c.id, c]))

  return (
    <div>
      <PageHeader eyebrow="Dars jadvali" title="Haftalik jadval" subtitle={`${child.name} uchun dars kunlari, vaqtlar va o‘qituvchi ma'lumotlari.`} />
      <ChildSwitcher ctx={ctx} />

      <div className="grid lg:grid-cols-2 gap-5 mb-6">
        <GlassCard className="p-5 md:p-6">
          <SectionTitle title="Haftalik dars jadvali" hint="Guruh bo‘yicha" />
          <div className="space-y-2">
            {groupSchedule.map((s) => {
              const teacher = users.find((u) => u.id === s.teacherId)
              return (
                <div key={s.id} className="flex items-center gap-3 rounded-xl border border-white/6 bg-white/[.02] px-4 py-3">
                  <div className="w-10 h-10 rounded-xl bg-emerald-500/12 border border-emerald-500/20 flex items-center justify-center text-emerald-400"><CalendarDays size={17} /></div>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-semibold">{s.day} · {s.subject}</p>
                    <p className="text-[11px] text-slate-500">{s.startTime} – {s.endTime} · {teacher?.name ?? 'O‘qituvchi'}</p>
                  </div>
                  <span className="badge badge-green">{s.room || 'Xona'}</span>
                </div>
              )
            })}
            {groupSchedule.length === 0 && <p className="text-sm text-slate-500">Jadval topilmadi.</p>}
          </div>
        </GlassCard>

        <GlassCard className="p-5 md:p-6">
          <SectionTitle title="Kurslar va o‘qituvchilar" />
          <div className="space-y-2">
            {myCourses.map((c) => {
              const teacher = users.find((u) => u.id === c.teacherId)
              return (
                <div key={c.id} className="flex items-center gap-3 rounded-xl border border-white/6 bg-white/[.02] px-4 py-3">
                  <span className="text-2xl">{c.cover}</span>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-semibold">{c.title}</p>
                    <p className="text-[11px] text-slate-500">{teacher?.name ?? 'O‘qituvchi'} · {c.duration || 'Davomiylik belgilanmagan'}</p>
                  </div>
                </div>
              )
            })}
            {myCourses.length === 0 && <p className="text-sm text-slate-500">Kurs biriktirilmagan.</p>}
          </div>
        </GlassCard>
      </div>

      <GlassCard className="p-5 md:p-6">
        <SectionTitle title="Darslar ro‘yxati" hint="Mavzu, sana va vaqt" />
        {myLessons.length === 0 ? <p className="text-sm text-slate-500">Darslar topilmadi.</p> : (
          <div className="space-y-2">
            {myLessons.map((l) => {
              const c = courseById.get(l.courseId)
              const teacher = users.find((u) => u.id === (l.teacherId || c?.teacherId))
              return (
                <div key={l.id} className="flex flex-wrap items-center gap-3 rounded-xl border border-white/6 bg-white/[.02] px-4 py-3">
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-semibold">{l.topicTitle || l.title}</p>
                    <p className="text-[11px] text-slate-500">{c?.title ?? 'Kurs'} · {teacher?.name ?? 'O‘qituvchi'}</p>
                  </div>
                  <span className="badge"><Clock size={11} /> {formatLessonDate(l.date)}</span>
                  <span className="badge badge-cyan">{formatLessonTime(l)}</span>
                </div>
              )
            })}
          </div>
        )}
      </GlassCard>
    </div>
  )
}

/* ---------------- 5.3 RATING ---------------- */
export function ParentRating() {
  const ctx = useParentContext()
  const { child, users, teacherFeedback } = ctx
  if (!child) return <NoChild />
  const perf = studentPerformance(child.id, teacherFeedback)
  const ranking = groupRating(child.id, users, teacherFeedback)
  const myRank = ranking.find((r) => r.id === child.id)
  const maxScore = 5

  return (
    <div>
      <PageHeader eyebrow="Reyting" title="Farzand reytingi" subtitle="O‘qituvchilar baholari asosida umumiy ko‘rsatkich va guruhdagi o‘rin. Boshqa o‘quvchilarning shaxsiy ma'lumotlari ko‘rsatilmaydi." />
      <ChildSwitcher ctx={ctx} />

      <div className="grid sm:grid-cols-3 gap-4 mb-6">
        <StatCard label="Umumiy reyting" value={perf.overall ? perf.overall.toFixed(1) : '—'} icon={Star} tone="orange" hint="1–5 shkalada" />
        <StatCard label="Guruhdagi o‘rin" value={myRank ? `#${myRank.rank}` : '—'} icon={TrendingUp} tone="green" hint={`${ranking.length} o‘quvchi ichida`} />
        <StatCard label="Baholar soni" value={perf.count} icon={MessageSquareText} tone="purple" hint="O‘qituvchi feedbacklari" />
      </div>

      <div className="grid xl:grid-cols-2 gap-5">
        <GlassCard className="p-5 md:p-6">
          <SectionTitle title="Ko‘rsatkichlar" hint="Farzandingizning kuchli tomonlari" />
          <div className="space-y-4">
            <ScoreBar label="Faollik" value={perf.activity} tone="orange" />
            <ScoreBar label="Ishtirok" value={perf.participation} tone="cyan" />
            <ScoreBar label="Savollarga javob" value={perf.answers} tone="purple" />
            <ScoreBar label="Uyga vazifa" value={perf.homework} tone="green" />
            <ScoreBar label="Darsga qatnashish" value={perf.attendanceScore} tone="orange" />
          </div>
        </GlassCard>

        <GlassCard className="p-5 md:p-6">
          <SectionTitle title="Guruhdagi taqqoslash" hint="Ismlar yashirilgan, faqat o‘rinlar ko‘rsatiladi" />
          <div className="space-y-3">
            {ranking.map((r) => {
              const isMine = r.id === child.id
              return (
                <div key={r.id} className={`rounded-xl border px-4 py-3 ${isMine ? 'border-emerald-500/35 bg-emerald-500/10' : 'border-white/6 bg-white/[.02]'}`}>
                  <div className="flex items-center justify-between gap-3 mb-2">
                    <div className="flex items-center gap-2">
                      <span className={`w-7 h-7 rounded-lg flex items-center justify-center text-[11px] font-bold ${isMine ? 'bg-emerald-500/20 text-emerald-300' : 'bg-white/5 text-slate-500'}`}>#{r.rank}</span>
                      <span className={`text-xs font-semibold ${isMine ? 'text-emerald-300' : 'text-slate-400'}`}>{isMine ? `${child.name} (farzandingiz)` : `O‘quvchi #${r.rank}`}</span>
                    </div>
                    <span className={`text-xs font-bold ${isMine ? 'text-emerald-300' : 'text-slate-300'}`}>{r.overall ? r.overall.toFixed(1) : '—'}/5</span>
                  </div>
                  <div className="h-1.5 rounded-full bg-white/8 overflow-hidden">
                    <div className={`h-full rounded-full ${isMine ? 'bg-emerald-400' : 'bg-slate-500'}`} style={{ width: `${((r.overall || 0) / maxScore) * 100}%` }} />
                  </div>
                </div>
              )
            })}
            {ranking.length === 0 && <p className="text-sm text-slate-500">Guruh reytingi uchun ma'lumot yetarli emas.</p>}
          </div>
        </GlassCard>
      </div>
    </div>
  )
}

/* ---------------- 5.4 ATTENDANCE ---------------- */
type AttendanceRow = { id: string; date: string; status: AttendanceStatus }

export function ParentAttendance() {
  const ctx = useParentContext()
  const { child, attendance } = ctx
  if (!child) return <NoChild />
  const stats = attendanceStats(child.id, attendance)
  const rows: AttendanceRow[] = stats.records.map((r) => ({ id: `${child.id}-${r.date}`, date: r.date, status: r.status }))
  const columns: Column<AttendanceRow>[] = [
    { key: 'date', label: 'Sana', render: (r) => <span className="text-xs text-slate-300">{formatLessonDate(r.date)}</span> },
    { key: 'status', label: 'Holat', render: (r) => (
      <span className={`badge ${r.status === 'present' ? 'badge-green' : r.status === 'late' ? 'badge-orange' : 'badge-red'}`}>
        {r.status === 'present' ? <CheckCircle2 size={11} /> : r.status === 'late' ? <Clock size={11} /> : <XCircle size={11} />}
        {attendanceLabels[r.status]}
      </span>
    ) },
  ]

  return (
    <div>
      <PageHeader eyebrow="Davomat" title="Davomat tarixi" subtitle={`${child.name}ning darslarga qatnashishi.`} />
      <ChildSwitcher ctx={ctx} />

      <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-6">
        <StatCard label="Umumiy davomat" value={`${stats.percent}%`} icon={CalendarDays} tone="green" hint={`${stats.attended}/${stats.total || 0} dars`} />
        <StatCard label="Qatnashgan" value={stats.present} icon={CheckCircle2} tone="cyan" />
        <StatCard label="Kechikkan" value={stats.late} icon={Clock} tone="orange" />
        <StatCard label="Qatnashmagan" value={stats.absent} icon={XCircle} tone="purple" />
      </div>

      {rows.length === 0
        ? <EmptyState icon="📅" title="Davomat ma'lumoti yo‘q" hint="Darslar o‘tgach davomat tarixi shu yerda ko‘rinadi." />
        : <DataTable rows={[...rows].sort((a, b) => b.date.localeCompare(a.date))} columns={columns} pageSize={12} />}
    </div>
  )
}

/* ---------------- 5.5 HOMEWORK ---------------- */
export function ParentHomework() {
  const ctx = useParentContext()
  const { child, homework, homeworkSubmissions, group } = ctx
  if (!child) return <NoChild />

  const relevant = childHomework(homework, child, group?.id)
  const subByHw = new Map(homeworkSubmissions.filter((s) => s.studentId === child.id).map((s) => [s.homeworkId, s]))

  return (
    <div>
      <PageHeader eyebrow="Uyga vazifa" title="Uyga vazifalar" subtitle={`${child.name} uchun berilgan vazifalar va ularning holati.`} />
      <ChildSwitcher ctx={ctx} />

      {relevant.length === 0 ? (
        <EmptyState icon="📚" title="Uyga vazifa topilmadi" hint="O‘qituvchi vazifa berganda shu yerda ko‘rinadi." />
      ) : (
        <div className="grid md:grid-cols-2 gap-4">
          {relevant.map((h) => {
            const sub = subByHw.get(h.id)
            const done = sub?.status === 'done' || sub?.status === 'submitted'
            return (
              <GlassCard key={h.id} className="p-5">
                <div className="flex items-start gap-3">
                  <div className="w-11 h-11 rounded-xl bg-emerald-500/12 border border-emerald-500/20 flex items-center justify-center text-emerald-400"><FileText size={18} /></div>
                  <div className="min-w-0 flex-1">
                    <p className="font-display font-semibold text-sm">{h.title}</p>
                    <p className="text-[11px] text-slate-500 mt-1 line-clamp-3">{h.description || 'Tavsif yo‘q'}</p>
                  </div>
                  <span className={`badge ${sub?.status === 'done' ? 'badge-green' : sub?.status === 'not_done' ? 'badge-red' : done ? 'badge-cyan' : 'badge-orange'}`}>
                    {sub ? (sub.status === 'done' ? 'Bajarilgan' : sub.status === 'not_done' ? 'Bajarilmagan' : sub.status === 'submitted' ? 'Yuborilgan' : 'Berilgan') : 'Bajarilmagan'}
                  </span>
                </div>
                <div className="flex flex-wrap gap-2 mt-3 text-[11px]">
                  <span className="badge"><CalendarDays size={11} /> Berilgan: {formatDate(h.createdAt)}</span>
                  <span className="badge badge-cyan">Muddat: {formatDate(h.dueDate)}</span>
                </div>
                <div className="flex items-center justify-between mt-4 pt-3 border-t border-white/8">
                  <span className="text-[11px] text-slate-500">{sub?.points != null ? `Baho: ${sub.points} ball` : sub?.percent ? `Natija: ${sub.percent}%` : 'Baho qo‘yilmagan'}</span>
                  <span className={`text-[11px] font-semibold ${done ? 'text-emerald-400' : 'text-amber-400'}`}>{done ? '✓ Topshirilgan' : 'Kutilmoqda'}</span>
                </div>
              </GlassCard>
            )
          })}
        </div>
      )}
    </div>
  )
}

/* ---------------- 5.6 TEACHER FEEDBACK ---------------- */
export function ParentTeacherFeedback() {
  const ctx = useParentContext()
  const { child, teacherFeedback, users, lessons } = ctx
  if (!child) return <NoChild />
  const feedback = [...teacherFeedback].filter((f) => f.studentId === child.id).sort((a, b) => b.date.localeCompare(a.date))
  const lessonById = new Map(lessons.map((l) => [l.id, l]))

  return (
    <div>
      <PageHeader eyebrow="Teacher feedback" title="O‘qituvchi fikr-mulohazalari" subtitle={`${child.name} haqida o‘qituvchilar tomonidan berilgan yozma feedback.`} />
      <ChildSwitcher ctx={ctx} />

      {feedback.length === 0 ? (
        <EmptyState icon="💬" title="Hali feedback yo‘q" hint="O‘qituvchi darsdan keyin feedback berganda shu yerda ko‘rinadi." />
      ) : (
        <div className="space-y-4">
          {feedback.map((f) => <TeacherFeedbackCard key={f.id} feedback={f} teacherName={users.find((u) => u.id === f.teacherId)?.name} lessonTitle={lessonById.get(f.lessonId)?.topicTitle || lessonById.get(f.lessonId)?.title} />)}
        </div>
      )}
    </div>
  )
}

function TeacherFeedbackCard({ feedback, teacherName, lessonTitle }: { feedback: TeacherFeedback; teacherName?: string; lessonTitle?: string }) {
  return (
    <GlassCard className="p-5 md:p-6">
      <div className="flex flex-wrap items-start gap-3">
        <Avatar name={teacherName ?? 'O‘qituvchi'} size="sm" color="#22d3ee" />
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold">{teacherName ?? 'O‘qituvchi'}</p>
          <p className="text-[11px] text-slate-500 mt-0.5">{lessonTitle ?? 'Dars'} · {formatLessonDate(feedback.date)}</p>
        </div>
        <span className="badge badge-orange">Umumiy: {feedback.overallScore.toFixed(1)}/5</span>
      </div>

      <div className="grid sm:grid-cols-5 gap-2 mt-4">
        {([
          ['Qatnashish', feedback.attendanceScore],
          ['Faollik', feedback.activityScore],
          ['Javoblar', feedback.answersScore],
          ['Uy vazifa', feedback.homeworkScore],
          ['Ishtirok', feedback.participationScore],
        ] as Array<[string, number]>).map(([label, value]) => (
          <div key={label} className="rounded-xl border border-white/6 bg-white/[.02] px-3 py-2 text-center">
            <p className="text-[10px] text-slate-500">{label}</p>
            <p className="text-sm font-bold text-slate-200 mt-0.5">{value}<span className="text-slate-600 text-[10px]">/5</span></p>
          </div>
        ))}
      </div>

      <div className="grid sm:grid-cols-2 gap-3 mt-4">
        <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/[.06] px-4 py-3">
          <p className="text-[10px] uppercase tracking-widest text-emerald-400 font-bold mb-1">Yaxshi tomonlari</p>
          <p className="text-xs text-slate-300 leading-6">{feedback.strengths || '—'}</p>
        </div>
        <div className="rounded-xl border border-amber-500/20 bg-amber-500/[.05] px-4 py-3">
          <p className="text-[10px] uppercase tracking-widest text-amber-400 font-bold mb-1">Yaxshilashi kerak</p>
          <p className="text-xs text-slate-300 leading-6">{feedback.improvements || '—'}</p>
        </div>
      </div>
      {feedback.comment && <p className="text-xs text-slate-400 mt-3 leading-6"><span className="text-slate-500">Izoh: </span>{feedback.comment}</p>}
    </GlassCard>
  )
}

/* ---------------- 5.7 GRADES ---------------- */
type GradeRow = {
  id: string
  date: string
  type: string
  title: string
  teacher: string
  score: string
  percent: number
}

export function ParentGrades() {
  const ctx = useParentContext()
  const { child, teacherFeedback, users, lessons, exams, examSubmissions, homework, homeworkSubmissions } = ctx
  if (!child) return <NoChild />

  const lessonById = new Map(lessons.map((l) => [l.id, l]))
  const examById = new Map(exams.map((e) => [e.id, e]))
  const hwById = new Map(homework.map((h) => [h.id, h]))

  const rows: GradeRow[] = [
    ...teacherFeedback.filter((f) => f.studentId === child.id).map((f) => ({
      id: `tf-${f.id}`, date: f.date, type: 'Dars bahosi',
      title: lessonById.get(f.lessonId)?.topicTitle || lessonById.get(f.lessonId)?.title || 'Dars',
      teacher: users.find((u) => u.id === f.teacherId)?.name ?? 'O‘qituvchi',
      score: `${f.overallScore.toFixed(1)}/5`, percent: Math.round((f.overallScore / 5) * 100),
    })),
    ...examSubmissions.filter((s) => s.studentId === child.id).map((s) => ({
      id: `ex-${s.id}`, date: s.submittedAt.slice(0, 10), type: 'Test natijasi',
      title: examById.get(s.examId)?.title ?? 'Imtihon',
      teacher: users.find((u) => u.id === examById.get(s.examId)?.teacherId)?.name ?? 'O‘qituvchi',
      score: `${s.correct}/${s.total} (${s.percent}%)`, percent: s.percent,
    })),
    ...homeworkSubmissions.filter((s) => s.studentId === child.id).map((s) => ({
      id: `hw-${s.id}`, date: (s.gradedAt ?? s.submittedAt ?? s.createdAt).slice(0, 10), type: 'Uy vazifasi',
      title: hwById.get(s.homeworkId)?.title ?? 'Uyga vazifa',
      teacher: users.find((u) => u.id === hwById.get(s.homeworkId)?.teacherId)?.name ?? 'O‘qituvchi',
      score: s.points != null ? `${s.points} ball` : `${s.percent || 0}%`, percent: s.percent || 0,
    })),
  ].sort((a, b) => b.date.localeCompare(a.date))

  const avgPercent = rows.length ? round1(rows.reduce((sum, r) => sum + r.percent, 0) / rows.length) : 0
  const columns: Column<GradeRow>[] = [
    { key: 'date', label: 'Sana', render: (r) => <span className="text-[11px] text-slate-400">{formatLessonDate(r.date)}</span> },
    { key: 'type', label: 'Turi', render: (r) => <span className="badge badge-cyan">{r.type}</span> },
    { key: 'title', label: 'Nomi', render: (r) => <span className="text-xs font-semibold">{r.title}</span> },
    { key: 'teacher', label: 'O‘qituvchi', render: (r) => <span className="text-[11px] text-slate-400">{r.teacher}</span> },
    { key: 'score', label: 'Baho', render: (r) => <span className={`text-xs font-bold ${r.percent >= 70 ? 'text-emerald-400' : r.percent >= 50 ? 'text-amber-400' : 'text-rose-400'}`}>{r.score}</span> },
  ]

  return (
    <div>
      <PageHeader eyebrow="Baholar" title="Baholar tarixi" subtitle={`${child.name}ning dars, test va uy vazifasi baholari.`} />
      <ChildSwitcher ctx={ctx} />

      <div className="grid sm:grid-cols-3 gap-4 mb-6">
        <StatCard label="Umumiy o‘rtacha" value={`${avgPercent}%`} icon={BarChart3} tone="orange" hint={`${rows.length} ta baho`} />
        <StatCard label="Dars baholari" value={rows.filter((r) => r.type === 'Dars bahosi').length} icon={GraduationCap} tone="purple" />
        <StatCard label="Test + Uy vazifa" value={rows.filter((r) => r.type !== 'Dars bahosi').length} icon={BookOpen} tone="cyan" />
      </div>

      {rows.length === 0
        ? <EmptyState icon="🏅" title="Hali baholar yo‘q" hint="O‘qituvchi baho qo‘yganda shu yerda ko‘rinadi." />
        : <DataTable rows={rows} columns={columns} pageSize={12} />}
    </div>
  )
}
