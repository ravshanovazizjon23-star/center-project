import { useState } from 'react'
import {
  Activity, Award, BarChart3, Bell, BookOpen, Coins, Gamepad2, GraduationCap,
  ListChecks, Plus, Puzzle, Send, Settings2, ShieldCheck,
  TrendingUp, Trophy, Users, Wallet, XCircle, Zap,
} from 'lucide-react'
import { useStore } from '../../store/StoreContext'
import { AreaChartCard, BarChartCard, DonutChartCard } from '../../components/charts'
import {
  Avatar, ConfirmDialog, DataTable, GlassCard, Modal, PageHeader, ProgressBar,
  SearchBar, SectionTitle, StatCard, Tabs, type Column,
} from '../../components/ui'
import { FormBuilder, type FieldDef } from '../../components/fields'
import { cx, formatDate, levelFromXp, pct, timeAgo, uid } from '../../lib/utils'
import { CrudActions, SavedHint, useCrud } from '../teacher/TeacherPages'
import { SettingsForm } from '../shared/SettingsPage'
import type { Course, Exercise, GameRecord, Lesson, Topic, User } from '../../types'

/* ---------------- OVERVIEW ---------------- */
export function AdminOverview() {
  const { users, courses, lessons, topics, games, exercises, transactions, notifications, currentUser } = useStore()
  const students = users.filter((u) => u.role === 'student')
  const teachers = users.filter((u) => u.role === 'teacher')
  const active = users.filter((u) => u.status === 'active')
  const revenue = transactions.filter((t) => t.amount > 0).reduce((a, t) => a + t.amount, 0)
  const week = [
    { name: 'Du', value: 14 }, { name: 'Se', value: 28 }, { name: 'Ch', value: 22 },
    { name: 'Pa', value: 41 }, { name: 'Ju', value: 35 }, { name: 'Sh', value: 52 }, { name: 'Ya', value: 44 },
  ]
  const donut = [
    { name: 'O‘quvchilar', value: students.length, color: '#ff6b35' },
    { name: 'O‘qituvchilar', value: teachers.length, color: '#8b5cf6' },
    { name: 'Admin', value: users.length - students.length - teachers.length, color: '#22d3ee' },
  ]

  return (
    <div className="space-y-6">
      <div className="reveal rounded-3xl glass neon-border p-6 md:p-8 relative overflow-hidden">
        <div className="absolute -right-20 -top-24 w-80 h-80 bg-nebula/15 blur-3xl rounded-full" />
        <div className="relative flex flex-wrap items-center gap-5">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-nebula to-cyber flex items-center justify-center text-white"><ShieldCheck size={30} /></div>
          <div>
            <p className="text-[11px] uppercase tracking-[.22em] text-nebula mb-2">Command center</p>
            <h1 className="font-display text-2xl md:text-3xl font-bold">Administrator paneli</h1>
            <p className="text-sm text-slate-400 mt-2">Assalomu alaykum, {currentUser?.name}. Tizim to‘liq nazorat ostida.</p>
          </div>
          <span className="ml-auto badge badge-green"><span className="pulse-dot w-1.5 h-1.5 rounded-full bg-emerald-400" /> Tizim faol</span>
        </div>
      </div>

      <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard label="Jami foydalanuvchi" value={users.length} icon={Users} tone="orange" hint={`${active.length} faol`} />
        <StatCard label="O‘quvchilar" value={students.length} icon={GraduationCap} tone="purple" />
        <StatCard label="O‘qituvchilar" value={teachers.length} icon={Award} tone="cyan" />
        <StatCard label="Kurslar" value={courses.length} icon={BookOpen} tone="green" hint={`${lessons.length} dars · ${topics.length} mavzu`} />
      </div>

      <div className="grid xl:grid-cols-3 gap-5">
        <div className="xl:col-span-2 space-y-5">
          <AreaChartCard title="Tizim faoliyati" data={week} color="#8b5cf6" />
          <div className="grid sm:grid-cols-3 gap-4">
            <GlassCard className="p-5"><p className="text-[10px] uppercase tracking-widest text-slate-500">O‘yinlar</p><p className="font-display text-2xl font-bold mt-2">{games.length}</p><Gamepad2 size={16} className="text-flame mt-3" /></GlassCard>
            <GlassCard className="p-5"><p className="text-[10px] uppercase tracking-widest text-slate-500">Mashqlar</p><p className="font-display text-2xl font-bold mt-2">{exercises.length}</p><Puzzle size={16} className="text-nebula mt-3" /></GlassCard>
            <GlassCard className="p-5"><p className="text-[10px] uppercase tracking-widest text-slate-500">Tarqatilgan coin</p><p className="font-display text-2xl font-bold mt-2 text-flame">{revenue}</p><Coins size={16} className="text-cyber mt-3" /></GlassCard>
          </div>
          <GlassCard className="p-5 md:p-6">
            <SectionTitle title="So‘nggi foydalanuvchilar" hint="Tizimga qo‘shilganlar" />
            <div className="space-y-2">
              {users.slice(-6).reverse().map((u) => (
                <div key={u.id} className="flex items-center gap-3 rounded-xl border border-white/6 bg-white/[.02] px-4 py-3">
                  <Avatar name={u.name} size="sm" color={u.role === 'admin' ? '#8b5cf6' : u.role === 'teacher' ? '#22d3ee' : '#ff6b35'} />
                  <div className="min-w-0 flex-1"><p className="text-xs font-semibold truncate">{u.name}</p><p className="text-[10px] text-slate-600">ID: {u.id}</p></div>
                  <span className="badge">{u.role === 'student' ? 'O‘quvchi' : u.role === 'teacher' ? 'O‘qituvchi' : 'Admin'}</span>
                  <span className="text-[10px] text-slate-600 hidden sm:block">{formatDate(u.joinedAt)}</span>
                </div>
              ))}
            </div>
          </GlassCard>
        </div>
        <div className="space-y-5">
          <DonutChartCard title="Foydalanuvchilar" data={donut} />
          <GlassCard className="p-5">
            <SectionTitle title="Oxirgi harakatlar" hint="Coin va XP" />
            <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
              {transactions.slice(0, 8).map((t) => (
                <div key={t.id} className="flex items-center gap-2 text-[11px] border-b border-white/5 pb-2 last:border-0">
                  <Zap size={12} className="text-flame shrink-0" />
                  <span className="text-slate-300 flex-1 truncate">{t.userName} · {t.reason}</span>
                  <span className={t.amount >= 0 ? 'text-emerald-400' : 'text-rose-400'}>{t.amount >= 0 ? '+' : ''}{t.amount}</span>
                </div>
              ))}
            </div>
          </GlassCard>
          <GlassCard className="p-5">
            <SectionTitle title="Bildirishnomalar" hint={`${notifications.filter((n) => !n.read).length} o‘qilmagan`} />
            <p className="text-xs text-slate-500 leading-6">Tizim yangiliklari va foydalanuvchi harakatlari bildirishnomalar bo‘limida jamlangan.</p>
          </GlassCard>
        </div>
      </div>
    </div>
  )
}

