import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  ArrowLeft, Award, BookOpen, CalendarCheck, CalendarDays, Check, CheckCircle2, ClipboardCheck, ClipboardList,
  Clock, Coins, Edit3, Eye, EyeOff, GraduationCap, Info, Layers, ListChecks, Mail, Plus, Save, Send, Trash2, Trophy, Users, X, XCircle, Zap,
} from 'lucide-react'
import { useStore } from '../../store/StoreContext'
import { AreaChartCard, BarChartCard, DonutChartCard } from '../../components/charts'
import {
  Avatar, ConfirmDialog, DataTable, EmptyState, GlassCard, Modal, PageHeader,
  ProgressBar, SearchBar, SectionTitle, StatCard, Tabs, type Column,
} from '../../components/ui'
import { FormBuilder, type FieldDef, type FormValues } from '../../components/fields'
import { cx, formatDate, levelFromXp, pct, timeAgo, uid } from '../../lib/utils'
import {
  courseGroups, formatLessonDate, formatLessonTime, lessonStatus, sortLessons,
  statusBadgeClass, statusLabels,
} from '../../lib/courses'
import { WEEKDAYS, type Course, type Exam, type ExamQuestion, type Exercise, type Homework, type HomeworkQuestion, type HomeworkSubmission, type Lesson, type Topic, type User } from '../../types'

const today = () => new Date().toISOString().slice(0, 10)

/* ---------------- DASHBOARD ---------------- */
export function TeacherDashboard() {
  const { users, courses, lessons, topics, exercises, attendance, transactions, currentUser, settings } = useStore()
  const students = users.filter((u) => u.role === 'student')
  const active = students.filter((u) => u.status === 'active')
  const myCourses = courses.filter((c) => !currentUser || c.teacherId === currentUser.id)
  const myLessons = lessons.filter((l) => !currentUser || l.teacherId === currentUser.id)
  const myTopics = topics.filter((t) => !currentUser || t.teacherId === currentUser.id)
  const todayAttendance = attendance[today()] ?? {}
  const presentCount = Object.values(todayAttendance).filter((s) => s === 'present').length
  const avgProgress = students.length ? Math.round(students.reduce((a, s) => a + pct(s.completedTopics.length, topics.length), 0) / students.length) : 0
  const week = [
    { name: 'Du', value: 12 }, { name: 'Se', value: 24 }, { name: 'Ch', value: 19 },
    { name: 'Pa', value: 31 }, { name: 'Ju', value: 27 }, { name: 'Sh', value: 38 }, { name: 'Ya', value: 22 },
  ]
  const donut = [
    { name: 'Faol', value: active.length, color: '#34d399' },
    { name: 'Bloklangan', value: students.length - active.length, color: '#f43f5e' },
  ]

  return (
    <div className="space-y-6">
      <div className="reveal rounded-3xl glass neon-border p-6 md:p-8 relative overflow-hidden">
        <div className="absolute -right-20 -top-20 w-72 h-72 bg-cyber/10 blur-3xl rounded-full" />
        <div className="relative flex flex-wrap items-center gap-5">
          <Avatar name={currentUser?.name ?? 'Ustoz'} size="xl" color="#22d3ee" />
          <div>
            <p className="text-[11px] uppercase tracking-[.22em] text-cyber mb-2">Teacher console</p>
            <h1 className="font-display text-2xl md:text-3xl font-bold">Assalomu alaykum, {currentUser?.name}</h1>
            <p className="text-sm text-slate-400 mt-2">O‘quvchilaringizning kosmik sayohatini boshqaring.</p>
          </div>
          <div className="ml-auto flex flex-wrap gap-2">
            <Link to="/teacher/attendance" className="btn btn-cyan"><CalendarCheck size={16} /> Davomat</Link>
            <Link to="/teacher/topics" className="btn btn-primary"><Plus size={16} /> Mavzu yaratish</Link>
          </div>
        </div>
      </div>

      <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard label="Jami o‘quvchilar" value={students.length} icon={Users} tone="orange" hint={`${active.length} ta faol`} />
        <StatCard label="Kurslar" value={myCourses.length} icon={BookOpen} tone="purple" />
        <StatCard label="Darslar" value={myLessons.length} icon={ListChecks} tone="cyan" />
        <StatCard label="Mavzular" value={myTopics.length} icon={GraduationCap} tone="green" hint={`${exercises.length} mashq`} />
      </div>

      <div className="grid xl:grid-cols-3 gap-5">
        <div className="xl:col-span-2 space-y-5">
          <AreaChartCard title="Haftalik faoliyat" data={week} color="#22d3ee" />
          <GlassCard className="p-5 md:p-6">
            <SectionTitle title="O‘quvchilar progressi" hint="Mavzular bo‘yicha" action={<Link to="/teacher/results" className="text-xs text-flame hover:underline">Batafsil →</Link>} />
            <div className="space-y-3">
              {students.slice(0, 6).map((s) => {
                const value = pct(s.completedTopics.length, topics.length)
                return (
                  <div key={s.id} className="flex items-center gap-3">
                    <Avatar name={s.name} size="sm" color="#8b5cf6" />
                    <span className="text-xs font-semibold w-32 truncate hidden sm:block">{s.name}</span>
                    <div className="flex-1"><ProgressBar value={value} /></div>
                    <span className="text-xs text-flame font-bold w-9 text-right">{value}%</span>
                  </div>
                )
              })}
              {students.length === 0 && <p className="text-sm text-slate-500 text-center py-6">O‘quvchi yo‘q</p>}
            </div>
          </GlassCard>
          <BarChartCard title="Kurslar bo‘yicha darslar" data={courses.map((c) => ({ name: c.title.slice(0, 10), value: lessons.filter((l) => l.courseId === c.id).length }))} color="#8b5cf6" />
        </div>
        <div className="space-y-5">
          <DonutChartCard title="O‘quvchilar holati" data={donut} />
          <GlassCard className="p-5">
            <SectionTitle title="Bugungi davomat" hint={today()} />
            <div className="flex items-end gap-2"><span className="font-display text-4xl font-bold text-emerald-400">{presentCount}</span><span className="text-xs text-slate-500 mb-1.5">/ {students.length} ishtirok</span></div>
            <ProgressBar value={pct(presentCount, students.length)} className="mt-3" />
            <Link to="/teacher/attendance" className="btn btn-ghost w-full mt-5 !py-2">Davomat belgilash</Link>
          </GlassCard>
          <GlassCard className="p-5">
            <SectionTitle title="O‘rtacha progress" hint="Barcha o‘quvchilar" />
            <p className="font-display text-4xl font-bold text-flame">{avgProgress}%</p>
            <ProgressBar value={avgProgress} className="mt-3" />
          </GlassCard>
          <GlassCard className="p-5">
            <SectionTitle title="Oxirgi faoliyat" />
            <div className="space-y-2">
              {transactions.slice(0, 5).map((t) => (
                <div key={t.id} className="flex items-center gap-2 text-[11px] border-b border-white/5 pb-2 last:border-0">
                  <Zap size={12} className="text-flame shrink-0" />
                  <span className="truncate flex-1 text-slate-300">{t.userName} · {t.reason}</span>
                  <span className="text-slate-600 shrink-0">{timeAgo(t.date)}</span>
                </div>
              ))}
            </div>
          </GlassCard>
        </div>
      </div>
      <p className="text-[10px] text-slate-700 text-right">Level tizimi: {settings.levelStep} XP = 1 level</p>
    </div>
  )
}

/* ---------------- GROUPS ---------------- */
export function TeacherGroups() {
  const { groups, users, topics, homework, currentUser } = useStore()
  const students = users.filter((u) => u.role === 'student')
  const teachers = users.filter((u) => u.role === 'teacher')
  const active = students.filter((u) => u.status === 'active').length
  const overall = students.length ? Math.round(students.reduce((a, s) => a + pct(s.completedTopics.length, topics.length), 0) / students.length) : 0

  return (
    <div>
      <PageHeader eyebrow="Groups" title="Guruhlar" subtitle="O‘qituvchi guruhlari: 1-guruh, 2-guruh va 3-guruh. Har bir guruhning ustozi, o‘quvchilari va progressi." />

      <GlassCard className="p-5 mb-6 border-nebula/25">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[.2em] text-cyber">Guruh tanlash</p>
            <h2 className="font-display text-lg md:text-xl font-bold mt-1.5 text-starlight">1-guruhga kirasanmi? 2-guruhga kirasanmi?</h2>
            <p className="text-xs text-slate-500 mt-1.5">Kerakli guruhga tez o‘tish uchun pastdagi tugmani bosing. 3-guruh ham mavjud.</p>
          </div>
          <div className="flex flex-wrap gap-2">
            {groups.map((g) => (
              <a key={g.id} href={`#group-${g.id}`} className="btn btn-primary !py-2 !px-4">{g.name}</a>
            ))}
          </div>
        </div>
      </GlassCard>

      <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-6">
        <StatCard label="Guruhlar" value={groups.length} icon={Users} tone="orange" />
        <StatCard label="O‘quvchilar" value={students.length} icon={GraduationCap} tone="purple" />
        <StatCard label="Faol o‘quvchi" value={active} icon={CheckCircle2} tone="green" />
        <StatCard label="O‘rtacha progress" value={`${overall}%`} icon={Award} tone="cyan" />
      </div>
      <div className="grid lg:grid-cols-3 gap-5">
        {groups.map((g) => {
          const members = students.filter((u) => u.group === g.name)
          const teacher = teachers.find((t) => t.id === g.teacherId)
          const avg = members.length ? Math.round(members.reduce((a, s) => a + pct(s.completedTopics.length, topics.length), 0) / members.length) : 0
          const hwCount = homework.filter((h) => h.targetType === 'group' && h.targetId === g.id).length
          const mine = g.teacherId === currentUser?.id || homework.some((h) => h.teacherId === currentUser?.id && h.targetType === 'group' && h.targetId === g.id)
          return (
            <div key={g.id} id={`group-${g.id}`} className="scroll-mt-24">
            <GlassCard className={cx('p-5 md:p-6', mine && 'border-flame/40 glow-orange')}>
              <div className="flex items-start gap-3">
                <div className="w-11 h-11 rounded-xl flex items-center justify-center font-display font-bold text-lg text-white shrink-0"
                  style={{ background: `linear-gradient(135deg, ${g.color}, #8b5cf6)` }}>{g.name.slice(0, 1)}</div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <h3 className="font-display font-bold text-base truncate">{g.name}</h3>
                    {mine && <span className="badge badge-orange shrink-0">Sizning</span>}
                  </div>
                  <p className="text-[11px] text-slate-500 mt-1 leading-5">{g.description}</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 mt-4">
                <div className="rounded-xl border border-white/8 bg-white/[.02] p-3">
                  <p className="text-[9px] uppercase tracking-widest text-slate-500">O‘quvchilar</p>
                  <p className="font-display font-bold text-lg text-starlight mt-0.5">{members.length}</p>
                </div>
                <div className="rounded-xl border border-white/8 bg-white/[.02] p-3">
                  <p className="text-[9px] uppercase tracking-widest text-slate-500">Uyga vazifa</p>
                  <p className="font-display font-bold text-lg text-starlight mt-0.5">{hwCount}</p>
                </div>
              </div>

              <div className="mt-4">
                <div className="flex items-center justify-between text-[11px] mb-1.5">
                  <span className="text-slate-500">O‘rtacha progress</span>
                  <span className="text-flame font-bold">{avg}%</span>
                </div>
                <ProgressBar value={avg} />
              </div>

              <div className="flex items-center gap-2 mt-4 rounded-xl border border-white/8 bg-white/[.02] px-3 py-2">
                <Avatar name={teacher?.name ?? '?'} size="sm" color={g.color} />
                <div className="min-w-0">
                  <p className="text-[11px] font-semibold truncate">{teacher?.name ?? 'Ustoz tayinlanmagan'}</p>
                  <p className="text-[10px] text-slate-600">Guruh ustozi</p>
                </div>
              </div>

              <div className="divider my-4" />
              <div className="flex items-center justify-between mb-2">
                <p className="text-xs font-semibold text-slate-300">O‘quvchilar</p>
                <Link to="/teacher/students" className="text-[11px] text-flame hover:underline">Barchasi →</Link>
              </div>
              <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                {members.map((u) => (
                  <Link key={u.id} to={`/teacher/students/${u.id}`}
                    className="flex items-center gap-2.5 rounded-xl border border-white/6 bg-white/[.02] px-3 py-2 hover:border-flame/30 hover:bg-flame/[.04] transition-all">
                    <Avatar name={u.name} size="sm" color={g.color} />
                    <div className="min-w-0 flex-1">
                      <p className="text-[11px] font-semibold truncate">{u.name}</p>
                      <p className="text-[10px] text-slate-600">ID: {u.id} · Level {levelFromXp(u.xp, 100)}</p>
                    </div>
                    <span className={cx('badge', u.status === 'active' ? 'badge-green' : 'badge-red')}>{u.status === 'active' ? 'Faol' : 'Blok'}</span>
                  </Link>
                ))}
                {members.length === 0 && <p className="text-[11px] text-slate-500 py-4 text-center">Hali o‘quvchi yo‘q</p>}
              </div>
            </GlassCard>
            </div>
          )
        })}
      </div>
    </div>
  )
}

