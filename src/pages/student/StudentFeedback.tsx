import { CheckCircle2, Clock, MessageSquareText, Send, Star } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { useStore } from '../../store/StoreContext'
import { Avatar, EmptyState, GlassCard, Modal, PageHeader, StatCard, Tabs } from '../../components/ui'
import { StarsDisplay, StarRating } from '../../components/Rating'
import { formatLessonDate, formatLessonTime, lessonStatus, sortLessons, studentCourses } from '../../lib/courses'
import { uid } from '../../lib/utils'
import type { Course, Lesson, StudentFeedback } from '../../types'

type LessonRef = { lesson: Lesson; course: Course }

function usePendingLessons() {
  const { currentUser, courses, lessons, groups, studentFeedback } = useStore()
  const myCourses = currentUser ? studentCourses(courses, currentUser, groups) : []
  const courseById = useMemo(() => new Map(myCourses.map((c) => [c.id, c])), [myCourses])
  const myFeedback = currentUser ? studentFeedback.filter((f) => f.studentId === currentUser.id) : []
  const rated = new Set(myFeedback.map((f) => f.lessonId))
  const past = sortLessons(lessons.filter((l) => courseById.has(l.courseId) && lessonStatus(l) === 'past'))
  const pending: LessonRef[] = past
    .filter((l) => !rated.has(l.id))
    .map((lesson) => ({ lesson, course: courseById.get(lesson.courseId)! }))
  return { currentUser, myFeedback, pending }
}

function FeedbackModal({ target, onClose, onSubmitted }: {
  target: LessonRef | null
  onClose: () => void
  onSubmitted: () => void
}) {
  const { currentUser, saveStudentFeedback } = useStore()
  const [lessonRating, setLessonRating] = useState(0)
  const [teacherRating, setTeacherRating] = useState(0)
  const [understood, setUnderstood] = useState(true)
  const [comment, setComment] = useState('')
  const [suggestion, setSuggestion] = useState('')

  useEffect(() => {
    if (target) {
      setLessonRating(0); setTeacherRating(0); setUnderstood(true); setComment(''); setSuggestion('')
    }
  }, [target])

  const teacher = useStore().users.find((u) => u.id === target?.course.teacherId)
  const canSubmit = Boolean(target && currentUser && lessonRating > 0 && teacherRating > 0)

  const submit = () => {
    if (!target || !currentUser || !canSubmit) return
    const feedback: StudentFeedback = {
      id: uid('sf'),
      studentId: currentUser.id,
      teacherId: target.course.teacherId,
      courseId: target.course.id,
      lessonId: target.lesson.id,
      date: target.lesson.date,
      lessonRating,
      teacherRating,
      understood,
      comment: comment.trim(),
      suggestion: suggestion.trim(),
      createdAt: new Date().toISOString(),
    }
    saveStudentFeedback(feedback)
    onSubmitted()
    onClose()
  }

  return (
    <Modal
      open={target !== null}
      onClose={onClose}
      title="Darsni baholash"
      subtitle={target ? `${target.course.title} · ${target.lesson.topicTitle || target.lesson.title}` : undefined}
      width="max-w-xl"
      footer={<>
        <button className="btn btn-ghost" onClick={onClose}>Keyinroq</button>
        <button className="btn btn-primary" disabled={!canSubmit} onClick={submit}><Send size={15} /> Yuborish</button>
      </>}
    >
      {target && (
        <div className="space-y-5">
          <div className="rounded-2xl border border-white/8 bg-white/[.02] p-4 flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-flame/15 border border-flame/25 flex items-center justify-center text-2xl">{target.course.cover}</div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold truncate">{target.lesson.topicTitle || target.lesson.title}</p>
              <p className="text-[11px] text-slate-500 mt-0.5">{formatLessonDate(target.lesson.date)} · {formatLessonTime(target.lesson)}</p>
            </div>
            {teacher && <Avatar name={teacher.name} size="sm" color="#22d3ee" />}
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div className="rounded-2xl border border-white/8 bg-white/[.02] p-4">
              <p className="text-xs font-semibold text-slate-300">Darsni baholang</p>
              <p className="text-[11px] text-slate-500 mt-0.5 mb-3">Dars qanchalik foydali bo‘ldi?</p>
              <StarRating value={lessonRating} onChange={setLessonRating} size={26} />
            </div>
            <div className="rounded-2xl border border-white/8 bg-white/[.02] p-4">
              <p className="text-xs font-semibold text-slate-300">O‘qituvchini baholang</p>
              <p className="text-[11px] text-slate-500 mt-0.5 mb-3">{teacher?.name ?? 'O‘qituvchi'}</p>
              <StarRating value={teacherRating} onChange={setTeacherRating} size={26} />
            </div>
          </div>

          <div>
            <p className="field-label">Dars tushunarli bo‘ldimi?</p>
            <div className="flex gap-2">
              <button type="button" onClick={() => setUnderstood(true)}
                className={`btn ${understood ? 'btn-cyan' : 'btn-ghost'} !py-2 flex-1`}>Ha, tushunarli</button>
              <button type="button" onClick={() => setUnderstood(false)}
                className={`btn ${!understood ? 'btn-danger' : 'btn-ghost'} !py-2 flex-1`}>Yo‘q, qiyin bo‘ldi</button>
            </div>
          </div>

          <div>
            <label className="field-label">Dars haqida fikringiz</label>
            <textarea className="input" rows={3} value={comment} onChange={(e) => setComment(e.target.value)}
              placeholder="Dars sizga qanday ta’sir qildi?" />
          </div>
          <div>
            <label className="field-label">O‘qituvchiga taklif yoki izoh</label>
            <textarea className="input" rows={3} value={suggestion} onChange={(e) => setSuggestion(e.target.value)}
              placeholder="Yaxshilash uchun taklifingiz..." />
          </div>
          {!canSubmit && <p className="text-[11px] text-amber-400">Yuborish uchun ikkala bahoni ham tanlang.</p>}
        </div>
      )}
    </Modal>
  )
}