/* ---------------- USER CRUD (STUDENTS / TEACHERS) ---------------- */
function UsersPage({ role }: { role: 'student' | 'teacher' }) {
  const { users, groups, courses, addUser, updateUser, deleteUser, settings } = useStore()
  const crud = useCrud<User>()
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState('all')
  const isStudent = role === 'student'
  const groupOptions = groups.map((g) => ({ value: g.name, label: g.name }))
  const fields: FieldDef[] = [
    { name: 'name', label: 'Ism', required: true },
    { name: 'email', label: 'Email', type: 'email' },
    { name: 'password', label: 'Parol' },
    ...(isStudent
      ? [{ name: 'group', label: 'Guruh', type: 'select' as const, options: groupOptions, value: groups[0]?.name ?? '' }]
      : [{ name: 'specialty', label: 'Mutaxassislik' }]),
    { name: 'avatar', label: 'Avatar (harf)', value: isStudent ? 'Y' : 'O' },
    { name: 'status', label: 'Holat', type: 'select', options: ['active', 'blocked'], value: 'active' },
    { name: 'coins', label: 'Coin', type: 'number', value: '0', min: 0 },
    { name: 'xp', label: 'XP', type: 'number', value: '0', min: 0 },
    { name: 'courseIds', label: 'Kurslar', type: 'multi', full: true, options: courses.map((c) => ({ value: c.id, label: c.title })) },
  ]
  const visible = users.filter((u) => u.role === role &&
    (status === 'all' || u.status === status) &&
    (u.name.toLowerCase().includes(query.toLowerCase()) || u.id.includes(query) || u.email.toLowerCase().includes(query.toLowerCase())))

  const submit = () => {
    const created = crud.editing === 'new' ? addUser(role) : null
    const id = created?.id ?? (crud.editing as User).id
    const xp = Number(crud.values.xp) || 0
    updateUser(id, {
      name: String(crud.values.name || 'Foydalanuvchi'),
      email: String(crud.values.email || `${id}@mars.space`),
      password: String(crud.values.password || (isStudent ? 'mars123' : 'teacher123')),
      group: isStudent ? String(crud.values.group || groups[0]?.name || '') : '',
      specialty: isStudent ? '' : String(crud.values.specialty || ''),
      avatar: String(crud.values.avatar || 'M'),
      status: (String(crud.values.status || 'active') as User['status']),
      coins: Number(crud.values.coins) || 0, xp,
      level: levelFromXp(xp, settings.levelStep),
      courseIds: Array.isArray(crud.values.courseIds) ? crud.values.courseIds : [],
    })
    crud.setEditing(null); crud.flash()
  }
  const openEdit = (u: User) => { crud.open(u, fields); crud.setValues((v) => ({ ...v, courseIds: u.courseIds })) }

  const columns: Column<User>[] = [
    { key: 'name', label: 'Foydalanuvchi', render: (u) => <div className="flex items-center gap-3"><Avatar name={u.name} size="sm" color={isStudent ? '#ff6b35' : '#22d3ee'} /><div><p className="text-xs font-semibold">{u.name}</p><p className="text-[10px] text-slate-600">{u.email}</p></div></div> },
    { key: 'id', label: 'ID', render: (u) => <span className="font-mono text-[11px] text-slate-400">{u.id}</span> },
    { key: 'group', label: isStudent ? 'Guruh' : 'Mutaxassislik', render: (u) => isStudent ? (
      <select className="input !h-8 !w-44 !py-1 !text-[11px]" value={u.group}
        onClick={(e) => e.stopPropagation()}
        onChange={(e) => { updateUser(u.id, { group: e.target.value }); crud.flash() }}
        aria-label={`${u.name} guruhini tanlash`}>
        {groups.map((g) => <option key={g.id} value={g.name}>{g.name}</option>)}
      </select>
    ) : <span className="text-xs text-slate-400">{u.specialty || '—'}</span> },
    { key: 'level', label: 'Level', render: (u) => <span className="badge badge-purple">{levelFromXp(u.xp, settings.levelStep)}</span> },
    { key: 'xp', label: 'XP', render: (u) => <span className="text-xs text-nebula">{u.xp}</span> },
    { key: 'coins', label: 'Coin', render: (u) => <span className="text-xs text-flame">{u.coins}</span> },
    { key: 'status', label: 'Holat', render: (u) => <span className={cx('badge', u.status === 'active' ? 'badge-green' : 'badge-red')}>{u.status === 'active' ? 'Faol' : 'Blok'}</span> },
    { key: 'action', label: '', render: (u) => <CrudActions row={u} onEdit={() => openEdit(u)} onDelete={() => crud.setRemoving(u)} /> },
  ]

  return (
    <div>
      <PageHeader eyebrow="User management" title={isStudent ? 'Students' : 'Teachers'} subtitle={isStudent ? 'O‘quvchilarni boshqaring.' : 'O‘qituvchilarni boshqaring.'}
        actions={<button className="btn btn-primary" onClick={() => crud.open('new', fields)}><Plus size={16} /> Yangi {isStudent ? 'o‘quvchi' : 'o‘qituvchi'}</button>} />
      <div className="flex flex-col md:flex-row gap-4 mb-5">
        <SearchBar value={query} onChange={setQuery} placeholder="Ism, ID yoki email..." className="md:w-72" />
        <Tabs tabs={[{ id: 'all', label: 'Barchasi' }, { id: 'active', label: 'Faol' }, { id: 'blocked', label: 'Bloklangan' }]} active={status} onChange={setStatus} />
        <SavedHint show={crud.saved} />
      </div>
      <div className="grid sm:grid-cols-3 gap-4 mb-5">
        <StatCard label="Jami" value={visible.length} icon={Users} tone="orange" />
        <StatCard label="Faol" value={visible.filter((u) => u.status === 'active').length} icon={Activity} tone="green" />
        <StatCard label="Bloklangan" value={visible.filter((u) => u.status === 'blocked').length} icon={XCircle} tone="purple" />
      </div>
      <DataTable rows={visible} columns={columns} pageSize={10} />
      <Modal open={crud.editing !== null} onClose={() => crud.setEditing(null)} title={crud.editing === 'new' ? 'Yangi foydalanuvchi' : 'Tahrirlash'} width="max-w-2xl"
        footer={<><button className="btn btn-ghost" onClick={() => crud.setEditing(null)}>Bekor</button><button className="btn btn-primary" onClick={submit}>Saqlash</button></>}>
        <FormBuilder fields={fields} values={crud.values} onChange={crud.setValues} />
      </Modal>
      <ConfirmDialog open={crud.removing !== null} message={`«${crud.removing?.name}» foydalanuvchini o‘chirishni tasdiqlang?`} onCancel={() => crud.setRemoving(null)} onConfirm={() => { if (crud.removing) deleteUser(crud.removing.id); crud.flash() }} />
    </div>
  )
}

