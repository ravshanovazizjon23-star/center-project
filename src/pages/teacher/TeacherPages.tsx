import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  ArrowLeft, Award, BookOpen, CalendarCheck, CheckCircle2, Coins, Edit3,
  GraduationCap, ListChecks, Mail, Plus, Send, Trash2, Trophy, Users, XCircle, Zap,
} from 'lucide-react'
import { useStore } from '../../store/StoreContext'
import { AreaChartCard, BarChartCard, DonutChartCard } from '../../components/charts'
import {
  Avatar, ConfirmDialog, DataTable, EmptyState, GlassCard, Modal, PageHeader,
  ProgressBar, SearchBar, SectionTitle, StatCard, Tabs, type Column,
} from '../../components/ui'
import { FormBuilder, type FieldDef, type FormValues } from '../../components/fields'
import { cx, formatDate, levelFromXp, pct, timeAgo, uid } from '../../lib/utils'
import type { Course, Exercise, Lesson, Topic, User } from '../../types'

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
  const { courses, users, saveCourse, deleteCourse } = useStore()
  const crud = useCrud<Course>()
  const [query, setQuery] = useState('')
  const fields: FieldDef[] = [
    { name: 'title', label: 'Nomi', required: true },
    { name: 'description', label: 'Tavsif', type: 'textarea', full: true },
    { name: 'category', label: 'Kategoriya', required: true },
    { name: 'cover', label: 'Emoji / ikonka', value: '🚀' },
    { name: 'teacherId', label: 'O‘qituvchi', type: 'select', options: users.filter((u) => u.role === 'teacher').map((u) => ({ value: u.id, label: u.name })) },
    { name: 'order', label: 'Tartib', type: 'number', value: '1', min: 1 },
    { name: 'active', label: 'Faol', type: 'checkbox', hintText: 'Kurs ko‘rinsin', value: true },
  ]
  const visible = courses.filter((c) => c.title.toLowerCase().includes(query.toLowerCase()))

  const submit = () => {
    const base = crud.editing === 'new' ? { id: uid('c') } : crud.editing!
    saveCourse({
      ...base,
      title: String(crud.values.title || 'Kurs'), description: String(crud.values.description || ''),
      category: String(crud.values.category || 'Umumiy'), cover: String(crud.values.cover || '🚀'),
      teacherId: String(crud.values.teacherId || users.find((u) => u.role === 'teacher')?.id || '9001'),
      order: Number(crud.values.order) || 1, active: Boolean(crud.values.active),
    })
    crud.setEditing(null); crud.flash()
  }

  const columns: Column<Course>[] = [
    { key: 'title', label: 'Kurs', render: (c) => <span className="font-semibold text-xs">{c.cover} {c.title}</span> },
    { key: 'cat', label: 'Kategoriya', render: (c) => <span className="badge badge-purple">{c.category}</span> },
    { key: 'teacher', label: 'O‘qituvchi', render: (c) => <span className="text-xs text-slate-400">{users.find((u) => u.id === c.teacherId)?.name ?? '—'}</span> },
    { key: 'active', label: 'Holat', render: (c) => <span className={cx('badge', c.active ? 'badge-green' : 'badge-red')}>{c.active ? 'Faol' : 'Yashirin'}</span> },
    { key: 'action', label: '', render: (c) => <CrudActions row={c} onEdit={() => crud.open(c, fields)} onDelete={() => crud.setRemoving(c)} /> },
  ]

  return (
    <div>
      <PageHeader eyebrow="Content" title="Kurslar" subtitle="Kurslarni yarating va tahrirlang." actions={<button className="btn btn-primary" onClick={() => crud.open('new', fields)}><Plus size={16} /> Yangi kurs</button>} />
      <div className="flex items-center gap-3 mb-5"><SearchBar value={query} onChange={setQuery} placeholder="Kurs qidirish..." className="md:w-72" /><SavedHint show={crud.saved} /></div>
      <DataTable rows={visible} columns={columns} />
      <Modal open={crud.editing !== null} onClose={() => crud.setEditing(null)} title={crud.editing === 'new' ? 'Yangi kurs' : 'Kursni tahrirlash'}
        footer={<><button className="btn btn-ghost" onClick={() => crud.setEditing(null)}>Bekor</button><button className="btn btn-primary" onClick={submit}>Saqlash</button></>}>
        <FormBuilder fields={fields} values={crud.values} onChange={crud.setValues} />
      </Modal>
      <ConfirmDialog open={crud.removing !== null} message={`«${crud.removing?.title}» kursini o‘chirishni tasdiqlang?`} onCancel={() => crud.setRemoving(null)} onConfirm={() => { if (crud.removing) deleteCourse(crud.removing.id); crud.flash() }} />
    </div>
  )
}