export function StudentFeedbackPrompt() {
  const { pending } = usePendingLessons()
  const [target, setTarget] = useState<LessonRef | null>(null)
  const [success, setSuccess] = useState(false)
  const didAuto = useRef(false)

  useEffect(() => {
    if (didAuto.current || pending.length === 0) return
    const sid = pending[0].course.id
    if (sessionStorage.getItem(`mars_fb_dismiss_${sid}`) === '1') return
    didAuto.current = true
    setTarget(pending[0])
  }, [pending])

  const close = () => {
    if (target) sessionStorage.setItem(`mars_fb_dismiss_${target.course.id}`, '1')
    setTarget(null)
  }

  return (
    <>
      <GlassCard className="p-5 md:p-6 border-flame/30">
        <div className="flex flex-wrap items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-flame/15 border border-flame/25 flex items-center justify-center"><MessageSquareText size={20} className="text-flame" /></div>
          <div className="min-w-0 flex-1">
            <p className="font-display font-semibold">Darsni baholang</p>
            <p className="text-[11px] text-slate-500 mt-0.5">
              {pending.length > 0 ? `${pending.length} ta tugagan dars uchun feedback qoldirmadingiz.` : 'Barcha tugagan darslar uchun feedback yuborilgan. Rahmat!'}
            </p>
          </div>
          {pending.length > 0 && <button className="btn btn-primary" onClick={() => setTarget(pending[0])}><Star size={15} /> Baholash</button>}
        </div>
      </GlassCard>
      {success && <FeedbackToast onDone={() => setSuccess(false)} />}
      <FeedbackModal target={target} onClose={close} onSubmitted={() => setSuccess(true)} />
    </>
  )
}

function FeedbackToast({ onDone }: { onDone: () => void }) {
  useEffect(() => {
    const t = window.setTimeout(onDone, 3200)
    return () => window.clearTimeout(t)
  }, [onDone])
  return (
    <div className="fixed bottom-6 right-6 z-[300] glass-strong rounded-2xl border border-emerald-500/30 px-5 py-4 flex items-center gap-3 shadow-2xl">
      <CheckCircle2 size={20} className="text-emerald-400" />
      <div>
        <p className="text-sm font-semibold">Feedback muvaffaqiyatli yuborildi</p>
        <p className="text-[11px] text-slate-500">Fikringiz uchun rahmat!</p>
      </div>
    </div>
  )
}