/* ---------------- GROUPS (ADMIN ASSIGNMENT) ---------------- */
export function AdminGroups() {
  const { groups, users, setGroupTeacher, assignStudentGroup, notify } = useStore()
  const students = users.filter((u) => u.role === 'student')
  const teachers = users.filter((u) => u.role === 'teacher')
  const [assignOpen, setAssignOpen] = useState(false)
  const [studentId, setStudentId] = useState('')
  const [groupId, setGroupId] = useState('')
  const [saved, setSaved] = useState(false)

  const flash = () => {
    setSaved(true)
    window.setTimeout(() => setSaved(false), 2000)
  }
  const openAssign = (preferredGroupId?: string) => {
    setStudentId(students.find((u) => !u.group)?.id ?? students[0]?.id ?? '')
    setGroupId(preferredGroupId ?? groups[0]?.id ?? '')
    setAssignOpen(true)
  }
  const saveAssignment = () => {
    const group = groups.find((g) => g.id === groupId)
    const student = students.find((u) => u.id === studentId)
    if (!group || !student || !assignStudentGroup(student.id, group.name)) return
    notify('Guruh tayinlandi', `${student.name} → ${group.name}`)
    setAssignOpen(false)
    flash()
  }

  return (
    <div>
      <PageHeader eyebrow="Team & groups" title="Guruhlar" subtitle="3 ta guruh, 3 ta ustoz va 15 o‘quvchi. Har bir o‘quvchini guruhga admin joylashtiradi."
        actions={<button className="btn btn-primary" onClick={() => openAssign()}><Plus size={16} /> O‘quvchini joylash</button>} />
      <div className="flex items-center gap-3 mb-5"><SavedHint show={saved} /></div>
      <div className="grid sm:grid-cols-3 gap-4 mb-6">
        <StatCard label="Guruhlar" value={groups.length} icon={Users} tone="orange" />
        <StatCard label="O‘quvchilar" value={students.length} icon={GraduationCap} tone="purple" />
        <StatCard label="Ustozlar" value={teachers.length} icon={Award} tone="cyan" />
      </div>
      <div className="grid lg:grid-cols-3 gap-5">
        {groups.map((g) => {
          const members = students.filter((u) => u.group === g.name)
          const teacher = teachers.find((t) => t.id === g.teacherId)
          return (
            <GlassCard key={g.id} className="p-5 md:p-6">
              <div className="flex items-start gap-3">
                <div className="w-11 h-11 rounded-xl flex items-center justify-center font-display font-bold text-white shrink-0"
                  style={{ background: `linear-gradient(135deg, ${g.color}, #8b5cf6)` }}>{g.name.slice(0, 1)}</div>
                <div className="min-w-0 flex-1">
                  <h3 className="font-display font-bold text-base truncate">{g.name}</h3>
                  <p className="text-[11px] text-slate-500 mt-1 leading-5">{g.description}</p>
                </div>
                <span className="badge badge-orange shrink-0">{members.length} o‘quvchi</span>
              </div>
              <div className="divider my-5" />
              <label className="field-label">Guruh ustozi</label>
              <select className="input" value={g.teacherId}
                onChange={(e) => {
                  if (setGroupTeacher(g.id, e.target.value)) {
                    const next = teachers.find((t) => t.id === e.target.value)
                    notify('Ustoz tayinlandi', `${next?.name} · ${g.name}`)
                    flash()
                  }
                }}>
                {teachers.map((t) => <option key={t.id} value={t.id}>{t.name}{t.specialty ? ` · ${t.specialty}` : ''}</option>)}
              </select>
              <p className="text-[11px] text-slate-600 mt-2">{teacher ? `Mas’ul: ${teacher.name}` : 'Ustoz tayinlanmagan'}</p>
              <div className="divider my-5" />
              <div className="flex items-center justify-between mb-3">
                <p className="text-xs font-semibold text-slate-300">O‘quvchilar</p>
                <button className="text-[11px] text-flame hover:underline" onClick={() => openAssign(g.id)}>+ joylash</button>
              </div>
              <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
                {members.map((u) => (
                  <div key={u.id} className="flex items-center gap-2.5 rounded-xl border border-white/6 bg-white/[.02] px-3 py-2">
                    <Avatar name={u.name} size="sm" color={g.color} />
                    <div className="min-w-0 flex-1">
                      <p className="text-[11px] font-semibold truncate">{u.name}</p>
                      <p className="text-[10px] text-slate-600">ID: {u.id}</p>
                    </div>
                    <span className={cx('badge', u.status === 'active' ? 'badge-green' : 'badge-red')}>{u.status === 'active' ? 'Faol' : 'Blok'}</span>
                  </div>
                ))}
                {members.length === 0 && <p className="text-[11px] text-slate-500 py-4 text-center">Hali o‘quvchi yo‘q</p>}
              </div>
            </GlassCard>
          )
        })}
      </div>
      <Modal open={assignOpen} onClose={() => setAssignOpen(false)} title="O‘quvchini guruhga joylash" subtitle="Tanlangan o‘quvchi ushbu guruhga o‘tkaziladi."
        footer={<><button className="btn btn-ghost" onClick={() => setAssignOpen(false)}>Bekor</button><button className="btn btn-primary" onClick={saveAssignment}>Joylash</button></>}>
        <div className="space-y-4">
          <div>
            <label className="field-label">O‘quvchi</label>
            <select className="input" value={studentId} onChange={(e) => setStudentId(e.target.value)}>
              {students.map((u) => <option key={u.id} value={u.id}>{u.name} · ID {u.id}{u.group ? ` · ${u.group}` : ''}</option>)}
            </select>
          </div>
          <div>
            <label className="field-label">Guruh</label>
            <select className="input" value={groupId} onChange={(e) => setGroupId(e.target.value)}>
              {groups.map((g) => <option key={g.id} value={g.id}>{g.name}</option>)}
            </select>
          </div>
        </div>
      </Modal>
    </div>
  )
}

export const AdminStudents = () => <UsersPage role="student" />
export const AdminTeachers = () => <UsersPage role="teacher" />