/* ---------------- TEACHER LESSONS ---------------- */
export function TeacherLessons() {
  const { lessons, courses, currentUser, saveLesson, deleteLesson } = useStore()
  const crud = useCrud<Lesson>()
  const [query, setQuery] = useState('')
  const fields: FieldDef[] = [
    { name: 'title', label: 'Dars nomi', required: true },
    { name: 'description', label: 'Tavsif', type: 'textarea', full: true },
    { name: 'courseId', label: 'Kurs', type: 'select', options: courses.map((c) => ({ value: c.id, label: c.title })) },
    { name: 'order', label: 'Tartib raqami', type: 'number', value: '1', min: 1 },
    { name: 'locked', label: 'Qulflangan', type: 'checkbox', hintText: 'Dars qulflangan' },
    { name: 'active', label: 'Faol', type: 'checkbox', hintText: 'Dars ko‘rinsin', value: true },
  ]
  const visible = lessons.filter((l) => l.title.toLowerCase().includes(query.toLowerCase()))

  const submit = () => {
    const base = crud.editing === 'new' ? { id: uid('l'), teacherId: currentUser?.id ?? '9001' } : crud.editing!
    saveLesson({
      ...base,
      title: String(crud.values.title || 'Dars'), description: String(crud.values.description || ''),
      courseId: String(crud.values.courseId || courses[0]?.id || 'c1'),
      order: Number(crud.values.order) || 1, locked: Boolean(crud.values.locked), active: Boolean(crud.values.active),
    })
    crud.setEditing(null); crud.flash()
  }

  const columns: Column<Lesson>[] = [
    { key: 'title', label: 'Dars', render: (l) => <span className="font-semibold text-xs">#{l.order} · {l.title}</span> },
    { key: 'course', label: 'Kurs', render: (l) => <span className="text-xs text-slate-400">{courses.find((c) => c.id === l.courseId)?.title ?? '—'}</span> },
    { key: 'locked', label: 'Holat', render: (l) => <span className={cx('badge', l.locked ? 'badge-red' : l.active ? 'badge-green' : '')}>{l.locked ? 'Qulflangan' : l.active ? 'Ochiq' : 'Yashirin'}</span> },
    { key: 'action', label: '', render: (l) => <CrudActions row={l} onEdit={() => crud.open(l, fields)} onDelete={() => crud.setRemoving(l)} /> },
  ]

  return (
    <div>
      <PageHeader eyebrow="Content" title="Darslar" subtitle="Darslarni boshqarish." actions={<button className="btn btn-primary" onClick={() => crud.open('new', fields)}><Plus size={16} /> Yangi dars</button>} />
      <div className="flex items-center gap-3 mb-5"><SearchBar value={query} onChange={setQuery} placeholder="Dars qidirish..." className="md:w-72" /><SavedHint show={crud.saved} /></div>
      <DataTable rows={visible} columns={columns} />
      <Modal open={crud.editing !== null} onClose={() => crud.setEditing(null)} title={crud.editing === 'new' ? 'Yangi dars' : 'Darsni tahrirlash'}
        footer={<><button className="btn btn-ghost" onClick={() => crud.setEditing(null)}>Bekor</button><button className="btn btn-primary" onClick={submit}>Saqlash</button></>}>
        <FormBuilder fields={fields} values={crud.values} onChange={crud.setValues} />
      </Modal>
      <ConfirmDialog open={crud.removing !== null} message={`«${crud.removing?.title}» darsini o‘chirish?`} onCancel={() => crud.setRemoving(null)} onConfirm={() => { if (crud.removing) deleteLesson(crud.removing.id); crud.flash() }} />
    </div>
  )
}

/* ---------------- TEACHER TOPICS ---------------- */
export function TeacherTopics() {
  const { topics, courses, lessons, currentUser, saveTopic, deleteTopic } = useStore()
  const crud = useCrud<Topic>()
  const [query, setQuery] = useState('')
  const [courseFilter, setCourseFilter] = useState('all')
  const fields: FieldDef[] = [
    { name: 'title', label: 'Mavzu nomi', required: true },
    { name: 'description', label: 'Qisqa tavsif', type: 'textarea', full: true, rows: 2 },
    { name: 'courseId', label: 'Kurs', type: 'select', options: courses.map((c) => ({ value: c.id, label: c.title })) },
    { name: 'lessonId', label: 'Dars', type: 'select', options: lessons.map((l) => ({ value: l.id, label: l.title })) },
    { name: 'content', label: 'Matn (har bir paragraf yangi qatorda)', type: 'textarea', full: true, rows: 5 },
    { name: 'images', label: 'Rasm URL (har biri yangi qatorda)', type: 'textarea', full: true, rows: 2 },
    { name: 'videoUrl', label: 'Video URL' },
    { name: 'codeLang', label: 'Kod tili', type: 'select', options: ['html', 'css', 'javascript', 'python', 'typescript'] },
    { name: 'code', label: 'Kod namunasi', type: 'textarea', full: true, rows: 4 },
    { name: 'examples', label: 'Misollar (har biri yangi qatorda)', type: 'textarea', full: true, rows: 3 },
    { name: 'order', label: 'Tartib', type: 'number', value: '1', min: 1 },
  ]
  const visible = topics.filter((t) => (courseFilter === 'all' || t.courseId === courseFilter) && t.title.toLowerCase().includes(query.toLowerCase()))

  const submit = () => {
    const base = crud.editing === 'new' ? { id: uid('t'), teacherId: currentUser?.id ?? '9001', updatedAt: new Date().toISOString() } : crud.editing!
    const split = (v: unknown) => String(v || '').split('\n').map((s) => s.trim()).filter(Boolean)
    saveTopic({
      ...base,
      title: String(crud.values.title || 'Mavzu'), description: String(crud.values.description || ''),
      content: split(crud.values.content), images: split(crud.values.images), videoUrl: String(crud.values.videoUrl || ''),
      code: crud.values.code ? { language: String(crud.values.codeLang || 'javascript'), code: String(crud.values.code) } : undefined,
      examples: split(crud.values.examples),
      courseId: String(crud.values.courseId || courses[0]?.id || 'c1'), lessonId: String(crud.values.lessonId || lessons[0]?.id || 'l1'),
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
    { key: 'course', label: 'Kurs', render: (t) => <span className="text-xs text-slate-400">{courses.find((c) => c.id === t.courseId)?.title ?? '—'}</span> },
    { key: 'content', label: 'Matn', render: (t) => <span className="text-[11px] text-slate-500">{t.content.length} paragraf · {t.code ? 'kod' : 'kodsiz'}</span> },
    { key: 'date', label: 'Yangilangan', render: (t) => <span className="text-[11px] text-slate-500">{formatDate(t.updatedAt)}</span> },
    { key: 'action', label: '', render: (t) => <CrudActions row={t} onEdit={() => openEdit(t)} onDelete={() => crud.setRemoving(t)} /> },
  ]

  return (
    <div>
      <PageHeader eyebrow="Content" title="Mavzular" subtitle="To‘liq dars materiallari: matn, rasm, video va kod." actions={<button className="btn btn-primary" onClick={openNew}><Plus size={16} /> Yangi mavzu</button>} />
      <div className="flex flex-col md:flex-row gap-4 mb-5">
        <SearchBar value={query} onChange={setQuery} placeholder="Mavzu qidirish..." className="md:w-64" />
        <Tabs tabs={[{ id: 'all', label: 'Barchasi' }, ...courses.map((c) => ({ id: c.id, label: c.title }))]} active={courseFilter} onChange={setCourseFilter} />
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