/* ---------------- STUDENTS ---------------- */
export function TeacherStudents() {
  const { users, groups, topics } = useStore()
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState('all')
  const [groupFilter, setGroupFilter] = useState('all')
  const students = users.filter((u) => u.role === 'student' &&
    (status === 'all' || u.status === status) &&
    (groupFilter === 'all' || u.group === groupFilter) &&
    (u.name.toLowerCase().includes(query.toLowerCase()) || u.id.includes(query) || u.group.toLowerCase().includes(query.toLowerCase())))

  const columns: Column<User>[] = [
    { key: 'name', label: 'O‘quvchi', render: (u) => <div className="flex items-center gap-3"><Avatar name={u.name} size="sm" color="#ff6b35" /><div><p className="font-semibold text-xs">{u.name}</p><p className="text-[10px] text-slate-600">ID: {u.id}</p></div></div> },
    { key: 'group', label: 'Guruh', render: (u) => <span className="text-xs text-slate-400">{u.group || '—'}</span> },
    { key: 'level', label: 'Level', render: (u) => <span className="badge badge-purple">{levelFromXp(u.xp, 100)}</span> },
    { key: 'xp', label: 'Progress', render: (u) => <div className="w-28"><div className="flex justify-between text-[10px] mb-1"><span className="text-slate-500">XP {u.xp}</span><span className="text-flame">{pct(u.completedTopics.length, topics.length)}%</span></div><ProgressBar value={pct(u.completedTopics.length, topics.length)} /></div> },
    { key: 'status', label: 'Holat', render: (u) => <span className={cx('badge', u.status === 'active' ? 'badge-green' : 'badge-red')}>{u.status === 'active' ? 'Faol' : 'Bloklangan'}</span> },
    { key: 'action', label: '', render: (u) => <Link to={`/teacher/students/${u.id}`} className="btn btn-ghost !py-1.5 !px-3">Ko‘rish</Link> },
  ]

  return (
    <div>
      <PageHeader eyebrow="My students" title="Mening o‘quvchilarim" subtitle="Barcha o‘quvchilar va ularning natijalari." />
      <div className="flex flex-col md:flex-row gap-4 mb-5">
        <SearchBar value={query} onChange={setQuery} placeholder="Ism, ID yoki guruh qidirish..." className="md:w-80" />
        <select className="input md:w-56" value={groupFilter} onChange={(e) => setGroupFilter(e.target.value)} aria-label="Guruh bo‘yicha filtr">
          <option value="all">Barcha guruhlar</option>
          {groups.map((g) => <option key={g.id} value={g.name}>{g.name}</option>)}
        </select>
        <Tabs tabs={[{ id: 'all', label: 'Barchasi' }, { id: 'active', label: 'Faol' }, { id: 'blocked', label: 'Bloklangan' }]} active={status} onChange={setStatus} />
      </div>
      <DataTable rows={students} columns={columns} />
    </div>
  )
}

/* ---------------- STUDENT PROFILE ---------------- */
export function StudentProfile() {
  const { id } = useParams()
  const { users, topics, courses, lessons, transactions, attendance, updateUser } = useStore()
  const student = users.find((u) => u.id === id)
  if (!student) return <EmptyState icon="🛰️" title="O‘quvchi topilmadi" />
  const progress = pct(student.completedTopics.length, topics.length)
  const myAttendance = Object.values(attendance).map((d) => d[student.id]).filter(Boolean)
  const present = myAttendance.filter((s) => s === 'present').length
  const txs = transactions.filter((t) => t.userId === student.id).slice(0, 12)

  return (
    <div>
      <Link to="/teacher/students" className="btn btn-ghost !py-2 mb-5"><ArrowLeft size={15} /> O‘quvchilarga qaytish</Link>
      <div className="grid lg:grid-cols-[320px_1fr] gap-5">
        <div className="space-y-5">
          <GlassCard className="p-6 text-center">
            <div className="flex justify-center"><Avatar name={student.name} size="xl" color="#ff6b35" /></div>
            <h2 className="font-display text-xl font-bold mt-4">{student.name}</h2>
            <p className="text-xs text-slate-500 mt-1">ID: {student.id} · {student.group || 'Guruh yo‘q'}</p>
            <p className="text-[11px] text-slate-600 mt-1">{student.email}</p>
            <div className="flex justify-center gap-2 mt-4 flex-wrap">
              <span className="badge badge-orange">Level {levelFromXp(student.xp, 100)}</span>
              <span className="badge badge-purple"><Zap size={12} /> {student.xp} XP</span>
              <span className="badge badge-cyan"><Coins size={12} /> {student.coins}</span>
            </div>
            <div className="divider my-5" />
            <button className={cx('btn w-full', student.status === 'active' ? 'btn-danger' : 'btn-primary')}
              onClick={() => updateUser(student.id, { status: student.status === 'active' ? 'blocked' : 'active' })}>
              {student.status === 'active' ? <><XCircle size={15} /> Bloklash</> : <><CheckCircle2 size={15} /> Faollashtirish</>}
            </button>
          </GlassCard>
          <GlassCard className="p-5">
            <SectionTitle title="Kurslari" />
            {student.courseIds.map((cid) => <p key={cid} className="text-xs py-2 border-b border-white/5 last:border-0">{courses.find((c) => c.id === cid)?.title ?? cid} · {lessons.filter((l) => l.courseId === cid).length} dars</p>)}
            {student.courseIds.length === 0 && <p className="text-xs text-slate-500">Kurs tayinlanmagan</p>}
          </GlassCard>
        </div>
        <div className="space-y-5">
          <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4">
            <StatCard label="Mavzu progressi" value={`${progress}%`} icon={GraduationCap} tone="orange" />
            <StatCard label="Yakunlangan mavzu" value={student.completedTopics.length} icon={CheckCircle2} tone="green" />
            <StatCard label="Davomat" value={myAttendance.length ? `${pct(present, myAttendance.length)}%` : '—'} icon={CalendarCheck} tone="cyan" />
            <StatCard label="Yutuqlar" value={student.achievements.length} icon={Trophy} tone="purple" />
          </div>
          <GlassCard className="p-5">
            <SectionTitle title="Mavzular" hint="Yakunlangan va qolgan" />
            {topics.slice(0, 10).map((t) => {
              const done = student.completedTopics.includes(t.id)
              return <div key={t.id} className="flex items-center gap-3 py-2 border-b border-white/5 last:border-0 text-xs">
                <span className={done ? 'text-emerald-400' : 'text-slate-600'}>{done ? '✅' : '⬜'}</span>
                <span className="flex-1">{t.title}</span>
                <span className="text-[10px] text-slate-600">{courses.find((c) => c.id === t.courseId)?.category}</span>
              </div>
            })}
          </GlassCard>
          <GlassCard className="p-5">
            <SectionTitle title="Faoliyat tarixi" />
            {txs.map((t) => <div key={t.id} className="flex justify-between text-xs py-2 border-b border-white/5 last:border-0"><span className="text-slate-300">{t.reason}</span><span className="text-flame">+{t.amount}</span></div>)}
            {txs.length === 0 && <p className="text-xs text-slate-500 py-4">Faoliyat yo‘q</p>}
          </GlassCard>
        </div>
      </div>
    </div>
  )
}

/* ---------------- GENERIC CRUD HELPERS ---------------- */
export function useCrud<T extends { id: string }>() {
  const [editing, setEditing] = useState<T | 'new' | null>(null)
  const [removing, setRemoving] = useState<T | null>(null)
  const [values, setValues] = useState<FormValues>({})
  const [saved, setSaved] = useState(false)

  const open = (row: T | 'new', fields: FieldDef[]) => {
    setEditing(row)
    const source = (row === 'new'
      ? Object.fromEntries(fields.map((f) => [f.name, f.value]))
      : row) as Record<string, unknown>
    setValues(Object.fromEntries(fields.map((f) => {
      const v = source[f.name]
      if (typeof v === 'boolean') return [f.name, v]
      if (Array.isArray(v)) return [f.name, v as string[]]
      if (v != null) return [f.name, String(v)]
      return [f.name, f.type === 'checkbox' ? false : f.type === 'multi' ? [] : '']
    })))
  }
  const flash = () => { setSaved(true); window.setTimeout(() => setSaved(false), 2000) }
  return { editing, setEditing, removing, setRemoving, values, setValues, saved, open, flash }
}

export function CrudActions<T extends { id: string }>({ onEdit, onDelete }: { row: T; onEdit: () => void; onDelete: () => void }) {
  return <div className="flex gap-1">
    <button className="icon-btn !w-8 !h-8" onClick={onEdit} title="Tahrirlash"><Edit3 size={14} /></button>
    <button className="icon-btn !w-8 !h-8 hover:!text-rose-400" onClick={onDelete} title="O‘chirish"><Trash2 size={14} /></button>
  </div>
}

export function SavedHint({ show }: { show: boolean }) {
  return show ? <span className="text-xs text-emerald-400">✓ Saqlandi</span> : null
}

