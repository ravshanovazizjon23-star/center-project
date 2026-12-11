import { CalendarDays, MessageSquareText, Star, Users } from 'lucide-react'
import { useMemo, useState } from 'react'
import { useStore } from '../../store/StoreContext'
import { Avatar, DataTable, EmptyState, GlassCard, PageHeader, SectionTitle, StatCard, Tabs, type Column } from '../../components/ui'
import { StarsDisplay } from '../../components/Rating'
import { attendanceStats, round1, studentPerformance, teacherRatingSummary } from '../../lib/feedback'
import { formatLessonDate } from '../../lib/courses'
import type { StudentFeedback, TeacherFeedback } from '../../types'

export function AdminFeedback() {
  const { users, groups, courses, lessons, studentFeedback, teacherFeedback, attendance } = useStore()
  const [tab, setTab] = useState<'student' | 'teacher' | 'ratings'>('student')
  const [groupFilter, setGroupFilter] = useState('all')
  const [courseFilter, setCourseFilter] = useState('all')
  const [teacherFilter, setTeacherFilter] = useState('all')
  const [studentFilter, setStudentFilter] = useState('all')
  const [dateFilter, setDateFilter] = useState('')

  const students = users.filter((u) => u.role === 'student')
  const teachers = users.filter((u) => u.role === 'teacher')
  const userById = useMemo(() => new Map(users.map((u) => [u.id, u])), [users])
  const courseById = useMemo(() => new Map(courses.map((c) => [c.id, c])), [courses])
  const lessonById = useMemo(() => new Map(lessons.map((l) => [l.id, l])), [lessons])
  const groupNameByStudent = (studentId: string) => userById.get(studentId)?.group ?? ''

  const matchesCommon = (row: { courseId: string; teacherId: string; studentId?: string; date: string }) => {
    if (courseFilter !== 'all' && row.courseId !== courseFilter) return false
    if (teacherFilter !== 'all' && row.teacherId !== teacherFilter) return false
    if (row.studentId) {
      if (studentFilter !== 'all' && row.studentId !== studentFilter) return false
      if (groupFilter !== 'all' && groupNameByStudent(row.studentId) !== groupFilter) return false
    } else if (groupFilter !== 'all') {
      // for student feedback rows studentId exists; keep safe
      return false
    }
    if (dateFilter && row.date !== dateFilter) return false
    return true
  }

  const visibleStudentFeedback = studentFeedback.filter((f) => matchesCommon(f))
  const visibleTeacherFeedback = teacherFeedback.filter((f) => matchesCommon(f))

  const avgLesson = round1(visibleStudentFeedback.reduce((s, f) => s + f.lessonRating, 0) / (visibleStudentFeedback.length || 1))
  const avgTeacher = round1(visibleStudentFeedback.reduce((s, f) => s + f.teacherRating, 0) / (visibleStudentFeedback.length || 1))
  const avgTeacherGiven = round1(visibleTeacherFeedback.reduce((s, f) => s + f.overallScore, 0) / (visibleTeacherFeedback.length || 1))

  const studentColumns: Column<StudentFeedback>[] = [
    { key: 'student', label: 'O‘quvchi', render: (f) => {
      const u = userById.get(f.studentId)
      return <div className="flex items-center gap-2.5"><Avatar name={u?.name ?? f.studentId} size="sm" color="#ff6b35" /><div><p className="text-xs font-semibold">{u?.name ?? f.studentId}</p><p className="text-[10px] text-slate-600">{u?.group || '—'}</p></div></div>
    } },
    { key: 'lesson', label: 'Dars / Kurs', render: (f) => <div><p className="text-xs text-slate-200">{lessonById.get(f.lessonId)?.topicTitle || lessonById.get(f.lessonId)?.title || 'Dars'}</p><p className="text-[10px] text-slate-600">{courseById.get(f.courseId)?.title ?? '—'}</p></div> },
    { key: 'teacher', label: 'O‘qituvchi', render: (f) => <span className="text-xs text-slate-300">{userById.get(f.teacherId)?.name ?? f.teacherId}</span> },
    { key: 'date', label: 'Sana', render: (f) => <span className="text-[11px] text-slate-400">{formatLessonDate(f.date)}</span> },
    { key: 'lessonRating', label: 'Dars', render: (f) => <StarsDisplay value={f.lessonRating} size={13} showValue /> },
    { key: 'teacherRating', label: 'O‘qituvchi', render: (f) => <StarsDisplay value={f.teacherRating} size={13} showValue /> },
    { key: 'understood', label: 'Tushunarli', render: (f) => <span className={`badge ${f.understood ? 'badge-green' : 'badge-red'}`}>{f.understood ? 'Ha' : 'Yo‘q'}</span> },
    { key: 'comment', label: 'Fikr / Taklif', render: (f) => (
      <div className="max-w-[240px] space-y-0.5">
        <p className="text-[11px] text-slate-400 line-clamp-2">{f.comment || '—'}</p>
        {f.suggestion && <p className="text-[10px] text-slate-600 line-clamp-2">Taklif: {f.suggestion}</p>}
      </div>
    ) },
  ]

  const teacherColumns: Column<TeacherFeedback>[] = [
    { key: 'teacher', label: 'O‘qituvchi', render: (f) => <span className="text-xs font-semibold">{userById.get(f.teacherId)?.name ?? f.teacherId}</span> },
    { key: 'student', label: 'O‘quvchi', render: (f) => {
      const u = userById.get(f.studentId)
      return <div><p className="text-xs text-slate-200">{u?.name ?? f.studentId}</p><p className="text-[10px] text-slate-600">{u?.group || '—'}</p></div>
    } },
    { key: 'lesson', label: 'Dars', render: (f) => <div><p className="text-[11px] text-slate-300">{lessonById.get(f.lessonId)?.topicTitle || lessonById.get(f.lessonId)?.title || 'Dars'}</p><p className="text-[10px] text-slate-600">{formatLessonDate(f.date)}</p></div> },
    { key: 'overall', label: 'Umumiy', render: (f) => <span className="text-xs font-bold text-flame">{f.overallScore.toFixed(1)}/5</span> },
    { key: 'scores', label: 'Ko‘rsatkichlar', render: (f) => <span className="text-[10px] text-slate-500">Qatn. {f.attendanceScore} · Faol {f.activityScore} · Javob {f.answersScore} · Uy {f.homeworkScore} · Isht. {f.participationScore}</span> },
    { key: 'comment', label: 'Izoh', render: (f) => <span className="text-[11px] text-slate-500 line-clamp-2 max-w-[220px]">{f.comment || f.strengths || '—'}</span> },
  ]

  const teacherRatingRows = teachers
    .filter((t) => teacherFilter === 'all' || t.id === teacherFilter)
    .map((t) => ({ teacher: t, summary: teacherRatingSummary(t.id, studentFeedback) }))
    .filter((r) => r.summary.count > 0 || teacherFilter === r.teacher.id)

  const studentPerfRows = students
    .filter((s) => (studentFilter === 'all' || s.id === studentFilter) && (groupFilter === 'all' || s.group === groupFilter))
    .map((s) => ({ student: s, perf: studentPerformance(s.id, teacherFeedback), att: attendanceStats(s.id, attendance) }))
    .filter((r) => r.perf.count > 0 || r.att.total > 0 || studentFilter === r.student.id)

  return (
    <div>
      <PageHeader eyebrow="Feedback monitoring" title="Feedback Management" subtitle="O‘quvchilar va o‘qituvchilar feedbacklari, reytinglar va tarixini kuzating." />

      <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-6">
        <StatCard label="Student feedback" value={visibleStudentFeedback.length} icon={MessageSquareText} tone="orange" hint="O‘quvchi baholari" />
        <StatCard label="Teacher feedback" value={visibleTeacherFeedback.length} icon={Users} tone="cyan" hint="O‘qituvchi izohlari" />
        <StatCard label="Dars reytingi" value={visibleStudentFeedback.length ? avgLesson.toFixed(1) : '—'} icon={Star} tone="purple" hint="O‘rtacha" />
        <StatCard label="O‘qituvchi reytingi" value={visibleStudentFeedback.length ? avgTeacher.toFixed(1) : '—'} icon={Star} tone="green" hint={`Berilgan ball: ${avgTeacherGiven || '—'}`} />
      </div>

      <GlassCard className="p-4 md:p-5 mb-6">
        <div className="grid md:grid-cols-5 gap-3">
          <div>
            <label className="field-label">Guruh</label>
            <select className="input" value={groupFilter} onChange={(e) => setGroupFilter(e.target.value)}>
              <option value="all">Barcha guruhlar</option>
              {groups.map((g) => <option key={g.id} value={g.name}>{g.name}</option>)}
            </select>
          </div>
          <div>
            <label className="field-label">Kurs</label>
            <select className="input" value={courseFilter} onChange={(e) => setCourseFilter(e.target.value)}>
              <option value="all">Barcha kurslar</option>
              {courses.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}
            </select>
          </div>
          <div>
            <label className="field-label">O‘qituvchi</label>
            <select className="input" value={teacherFilter} onChange={(e) => setTeacherFilter(e.target.value)}>
              <option value="all">Barcha o‘qituvchilar</option>
              {teachers.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
            </select>
          </div>
          <div>
            <label className="field-label">O‘quvchi</label>
            <select className="input" value={studentFilter} onChange={(e) => setStudentFilter(e.target.value)}>
              <option value="all">Barcha o‘quvchilar</option>
              {students.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
          </div>
          <div>
            <label className="field-label">Sana</label>
            <input className="input" type="date" value={dateFilter} onChange={(e) => setDateFilter(e.target.value)} />
          </div>
        </div>
        {dateFilter && <button className="btn btn-ghost !py-2 mt-3 text-[11px]" onClick={() => setDateFilter('')}>Sana filtrini tozalash</button>}
      </GlassCard>

      <div className="mb-5">
        <Tabs active={tab} onChange={(id) => setTab(id as 'student' | 'teacher' | 'ratings')}
          tabs={[
            { id: 'student', label: `Student feedback (${visibleStudentFeedback.length})` },
            { id: 'teacher', label: `Teacher feedback (${visibleTeacherFeedback.length})` },
            { id: 'ratings', label: 'Reytinglar / Tarix' },
          ]} />
      </div>

      {tab === 'student' && (
        visibleStudentFeedback.length === 0
          ? <EmptyState icon="💬" title="Student feedback topilmadi" hint="Filtrlarni o‘zgartiring yoki yangi feedback kutilmoqda." />
          : <DataTable rows={[...visibleStudentFeedback].sort((a, b) => b.createdAt.localeCompare(a.createdAt))} columns={studentColumns} pageSize={10} />
      )}

      {tab === 'teacher' && (
        visibleTeacherFeedback.length === 0
          ? <EmptyState icon="📝" title="Teacher feedback topilmadi" hint="O‘qituvchilar feedback yuborganda shu yerda ko‘rinadi." />
          : <DataTable rows={[...visibleTeacherFeedback].sort((a, b) => b.createdAt.localeCompare(a.createdAt))} columns={teacherColumns} pageSize={10} />
      )}

      {tab === 'ratings' && (
        <div className="space-y-6">
          <GlassCard className="p-5 md:p-6">
            <SectionTitle title="O‘qituvchilar reytingi" hint="O‘quvchilar bergan baholar asosida" />
            {teacherRatingRows.length === 0 ? <p className="text-sm text-slate-500">Ma'lumot yo‘q.</p> : (
              <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4">
                {teacherRatingRows.map(({ teacher, summary }) => (
                  <div key={teacher.id} className="rounded-2xl border border-white/8 bg-white/[.02] p-4">
                    <div className="flex items-center gap-3">
                      <Avatar name={teacher.name} size="sm" color="#22d3ee" />
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-semibold truncate">{teacher.name}</p>
                        <p className="text-[10px] text-slate-600">{summary.count} ta feedback</p>
                      </div>
                      <span className="badge badge-orange">{summary.teacherRating || '—'}</span>
                    </div>
                    <div className="mt-3 space-y-1.5 text-[11px] text-slate-400">
                      <div className="flex justify-between"><span>Dars bahosi</span><span className="text-slate-200">{summary.lessonRating || '—'}</span></div>
                      <div className="flex justify-between"><span>Tushunarli deb topganlar</span><span className="text-emerald-400">{summary.understoodRate}%</span></div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </GlassCard>

          <GlassCard className="p-5 md:p-6">
            <SectionTitle title="O‘quvchilar feedback tarixi / ko‘rsatkichlar" hint="O‘qituvchi baholari va davomat asosida" />
            {studentPerfRows.length === 0 ? <p className="text-sm text-slate-500">Ma'lumot yo‘q.</p> : (
              <div className="space-y-3">
                {studentPerfRows.map(({ student, perf, att }) => (
                  <div key={student.id} className="rounded-2xl border border-white/8 bg-white/[.02] p-4">
                    <div className="flex flex-wrap items-center gap-3">
                      <Avatar name={student.name} size="sm" color="#ff6b35" />
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-semibold">{student.name}</p>
                        <p className="text-[10px] text-slate-600">{student.group || 'Guruhsiz'} · ID: {student.id}</p>
                      </div>
                      <span className="badge badge-purple">Umumiy: {perf.overall || '—'}/5</span>
                      <span className="badge badge-cyan">Davomat: {att.percent}%</span>
                      <span className="badge">{perf.count} ta feedback</span>
                    </div>
                    <div className="grid sm:grid-cols-5 gap-2 mt-3 text-[10px] text-slate-500">
                      <div className="rounded-lg bg-white/[.02] border border-white/6 px-2 py-2">Faollik: <span className="text-slate-200 font-semibold">{perf.activity || '—'}</span></div>
                      <div className="rounded-lg bg-white/[.02] border border-white/6 px-2 py-2">Javob: <span className="text-slate-200 font-semibold">{perf.answers || '—'}</span></div>
                      <div className="rounded-lg bg-white/[.02] border border-white/6 px-2 py-2">Uy vazifa: <span className="text-slate-200 font-semibold">{perf.homework || '—'}</span></div>
                      <div className="rounded-lg bg-white/[.02] border border-white/6 px-2 py-2">Ishtirok: <span className="text-slate-200 font-semibold">{perf.participation || '—'}</span></div>
                      <div className="rounded-lg bg-white/[.02] border border-white/6 px-2 py-2">Qatnashish: <span className="text-slate-200 font-semibold">{perf.attendanceScore || '—'}</span></div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </GlassCard>
        </div>
      )}
      <div className="hidden"><CalendarDays /></div>
    </div>
  )
}
