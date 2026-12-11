import { CalendarDays, Edit3, MessageSquareText, Save, Star, Trash2, Users } from 'lucide-react'
import { useMemo, useState } from 'react'
import { useStore } from '../../store/StoreContext'
import {
  Avatar, ConfirmDialog, DataTable, EmptyState, Modal, PageHeader, SearchBar, SectionTitle, StatCard, type Column,
} from '../../components/ui'
import { StarRating } from '../../components/Rating'
import { formatLessonDate, lessonStatus } from '../../lib/courses'
import { avg, round1, studentPerformance } from '../../lib/feedback'
import { uid } from '../../lib/utils'
import type { Lesson, TeacherFeedback, User } from '../../types'

type Scores = {
  attendanceScore: number
  activityScore: number
  answersScore: number
  homeworkScore: number
  participationScore: number
}

const defaultScores: Scores = { attendanceScore: 5, activityScore: 5, answersScore: 5, homeworkScore: 5, participationScore: 5 }

const scoreFields: Array<{ key: keyof Scores; label: string }> = [
  { key: 'attendanceScore', label: 'Darsga qatnashishi' },
  { key: 'activityScore', label: 'Darsdagi faolligi' },
  { key: 'answersScore', label: 'Savollarga javob berishi' },
  { key: 'homeworkScore', label: 'Uyga vazifani bajarishi' },
  { key: 'participationScore', label: 'Darsdagi umumiy ishtiroki' },
]