/* ---------------- TEACHER COURSES ---------------- */
export function TeacherCourses() {
  const { courses, lessons, groups, currentUser, saveCourse, saveLesson, deleteLesson } = useStore()
  const teacherId = currentUser?.id ?? 'tch418'
  const myCourses = courses.filter((c) => c.teacherId === teacherId)
  const myCourseIds = myCourses.map((c) => c.id)
  const myLessons = lessons.filter((l) => myCourseIds.includes(l.courseId))
  const [query, setQuery] = useState('')
  const [managing, setManaging] = useState<Course | null>(null)
  const [infoFor, setInfoFor] = useState<Course | null>(null)
  const [infoValues, setInfoValues] = useState<FormValues>({})
  const [removingLesson, setRemovingLesson] = useState<Lesson | null>(null)
  const [saved, setSaved] = useState(false)
  const lessonCrud = useCrud<Lesson>()
  const [lessonCourse, setLessonCourse] = useState<Course | null>(null)
  const flash = () => { setSaved(true); window.setTimeout(() => setSaved(false), 2000) }

  const lessonFields: FieldDef[] = [
    { name: 'title', label: 'Dars nomi', required: true },
    { name: 'topicTitle', label: 'Dars mavzusi' },
    { name: 'description', label: 'Tavsif', type: 'textarea', full: true, rows: 3 },
    { name: 'date', label: 'Dars sanasi', placeholder: '2026-12-07' },
    { name: 'startTime', label: 'Boshlanish vaqti', placeholder: '09:00' },
    { name: 'endTime', label: 'Tugash vaqti', placeholder: '10:30' },
    { name: 'order', label: 'Tartib', type: 'number', value: '1', min: 1 },
    { name: 'active', label: 'Aktiv dars', type: 'checkbox', hintText: 'Aktiv dars', value: false },
    { name: 'locked', label: 'Qulflangan', type: 'checkbox', hintText: 'Qulflangan' },
  ]

  const visible = myCourses.filter((c) => {
    const text = `${c.title} ${c.description} ${c.category}`.toLowerCase()
    return text.includes(query.toLowerCase())
  })
  const activeLessons = myLessons.filter((l) => l.active)

  const openInfo = (course: Course) => {
    setInfoFor(course)
    setInfoValues({ description: course.description, teacherInfo: course.teacherInfo })
  }
  const saveInfo = () => {
    if (!infoFor) return
    saveCourse({
      ...infoFor,
      description: String(infoValues.description ?? ''),
      teacherInfo: String(infoValues.teacherInfo ?? ''),
    })
    setInfoFor(null); flash()
  }
  const openNewLesson = (course: Course) => {
    setLessonCourse(course)
    lessonCrud.open('new', lessonFields)
    lessonCrud.setValues((values) => ({ ...values, order: String(lessons.filter((l) => l.courseId === course.id).length + 1) }))
  }
  const openEditLesson = (course: Course, lesson: Lesson) => {
    setLessonCourse(course)
    lessonCrud.open(lesson, lessonFields)
  }
  const submitLesson = () => {
    if (!lessonCourse) return
    const base = lessonCrud.editing === 'new' ? { id: uid('l') } : lessonCrud.editing!
    saveLesson({
      ...base,
      courseId: lessonCourse.id,
      teacherId,
      title: String(lessonCrud.values.title || 'Dars'),
      description: String(lessonCrud.values.description || ''),
      topicTitle: String(lessonCrud.values.topicTitle || ''),
      date: String(lessonCrud.values.date || ''),
      startTime: String(lessonCrud.values.startTime || ''),
      endTime: String(lessonCrud.values.endTime || ''),
      order: Number(lessonCrud.values.order) || 1,
      locked: Boolean(lessonCrud.values.locked),
      active: Boolean(lessonCrud.values.active),
    })
    lessonCrud.setEditing(null); flash()
  }
  const toggleLesson = (lesson: Lesson) => { saveLesson({ ...lesson, active: !lesson.active }); flash() }

  return (
    <div>
      <PageHeader
        eyebrow="Teaching center"
        title="Kurslarim"
        subtitle="Faqat sizga biriktirilgan kurslar. Jadval, mavzu va aktiv darslarni boshqaring."
        actions={<>
          <Link to="/teacher/topics" className="btn btn-cyan"><Layers size={15} /> Mavzular</Link>
          <Link to="/teacher/schedule" className="btn btn-ghost"><CalendarDays size={15} /> Jadval</Link>
        </>}
      />

      <div className="grid sm:grid-cols-3 gap-4 mb-6">
        <GlassCard className="p-4"><p className="text-[10px] uppercase tracking-widest text-slate-500">Kurslar</p><p className="font-display text-2xl font-bold mt-1">{myCourses.length}</p><BookOpen size={15} className="text-flame mt-2" /></GlassCard>
        <GlassCard className="p-4"><p className="text-[10px] uppercase tracking-widest text-slate-500">Aktiv darslar</p><p className="font-display text-2xl font-bold mt-1 text-flame">{activeLessons.length}</p><Eye size={15} className="text-cyber mt-2" /></GlassCard>
        <GlassCard className="p-4"><p className="text-[10px] uppercase tracking-widest text-slate-500">Jami darslar</p><p className="font-display text-2xl font-bold mt-1">{myLessons.length}</p><ListChecks size={15} className="text-nebula mt-2" /></GlassCard>
      </div>

      <div className="flex items-center gap-3 mb-6">
        <SearchBar value={query} onChange={setQuery} placeholder="Kurs qidirish..." className="md:w-72" />
        <SavedHint show={saved} />
      </div>

      {visible.length === 0 ? (
        <EmptyState icon="🛰️" title="Kurs biriktirilmagan" hint="Administrator sizga kurs biriktirganda shu yerda ko‘rinadi." />
      ) : (
        <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-5">
          {visible.map((course) => {
            const courseLessons = sortLessons(lessons.filter((l) => l.courseId === course.id))
            const next = courseLessons.find((l) => lessonStatus(l) === 'upcoming')
            const groupsForCourse = courseGroups(course, groups)
            const activeCount = courseLessons.filter((l) => l.active).length
            return (
              <GlassCard key={course.id} className="overflow-hidden h-full flex flex-col">
                <div className="h-28 relative flex items-center justify-center text-5xl overflow-hidden" style={{ background: 'linear-gradient(135deg, rgba(34,211,238,.18), rgba(139,92,246,.2))' }}>
                  <span>{course.cover}</span>
                  <span className="absolute top-3 left-3 badge badge-purple">{course.category}</span>
                  {activeCount > 0 && <span className="absolute top-3 right-3 badge badge-orange"><Eye size={11} /> {activeCount} aktiv</span>}
                  <div className="absolute inset-0 scan-line opacity-30" />
                </div>
                <div className="p-5 flex-1 flex flex-col">
                  <h3 className="font-display font-bold text-lg leading-tight">{course.title}</h3>
                  <p className="text-xs text-slate-500 mt-2 leading-6 max-h-[72px] overflow-hidden flex-1">{course.description || 'Kurs tavsifi kiritilmagan.'}</p>

                  <div className="flex flex-wrap gap-2 mt-4">
                    <span className="badge"><Clock size={11} /> {course.duration || 'Vaqt yo‘q'}</span>
                    <span className="badge badge-cyan"><BookOpen size={11} /> {course.lessonsCount || courseLessons.length} dars</span>
                    <span className="badge badge-purple"><CalendarDays size={11} /> {course.monthlyPlan.length} oy</span>
                  </div>

                  <div className="rounded-xl border border-white/8 bg-white/[.02] p-3 mt-4">
                    <p className="text-[10px] uppercase tracking-widest text-slate-500">Keyingi dars</p>
                    {next ? (
                      <>
                        <p className="text-xs font-semibold mt-1 truncate">{next.title}</p>
                        <p className="text-[11px] text-slate-500 mt-0.5">{formatLessonDate(next.date)} · {formatLessonTime(next)}</p>
                      </>
                    ) : <p className="text-[11px] text-slate-600 mt-1">Kelgusi dars belgilanmagan</p>}
                  </div>

                  <div className="flex flex-wrap gap-1.5 mt-3 min-h-[26px]">
                    {groupsForCourse.length > 0
                      ? groupsForCourse.map((g) => <span key={g.id} className="badge" style={{ borderColor: `${g.color}55`, color: g.color }}>{g.name}</span>)
                      : <span className="text-[10px] text-slate-600">Guruh biriktirilmagan</span>}
                  </div>

                  <div className="grid grid-cols-2 gap-2 mt-4">
                    <button className="btn btn-primary !py-2 !px-2 text-[11px]" onClick={() => setManaging(course)}><ListChecks size={13} /> Boshqarish</button>
                    <button className="btn btn-ghost !py-2 !px-2 text-[11px]" onClick={() => openInfo(course)}><Info size={13} /> Information</button>
                  </div>
                </div>
              </GlassCard>
            )
          })}
        </div>
      )}

      {/* Course management */}
      <Modal
        open={managing !== null}
        onClose={() => setManaging(null)}
        title={managing?.title ?? 'Kurs'}
        subtitle="Kurs ma’lumotlari, oylik reja va dars jadvali"
        width="max-w-3xl"
        footer={<><button className="btn btn-ghost" onClick={() => setManaging(null)}>Yopish</button><button className="btn btn-primary" onClick={() => managing && openNewLesson(managing)}><Plus size={15} /> Yangi dars</button></>}
      >
        {managing && (() => {
          const courseLessons = sortLessons(lessons.filter((l) => l.courseId === managing.id))
          const groupsForCourse = courseGroups(managing, groups)
          return (
            <div className="space-y-5">
              <div className="rounded-2xl border border-white/8 bg-white/[.02] p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-[10px] uppercase tracking-widest text-cyber">Information</p>
                    <p className="text-sm text-slate-300 leading-6 mt-1">{managing.teacherInfo || 'Qo‘shimcha ma’lumot kiritilmagan.'}</p>
                    {managing.description && <p className="text-[11px] text-slate-500 leading-6 mt-2">{managing.description}</p>}
                  </div>
                  <button className="btn btn-ghost !py-2 !px-3 text-[11px] shrink-0" onClick={() => { const course = managing; setManaging(null); openInfo(course) }}><Edit3 size={13} /> Tahrir</button>
                </div>
                <div className="flex flex-wrap gap-2 mt-3">
                  <span className="badge"><Clock size={11} /> {managing.duration || 'Vaqt yo‘q'}</span>
                  <span className="badge badge-cyan"><BookOpen size={11} /> {managing.lessonsCount || courseLessons.length} dars</span>
                  {groupsForCourse.map((g) => <span key={g.id} className="badge" style={{ borderColor: `${g.color}55`, color: g.color }}>{g.name}</span>)}
                </div>
              </div>

              <div>
                <SectionTitle title="Oylik dars rejasi" hint="Admin tomonidan tuzilgan reja" />
                {managing.monthlyPlan.length === 0 ? (
                  <p className="text-xs text-slate-500 rounded-xl border border-white/8 bg-white/[.02] p-4">Oylik reja hali kiritilmagan.</p>
                ) : (
                  <div className="space-y-2">
                    {managing.monthlyPlan.map((item) => (
                      <div key={item.id} className="rounded-xl border border-white/8 bg-white/[.02] p-3.5">
                        <div className="flex items-center justify-between gap-3">
                          <p className="text-sm font-semibold">{item.title || 'Oylik reja'}</p>
                          <span className="badge badge-purple">{item.month}</span>
                        </div>
                        <div className="flex flex-wrap gap-1.5 mt-2">
                          {item.lessons.map((lessonTitle, index) => <span key={`${item.id}-${index}`} className="badge">{lessonTitle}</span>)}
                          {item.lessons.length === 0 && <span className="text-[10px] text-slate-600">Darslar kiritilmagan</span>}
                        </div>
                        {item.note && <p className="text-[11px] text-slate-500 mt-2">{item.note}</p>}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div>
                <SectionTitle title="Dars jadvali" hint={`${courseLessons.length} ta dars · ${courseLessons.filter((l) => l.active).length} aktiv`} action={<button className="btn btn-primary !py-2 !px-3 text-[11px]" onClick={() => openNewLesson(managing)}><Plus size={13} /> Dars</button>} />
                <div className="space-y-2">
                  {courseLessons.map((lesson) => {
                    const status = lessonStatus(lesson)
                    return (
                      <div key={lesson.id} className={cx('rounded-2xl border p-3.5 flex flex-wrap items-center gap-3 transition-all', status === 'active' ? 'border-flame/45 bg-flame/[.06] shadow-[0_0_24px_rgba(255,107,53,.12)]' : 'border-white/8 bg-white/[.02]')}>
                        <div className="w-16 shrink-0 text-center rounded-xl bg-white/[.04] border border-white/8 py-1.5">
                          <p className="text-[10px] text-slate-500 leading-tight">{lesson.date ? formatLessonDate(lesson.date) : 'Sana yo‘q'}</p>
                          <p className="text-[10px] text-cyber font-semibold mt-0.5">{lesson.startTime || '--:--'}</p>
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-semibold truncate">#{lesson.order} · {lesson.title}</p>
                          <p className="text-[11px] text-slate-500 truncate">{lesson.topicTitle || lesson.description || 'Mavzu kiritilmagan'}</p>
                          <p className="text-[10px] text-slate-600 mt-0.5">{formatLessonTime(lesson)}</p>
                        </div>
                        <span className={cx('badge', statusBadgeClass[status])}>{statusLabels[status]}</span>
                        <div className="flex gap-1">
                          <button className={cx('icon-btn !w-8 !h-8', lesson.active && 'text-flame')} onClick={() => toggleLesson(lesson)} title={lesson.active ? 'Aktivdan chiqarish' : 'Aktiv qilish'}>{lesson.active ? <Eye size={14} /> : <EyeOff size={14} />}</button>
                          <button className="icon-btn !w-8 !h-8" onClick={() => openEditLesson(managing, lesson)} title="Tahrirlash"><Edit3 size={14} /></button>
                          <button className="icon-btn !w-8 !h-8 hover:!text-rose-400" onClick={() => setRemovingLesson(lesson)} title="O‘chirish"><Trash2 size={14} /></button>
                        </div>
                      </div>
                    )
                  })}
                  {courseLessons.length === 0 && <p className="text-xs text-slate-500 rounded-xl border border-white/8 bg-white/[.02] p-4 text-center">Darslar hali qo‘shilmagan. «Yangi dars» tugmasini bosing.</p>}
                </div>
              </div>
            </div>
          )
        })()}
      </Modal>

      {/* Course information editor */}
      <Modal
        open={infoFor !== null}
        onClose={() => setInfoFor(null)}
        title="Course information"
        subtitle={infoFor?.title}
        width="max-w-xl"
        footer={<><button className="btn btn-ghost" onClick={() => setInfoFor(null)}>Bekor</button><button className="btn btn-primary" onClick={saveInfo}><Save size={15} /> Saqlash</button></>}
      >
        <FormBuilder
          fields={[
            { name: 'description', label: 'Content — kurs tavsifi', type: 'textarea', full: true, rows: 4 },
            { name: 'teacherInfo', label: 'Information — qo‘shimcha ma’lumot', type: 'textarea', full: true, rows: 5 },
          ]}
          values={infoValues}
          onChange={setInfoValues}
        />
      </Modal>

      {/* Lesson editor */}
      <Modal
        open={lessonCrud.editing !== null}
        onClose={() => lessonCrud.setEditing(null)}
        title={lessonCrud.editing === 'new' ? 'Yangi dars' : 'Darsni tahrirlash'}
        subtitle={lessonCourse ? `${lessonCourse.title} · mavzu va vaqtni belgilang` : undefined}
        width="max-w-xl"
        footer={<><button className="btn btn-ghost" onClick={() => lessonCrud.setEditing(null)}>Bekor</button><button className="btn btn-primary" onClick={submitLesson}><Save size={15} /> Saqlash</button></>}
      >
        <FormBuilder fields={lessonFields} values={lessonCrud.values} onChange={lessonCrud.setValues} />
      </Modal>

      <ConfirmDialog
        open={removingLesson !== null}
        message={`«${removingLesson?.title ?? ''}» darsini o‘chirishni tasdiqlang?`}
        onCancel={() => setRemovingLesson(null)}
        onConfirm={() => { if (removingLesson) { deleteLesson(removingLesson.id); flash() } }}
      />
    </div>
  )
}

/* ---------------- TEACHER LESSONS ---------------- */
export function TeacherLessons() {
  const { lessons, courses, currentUser, saveLesson, deleteLesson } = useStore()
  const teacherId = currentUser?.id ?? 'tch418'
  const myCourses = courses.filter((c) => c.teacherId === teacherId)
  const myCourseIds = myCourses.map((c) => c.id)
  const crud = useCrud<Lesson>()
  const [query, setQuery] = useState('')
  const [courseFilter, setCourseFilter] = useState('all')
  const fields: FieldDef[] = [
    { name: 'title', label: 'Dars nomi', required: true },
    { name: 'topicTitle', label: 'Dars mavzusi' },
    { name: 'description', label: 'Tavsif', type: 'textarea', full: true },
    { name: 'courseId', label: 'Kurs', type: 'select', options: myCourses.map((c) => ({ value: c.id, label: c.title })) },
    { name: 'date', label: 'Dars sanasi', placeholder: '2026-12-07' },
    { name: 'startTime', label: 'Boshlanish vaqti', placeholder: '09:00' },
    { name: 'endTime', label: 'Tugash vaqti', placeholder: '10:30' },
    { name: 'order', label: 'Tartib raqami', type: 'number', value: '1', min: 1 },
    { name: 'active', label: 'Aktiv dars', type: 'checkbox', hintText: 'Aktiv dars', value: false },
    { name: 'locked', label: 'Qulflangan', type: 'checkbox', hintText: 'Dars qulflangan' },
  ]
  const visible = lessons.filter((l) =>
    myCourseIds.includes(l.courseId) &&
    (courseFilter === 'all' || l.courseId === courseFilter) &&
    `${l.title} ${l.topicTitle}`.toLowerCase().includes(query.toLowerCase()),
  )

  const openNew = () => {
    crud.open('new', fields)
    crud.setValues((values) => ({ ...values, courseId: courseFilter !== 'all' ? courseFilter : myCourses[0]?.id ?? '' }))
  }
  const submit = () => {
    const base = crud.editing === 'new' ? { id: uid('l'), teacherId } : crud.editing!
    saveLesson({
      ...base,
      title: String(crud.values.title || 'Dars'), description: String(crud.values.description || ''),
      topicTitle: String(crud.values.topicTitle || ''),
      courseId: String(crud.values.courseId || myCourses[0]?.id || 'c1'),
      date: String(crud.values.date || ''), startTime: String(crud.values.startTime || ''), endTime: String(crud.values.endTime || ''),
      order: Number(crud.values.order) || 1, locked: Boolean(crud.values.locked), active: Boolean(crud.values.active),
    })
    crud.setEditing(null); crud.flash()
  }

  const columns: Column<Lesson>[] = [
    { key: 'title', label: 'Dars', render: (l) => <span className="font-semibold text-xs">#{l.order} · {l.title}</span> },
    { key: 'topic', label: 'Mavzu', render: (l) => <span className="text-xs text-slate-400">{l.topicTitle || '—'}</span> },
    { key: 'course', label: 'Kurs', render: (l) => <span className="text-xs text-slate-400">{myCourses.find((c) => c.id === l.courseId)?.title ?? '—'}</span> },
    { key: 'time', label: 'Sana / vaqt', render: (l) => <span className="text-[11px] text-slate-500">{l.date ? formatLessonDate(l.date) : '—'}<br />{formatLessonTime(l)}</span> },
    {
      key: 'active', label: 'Holat',
      render: (l) => {
        const status = lessonStatus(l)
        return <span className={cx('badge', statusBadgeClass[status])}>{statusLabels[status]}</span>
      },
    },
    { key: 'action', label: '', render: (l) => <CrudActions row={l} onEdit={() => crud.open(l, fields)} onDelete={() => crud.setRemoving(l)} /> },
  ]

  return (
    <div>
      <PageHeader eyebrow="Content" title="Darslar" subtitle="Faqat o‘z kurslaringiz darslari. Mavzu, sana va vaqtni boshqaring." actions={<button className="btn btn-primary" onClick={openNew}><Plus size={16} /> Yangi dars</button>} />
      <div className="flex flex-col md:flex-row md:items-center gap-3 mb-5">
        <SearchBar value={query} onChange={setQuery} placeholder="Dars qidirish..." className="md:w-72" />
        <select className="input md:w-64" value={courseFilter} onChange={(e) => setCourseFilter(e.target.value)}>
          <option value="all">Barcha kurslar</option>
          {myCourses.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}
        </select>
        <SavedHint show={crud.saved} />
      </div>
      <DataTable rows={visible} columns={columns} />
      <Modal open={crud.editing !== null} onClose={() => crud.setEditing(null)} title={crud.editing === 'new' ? 'Yangi dars' : 'Darsni tahrirlash'}
        subtitle="Dars mavzusi, sanasi, boshlanish va tugash vaqti"
        footer={<><button className="btn btn-ghost" onClick={() => crud.setEditing(null)}>Bekor</button><button className="btn btn-primary" onClick={submit}><Save size={15} /> Saqlash</button></>}>
        <FormBuilder fields={fields} values={crud.values} onChange={crud.setValues} />
      </Modal>
      <ConfirmDialog open={crud.removing !== null} message={`«${crud.removing?.title ?? ''}» darsini o‘chirish?`} onCancel={() => crud.setRemoving(null)} onConfirm={() => { if (crud.removing) deleteLesson(crud.removing.id); crud.flash() }} />
    </div>
  )
}

/* ---------------- TEACHER TOPICS ---------------- */
export function TeacherTopics() {
  const { topics, courses, lessons, currentUser, saveTopic, deleteTopic } = useStore()
  const teacherId = currentUser?.id ?? 'tch418'
  const myCourses = courses.filter((c) => c.teacherId === teacherId)
  const myCourseIds = myCourses.map((c) => c.id)
  const myLessons = lessons.filter((l) => myCourseIds.includes(l.courseId))
  const crud = useCrud<Topic>()
  const [query, setQuery] = useState('')
  const [courseFilter, setCourseFilter] = useState('all')
  const fields: FieldDef[] = [
    { name: 'title', label: 'Mavzu nomi', required: true },
    { name: 'description', label: 'Qisqa tavsif', type: 'textarea', full: true, rows: 2 },
    { name: 'courseId', label: 'Kurs', type: 'select', options: myCourses.map((c) => ({ value: c.id, label: c.title })) },
    { name: 'lessonId', label: 'Dars', type: 'select', options: myLessons.map((l) => ({ value: l.id, label: l.title })) },
    { name: 'content', label: 'Matn (har bir paragraf yangi qatorda)', type: 'textarea', full: true, rows: 5 },
    { name: 'images', label: 'Rasm URL (har biri yangi qatorda)', type: 'textarea', full: true, rows: 2 },
    { name: 'videoUrl', label: 'Video URL' },
    { name: 'codeLang', label: 'Kod tili', type: 'select', options: ['html', 'css', 'javascript', 'python', 'typescript'] },
    { name: 'code', label: 'Kod namunasi', type: 'textarea', full: true, rows: 4 },
    { name: 'examples', label: 'Misollar (har biri yangi qatorda)', type: 'textarea', full: true, rows: 3 },
    { name: 'order', label: 'Tartib', type: 'number', value: '1', min: 1 },
  ]
  const visible = topics.filter((t) =>
    myCourseIds.includes(t.courseId) &&
    (courseFilter === 'all' || t.courseId === courseFilter) &&
    t.title.toLowerCase().includes(query.toLowerCase()),
  )

  const submit = () => {
    const base = crud.editing === 'new' ? { id: uid('t'), teacherId, updatedAt: new Date().toISOString() } : crud.editing!
    const split = (v: unknown) => String(v || '').split('\n').map((s) => s.trim()).filter(Boolean)
    saveTopic({
      ...base,
      title: String(crud.values.title || 'Mavzu'), description: String(crud.values.description || ''),
      content: split(crud.values.content), images: split(crud.values.images), videoUrl: String(crud.values.videoUrl || ''),
      code: crud.values.code ? { language: String(crud.values.codeLang || 'javascript'), code: String(crud.values.code) } : undefined,
      examples: split(crud.values.examples),
      courseId: String(crud.values.courseId || myCourses[0]?.id || 'c1'), lessonId: String(crud.values.lessonId || myLessons[0]?.id || 'l1'),
      order: Number(crud.values.order) || 1, updatedAt: new Date().toISOString(),
    })
    crud.setEditing(null); crud.flash()
  }

  const openEdit = (t: Topic) => {
    crud.open(t, fields)
    crud.setValues((v) => ({
      ...v, content: t.content.join('\n'), images: t.images.join('\n'), examples: t.examples.join('\n'),
      code: t.code?.code ?? '', codeLang: t.code?.language ?? 'javascript',
    }))
  }
  const openNew = () => crud.open('new', fields)

  const columns: Column<Topic>[] = [
    { key: 'title', label: 'Mavzu', render: (t) => <span className="font-semibold text-xs">#{t.order} · {t.title}</span> },
    { key: 'course', label: 'Kurs', render: (t) => <span className="text-xs text-slate-400">{myCourses.find((c) => c.id === t.courseId)?.title ?? '—'}</span> },
    { key: 'content', label: 'Matn', render: (t) => <span className="text-[11px] text-slate-500">{t.content.length} paragraf · {t.code ? 'kod' : 'kodsiz'}</span> },
    { key: 'date', label: 'Yangilangan', render: (t) => <span className="text-[11px] text-slate-500">{formatDate(t.updatedAt)}</span> },
    { key: 'action', label: '', render: (t) => <CrudActions row={t} onEdit={() => openEdit(t)} onDelete={() => crud.setRemoving(t)} /> },
  ]

  return (
    <div>
      <PageHeader eyebrow="Content" title="Mavzular" subtitle="To‘liq dars materiallari: matn, rasm, video va kod." actions={<button className="btn btn-primary" onClick={openNew}><Plus size={16} /> Yangi mavzu</button>} />
      <div className="flex flex-col md:flex-row gap-4 mb-5">
        <SearchBar value={query} onChange={setQuery} placeholder="Mavzu qidirish..." className="md:w-64" />
        <Tabs tabs={[{ id: 'all', label: 'Barchasi' }, ...myCourses.map((c) => ({ id: c.id, label: c.title }))]} active={courseFilter} onChange={setCourseFilter} />
        <SavedHint show={crud.saved} />
      </div>
      <DataTable rows={visible} columns={columns} />
      <Modal open={crud.editing !== null} onClose={() => crud.setEditing(null)} title={crud.editing === 'new' ? 'Yangi mavzu' : 'Mavzuni tahrirlash'} width="max-w-3xl"
        footer={<><button className="btn btn-ghost" onClick={() => crud.setEditing(null)}>Bekor</button><button className="btn btn-primary" onClick={submit}>Saqlash</button></>}>
        <FormBuilder fields={fields} values={crud.values} onChange={crud.setValues} />
      </Modal>
      <ConfirmDialog open={crud.removing !== null} message={`«${crud.removing?.title}» mavzusini o‘chirish?`} onCancel={() => crud.setRemoving(null)} onConfirm={() => { if (crud.removing) deleteTopic(crud.removing.id); crud.flash() }} />
    </div>
  )
}

/* ---------------- TEACHER EXERCISES ---------------- */
export function TeacherExercises() {
  const { exercises, saveExercise, deleteExercise } = useStore()
  const crud = useCrud<Exercise>()
  const [query, setQuery] = useState('')
  const fields: FieldDef[] = [
    { name: 'title', label: 'Nomi', required: true },
    { name: 'category', label: 'Kategoriya', required: true, value: 'HTML' },
    { name: 'kind', label: 'Turi', type: 'select', options: ['mcq', 'tf', 'coding', 'drag', 'quiz'] },
    { name: 'question', label: 'Savol', type: 'textarea', full: true, rows: 3 },
    { name: 'options', label: 'Variantlar (har biri yangi qatorda)', type: 'textarea', full: true, rows: 3 },
    { name: 'answer', label: 'To‘g‘ri javob', required: true },
    { name: 'explanation', label: 'Tushuntirish', type: 'textarea', full: true, rows: 2 },
    { name: 'rewardXp', label: 'XP mukofoti', type: 'number', value: '30', min: 0 },
    { name: 'rewardCoins', label: 'Coin mukofoti', type: 'number', value: '20', min: 0 },
    { name: 'active', label: 'Faol', type: 'checkbox', hintText: 'Mashq ko‘rinsin', value: true },
  ]
  const visible = exercises.filter((e) => e.title.toLowerCase().includes(query.toLowerCase()))

  const submit = () => {
    const base = crud.editing === 'new' ? { id: uid('e') } : crud.editing!
    const split = (v: unknown) => String(v || '').split('\n').map((s) => s.trim()).filter(Boolean)
    saveExercise({
      ...base,
      title: String(crud.values.title || 'Mashq'), category: String(crud.values.category || 'Umumiy'),
      kind: (String(crud.values.kind || 'mcq') as Exercise['kind']), question: String(crud.values.question || ''),
      options: split(crud.values.options), answer: String(crud.values.answer || ''),
      explanation: String(crud.values.explanation || ''), rewardXp: Number(crud.values.rewardXp) || 0,
      rewardCoins: Number(crud.values.rewardCoins) || 0, active: Boolean(crud.values.active),
    })
    crud.setEditing(null); crud.flash()
  }
  const openEdit = (e: Exercise) => { crud.open(e, fields); crud.setValues((v) => ({ ...v, options: e.options.join('\n') })) }

  const columns: Column<Exercise>[] = [
    { key: 'title', label: 'Mashq', render: (e) => <span className="font-semibold text-xs">{e.title}</span> },
    { key: 'cat', label: 'Kategoriya', render: (e) => <span className="badge badge-purple">{e.category}</span> },
    { key: 'kind', label: 'Turi', render: (e) => <span className="text-xs text-slate-400">{e.kind.toUpperCase()}</span> },
    { key: 'reward', label: 'Mukofot', render: (e) => <span className="text-xs text-flame">+{e.rewardXp} XP</span> },
    { key: 'action', label: '', render: (e) => <CrudActions row={e} onEdit={() => openEdit(e)} onDelete={() => crud.setRemoving(e)} /> },
  ]

  return (
    <div>
      <PageHeader eyebrow="Assessment" title="Mashqlar" subtitle="Mashqlar yaratish va tahrirlash." actions={<button className="btn btn-primary" onClick={() => crud.open('new', fields)}><Plus size={16} /> Yangi mashq</button>} />
      <div className="flex items-center gap-3 mb-5"><SearchBar value={query} onChange={setQuery} placeholder="Mashq qidirish..." className="md:w-72" /><SavedHint show={crud.saved} /></div>
      <DataTable rows={visible} columns={columns} />
      <Modal open={crud.editing !== null} onClose={() => crud.setEditing(null)} title={crud.editing === 'new' ? 'Yangi mashq' : 'Mashqni tahrirlash'}
        footer={<><button className="btn btn-ghost" onClick={() => crud.setEditing(null)}>Bekor</button><button className="btn btn-primary" onClick={submit}>Saqlash</button></>}>
        <FormBuilder fields={fields} values={crud.values} onChange={crud.setValues} />
      </Modal>
      <ConfirmDialog open={crud.removing !== null} message={`«${crud.removing?.title}» mashqini o‘chirish?`} onCancel={() => crud.setRemoving(null)} onConfirm={() => { if (crud.removing) deleteExercise(crud.removing.id); crud.flash() }} />
    </div>
  )
}

/* ---------------- HOMEWORK ---------------- */
type HwDraft = {
  title: string
  description: string
  targetType: 'group' | 'student'
  targetId: string
  dueDate: string
  questions: HomeworkQuestion[]
}

const emptyQuestion = (): HomeworkQuestion => ({ id: uid('hq'), question: '', options: ['', '', '', ''], answer: '' })

function newDraft(defaultTargetId = ''): HwDraft {
  return {
    title: '',
    description: '',
    targetType: 'group',
    targetId: defaultTargetId,
    dueDate: new Date(Date.now() + 3 * 86400000).toISOString().slice(0, 10),
    questions: [emptyQuestion()],
  }
}

export function TeacherHomework() {
  const { users, groups, homework, homeworkSubmissions, currentUser, saveHomework, deleteHomework, gradeHomework } = useStore()
  const [tab, setTab] = useState<'homework' | 'submissions'>('homework')
  const [query, setQuery] = useState('')
  const [groupFilter, setGroupFilter] = useState('all')
  const [editing, setEditing] = useState<Homework | 'new' | null>(null)
  const [removing, setRemoving] = useState<Homework | null>(null)
  const [draft, setDraft] = useState<HwDraft>(newDraft(groups[0]?.id ?? ''))
  const [grading, setGrading] = useState<string | null>(null)
  const [gradePoints, setGradePoints] = useState('100')
  const [gradeStatus, setGradeStatus] = useState<'done' | 'not_done'>('done')
  const [gradeFeedback, setGradeFeedback] = useState('')
  const [saved, setSaved] = useState(false)

  const students = users.filter((u) => u.role === 'student')
  const teacherId = currentUser?.id ?? 'tch418'
  const ownedHomework = homework.filter((h) => h.teacherId === teacherId)
  const myGroupIds = [...new Set([
    ...groups.filter((g) => g.teacherId === teacherId).map((g) => g.id),
    ...ownedHomework.filter((h) => h.targetType === 'group').map((h) => h.targetId),
  ])]
  // 1-guruh va 3-guruh uchun berilgan vazifalar ham baholash uchun ko‘rinadi
  const myHomework = homework.filter((h) => h.teacherId === teacherId || (h.targetType === 'group' && myGroupIds.includes(h.targetId)))
  const mySubs = homeworkSubmissions.filter((s) => myHomework.some((h) => h.id === s.homeworkId))
  const hwGroupId = (h: Homework) => h.targetType === 'group'
    ? h.targetId
    : groups.find((g) => g.name === users.find((u) => u.id === h.targetId)?.group)?.id ?? ''
  const subGroupId = (s: HomeworkSubmission) => {
    const h = myHomework.find((x) => x.id === s.homeworkId)
    return h ? hwGroupId(h) : ''
  }
  const inGroup = (id: string) => groupFilter === 'all' || id === groupFilter

  const openNew = () => {
    setDraft(newDraft(groups[0]?.id ?? students[0]?.id ?? ''))
    setEditing('new')
  }
  const openEdit = (h: Homework) => {
    setDraft({
      title: h.title,
      description: h.description,
      targetType: h.targetType,
      targetId: h.targetId,
      dueDate: h.dueDate.slice(0, 10),
      questions: h.questions.map((q) => ({ ...q, options: [...q.options] })),
    })
    setEditing(h)
  }
  const flash = () => { setSaved(true); window.setTimeout(() => setSaved(false), 1800) }

  const save = () => {
    const targetStudentIds = draft.targetType === 'group'
      ? students.filter((s) => s.group === groups.find((g) => g.id === draft.targetId)?.name).map((s) => s.id)
      : draft.targetId ? [draft.targetId] : []
    const questions = draft.questions
      .map((q) => ({ ...q, question: q.question.trim(), options: q.options.map((o) => o.trim()).filter(Boolean), answer: q.answer.trim() }))
      .filter((q) => q.question && q.options.length >= 2 && q.answer)
    if (!draft.title.trim() || targetStudentIds.length === 0 || questions.length === 0) return
    const base: Homework = editing === 'new'
      ? { id: uid('h'), teacherId, createdAt: new Date().toISOString(), active: true, title: '', description: '', targetType: 'group', targetId: '', studentIds: [], questions: [], dueDate: '' }
      : (editing as Homework)
    saveHomework({
      ...base,
      title: draft.title.trim(),
      description: draft.description.trim(),
      targetType: draft.targetType,
      targetId: draft.targetId,
      studentIds: targetStudentIds,
      questions,
      dueDate: new Date(draft.dueDate || Date.now()).toISOString(),
      active: true,
    })
    setEditing(null)
    flash()
  }

  const updateQuestion = (id: string, patch: Partial<HomeworkQuestion>) => {
    setDraft((d) => ({ ...d, questions: d.questions.map((q) => q.id === id ? { ...q, ...patch } : q) }))
  }
  const updateOption = (qid: string, idx: number, value: string) => {
    setDraft((d) => ({
      ...d,
      questions: d.questions.map((q) => q.id !== qid ? q : { ...q, options: q.options.map((o, i) => i === idx ? value : o) }),
    }))
  }

  const groupHomework = myHomework.filter((h) => inGroup(hwGroupId(h)))
  const groupSubs = mySubs.filter((s) => inGroup(subGroupId(s)))
  const visibleHomework = groupHomework.filter((h) => h.title.toLowerCase().includes(query.toLowerCase()))
  const visibleSubs = groupSubs.filter((s) => {
    const student = users.find((u) => u.id === s.studentId)
    const hw = myHomework.find((h) => h.id === s.homeworkId)
    const hay = `${student?.name ?? ''} ${hw?.title ?? ''} ${s.status}`.toLowerCase()
    return hay.includes(query.toLowerCase())
  }).sort((a, b) => (b.submittedAt ?? b.createdAt).localeCompare(a.submittedAt ?? a.createdAt))

  const subStatusBadge = (s: typeof mySubs[number]) => {
    const map = {
      assigned: ['Belgilanmagan', ''],
      submitted: ['Topshirildi', 'badge-purple'],
      done: ['Qabul qilindi', 'badge-green'],
      not_done: ['Qilinmadi', 'badge-red'],
    } as const
    const [label, cls] = map[s.status]
    return <span className={cx('badge', cls)}>{label}</span>
  }

  const gradingSub = grading ? homeworkSubmissions.find((s) => s.id === grading) : null
  const gradingHw = gradingSub ? homework.find((h) => h.id === gradingSub.homeworkId) : null
  const gradingStudent = gradingSub ? users.find((u) => u.id === gradingSub.studentId) : null

  const hwColumns: Column<Homework>[] = [
    { key: 'title', label: 'Uyga vazifa', render: (h) => <div><p className="text-xs font-semibold">{h.title}</p><p className="text-[10px] text-slate-600 truncate max-w-[220px]">{h.description}</p></div> },
    { key: 'target', label: 'Kimga', render: (h) => <span className="text-xs text-slate-400">{h.targetType === 'group' ? groups.find((g) => g.id === h.targetId)?.name ?? 'Guruh' : users.find((u) => u.id === h.targetId)?.name ?? 'O‘quvchi'}</span> },
    { key: 'count', label: 'O‘quvchi', render: (h) => <span className="badge badge-cyan">{h.studentIds.length}</span> },
    { key: 'due', label: 'Muddat', render: (h) => <span className="text-[11px] text-slate-500">{formatDate(h.dueDate)}</span> },
    { key: 'progress', label: 'Holat', render: (h) => {
      const subs = homeworkSubmissions.filter((s) => s.homeworkId === h.id)
      const done = subs.filter((s) => s.status === 'done' || s.status === 'submitted').length
      return <span className="text-xs text-slate-300">{done}/{subs.length} topshirgan</span>
    } },
    { key: 'action', label: '', render: (h) => h.teacherId === teacherId
      ? <div className="flex gap-1"><button className="icon-btn !w-8 !h-8" onClick={() => openEdit(h)} title="Tahrirlash"><Edit3 size={14} /></button><button className="icon-btn !w-8 !h-8 hover:!text-rose-400" onClick={() => setRemoving(h)} title="O‘chirish"><Trash2 size={14} /></button></div>
      : <button className="btn btn-ghost !py-1.5 !px-3" onClick={() => { setGroupFilter(hwGroupId(h)); setQuery(h.title); setTab('submissions') }}>Baholash</button> },
  ]

  const subColumns: Column<HomeworkSubmission>[] = [
    { key: 'student', label: 'O‘quvchi', render: (s) => { const u = users.find((x) => x.id === s.studentId); return <div className="flex items-center gap-2"><Avatar name={u?.name ?? '?'} size="sm" color="#ff6b35" /><div><p className="text-xs font-semibold">{u?.name ?? s.studentId}</p><p className="text-[10px] text-slate-600">{u?.group ?? ''}</p></div></div> } },
    { key: 'hw', label: 'Uyga vazifa', render: (s) => <span className="text-xs text-slate-300">{myHomework.find((h) => h.id === s.homeworkId)?.title ?? '—'}</span> },
    { key: 'result', label: 'Natija', render: (s) => s.status === 'assigned' ? <span className="text-xs text-slate-600">—</span> : <span className="text-xs font-semibold text-nebula">{s.correct}/{s.total} · {s.percent}%</span> },
    { key: 'points', label: 'Ball', render: (s) => <span className={cx('text-xs font-bold', s.points != null ? 'text-flame' : 'text-slate-600')}>{s.points != null ? s.points : '—'}</span> },
    { key: 'status', label: 'Holat', render: (s) => subStatusBadge(s) },
    { key: 'action', label: '', render: (s) => <button className="btn btn-ghost !py-1.5 !px-3" onClick={() => { setGrading(s.id); setGradePoints(String(s.points ?? s.percent)); setGradeStatus(s.status === 'not_done' ? 'not_done' : 'done'); setGradeFeedback(s.feedback) }}>Baholash</button> },
  ]

  return (
    <div>
      <PageHeader eyebrow="Homework" title="Uyga vazifalar" subtitle="1-guruh va 3-guruh uchun ham natijani ko‘ring, topshiriqlarga baho qo‘ying."
        actions={<button className="btn btn-primary" onClick={openNew}><Plus size={16} /> Yangi uyga vazifa</button>} />

      <GlassCard className="p-4 mb-5 border-nebula/25">
        <div className="flex flex-wrap items-center gap-3">
          <div className="mr-auto">
            <p className="text-[11px] font-bold uppercase tracking-[.2em] text-cyber">Guruh bo‘yicha</p>
            <p className="text-xs text-slate-400 mt-1">1-guruh va 3-guruh topshiriqlarini ham baholash mumkin.</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button className={cx('btn !py-1.5 !px-3', groupFilter === 'all' ? 'btn-primary' : 'btn-ghost')} onClick={() => setGroupFilter('all')}>Barcha guruhlar</button>
            {groups.map((g) => (
              <button key={g.id} className={cx('btn !py-1.5 !px-3', groupFilter === g.id ? 'btn-primary' : 'btn-ghost')} onClick={() => setGroupFilter(g.id)}>{g.name}</button>
            ))}
          </div>
        </div>
      </GlassCard>

      <div className="flex flex-col md:flex-row gap-4 mb-5">
        <SearchBar value={query} onChange={setQuery} placeholder="Vazifa yoki o‘quvchi qidirish..." className="md:w-72" />
        <select className="input md:w-56" value={groupFilter} onChange={(e) => setGroupFilter(e.target.value)} aria-label="Guruh filtri">
          <option value="all">Barcha guruhlar</option>
          {groups.map((g) => <option key={g.id} value={g.id}>{g.name}</option>)}
        </select>
        <Tabs tabs={[{ id: 'homework', label: `Vazifalar (${groupHomework.length})` }, { id: 'submissions', label: `Topshiriqlar (${groupSubs.length})` }]} active={tab} onChange={(id) => setTab(id as 'homework' | 'submissions')} />
        {saved && <span className="text-xs text-emerald-400 self-center">✓ Saqlandi</span>}
      </div>

      <div className="grid sm:grid-cols-3 gap-4 mb-5">
        <StatCard label="Vazifalar" value={groupHomework.length} icon={BookOpen} tone="orange" />
        <StatCard label="Topshirildi" value={groupSubs.filter((s) => s.status === 'submitted' || s.status === 'done').length} icon={ClipboardCheck} tone="green" />
        <StatCard label="Baholanmagan" value={groupSubs.filter((s) => s.status === 'submitted' && s.points == null).length} icon={Award} tone="purple" />
      </div>

      {tab === 'homework' ? <DataTable rows={visibleHomework} columns={hwColumns} /> : <DataTable rows={visibleSubs} columns={subColumns} />}

      <Modal open={editing !== null} onClose={() => setEditing(null)} title={editing === 'new' ? 'Yangi uyga vazifa' : 'Uyga vazifani tahrirlash'} width="max-w-4xl"
        footer={<><button className="btn btn-ghost" onClick={() => setEditing(null)}>Bekor</button><button className="btn btn-primary" onClick={save}>Saqlash</button></>}>
        <div className="space-y-5">
          <div className="grid md:grid-cols-2 gap-4">
            <div className="md:col-span-2"><label className="field-label">Sarlavha *</label><input className="input" value={draft.title} onChange={(e) => setDraft((d) => ({ ...d, title: e.target.value }))} placeholder="Masalan: HTML uyga vazifasi" /></div>
            <div className="md:col-span-2"><label className="field-label">Tavsif</label><textarea className="input" rows={2} value={draft.description} onChange={(e) => setDraft((d) => ({ ...d, description: e.target.value }))} /></div>
            <div>
              <label className="field-label">Kimga</label>
              <select className="input" value={draft.targetType} onChange={(e) => {
                const tt = e.target.value as 'group' | 'student'
                setDraft((d) => ({ ...d, targetType: tt, targetId: tt === 'group' ? (groups[0]?.id ?? '') : (students[0]?.id ?? '') }))
              }}>
                <option value="group">Guruh</option>
                <option value="student">O‘quvchi</option>
              </select>
            </div>
            <div>
              <label className="field-label">{draft.targetType === 'group' ? 'Guruh' : 'O‘quvchi'}</label>
              <select className="input" value={draft.targetId} onChange={(e) => setDraft((d) => ({ ...d, targetId: e.target.value }))}>
                {draft.targetType === 'group'
                  ? groups.map((g) => <option key={g.id} value={g.id}>{g.name}</option>)
                  : students.map((s) => <option key={s.id} value={s.id}>{s.name} · {s.group}</option>)}
              </select>
            </div>
            <div><label className="field-label">Muddat</label><input type="date" className="input" value={draft.dueDate} onChange={(e) => setDraft((d) => ({ ...d, dueDate: e.target.value }))} /></div>
            <div className="flex items-end"><p className="text-[11px] text-slate-500">Savollarda kamida 2 ta variant va to‘g‘ri javob bo‘lsin.</p></div>
          </div>

          <div className="divider" />
          <div className="flex items-center justify-between">
            <p className="font-display font-semibold">Savollar</p>
            <button className="btn btn-ghost !py-1.5 !px-3" onClick={() => setDraft((d) => ({ ...d, questions: [...d.questions, emptyQuestion()] }))}><Plus size={14} /> Savol qo‘shish</button>
          </div>
          <div className="space-y-4">
            {draft.questions.map((q, qi) => (
              <div key={q.id} className="rounded-2xl border border-white/8 bg-white/[.02] p-4 space-y-3">
                <div className="flex items-center gap-2">
                  <span className="badge badge-cyan">{qi + 1}</span>
                  <input className="input flex-1" value={q.question} onChange={(e) => updateQuestion(q.id, { question: e.target.value })} placeholder="Savol matni" />
                  {draft.questions.length > 1 && <button className="icon-btn !w-8 !h-8 hover:!text-rose-400" onClick={() => setDraft((d) => ({ ...d, questions: d.questions.filter((x) => x.id !== q.id) }))}><Trash2 size={14} /></button>}
                </div>
                <div className="grid sm:grid-cols-2 gap-2">
                  {q.options.map((opt, oi) => (
                    <input key={oi} className="input" value={opt} onChange={(e) => updateOption(q.id, oi, e.target.value)} placeholder={`Variant ${oi + 1}`} />
                  ))}
                </div>
                <div>
                  <label className="field-label">To‘g‘ri javob</label>
                  <select className="input" value={q.answer} onChange={(e) => updateQuestion(q.id, { answer: e.target.value })}>
                    <option value="">Tanlang...</option>
                    {q.options.filter((o) => o.trim()).map((o) => <option key={o} value={o}>{o}</option>)}
                  </select>
                </div>
              </div>
            ))}
          </div>
        </div>
      </Modal>

      <ConfirmDialog open={removing !== null} message={`«${removing?.title}» uyga vazifasini o‘chirishni tasdiqlang?`} onCancel={() => setRemoving(null)}
        onConfirm={() => { if (removing) deleteHomework(removing.id); flash() }} />

      <Modal open={grading !== null} onClose={() => setGrading(null)} title="Uyga vazifani baholash"
        subtitle={gradingStudent && gradingHw ? `${gradingStudent.name} · ${gradingHw.title}` : ''}
        footer={<>
          <button className="btn btn-ghost" onClick={() => setGrading(null)}>Bekor</button>
          <button className="btn btn-primary" onClick={() => {
            if (!grading) return
            gradeHomework(grading, Number(gradePoints) || 0, gradeStatus, gradeFeedback.trim())
            setGrading(null); flash()
          }}>Saqlash</button>
        </>}>
        {gradingSub && (
          <div className="space-y-4">
            <div className="grid grid-cols-3 gap-3 text-center">
              <div className="rounded-xl border border-white/8 bg-white/[.02] p-3"><p className="text-[10px] text-slate-500">To‘g‘ri</p><p className="font-display font-bold text-nebula">{gradingSub.correct}/{gradingSub.total}</p></div>
              <div className="rounded-xl border border-white/8 bg-white/[.02] p-3"><p className="text-[10px] text-slate-500">Foiz</p><p className="font-display font-bold text-flame">{gradingSub.percent}%</p></div>
              <div className="rounded-xl border border-white/8 bg-white/[.02] p-3"><p className="text-[10px] text-slate-500">Holat</p><div className="mt-1">{subStatusBadge(gradingSub)}</div></div>
            </div>
            <div><label className="field-label">Ball (0-100)</label><input type="number" min={0} max={100} className="input" value={gradePoints} onChange={(e) => setGradePoints(e.target.value)} /></div>
            <div>
              <label className="field-label">Holat</label>
              <select className="input" value={gradeStatus} onChange={(e) => setGradeStatus(e.target.value as 'done' | 'not_done')}>
                <option value="done">Qabul qilindi (qildi)</option>
                <option value="not_done">Qilinmadi</option>
              </select>
            </div>
            <div><label className="field-label">Izoh</label><textarea className="input" rows={3} value={gradeFeedback} onChange={(e) => setGradeFeedback(e.target.value)} placeholder="O‘quvchiga izoh..." /></div>
          </div>
        )}
      </Modal>
    </div>
  )
}

/* ---------------- ATTENDANCE ---------------- */
export function Attendance() {
  const { users, attendance, markAttendance } = useStore()
  const [date, setDate] = useState(today())
  const students = users.filter((u) => u.role === 'student')
  const day = attendance[date] ?? {}
  const present = students.filter((s) => day[s.id] === 'present').length
  const absent = students.filter((s) => day[s.id] === 'absent').length

  const columns: Column<User>[] = [
    { key: 'name', label: 'O‘quvchi', render: (u) => <div className="flex items-center gap-3"><Avatar name={u.name} size="sm" color="#ff6b35" /><div><p className="text-xs font-semibold">{u.name}</p><p className="text-[10px] text-slate-600">{u.group}</p></div></div> },
    { key: 'present', label: 'Kelgan', render: (u) => <button onClick={() => markAttendance(date, u.id, 'present')} className={cx('btn !py-1.5 !px-3', day[u.id] === 'present' ? 'btn-cyan' : 'btn-ghost')}><CheckCircle2 size={14} /> Kelgan</button> },
    { key: 'late', label: 'Kechikkan', render: (u) => <button onClick={() => markAttendance(date, u.id, 'late')} className={cx('btn !py-1.5 !px-3', day[u.id] === 'late' ? 'btn-purple' : 'btn-ghost')}>Kechikkan</button> },
    { key: 'absent', label: 'Kelmagan', render: (u) => <button onClick={() => markAttendance(date, u.id, 'absent')} className={cx('btn !py-1.5 !px-3', day[u.id] === 'absent' ? 'btn-danger' : 'btn-ghost')}><XCircle size={14} /> Kelmagan</button> },
    { key: 'state', label: 'Holat', render: (u) => <span className={cx('badge', day[u.id] === 'present' ? 'badge-green' : day[u.id] === 'late' ? 'badge-purple' : day[u.id] === 'absent' ? 'badge-red' : '')}>{day[u.id] === 'present' ? 'Kelgan' : day[u.id] === 'late' ? 'Kechikkan' : day[u.id] === 'absent' ? 'Kelmagan' : 'Belgilanmagan'}</span> },
  ]

  return (
    <div>
      <PageHeader eyebrow="Tracking" title="Davomat" subtitle="Kunlik ishtirokni belgilang." actions={<input type="date" className="input !w-auto" value={date} onChange={(e) => setDate(e.target.value)} />} />
      <div className="grid sm:grid-cols-3 gap-4 mb-5">
        <StatCard label="Jami o‘quvchi" value={students.length} icon={Users} tone="orange" />
        <StatCard label="Kelgan" value={present} icon={CheckCircle2} tone="green" />
        <StatCard label="Kelmagan" value={absent} icon={XCircle} tone="purple" />
      </div>
      <DataTable rows={students} columns={columns} pageSize={12} />
    </div>
  )
}

/* ---------------- RESULTS ---------------- */
export function Results() {
  const { users, topics, lessons, courses, exercises, transactions } = useStore()
  const students = users.filter((u) => u.role === 'student').sort((a, b) => b.xp - a.xp)
  const chartData = students.slice(0, 8).map((s) => ({ name: s.name.split(' ')[0], value: s.xp }))

  const columns: Column<User>[] = [
    { key: 'name', label: 'O‘quvchi', render: (u) => <span className="text-xs font-semibold">{u.name}</span> },
    { key: 'level', label: 'Level', render: (u) => <span className="badge badge-purple">{levelFromXp(u.xp, 100)}</span> },
    { key: 'xp', label: 'XP', render: (u) => <span className="text-xs text-nebula font-bold">{u.xp}</span> },
    { key: 'topics', label: 'Mavzu', render: (u) => <span className="text-xs">{u.completedTopics.length}/{topics.length}</span> },
    { key: 'lessons', label: 'Dars', render: (u) => <span className="text-xs">{u.completedLessons.length}/{lessons.length}</span> },
    { key: 'ex', label: 'Mashq', render: (u) => <span className="text-xs">{u.completedExercises.length}/{exercises.length}</span> },
    { key: 'progress', label: 'Progress', render: (u) => <div className="w-24"><ProgressBar value={pct(u.completedTopics.length, topics.length)} /></div> },
  ]

  return (
    <div>
      <PageHeader eyebrow="Analytics" title="Natijalar" subtitle="O‘quvchilarning o‘sish dinamikasi." />
      <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-6">
        <StatCard label="O‘quvchilar" value={students.length} icon={Users} tone="orange" />
        <StatCard label="Kurslar" value={courses.length} icon={BookOpen} tone="purple" />
        <StatCard label="Jami XP" value={students.reduce((a, s) => a + s.xp, 0)} icon={Zap} tone="cyan" />
        <StatCard label="Operatsiyalar" value={transactions.length} icon={Award} tone="green" />
      </div>
      <div className="grid xl:grid-cols-2 gap-5 mb-6">
        <BarChartCard title="XP bo‘yicha top 8" data={chartData} color="#ff6b35" />
        <AreaChartCard title="Umumiy jarayon" data={[{ name: '1-hafta', value: 20 }, { name: '2-hafta', value: 38 }, { name: '3-hafta', value: 55 }, { name: '4-hafta', value: 78 }]} color="#22d3ee" />
      </div>
      <DataTable rows={students} columns={columns} pageSize={10} />
    </div>
  )
}

/* ---------------- TEACHER SCHEDULE ---------------- */
export function TeacherSchedule() {
  const { schedule, groups, currentUser } = useStore()
  const teacherId = currentUser?.id ?? ''
  const [groupFilter, setGroupFilter] = useState('all')
  const mySlots = schedule
    .filter((s) => s.teacherId === teacherId)
    .filter((s) => groupFilter === 'all' || s.groupId === groupFilter)
    .sort((a, b) => WEEKDAYS.indexOf(a.day) - WEEKDAYS.indexOf(b.day) || a.startTime.localeCompare(b.startTime))
  const groupName = (id: string) => groups.find((g) => g.id === id)?.name ?? '—'
  const hours = mySlots.reduce((sum, s) => sum + Math.max(0, (Number(s.endTime.slice(0, 2)) * 60 + Number(s.endTime.slice(3)) - Number(s.startTime.slice(0, 2)) * 60 - Number(s.startTime.slice(3))) / 60), 0)

  return (
    <div>
      <PageHeader eyebrow="Schedule" title="Dars jadvali" subtitle="Admin tuzgan jadval bo‘yicha sizga biriktirilgan darslar. Har guruhning jadvali alohida."
        actions={<select className="input md:w-56" value={groupFilter} onChange={(e) => setGroupFilter(e.target.value)} aria-label="Guruh filtri"><option value="all">Barcha guruhlar</option>{groups.map((g) => <option key={g.id} value={g.id}>{g.name}</option>)}</select>} />
      <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-6">
        <StatCard label="Darslar" value={mySlots.length} icon={CalendarCheck} tone="orange" />
        <StatCard label="Guruhlar" value={new Set(mySlots.map((s) => s.groupId)).size} icon={Users} tone="purple" />
        <StatCard label="Haftalik soat" value={hours.toFixed(1)} icon={Clock} tone="cyan" />
        <StatCard label="Band kunlar" value={new Set(mySlots.map((s) => s.day)).size} icon={Award} tone="green" />
      </div>
      <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-4">
        {WEEKDAYS.map((day) => {
          const lessons = mySlots.filter((s) => s.day === day)
          return (
            <GlassCard key={day} className={cx('p-4', lessons.length === 0 && 'opacity-60')}>
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-display font-bold text-sm">{day}</h3>
                <span className="badge badge-cyan">{lessons.length} dars</span>
              </div>
              <div className="space-y-2">
                {lessons.map((s) => (
                  <div key={s.id} className="rounded-xl border border-flame/20 bg-flame/[.05] p-3">
                    <p className="text-xs font-bold text-starlight">{s.subject}</p>
                    <p className="text-[11px] text-flame mt-1 flex items-center gap-1"><Clock size={11} /> {s.startTime} – {s.endTime}</p>
                    <div className="flex items-center justify-between mt-2 gap-2">
                      <span className="badge badge-purple !text-[9px]">{groupName(s.groupId)}</span>
                      <span className="text-[10px] text-slate-500">{s.room || 'Xona yo‘q'}</span>
                    </div>
                    {s.note && <p className="text-[10px] text-slate-600 mt-2">{s.note}</p>}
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

/* ---------------- TEACHER EXAMS ---------------- */
type ExamDraft = {
  title: string
  description: string
  groupId: string
  durationMinutes: number
  questions: ExamQuestion[]
}

const emptyExamQuestion = (): ExamQuestion => ({ id: uid('eq'), question: '', kind: 'single', options: ['', '', '', ''], answer: '', answers: [] })

export function TeacherExams() {
  const { exams, examSubmissions, groups, users, currentUser, saveExam, deleteExam, sendNotification } = useStore()
  const teacherId = currentUser?.id ?? ''
  const [tab, setTab] = useState<'exams' | 'results'>('exams')
  const [editing, setEditing] = useState<Exam | 'new' | null>(null)
  const [removing, setRemoving] = useState<Exam | null>(null)
  const [resultExam, setResultExam] = useState('all')
  const [saved, setSaved] = useState(false)
  const [draft, setDraft] = useState<ExamDraft>({ title: '', description: '', groupId: groups[0]?.id ?? '', durationMinutes: 20, questions: [emptyExamQuestion()] })

  const myExams = exams.filter((e) => e.teacherId === teacherId)
  const groupName = (id: string) => groups.find((g) => g.id === id)?.name ?? '—'
  const results = examSubmissions.filter((s) => myExams.some((e) => e.id === s.examId) && (resultExam === 'all' || s.examId === resultExam))
  const flash = () => { setSaved(true); window.setTimeout(() => setSaved(false), 1800) }

  const openNew = () => {
    setDraft({ title: '', description: '', groupId: groups[0]?.id ?? '', durationMinutes: 20, questions: [emptyExamQuestion()] })
    setEditing('new')
  }
  const openEdit = (e: Exam) => {
    setDraft({ title: e.title, description: e.description, groupId: e.groupId, durationMinutes: e.durationMinutes, questions: e.questions.map((q) => ({ ...q, options: [...q.options], answers: [...(q.answers ?? [])] })) })
    setEditing(e)
  }
  const updateQuestion = (id: string, patch: Partial<ExamQuestion>) => setDraft((d) => ({ ...d, questions: d.questions.map((q) => q.id === id ? { ...q, ...patch } : q) }))
  const updateOption = (qid: string, idx: number, value: string) => setDraft((d) => ({ ...d, questions: d.questions.map((q) => q.id === qid ? { ...q, options: q.options.map((o, i) => i === idx ? value : o) } : q) }))

  const save = () => {
    const questions = draft.questions.map((q) => {
      const options = q.options.map((o) => o.trim()).filter(Boolean)
      const answers = q.kind === 'multi' ? (q.answers ?? []).filter((a) => options.includes(a)) : []
      return {
        ...q, question: q.question.trim(), options, answers,
        answer: q.kind === 'multi' ? answers.join(' | ') : q.answer.trim(),
      }
    }).filter((q) => q.question && q.options.length >= 2 && (q.kind === 'multi' ? (q.answers?.length ?? 0) > 0 : q.answer))
    if (!draft.title.trim() || !draft.groupId || questions.length === 0 || draft.durationMinutes <= 0) return
    const base: Exam = editing === 'new' || !editing
      ? { id: uid('ex'), title: '', description: '', teacherId, groupId: '', durationMinutes: 20, questions: [], active: true, createdAt: new Date().toISOString() }
      : editing
    saveExam({ ...base, title: draft.title.trim(), description: draft.description.trim(), groupId: draft.groupId, durationMinutes: Number(draft.durationMinutes), questions, active: true })
    sendNotification(editing === 'new' || !editing ? 'Yangi imtihon' : 'Imtihon yangilandi',
      `${draft.title.trim()} · ${groupName(draft.groupId)} · ${draft.durationMinutes} daqiqa · ${questions.length} savol`,
      { kind: 'group', groupId: draft.groupId })
    setEditing(null); flash()
  }

  const publish = (e: Exam) => {
    sendNotification('Imtihon boshlashga tayyor', `${e.title}\n${groupName(e.groupId)} · ${e.durationMinutes} daqiqa · ${e.questions.length} savol`, { kind: 'group', groupId: e.groupId })
    flash()
  }

  const examColumns: Column<Exam>[] = [
    { key: 'title', label: 'Imtihon', render: (e) => <div><p className="text-xs font-semibold">{e.title}</p><p className="text-[10px] text-slate-600 truncate max-w-[240px]">{e.description}</p></div> },
    { key: 'group', label: 'Guruh', render: (e) => <span className="badge badge-cyan">{groupName(e.groupId)}</span> },
    { key: 'questions', label: 'Savollar', render: (e) => <span className="badge badge-purple">{e.questions.length}</span> },
    { key: 'time', label: 'Vaqt', render: (e) => <span className="text-xs text-slate-300">{e.durationMinutes} daqiqa</span> },
    { key: 'date', label: 'Yaratilgan', render: (e) => <span className="text-[11px] text-slate-500">{formatDate(e.createdAt)}</span> },
    { key: 'actions', label: '', render: (e) => <div className="flex items-center gap-1"><button className="btn btn-ghost !py-1.5 !px-2" onClick={() => publish(e)}><Send size={13} /> Yuborish</button><button className="icon-btn !w-8 !h-8" onClick={() => openEdit(e)} title="Tahrirlash"><Edit3 size={14} /></button><button className="icon-btn !w-8 !h-8 hover:!text-rose-400" onClick={() => setRemoving(e)} title="O‘chirish"><Trash2 size={14} /></button></div> },
  ]

  const resultColumns: Column<typeof results[number]>[] = [
    { key: 'student', label: 'O‘quvchi', render: (s) => { const u = users.find((x) => x.id === s.studentId); return <div className="flex items-center gap-2"><Avatar name={u?.name ?? '?'} size="sm" color="#8b5cf6" /><div><p className="text-xs font-semibold">{u?.name ?? s.studentId}</p><p className="text-[10px] text-slate-600">{u?.group ?? ''}</p></div></div> } },
    { key: 'exam', label: 'Imtihon', render: (s) => <span className="text-xs text-slate-300">{myExams.find((e) => e.id === s.examId)?.title ?? '—'}</span> },
    { key: 'correct', label: 'To‘g‘ri', render: (s) => <span className="text-xs font-bold text-nebula">{s.correct}/{s.total}</span> },
    { key: 'percent', label: 'Foiz', render: (s) => <span className="text-xs font-bold text-cyber">{s.percent}%</span> },
    { key: 'score', label: 'Ball', render: (s) => <span className="text-xs font-bold text-flame">{s.score}</span> },
    { key: 'date', label: 'Topshirilgan', render: (s) => <span className="text-[11px] text-slate-500">{new Date(s.submittedAt).toLocaleString('uz-UZ')}</span> },
  ]

  return (
    <div>
      <PageHeader eyebrow="Assessment" title="Testlar va imtihonlar" subtitle="Guruhga imtihon yarating, savollar kiriting va natijalarni kuzating."
        actions={<button className="btn btn-primary" onClick={openNew}><Plus size={16} /> Yangi imtihon</button>} />
      {saved && <div className="mb-5 text-xs text-emerald-400">✓ Saqlandi va guruhga yuborildi</div>}
      <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-6">
        <StatCard label="Imtihonlar" value={myExams.length} icon={ClipboardList} tone="orange" />
        <StatCard label="Savollar" value={myExams.reduce((a, e) => a + e.questions.length, 0)} icon={ListChecks} tone="purple" />
        <StatCard label="Topshiriqlar" value={results.length} icon={ClipboardCheck} tone="cyan" />
        <StatCard label="O‘rtacha ball" value={results.length ? Math.round(results.reduce((a, s) => a + s.score, 0) / results.length) : '—'} icon={Award} tone="green" />
      </div>
      <div className="flex flex-wrap items-center gap-3 mb-5">
        <Tabs tabs={[{ id: 'exams', label: 'Imtihonlar' }, { id: 'results', label: `Natijalar (${results.length})` }]} active={tab} onChange={(id) => setTab(id as 'exams' | 'results')} />
        {tab === 'results' && <select className="input md:w-56" value={resultExam} onChange={(e) => setResultExam(e.target.value)}><option value="all">Barcha imtihonlar</option>{myExams.map((e) => <option key={e.id} value={e.id}>{e.title}</option>)}</select>}
      </div>
      {tab === 'exams' ? <DataTable rows={myExams} columns={examColumns} pageSize={10} empty="Hali imtihon yaratilmagan" /> : <DataTable rows={results} columns={resultColumns} pageSize={12} empty="Hali natija yo‘q" />}

      <Modal open={editing !== null} onClose={() => setEditing(null)} title={editing === 'new' || !editing ? 'Yangi imtihon' : 'Imtihonni tahrirlash'} width="max-w-4xl"
        footer={<><button className="btn btn-ghost" onClick={() => setEditing(null)}>Bekor</button><button className="btn btn-primary" onClick={save}>Saqlash va yuborish</button></>}>
        <div className="space-y-5">
          <div className="grid md:grid-cols-2 gap-4">
            <div className="md:col-span-2"><label className="field-label">Imtihon nomi *</label><input className="input" value={draft.title} onChange={(e) => setDraft((d) => ({ ...d, title: e.target.value }))} placeholder="Masalan: Frontend bilimlari" /></div>
            <div className="md:col-span-2"><label className="field-label">Tavsif</label><textarea className="input" rows={2} value={draft.description} onChange={(e) => setDraft((d) => ({ ...d, description: e.target.value }))} /></div>
            <div><label className="field-label">Guruh *</label><select className="input" value={draft.groupId} onChange={(e) => setDraft((d) => ({ ...d, groupId: e.target.value }))}>{groups.map((g) => <option key={g.id} value={g.id}>{g.name}</option>)}</select></div>
            <div><label className="field-label">Vaqt (daqiqa) *</label><input type="number" min={1} className="input" value={draft.durationMinutes} onChange={(e) => setDraft((d) => ({ ...d, durationMinutes: Number(e.target.value) }))} /></div>
          </div>
          <div className="divider" />
          <div className="flex items-center justify-between"><p className="font-display font-semibold">Savollar</p><button className="btn btn-ghost !py-1.5 !px-3" onClick={() => setDraft((d) => ({ ...d, questions: [...d.questions, emptyExamQuestion()] }))}><Plus size={14} /> Savol qo‘shish</button></div>
          <div className="space-y-4">
            {draft.questions.map((q, qi) => {
              const answers = q.answers ?? []
              return (
                <div key={q.id} className="rounded-2xl border border-white/8 bg-white/[.02] p-4 space-y-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="badge badge-cyan">{qi + 1}</span>
                    <input className="input flex-1 min-w-[200px]" value={q.question} onChange={(e) => updateQuestion(q.id, { question: e.target.value })} placeholder="Savol matni" />
                    <select className="input !w-44" value={q.kind} onChange={(e) => { const kind = e.target.value as ExamQuestion['kind']; updateQuestion(q.id, { kind, answer: kind === 'tf' && q.options.filter(Boolean).length >= 2 ? q.options[0] : '', answers: [] }) }}>
                      <option value="single">Bir javobli</option>
                      <option value="multi">Bir nechta javobli</option>
                      <option value="tf">To‘g‘ri / noto‘g‘ri</option>
                    </select>
                    {draft.questions.length > 1 && <button className="icon-btn !w-8 !h-8 hover:!text-rose-400" onClick={() => setDraft((d) => ({ ...d, questions: d.questions.filter((x) => x.id !== q.id) }))}><Trash2 size={14} /></button>}
                  </div>
                  <div className="grid sm:grid-cols-2 gap-2">
                    {q.options.map((opt, oi) => (
                      <input key={oi} className="input" value={opt} onChange={(e) => updateOption(q.id, oi, e.target.value)} placeholder={`Variant ${oi + 1}`} />
                    ))}
                  </div>
                  <div>
                    <p className="field-label">{q.kind === 'multi' ? 'To‘g‘ri javoblar (bir nechta)' : 'To‘g‘ri javob'}</p>
                    <div className="flex flex-wrap gap-2">
                      {q.options.filter((o) => o.trim()).map((opt) => {
                        const checked = q.kind === 'multi' ? answers.includes(opt) : q.answer === opt
                        return (
                          <button key={opt} type="button" onClick={() => {
                            if (q.kind === 'multi') {
                              const next = checked ? answers.filter((a) => a !== opt) : [...answers, opt]
                              updateQuestion(q.id, { answers: next, answer: next.join(' | ') })
                            } else updateQuestion(q.id, { answer: opt })
                          }} className={cx('badge transition-all', checked ? 'badge-green' : 'hover:text-white')}>
                            {checked ? <Check size={11} className="inline mr-1" /> : <X size={11} className="inline mr-1 opacity-40" />}{opt}
                          </button>
                        )
                      })}
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </Modal>
      <ConfirmDialog open={removing !== null} message={`«${removing?.title}» imtihonini o‘chirishni tasdiqlang?`} onCancel={() => setRemoving(null)}
        onConfirm={() => { if (removing) deleteExam(removing.id); flash() }} />
    </div>
  )
}

/* ---------------- MESSAGES ---------------- */
export function Messages() {
  const { notifications, currentUser, notify, markRead, markAllRead } = useStore()
  const [title, setTitle] = useState('')
  const [body, setBody] = useState('')
  const [audience, setAudience] = useState('all')
  const my = notifications.filter((n) => !n.userId || n.userId === currentUser?.id)
  const unread = my.filter((n) => !n.read).length

  const send = () => {
    if (!title.trim() || !body.trim()) return
    notify(title, body, audience === 'all' ? undefined : currentUser?.id)
    setTitle(''); setBody('')
  }

  return (
    <div>
      <PageHeader eyebrow="Communication" title="Xabarlar" subtitle="Bildirishnomalar va o‘quvchilarga xabar." actions={<span className="badge badge-orange">{unread} o‘qilmagan</span>} />
      <div className="grid lg:grid-cols-[1fr_340px] gap-5">
        <GlassCard className="p-5">
          <SectionTitle title="Bildirishnomalar" action={<button className="text-xs text-flame hover:underline" onClick={() => markAllRead(currentUser?.id)}>Barchasini o‘qish</button>} />
          <div className="space-y-2 max-h-[600px] overflow-y-auto pr-1">
            {my.map((n) => (
              <button key={n.id} onClick={() => markRead(n.id)} className={cx('w-full text-left rounded-xl border p-4 transition-all', n.read ? 'border-white/6 bg-white/[.02]' : 'border-flame/25 bg-flame/[.05]')}>
                <div className="flex items-center gap-2"><span className={cx('w-2 h-2 rounded-full', n.read ? 'bg-slate-600' : 'bg-flame pulse-dot')} /><p className="text-sm font-semibold">{n.title}</p><span className="ml-auto text-[10px] text-slate-600">{timeAgo(n.date)}</span></div>
                <p className="text-xs text-slate-400 mt-2 pl-4">{n.body}</p>
              </button>
            ))}
            {my.length === 0 && <p className="text-sm text-slate-500 text-center py-10">Xabar yo‘q</p>}
          </div>
        </GlassCard>
        <GlassCard className="p-5 h-fit">
          <SectionTitle title="Yangi xabar" hint="Bildirishnoma yuborish" />
          <div className="space-y-4">
            <div><label className="field-label">Kimga</label><select className="input" value={audience} onChange={(e) => setAudience(e.target.value)}><option value="all">Barchaga</option><option value="me">Faqat menga</option></select></div>
            <div><label className="field-label">Sarlavha</label><input className="input" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Xabar sarlavhasi" /></div>
            <div><label className="field-label">Matn</label><textarea className="input" rows={4} value={body} onChange={(e) => setBody(e.target.value)} placeholder="Xabar matni..." /></div>
            <button className="btn btn-primary w-full" onClick={send}><Send size={15} /> Yuborish</button>
          </div>
        </GlassCard>
      </div>
      <div className="flex items-center gap-2 mt-5 text-[11px] text-slate-600"><Mail size={13} /> Xabarlar localStorage’da saqlanadi.</div>
    </div>
  )
}