export function StudentFeedbackPage() {
  const { currentUser, users, courses, lessons } = useStore()
  const { pending, myFeedback } = usePendingLessons()
  const [tab, setTab] = useState<'pending' | 'history'>('pending')
  const [target, setTarget] = useState<LessonRef | null>(null)
  const [success, setSuccess] = useState(false)

  const courseById = useMemo(() => new Map(courses.map((c) => [c.id, c])), [courses])
  const lessonById = useMemo(() => new Map(lessons.map((l) => [l.id, l])), [lessons])
  const history = [...myFeedback].sort((a, b) => b.createdAt.localeCompare(a.createdAt))
  const avgLesson = history.length ? (history.reduce((s, f) => s + f.lessonRating, 0) / history.length) : 0
  const avgTeacher = history.length ? (history.reduce((s, f) => s + f.teacherRating, 0) / history.length) : 0

  if (!currentUser) return null

  return (
    <div>
      <PageHeader
        eyebrow="Feedback"
        title="Dars baholash"
        subtitle="Tugagan darslarni baholang va o‘qituvchiga fikringizni qoldiring. Har bir dars uchun bir marta."
      />

      <div className="grid sm:grid-cols-3 gap-4 mb-6">
        <StatCard label="Baholanmagan darslar" value={pending.length} icon={Clock} tone={pending.length ? 'orange' : 'green'} hint="Feedback kutmoqda" />
        <StatCard label="Dars bahosi (o‘rtacha)" value={avgLesson ? avgLesson.toFixed(1) : '—'} icon={Star} tone="purple" hint={`${history.length} ta feedback`} />
        <StatCard label="O‘qituvchi bahosi (o‘rtacha)" value={avgTeacher ? avgTeacher.toFixed(1) : '—'} icon={MessageSquareText} tone="cyan" hint="Siz bergan baholar" />
      </div>

      <div className="mb-5"><Tabs active={tab} onChange={(id) => setTab(id as 'pending' | 'history')}
        tabs={[{ id: 'pending', label: `Baholash (${pending.length})` }, { id: 'history', label: `Tarix (${history.length})` }]} /></div>

      {tab === 'pending' && (
        pending.length === 0 ? (
          <EmptyState icon="✅" title="Baholanmagan dars yo‘q" hint="Dars tugagach shu yerda baholash imkoniyati paydo bo‘ladi." />
        ) : (
          <div className="grid md:grid-cols-2 gap-4">
            {pending.map(({ lesson, course }) => {
              const teacher = users.find((u) => u.id === course.teacherId)
              return (
                <GlassCard key={lesson.id} className="p-5">
                  <div className="flex items-start gap-3">
                    <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-flame/25 to-nebula/15 border border-flame/20 flex items-center justify-center text-xl">{course.cover}</div>
                    <div className="min-w-0 flex-1">
                      <p className="font-display font-semibold text-sm truncate">{lesson.topicTitle || lesson.title}</p>
                      <p className="text-[11px] text-slate-500 mt-0.5">{course.title}</p>
                    </div>
                    <span className="badge badge-green">Tugagan</span>
                  </div>
                  <div className="flex flex-wrap gap-2 mt-3 text-[11px] text-slate-500">
                    <span className="badge"><Clock size={11} /> {formatLessonDate(lesson.date)}</span>
                    <span className="badge">{formatLessonTime(lesson)}</span>
                  </div>
                  <div className="flex items-center gap-2 mt-4">
                    {teacher && <Avatar name={teacher.name} size="sm" color="#22d3ee" />}
                    <span className="text-[11px] text-slate-500">{teacher?.name ?? 'O‘qituvchi'}</span>
                    <button className="btn btn-primary ml-auto !py-2 !px-3 text-[11px]" onClick={() => setTarget({ lesson, course })}><Star size={13} /> Baholash</button>
                  </div>
                </GlassCard>
              )
            })}
          </div>
        )
      )}

      {tab === 'history' && (
        history.length === 0 ? (
          <EmptyState icon="💬" title="Feedback tarixi bo‘sh" hint="Baholangan darslar shu yerda ko‘rinadi." />
        ) : (
          <div className="space-y-3">
            {history.map((f) => {
              const course = courseById.get(f.courseId)
              const lesson = lessonById.get(f.lessonId)
              return (
                <GlassCard key={f.id} className="p-5">
                  <div className="flex flex-wrap items-start gap-3">
                    <div className="min-w-0 flex-1">
                      <p className="font-display font-semibold text-sm">{lesson?.topicTitle || lesson?.title || 'Dars'}</p>
                      <p className="text-[11px] text-slate-500 mt-0.5">{course?.title ?? 'Kurs'} · {formatLessonDate(f.date)}</p>
                    </div>
                    <span className={`badge ${f.understood ? 'badge-green' : 'badge-red'}`}>{f.understood ? 'Tushunarli' : 'Qiyin bo‘ldi'}</span>
                  </div>
                  <div className="grid sm:grid-cols-2 gap-3 mt-4">
                    <div className="rounded-xl border border-white/8 bg-white/[.02] px-4 py-3">
                      <p className="text-[10px] uppercase tracking-widest text-slate-500">Dars bahosi</p>
                      <StarsDisplay value={f.lessonRating} size={15} showValue />
                    </div>
                    <div className="rounded-xl border border-white/8 bg-white/[.02] px-4 py-3">
                      <p className="text-[10px] uppercase tracking-widest text-slate-500">O‘qituvchi bahosi</p>
                      <StarsDisplay value={f.teacherRating} size={15} showValue />
                    </div>
                  </div>
                  {f.comment && <p className="text-xs text-slate-400 mt-3 leading-6"><span className="text-slate-500">Fikr: </span>{f.comment}</p>}
                  {f.suggestion && <p className="text-xs text-slate-400 mt-1 leading-6"><span className="text-slate-500">Taklif: </span>{f.suggestion}</p>}
                </GlassCard>
              )
            })}
          </div>
        )
      )}

      {success && <FeedbackToast onDone={() => setSuccess(false)} />}
      <FeedbackModal target={target} onClose={() => setTarget(null)} onSubmitted={() => setSuccess(true)} />
    </div>
  )
}