export function TeacherFeedbackPage() {
  const { currentUser, users, groups, courses, lessons, teacherFeedback, saveTeacherFeedback, deleteTeacherFeedback } = useStore()
  const teacherId = currentUser?.id ?? ''
  const [query, setQuery] = useState('')
  const [groupFilter, setGroupFilter] = useState('all')
  const [courseFilter, setCourseFilter] = useState('all')
  const [student, setStudent] = useState<User | null>(null)
  const [lessonId, setLessonId] = useState('')
  const [scores, setScores] = useState<Scores>(defaultScores)
  const [strengths, setStrengths] = useState('')
  const [improvements, setImprovements] = useState('')
  const [comment, setComment] = useState('')
  const [editingId, setEditingId] = useState<string | null>(null)
  const [removing, setRemoving] = useState<TeacherFeedback | null>(null)
  const [saved, setSaved] = useState(false)

  const myGroups = useMemo(() => groups.filter((g) => g.teacherId === teacherId), [groups, teacherId])
  const myCourses = useMemo(() => {
    const ids = new Set(myGroups.map((g) => g.id))
    return courses.filter((c) => c.teacherId === teacherId || c.groupIds.some((gid) => ids.has(gid)))
  }, [courses, myGroups, teacherId])
  const myCourseIds = useMemo(() => new Set(myCourses.map((c) => c.id)), [myCourses])
  const myLessons = useMemo(() => lessons.filter((l) => l.teacherId === teacherId || myCourseIds.has(l.courseId)), [lessons, teacherId, myCourseIds])
  const myFeedback = useMemo(() => teacherFeedback.filter((f) => f.teacherId === teacherId), [teacherFeedback, teacherId])

  const myStudents = useMemo(() => {
    const groupNames = new Set(myGroups.map((g) => g.name))
    return users.filter((u) => u.role === 'student' && (
      groupNames.has(u.group) || u.courseIds.some((cid) => myCourseIds.has(cid))
    ))
  }, [users, myGroups, myCourseIds])

  const courseById = useMemo(() => new Map(courses.map((c) => [c.id, c])), [courses])
  const lessonById = useMemo(() => new Map(lessons.map((l) => [l.id, l])), [lessons])
  const userById = useMemo(() => new Map(users.map((u) => [u.id, u])), [users])

  const studentRelevantLessons = (target: User): Lesson[] => {
    const group = groups.find((g) => g.name === target.group)
    const courseIds = new Set(target.courseIds)
    myCourses.forEach((c) => { if (group && c.groupIds.includes(group.id)) courseIds.add(c.id) })
    const scoped = myLessons.filter((l) => courseIds.has(l.courseId))
    const list = scoped.length ? scoped : myLessons
    const ended = list.filter((l) => lessonStatus(l) !== 'upcoming')
    const usable = ended.length ? ended : list
    return [...usable].sort((a, b) => (b.date || '').localeCompare(a.date || '') || b.order - a.order)
  }

  const loadLesson = (target: User, lesson: Lesson | undefined) => {
    const existing = lesson ? myFeedback.find((f) => f.studentId === target.id && f.lessonId === lesson.id) : undefined
    setEditingId(existing?.id ?? null)
    setScores(existing ? {
      attendanceScore: existing.attendanceScore,
      activityScore: existing.activityScore,
      answersScore: existing.answersScore,
      homeworkScore: existing.homeworkScore,
      participationScore: existing.participationScore,
    } : defaultScores)
    setStrengths(existing?.strengths ?? '')
    setImprovements(existing?.improvements ?? '')
    setComment(existing?.comment ?? '')
  }

  const openFor = (target: User) => {
    setStudent(target)
    const relevant = studentRelevantLessons(target)
    const first = relevant[0]
    setLessonId(first?.id ?? '')
    loadLesson(target, first)
  }

  const changeLesson = (id: string) => {
    setLessonId(id)
    if (student) loadLesson(student, lessonById.get(id))
  }

  const overall = round1(avg(scoreFields.map((f) => scores[f.key])))
  const canSubmit = Boolean(student && lessonId)

  const submit = () => {
    if (!student || !lessonId) return
    const lesson = lessonById.get(lessonId)
    const feedback: TeacherFeedback = {
      id: editingId ?? uid('tf'),
      teacherId,
      studentId: student.id,
      courseId: lesson?.courseId ?? '',
      lessonId,
      date: lesson?.date || new Date().toISOString().slice(0, 10),
      ...scores,
      overallScore: overall,
      strengths: strengths.trim(),
      improvements: improvements.trim(),
      comment: comment.trim(),
      createdAt: new Date().toISOString(),
    }
    saveTeacherFeedback(feedback)
    setStudent(null)
    setSaved(true)
    window.setTimeout(() => setSaved(false), 2200)
  }

  const visibleStudents = myStudents.filter((u) => {
    if (groupFilter !== 'all' && u.group !== groupFilter) return false
    if (courseFilter !== 'all') {
      const group = groups.find((g) => g.name === u.group)
      const takes = u.courseIds.includes(courseFilter) || Boolean(group && courseById.get(courseFilter)?.groupIds.includes(group.id))
      if (!takes) return false
    }
    return u.name.toLowerCase().includes(query.toLowerCase())
  })

  const studentColumns: Column<User>[] = [
    {
      key: 'name', label: 'O‘quvchi', render: (u) => (
        <div className="flex items-center gap-2.5">
          <Avatar name={u.name} size="sm" color="#22d3ee" />
          <div>
            <p className="text-xs font-semibold">{u.name}</p>
            <p className="text-[10px] text-slate-600">ID: {u.id} · {u.group || 'Guruhsiz'}</p>
          </div>
        </div>
      ),
    },
    {
      key: 'rating', label: 'O‘rtacha ball', render: (u) => {
        const perf = studentPerformance(u.id, myFeedback)
        return <span className="text-xs font-bold text-flame">{perf.overall ? perf.overall.toFixed(1) : '—'}<span className="text-slate-600">/5</span></span>
      },
    },
    {
      key: 'count', label: 'Feedback', render: (u) => <span className="badge badge-cyan">{myFeedback.filter((f) => f.studentId === u.id).length} ta</span>,
    },
    {
      key: 'action', label: '', render: (u) => (
        <button className="btn btn-primary !py-2 !px-3 text-[11px]" onClick={() => openFor(u)}><Star size={13} /> Baholash</button>
      ),
    },
  ]

  const feedbackColumns: Column<TeacherFeedback>[] = [
    { key: 'student', label: 'O‘quvchi', render: (f) => <span className="text-xs font-semibold">{userById.get(f.studentId)?.name ?? f.studentId}</span> },
    {
      key: 'lesson', label: 'Dars', render: (f) => {
        const l = lessonById.get(f.lessonId)
        return <span className="text-[11px] text-slate-400">{l?.title ?? 'Dars'}<br /><span className="text-slate-600">{f.date ? formatLessonDate(f.date) : ''}</span></span>
      },
    },
    { key: 'overall', label: 'Ball', render: (f) => <span className="text-xs font-bold text-flame">{f.overallScore.toFixed(1)}/5</span> },
    { key: 'comment', label: 'Izoh', render: (f) => <span className="text-[11px] text-slate-500 line-clamp-2 max-w-[260px]">{f.comment || f.strengths || '—'}</span> },
    {
      key: 'action', label: '', render: (f) => (
        <div className="flex gap-1">
          <button className="icon-btn !w-8 !h-8" title="Tahrirlash" onClick={() => {
            const target = userById.get(f.studentId)
            if (!target) return
            setStudent(target); setLessonId(f.lessonId); loadLesson(target, lessonById.get(f.lessonId))
          }}><Edit3 size={14} /></button>
          <button className="icon-btn !w-8 !h-8 hover:!text-rose-400" title="O‘chirish" onClick={() => setRemoving(f)}><Trash2 size={14} /></button>
        </div>
      ),
    },
  ]

  const myAvg = round1(avg(myFeedback.map((f) => f.overallScore)))
  const feedbackThisStudent = student ? studentRelevantLessons(student) : []

  return (
    <div>
      <PageHeader
        eyebrow="Feedback center"
        title="O‘quvchilarni baholash"
        subtitle="Har bir darsdan keyin o‘quvchining qatnashishi, faolligi va natijalari bo‘yicha feedback qoldiring."
        actions={saved ? <span className="text-xs text-emerald-400">✓ Saqlandi</span> : undefined}
      />

      <div className="grid sm:grid-cols-3 gap-4 mb-6">
        <StatCard label="O‘quvchilar" value={myStudents.length} icon={Users} tone="cyan" hint="Sizning guruhlaringiz" />
        <StatCard label="Feedbacklar" value={myFeedback.length} icon={MessageSquareText} tone="purple" hint="Yuborilgan" />
        <StatCard label="O‘rtacha ball" value={myAvg ? myAvg.toFixed(1) : '—'} icon={Star} tone="orange" hint="O‘quvchilar bo‘yicha" />
      </div>

      <div className="flex flex-col md:flex-row md:items-center gap-3 mb-5">
        <SearchBar value={query} onChange={setQuery} placeholder="O‘quvchi qidirish..." className="md:w-64" />
        <select className="input md:w-48" value={groupFilter} onChange={(e) => setGroupFilter(e.target.value)}>
          <option value="all">Barcha guruhlar</option>
          {myGroups.map((g) => <option key={g.id} value={g.name}>{g.name}</option>)}
        </select>
        <select className="input md:w-56" value={courseFilter} onChange={(e) => setCourseFilter(e.target.value)}>
          <option value="all">Barcha kurslar</option>
          {myCourses.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}
        </select>
      </div>

      <DataTable rows={visibleStudents} columns={studentColumns} pageSize={8} empty="O‘quvchi topilmadi" />

      <div className="mt-8">
        <SectionTitle title="Yuborilgan feedbacklar" hint={`${myFeedback.length} ta yozuv`} />
        {myFeedback.length === 0
          ? <EmptyState icon="💬" title="Hali feedback yo‘q" hint="Yuqoridagi o‘quvchi kartasidan «Baholash» tugmasini bosing." />
          : <DataTable rows={[...myFeedback].sort((a, b) => b.createdAt.localeCompare(a.createdAt))} columns={feedbackColumns} pageSize={8} />}
      </div>

      <Modal
        open={student !== null}
        onClose={() => setStudent(null)}
        title={editingId ? 'Feedbackni tahrirlash' : 'O‘quvchini baholash'}
        subtitle={student ? `${student.name} · ${student.group || 'Guruhsiz'}` : undefined}
        width="max-w-2xl"
        footer={<><button className="btn btn-ghost" onClick={() => setStudent(null)}>Bekor</button><button className="btn btn-primary" disabled={!canSubmit} onClick={submit}><Save size={15} /> Saqlash</button></>}
      >
        {student && (
          <div className="space-y-5">
            <div>
              <label className="field-label">Dars</label>
              <select className="input" value={lessonId} onChange={(e) => changeLesson(e.target.value)}>
                {feedbackThisStudent.length === 0 && <option value="">Dars mavjud emas</option>}
                {feedbackThisStudent.map((l) => (
                  <option key={l.id} value={l.id}>{formatLessonDate(l.date)} · {l.topicTitle || l.title}</option>
                ))}
              </select>
              {editingId && <p className="text-[11px] text-amber-400 mt-1.5">Bu dars uchun feedback allaqachon mavjud — tahrirlanadi.</p>}
            </div>

            <div className="rounded-2xl border border-white/8 bg-white/[.02] p-4 space-y-3">
              {scoreFields.map((f) => (
                <div key={f.key} className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs text-slate-300">{f.label}</span>
                  <StarRating size={19} value={scores[f.key]} onChange={(v) => setScores((s) => ({ ...s, [f.key]: v }))} />
                </div>
              ))}
              <div className="flex items-center justify-between pt-2 border-t border-white/8">
                <span className="text-xs font-semibold text-slate-200">Umumiy ball</span>
                <span className="text-sm font-bold text-flame">{overall.toFixed(1)}<span className="text-slate-600">/5</span></span>
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="field-label">Yaxshi tomonlari</label>
                <textarea className="input" rows={3} value={strengths} onChange={(e) => setStrengths(e.target.value)} placeholder="Kuchli tomonlari..." />
              </div>
              <div>
                <label className="field-label">Yaxshilashi kerak</label>
                <textarea className="input" rows={3} value={improvements} onChange={(e) => setImprovements(e.target.value)} placeholder="Rivojlantirish kerak bo‘lgan jihatlar..." />
              </div>
            </div>
            <div>
              <label className="field-label">Umumiy izoh</label>
              <textarea className="input" rows={3} value={comment} onChange={(e) => setComment(e.target.value)} placeholder="O‘quvchi haqida yozma feedback..." />
            </div>
          </div>
        )}
      </Modal>

      <ConfirmDialog
        open={removing !== null}
        message="Bu feedbackni o‘chirishni tasdiqlaysizmi?"
        onCancel={() => setRemoving(null)}
        onConfirm={() => { if (removing) { deleteTeacherFeedback(removing.id); setSaved(true); window.setTimeout(() => setSaved(false), 2200) } }}
      />

      <div className="hidden"><CalendarDays /></div>
    </div>
  )
}