/* ---------------- COURSES / LESSONS / TOPICS / GAMES / EXERCISES ---------------- */
export function AdminCourses() {
  const { courses, users, saveCourse, deleteCourse } = useStore()
  const crud = useCrud<Course>()
  const [query, setQuery] = useState('')
  const fields: FieldDef[] = [
    { name: 'title', label: 'Nomi', required: true },
    { name: 'description', label: 'Tavsif', type: 'textarea', full: true },
    { name: 'category', label: 'Kategoriya', required: true },
    { name: 'cover', label: 'Emoji', value: '🚀' },
    { name: 'teacherId', label: 'O‘qituvchi', type: 'select', options: users.filter((u) => u.role === 'teacher').map((u) => ({ value: u.id, label: u.name })) },
    { name: 'order', label: 'Tartib', type: 'number', value: '1', min: 1 },
    { name: 'active', label: 'Faol', type: 'checkbox', hintText: 'Faol', value: true },
  ]
  const visible = courses.filter((c) => c.title.toLowerCase().includes(query.toLowerCase()))
  const submit = () => {
    const base = crud.editing === 'new' ? { id: uid('c') } : crud.editing!
    saveCourse({ ...base, title: String(crud.values.title || 'Kurs'), description: String(crud.values.description || ''), category: String(crud.values.category || 'Umumiy'), cover: String(crud.values.cover || '🚀'), teacherId: String(crud.values.teacherId || '9001'), order: Number(crud.values.order) || 1, active: Boolean(crud.values.active) })
    crud.setEditing(null); crud.flash()
  }
  const columns: Column<Course>[] = [
    { key: 'title', label: 'Kurs', render: (c) => <span className="text-xs font-semibold">{c.cover} {c.title}</span> },
    { key: 'cat', label: 'Kategoriya', render: (c) => <span className="badge badge-purple">{c.category}</span> },
    { key: 'teacher', label: 'O‘qituvchi', render: (c) => <span className="text-xs text-slate-400">{users.find((u) => u.id === c.teacherId)?.name ?? '—'}</span> },
    { key: 'order', label: 'Tartib', render: (c) => <span className="text-xs text-slate-500">#{c.order}</span> },
    { key: 'active', label: 'Holat', render: (c) => <span className={cx('badge', c.active ? 'badge-green' : 'badge-red')}>{c.active ? 'Faol' : 'Yashirin'}</span> },
    { key: 'action', label: '', render: (c) => <CrudActions row={c} onEdit={() => crud.open(c, fields)} onDelete={() => crud.setRemoving(c)} /> },
  ]
  return (
    <div>
      <PageHeader eyebrow="Catalog" title="Courses" subtitle="Kurs katalogi." actions={<button className="btn btn-primary" onClick={() => crud.open('new', fields)}><Plus size={16} /> Yangi kurs</button>} />
      <div className="flex items-center gap-3 mb-5"><SearchBar value={query} onChange={setQuery} placeholder="Kurs qidirish..." className="md:w-72" /><SavedHint show={crud.saved} /></div>
      <DataTable rows={visible} columns={columns} />
      <Modal open={crud.editing !== null} onClose={() => crud.setEditing(null)} title={crud.editing === 'new' ? 'Yangi kurs' : 'Kursni tahrirlash'} footer={<><button className="btn btn-ghost" onClick={() => crud.setEditing(null)}>Bekor</button><button className="btn btn-primary" onClick={submit}>Saqlash</button></>}><FormBuilder fields={fields} values={crud.values} onChange={crud.setValues} /></Modal>
      <ConfirmDialog open={crud.removing !== null} message="Kursni o‘chirishni tasdiqlang?" onCancel={() => crud.setRemoving(null)} onConfirm={() => { if (crud.removing) deleteCourse(crud.removing.id); crud.flash() }} />
    </div>
  )
}

export function AdminLessons() {
  const { lessons, courses, saveLesson, deleteLesson } = useStore()
  const crud = useCrud<Lesson>()
  const [query, setQuery] = useState('')
  const fields: FieldDef[] = [
    { name: 'title', label: 'Nomi', required: true },
    { name: 'description', label: 'Tavsif', type: 'textarea', full: true },
    { name: 'courseId', label: 'Kurs', type: 'select', options: courses.map((c) => ({ value: c.id, label: c.title })) },
    { name: 'teacherId', label: 'O‘qituvchi ID', value: '9001' },
    { name: 'order', label: 'Tartib', type: 'number', value: '1', min: 1 },
    { name: 'locked', label: 'Qulflangan', type: 'checkbox', hintText: 'Qulflangan' },
    { name: 'active', label: 'Faol', type: 'checkbox', hintText: 'Faol', value: true },
  ]
  const visible = lessons.filter((l) => l.title.toLowerCase().includes(query.toLowerCase()))
  const submit = () => {
    const base = crud.editing === 'new' ? { id: uid('l') } : crud.editing!
    saveLesson({ ...base, title: String(crud.values.title || 'Dars'), description: String(crud.values.description || ''), courseId: String(crud.values.courseId || 'c1'), teacherId: String(crud.values.teacherId || '9001'), order: Number(crud.values.order) || 1, locked: Boolean(crud.values.locked), active: Boolean(crud.values.active) })
    crud.setEditing(null); crud.flash()
  }
  const columns: Column<Lesson>[] = [
    { key: 'title', label: 'Dars', render: (l) => <span className="text-xs font-semibold">#{l.order} · {l.title}</span> },
    { key: 'course', label: 'Kurs', render: (l) => <span className="text-xs text-slate-400">{courses.find((c) => c.id === l.courseId)?.title ?? '—'}</span> },
    { key: 'locked', label: 'Holat', render: (l) => <span className={cx('badge', l.locked ? 'badge-red' : 'badge-green')}>{l.locked ? 'Qulflangan' : 'Ochiq'}</span> },
    { key: 'action', label: '', render: (l) => <CrudActions row={l} onEdit={() => crud.open(l, fields)} onDelete={() => crud.setRemoving(l)} /> },
  ]
  return (
    <div>
      <PageHeader eyebrow="Catalog" title="Lessons" subtitle="Darslarni boshqaring." actions={<button className="btn btn-primary" onClick={() => crud.open('new', fields)}><Plus size={16} /> Yangi dars</button>} />
      <div className="flex items-center gap-3 mb-5"><SearchBar value={query} onChange={setQuery} placeholder="Dars qidirish..." className="md:w-72" /><SavedHint show={crud.saved} /></div>
      <DataTable rows={visible} columns={columns} />
      <Modal open={crud.editing !== null} onClose={() => crud.setEditing(null)} title={crud.editing === 'new' ? 'Yangi dars' : 'Tahrirlash'} footer={<><button className="btn btn-ghost" onClick={() => crud.setEditing(null)}>Bekor</button><button className="btn btn-primary" onClick={submit}>Saqlash</button></>}><FormBuilder fields={fields} values={crud.values} onChange={crud.setValues} /></Modal>
      <ConfirmDialog open={crud.removing !== null} message="Darsni o‘chirishni tasdiqlang?" onCancel={() => crud.setRemoving(null)} onConfirm={() => { if (crud.removing) deleteLesson(crud.removing.id); crud.flash() }} />
    </div>
  )
}

export function AdminTopics() {
  const { topics, courses, lessons, saveTopic, deleteTopic } = useStore()
  const crud = useCrud<Topic>()
  const [query, setQuery] = useState('')
  const fields: FieldDef[] = [
    { name: 'title', label: 'Nomi', required: true },
    { name: 'description', label: 'Tavsif', type: 'textarea', full: true, rows: 2 },
    { name: 'courseId', label: 'Kurs', type: 'select', options: courses.map((c) => ({ value: c.id, label: c.title })) },
    { name: 'lessonId', label: 'Dars', type: 'select', options: lessons.map((l) => ({ value: l.id, label: l.title })) },
    { name: 'content', label: 'Matn', type: 'textarea', full: true, rows: 5 },
    { name: 'code', label: 'Kod', type: 'textarea', full: true, rows: 3 },
    { name: 'codeLang', label: 'Kod tili', type: 'select', options: ['html', 'css', 'javascript', 'python'] },
    { name: 'examples', label: 'Misollar', type: 'textarea', full: true, rows: 3 },
    { name: 'order', label: 'Tartib', type: 'number', value: '1', min: 1 },
  ]
  const visible = topics.filter((t) => t.title.toLowerCase().includes(query.toLowerCase()))
  const split = (v: unknown) => String(v || '').split('\n').map((s) => s.trim()).filter(Boolean)
  const submit = () => {
    const base = crud.editing === 'new' ? { id: uid('t'), teacherId: '9001', updatedAt: new Date().toISOString(), images: [] as string[], videoUrl: '' } : crud.editing!
    saveTopic({ ...base, title: String(crud.values.title || 'Mavzu'), description: String(crud.values.description || ''), content: split(crud.values.content), examples: split(crud.values.examples), code: crud.values.code ? { language: String(crud.values.codeLang || 'javascript'), code: String(crud.values.code) } : undefined, courseId: String(crud.values.courseId || 'c1'), lessonId: String(crud.values.lessonId || 'l1'), order: Number(crud.values.order) || 1, updatedAt: new Date().toISOString() })
    crud.setEditing(null); crud.flash()
  }
  const openEdit = (t: Topic) => { crud.open(t, fields); crud.setValues((v) => ({ ...v, content: t.content.join('\n'), examples: t.examples.join('\n'), code: t.code?.code ?? '', codeLang: t.code?.language ?? 'javascript' })) }
  const columns: Column<Topic>[] = [
    { key: 'title', label: 'Mavzu', render: (t) => <span className="text-xs font-semibold">#{t.order} · {t.title}</span> },
    { key: 'course', label: 'Kurs', render: (t) => <span className="text-xs text-slate-400">{courses.find((c) => c.id === t.courseId)?.title ?? '—'}</span> },
    { key: 'content', label: 'Paragraf', render: (t) => <span className="text-xs text-slate-500">{t.content.length}</span> },
    { key: 'date', label: 'Yangilangan', render: (t) => <span className="text-[11px] text-slate-500">{formatDate(t.updatedAt)}</span> },
    { key: 'action', label: '', render: (t) => <CrudActions row={t} onEdit={() => openEdit(t)} onDelete={() => crud.setRemoving(t)} /> },
  ]
  return (
    <div>
      <PageHeader eyebrow="Catalog" title="Topics" subtitle="Dars materiallari." actions={<button className="btn btn-primary" onClick={() => crud.open('new', fields)}><Plus size={16} /> Yangi mavzu</button>} />
      <div className="flex items-center gap-3 mb-5"><SearchBar value={query} onChange={setQuery} placeholder="Mavzu qidirish..." className="md:w-72" /><SavedHint show={crud.saved} /></div>
      <DataTable rows={visible} columns={columns} />
      <Modal open={crud.editing !== null} onClose={() => crud.setEditing(null)} title={crud.editing === 'new' ? 'Yangi mavzu' : 'Tahrirlash'} width="max-w-3xl" footer={<><button className="btn btn-ghost" onClick={() => crud.setEditing(null)}>Bekor</button><button className="btn btn-primary" onClick={submit}>Saqlash</button></>}><FormBuilder fields={fields} values={crud.values} onChange={crud.setValues} /></Modal>
      <ConfirmDialog open={crud.removing !== null} message="Mavzuni o‘chirishni tasdiqlang?" onCancel={() => crud.setRemoving(null)} onConfirm={() => { if (crud.removing) deleteTopic(crud.removing.id); crud.flash() }} />
    </div>
  )
}

export function AdminGames() {
  const { games, saveGame, deleteGame } = useStore()
  const crud = useCrud<GameRecord>()
  const [query, setQuery] = useState('')
  const fields: FieldDef[] = [
    { name: 'title', label: 'Nomi', required: true },
    { name: 'icon', label: 'Emoji', value: '🎮' },
    { name: 'description', label: 'Tavsif', type: 'textarea', full: true, rows: 2 },
    { name: 'kind', label: 'Turi', type: 'select', options: ['memory', 'quiz', 'coding', 'math', 'logic'] },
    { name: 'rewardCoins', label: 'Coin mukofoti', type: 'number', value: '50', min: 0 },
    { name: 'rewardXp', label: 'XP mukofoti', type: 'number', value: '40', min: 0 },
    { name: 'active', label: 'Faol', type: 'checkbox', hintText: 'Faol', value: true },
  ]
  const visible = games.filter((g) => g.title.toLowerCase().includes(query.toLowerCase()))
  const submit = () => {
    const base = crud.editing === 'new' ? { id: uid('g') } : crud.editing!
    saveGame({ ...base, title: String(crud.values.title || 'O‘yin'), icon: String(crud.values.icon || '🎮'), description: String(crud.values.description || ''), kind: String(crud.values.kind || 'quiz') as GameRecord['kind'], rewardCoins: Number(crud.values.rewardCoins) || 0, rewardXp: Number(crud.values.rewardXp) || 0, active: Boolean(crud.values.active) })
    crud.setEditing(null); crud.flash()
  }
  const columns: Column<GameRecord>[] = [
    { key: 'title', label: 'O‘yin', render: (g) => <span className="text-xs font-semibold">{g.icon} {g.title}</span> },
    { key: 'kind', label: 'Turi', render: (g) => <span className="badge badge-cyan">{g.kind}</span> },
    { key: 'reward', label: 'Mukofot', render: (g) => <span className="text-xs text-flame">+{g.rewardCoins} 🪙 · +{g.rewardXp} XP</span> },
    { key: 'active', label: 'Holat', render: (g) => <span className={cx('badge', g.active ? 'badge-green' : 'badge-red')}>{g.active ? 'Faol' : 'O‘chiq'}</span> },
    { key: 'action', label: '', render: (g) => <CrudActions row={g} onEdit={() => crud.open(g, fields)} onDelete={() => crud.setRemoving(g)} /> },
  ]
  return (
    <div>
      <PageHeader eyebrow="Arcade" title="Games" subtitle="O‘yinlar va mukofotlar." actions={<button className="btn btn-primary" onClick={() => crud.open('new', fields)}><Plus size={16} /> Yangi o‘yin</button>} />
      <div className="flex items-center gap-3 mb-5"><SearchBar value={query} onChange={setQuery} placeholder="O‘yin qidirish..." className="md:w-72" /><SavedHint show={crud.saved} /></div>
      <div className="grid sm:grid-cols-3 gap-4 mb-5"><StatCard label="O‘yinlar" value={games.length} icon={Gamepad2} tone="orange" /><StatCard label="Faol" value={games.filter((g) => g.active).length} icon={Activity} tone="green" /><StatCard label="Mukofot" value={games.reduce((a, g) => a + g.rewardCoins, 0)} icon={Coins} tone="cyan" /></div>
      <DataTable rows={visible} columns={columns} />
      <Modal open={crud.editing !== null} onClose={() => crud.setEditing(null)} title={crud.editing === 'new' ? 'Yangi o‘yin' : 'Tahrirlash'} footer={<><button className="btn btn-ghost" onClick={() => crud.setEditing(null)}>Bekor</button><button className="btn btn-primary" onClick={submit}>Saqlash</button></>}><FormBuilder fields={fields} values={crud.values} onChange={crud.setValues} /></Modal>
      <ConfirmDialog open={crud.removing !== null} message="O‘yinni o‘chirishni tasdiqlang?" onCancel={() => crud.setRemoving(null)} onConfirm={() => { if (crud.removing) deleteGame(crud.removing.id); crud.flash() }} />
    </div>
  )
}

export function AdminExercises() {
  const { exercises, saveExercise, deleteExercise } = useStore()
  const crud = useCrud<Exercise>()
  const [query, setQuery] = useState('')
  const fields: FieldDef[] = [
    { name: 'title', label: 'Nomi', required: true },
    { name: 'category', label: 'Kategoriya', required: true },
    { name: 'kind', label: 'Turi', type: 'select', options: ['mcq', 'tf', 'coding', 'drag', 'quiz'] },
    { name: 'question', label: 'Savol', type: 'textarea', full: true, rows: 3 },
    { name: 'options', label: 'Variantlar (qator bo‘yicha)', type: 'textarea', full: true, rows: 3 },
    { name: 'answer', label: 'Javob', required: true },
    { name: 'explanation', label: 'Tushuntirish', type: 'textarea', full: true },
    { name: 'rewardXp', label: 'XP', type: 'number', value: '30', min: 0 },
    { name: 'rewardCoins', label: 'Coin', type: 'number', value: '20', min: 0 },
    { name: 'active', label: 'Faol', type: 'checkbox', hintText: 'Faol', value: true },
  ]
  const visible = exercises.filter((e) => e.title.toLowerCase().includes(query.toLowerCase()))
  const split = (v: unknown) => String(v || '').split('\n').map((s) => s.trim()).filter(Boolean)
  const submit = () => {
    const base = crud.editing === 'new' ? { id: uid('e') } : crud.editing!
    saveExercise({ ...base, title: String(crud.values.title || 'Mashq'), category: String(crud.values.category || 'Umumiy'), kind: String(crud.values.kind || 'mcq') as Exercise['kind'], question: String(crud.values.question || ''), options: split(crud.values.options), answer: String(crud.values.answer || ''), explanation: String(crud.values.explanation || ''), rewardXp: Number(crud.values.rewardXp) || 0, rewardCoins: Number(crud.values.rewardCoins) || 0, active: Boolean(crud.values.active) })
    crud.setEditing(null); crud.flash()
  }
  const openEdit = (e: Exercise) => { crud.open(e, fields); crud.setValues((v) => ({ ...v, options: e.options.join('\n') })) }
  const columns: Column<Exercise>[] = [
    { key: 'title', label: 'Mashq', render: (e) => <span className="text-xs font-semibold">{e.title}</span> },
    { key: 'cat', label: 'Kategoriya', render: (e) => <span className="badge badge-purple">{e.category}</span> },
    { key: 'kind', label: 'Turi', render: (e) => <span className="badge badge-cyan">{e.kind}</span> },
    { key: 'reward', label: 'Mukofot', render: (e) => <span className="text-xs text-flame">+{e.rewardXp} XP</span> },
    { key: 'action', label: '', render: (e) => <CrudActions row={e} onEdit={() => openEdit(e)} onDelete={() => crud.setRemoving(e)} /> },
  ]
  return (
    <div>
      <PageHeader eyebrow="Assessment" title="Exercises" subtitle="Mashqlar va ularning mukofotlari." actions={<button className="btn btn-primary" onClick={() => crud.open('new', fields)}><Plus size={16} /> Yangi mashq</button>} />
      <div className="flex items-center gap-3 mb-5"><SearchBar value={query} onChange={setQuery} placeholder="Mashq qidirish..." className="md:w-72" /><SavedHint show={crud.saved} /></div>
      <DataTable rows={visible} columns={columns} />
      <Modal open={crud.editing !== null} onClose={() => crud.setEditing(null)} title={crud.editing === 'new' ? 'Yangi mashq' : 'Tahrirlash'} footer={<><button className="btn btn-ghost" onClick={() => crud.setEditing(null)}>Bekor</button><button className="btn btn-primary" onClick={submit}>Saqlash</button></>}><FormBuilder fields={fields} values={crud.values} onChange={crud.setValues} /></Modal>
      <ConfirmDialog open={crud.removing !== null} message="Mashqni o‘chirishni tasdiqlang?" onCancel={() => crud.setRemoving(null)} onConfirm={() => { if (crud.removing) deleteExercise(crud.removing.id); crud.flash() }} />
    </div>
  )
}

/* ---------------- COINS ---------------- */
export function AdminCoins() {
  const { users, transactions, reward, updateUser, settings } = useStore()
  const [type, setType] = useState('all')
  const [userId, setUserId] = useState('1001')
  const [amount, setAmount] = useState('50')
  const [reason, setReason] = useState('Administrator mukofoti')
  const [mode, setMode] = useState<'coin' | 'xp'>('coin')
  const [message, setMessage] = useState('')
  const visible = transactions.filter((t) => type === 'all' || t.type === type)

  const give = () => {
    const n = Number(amount)
    if (!n || !userId) return
    if (mode === 'coin') reward(userId, { coins: n, reason, type: 'coin' })
    else reward(userId, { xp: n, reason, type: 'xp' })
    setMessage(`+${n} ${mode === 'coin' ? 'coin' : 'XP'} berildi`)
    window.setTimeout(() => setMessage(''), 2500)
  }

  const columns: Column<typeof transactions[number]>[] = [
    { key: 'user', label: 'Foydalanuvchi', render: (t) => <span className="text-xs font-semibold">{t.userName}</span> },
    { key: 'type', label: 'Turi', render: (t) => <span className="badge badge-purple">{t.type}</span> },
    { key: 'amount', label: 'Miqdor', render: (t) => <span className={cx('text-xs font-bold', t.amount >= 0 ? 'text-emerald-400' : 'text-rose-400')}>{t.amount >= 0 ? '+' : ''}{t.amount}</span> },
    { key: 'reason', label: 'Sabab', render: (t) => <span className="text-xs text-slate-400">{t.reason}</span> },
    { key: 'date', label: 'Vaqt', render: (t) => <span className="text-[11px] text-slate-600">{timeAgo(t.date)}</span> },
  ]

  return (
    <div>
      <PageHeader eyebrow="Economy" title="Coins & Rewards" subtitle="Iqtisodiyotni boshqaring va mukofot tarqating." />
      <div className="grid lg:grid-cols-[340px_1fr] gap-5">
        <div className="space-y-5">
          <GlassCard className="p-5">
            <SectionTitle title="Mukofot berish" hint="Foydalanuvchi hisobiga" />
            <div className="space-y-3">
              <div><label className="field-label">Foydalanuvchi</label><select className="input" value={userId} onChange={(e) => setUserId(e.target.value)}>{users.map((u) => <option key={u.id} value={u.id}>{u.name} · {u.id}</option>)}</select></div>
              <div><label className="field-label">Turi</label><select className="input" value={mode} onChange={(e) => setMode(e.target.value as 'coin' | 'xp')}><option value="coin">Coin</option><option value="xp">XP</option></select></div>
              <div><label className="field-label">Miqdor</label><input className="input" type="number" min={1} value={amount} onChange={(e) => setAmount(e.target.value)} /></div>
              <div><label className="field-label">Sabab</label><input className="input" value={reason} onChange={(e) => setReason(e.target.value)} /></div>
              <button className="btn btn-primary w-full" onClick={give}><Wallet size={16} /> Berish</button>
              {message && <p className="text-xs text-emerald-400 text-center">{message} ✓</p>}
            </div>
          </GlassCard>
          <GlassCard className="p-5">
            <SectionTitle title="Tezkor tuzatish" hint="To‘g‘ridan-to‘g‘ri qiymat" />
            <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
              {users.filter((u) => u.role === 'student').slice(0, 8).map((u) => (
                <div key={u.id} className="flex items-center gap-2 text-xs border-b border-white/5 pb-2 last:border-0">
                  <span className="flex-1 truncate">{u.name}</span>
                  <input className="input !w-20 !py-1 !px-2 text-xs" type="number" value={u.coins} onChange={(e) => updateUser(u.id, { coins: Math.max(0, Number(e.target.value) || 0) })} />
                  <Coins size={13} className="text-flame" />
                </div>
              ))}
            </div>
          </GlassCard>
          <GlassCard className="p-5">
            <SectionTitle title="Sozlamalar" />
            <p className="text-xs text-slate-500 leading-6">Kunlik bonus: {settings.dailyCoins} coin / {settings.dailyXp} XP · Level: {settings.levelStep} XP. O‘zgartirish uchun Settings bo‘limiga kiring.</p>
          </GlassCard>
        </div>
        <div>
          <div className="grid sm:grid-cols-3 gap-4 mb-5">
            <StatCard label="Operatsiyalar" value={transactions.length} icon={Activity} tone="orange" />
            <StatCard label="Berilgan" value={transactions.filter((t) => t.amount > 0).reduce((a, t) => a + t.amount, 0)} icon={TrendingUp} tone="green" />
            <StatCard label="Sarf qilingan" value={Math.abs(transactions.filter((t) => t.amount < 0).reduce((a, t) => a + t.amount, 0))} icon={Coins} tone="purple" />
          </div>
          <div className="mb-4"><Tabs tabs={[{ id: 'all', label: 'Barchasi' }, { id: 'coin', label: 'Coin' }, { id: 'game', label: 'O‘yin' }, { id: 'exercise', label: 'Mashq' }, { id: 'daily', label: 'Kunlik' }, { id: 'purchase', label: 'Xarid' }]} active={type} onChange={setType} /></div>
          <DataTable rows={visible} columns={columns} pageSize={12} />
        </div>
      </div>
    </div>
  )
}

/* ---------------- STATISTICS ---------------- */
export function AdminStatistics() {
  const { users, courses, lessons, topics, games, exercises, transactions } = useStore()
  const students = users.filter((u) => u.role === 'student')
  const totalXp = students.reduce((a, s) => a + s.xp, 0)
  const totalCoins = users.reduce((a, u) => a + u.coins, 0)
  const levelData = Array.from({ length: 10 }, (_, i) => ({ name: `L${i + 1}`, value: students.filter((s) => levelFromXp(s.xp, 100) === i + 1).length }))
  const categoryData = Array.from(new Set(courses.map((c) => c.category))).map((cat) => ({ name: cat, value: courses.filter((c) => c.category === cat).length }))
  const activity = [
    { name: '1-hafta', value: 24 }, { name: '2-hafta', value: 38 }, { name: '3-hafta', value: 52 },
    { name: '4-hafta', value: 47 }, { name: '5-hafta', value: 68 }, { name: '6-hafta', value: 81 },
  ]

  return (
    <div>
      <PageHeader eyebrow="Analytics" title="Statistics" subtitle="Platforma bo‘yicha to‘liq statistika." />
      <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-6">
        <StatCard label="Foydalanuvchi" value={users.length} icon={Users} tone="orange" />
        <StatCard label="Jami XP" value={totalXp} icon={Zap} tone="purple" />
        <StatCard label="Jami coin" value={totalCoins} icon={Coins} tone="cyan" />
        <StatCard label="Operatsiya" value={transactions.length} icon={BarChart3} tone="green" />
      </div>
      <div className="grid xl:grid-cols-2 gap-5 mb-5">
        <AreaChartCard title="Faoliyat dinamikasi" data={activity} color="#ff6b35" />
        <BarChartCard title="Level taqsimoti" data={levelData} color="#8b5cf6" />
      </div>
      <div className="grid xl:grid-cols-3 gap-5">
        <DonutChartCard title="Kurs kategoriyalari" data={categoryData} />
        <GlassCard className="p-5">
          <SectionTitle title="Kontent" hint="Platforma resurslari" />
          <div className="space-y-3 text-xs">
            {[[BookOpen, 'Kurslar', courses.length], [ListChecks, 'Darslar', lessons.length], [GraduationCap, 'Mavzular', topics.length], [Gamepad2, 'O‘yinlar', games.length], [Puzzle, 'Mashqlar', exercises.length]].map(([Icon, label, value]) => {
              const I = Icon as typeof BookOpen
              return <div key={String(label)} className="flex items-center gap-3 border-b border-white/5 pb-2 last:border-0"><I size={15} className="text-flame" /><span className="flex-1 text-slate-400">{String(label)}</span><span className="font-bold">{Number(value)}</span></div>
            })}
          </div>
        </GlassCard>
        <GlassCard className="p-5">
          <SectionTitle title="O‘rtacha ko‘rsatkichlar" />
          <div className="space-y-4">
            <div><div className="flex justify-between text-xs mb-2"><span className="text-slate-500">O‘rtacha XP</span><span className="text-nebula font-bold">{students.length ? Math.round(totalXp / students.length) : 0}</span></div><ProgressBar value={pct(students.length ? Math.round(totalXp / students.length) : 0, 1000)} /></div>
            <div><div className="flex justify-between text-xs mb-2"><span className="text-slate-500">Mavzu progressi</span><span className="text-flame font-bold">{students.length ? Math.round(students.reduce((a, s) => a + pct(s.completedTopics.length, topics.length), 0) / students.length) : 0}%</span></div><ProgressBar value={students.length ? Math.round(students.reduce((a, s) => a + pct(s.completedTopics.length, topics.length), 0) / students.length) : 0} /></div>
            <div><div className="flex justify-between text-xs mb-2"><span className="text-slate-500">Faol foydalanuvchi</span><span className="text-emerald-400 font-bold">{users.filter((u) => u.status === 'active').length}/{users.length}</span></div><ProgressBar value={pct(users.filter((u) => u.status === 'active').length, users.length)} /></div>
          </div>
        </GlassCard>
      </div>
    </div>
  )
}

/* ---------------- NOTIFICATIONS ---------------- */
export function AdminNotifications() {
  const { notifications, notify, markRead, markAllRead, currentUser } = useStore()
  const [title, setTitle] = useState('')
  const [body, setBody] = useState('')
  const [filter, setFilter] = useState('all')
  const visible = notifications.filter((n) => filter === 'all' || (filter === 'unread' ? !n.read : n.read))

  const send = () => {
    if (!title.trim() || !body.trim()) return
    notify(title, body)
    setTitle(''); setBody('')
  }

  return (
    <div>
      <PageHeader eyebrow="Communication" title="Notifications" subtitle="Tizim bildirishnomalari." actions={<span className="badge badge-orange">{notifications.filter((n) => !n.read).length} o‘qilmagan</span>} />
      <div className="grid lg:grid-cols-[1fr_330px] gap-5">
        <div>
          <div className="mb-4"><Tabs tabs={[{ id: 'all', label: 'Barchasi' }, { id: 'unread', label: 'O‘qilmagan' }, { id: 'read', label: 'O‘qilgan' }]} active={filter} onChange={setFilter} /></div>
          <div className="space-y-2">
            {visible.map((n) => (
              <GlassCard key={n.id} className={cx('p-4', !n.read && 'border-flame/25')} hover={false}>
                <div className="flex items-start gap-3">
                  <div className="w-9 h-9 rounded-lg bg-flame/10 text-flame flex items-center justify-center shrink-0"><Bell size={16} /></div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2"><p className="text-sm font-semibold">{n.title}</p>{!n.read && <span className="w-1.5 h-1.5 rounded-full bg-flame pulse-dot" />}<span className="ml-auto text-[10px] text-slate-600 shrink-0">{timeAgo(n.date)}</span></div>
                    <p className="text-xs text-slate-400 mt-1.5">{n.body}</p>
                  </div>
                  {!n.read && <button className="btn btn-ghost !py-1 !px-2 text-[10px]" onClick={() => markRead(n.id)}>O‘qish</button>}
                </div>
              </GlassCard>
            ))}
            {visible.length === 0 && <p className="text-sm text-slate-500 text-center py-12">Bildirishnoma yo‘q</p>}
          </div>
        </div>
        <div className="space-y-5">
          <GlassCard className="p-5">
            <SectionTitle title="Yangi bildirishnoma" hint="Barcha foydalanuvchilarga" />
            <div className="space-y-3">
              <div><label className="field-label">Sarlavha</label><input className="input" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Sarlavha" /></div>
              <div><label className="field-label">Matn</label><textarea className="input" rows={4} value={body} onChange={(e) => setBody(e.target.value)} placeholder="Xabar..." /></div>
              <button className="btn btn-primary w-full" onClick={send}><Send size={15} /> Yuborish</button>
              <button className="btn btn-ghost w-full" onClick={() => markAllRead(currentUser?.id)}>Barchasini o‘qilgan qilish</button>
            </div>
          </GlassCard>
          <GlassCard className="p-5">
            <p className="text-xs text-slate-500 leading-6">Bildirishnomalar localStorage’da saqlanadi va barcha rollarga ko‘rinadi.</p>
          </GlassCard>
        </div>
      </div>
    </div>
  )
}

/* ---------------- SETTINGS ---------------- */
export function AdminSettings() {
  const { users, settings, updateUser } = useStore()
  const [query, setQuery] = useState('')
  const visible = users.filter((u) => u.name.toLowerCase().includes(query.toLowerCase()) || u.id.includes(query))

  return (
    <div>
      <PageHeader eyebrow="System" title="Settings" subtitle="Platforma sozlamalari va foydalanuvchi boshqaruvi." />
      <div className="grid xl:grid-cols-[1fr_360px] gap-5">
        <SettingsForm />
        <div className="space-y-5">
          <GlassCard className="p-5">
            <SectionTitle title="Tizim holati" />
            <div className="space-y-2 text-xs">
              <div className="flex justify-between border-b border-white/5 pb-2"><span className="text-slate-500">Platforma</span><span className="font-semibold">{settings.platformName}</span></div>
              <div className="flex justify-between border-b border-white/5 pb-2"><span className="text-slate-500">Texnik rejim</span><span className={settings.maintenance ? 'text-rose-400' : 'text-emerald-400'}>{settings.maintenance ? 'Yoqilgan' : 'O‘chiq'}</span></div>
              <div className="flex justify-between border-b border-white/5 pb-2"><span className="text-slate-500">Bildirishnomalar</span><span className={settings.notifications ? 'text-emerald-400' : 'text-slate-500'}>{settings.notifications ? 'Yoqilgan' : 'O‘chiq'}</span></div>
              <div className="flex justify-between"><span className="text-slate-500">Saqlash</span><span className="font-semibold text-cyber">localStorage</span></div>
            </div>
          </GlassCard>
          <GlassCard className="p-5">
            <SectionTitle title="Foydalanuvchi holati" hint="Tez bloklash" />
            <SearchBar value={query} onChange={setQuery} placeholder="Foydalanuvchi qidirish..." className="mb-3" />
            <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
              {visible.map((u) => (
                <div key={u.id} className="flex items-center gap-2 text-xs border-b border-white/5 pb-2 last:border-0">
                  <Avatar name={u.name} size="sm" />
                  <span className="flex-1 truncate">{u.name}</span>
                  <button onClick={() => updateUser(u.id, { status: u.status === 'active' ? 'blocked' : 'active' })} className={cx('badge cursor-pointer', u.status === 'active' ? 'badge-green' : 'badge-red')}>{u.status === 'active' ? 'Faol' : 'Blok'}</button>
                </div>
              ))}
            </div>
          </GlassCard>
          <GlassCard className="p-5">
            <div className="flex items-center gap-2 text-sm font-semibold mb-2"><Settings2 size={16} className="text-nebula" /> Ma’lumotlar</div>
            <p className="text-xs text-slate-500 leading-6">Barcha o‘zgarishlar brauzerda saqlanadi. To‘liq tiklash uchun profil yoki sozlamalar sahifasidagi tiklash tugmasidan foydalaning.</p>
          </GlassCard>
          <div className="flex items-center gap-2 text-[11px] text-slate-600 px-1"><Trophy size={13} /> MARS SPACE v1.0 · Premium platform</div>
        </div>
      </div>
    </div>
  )
}
