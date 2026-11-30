import { ArrowLeft, Check, CheckCircle2, ChevronRight, Code2, Puzzle, X } from 'lucide-react'
import { useState } from 'react'
import { useStore } from '../../store/StoreContext'
import { DataTable, GlassCard, PageHeader, SearchBar, StatCard, Tabs, type Column } from '../../components/ui'
import type { Exercise } from '../../types'
import { cx } from '../../lib/utils'

type Feedback = 'idle' | 'correct' | 'wrong'

function normalize(s: string) { return s.toLowerCase().replace(/\s+/g, ' ').trim() }

function ExerciseRunner({ exercise, onExit }: { exercise: Exercise; onExit: () => void }) {
  const { currentUser, completeExercise } = useStore()
  const [feedback, setFeedback] = useState<Feedback>('idle')
  const [value, setValue] = useState('')
  const [slots, setSlots] = useState<string[]>([])
  const [done, setDone] = useState(false)

  const alreadyDone = currentUser?.completedExercises.includes(exercise.id) ?? false

  const check = (answer: string) => {
    if (normalize(answer) === normalize(exercise.answer)) {
      setFeedback('correct')
      if (!alreadyDone && currentUser) completeExercise(currentUser.id, exercise.id)
    } else setFeedback('wrong')
  }

  const finish = () => {
    if (feedback === 'correct') setDone(true)
  }

  if (done) return (
    <div className="text-center py-14">
      <CheckCircle2 size={64} className="mx-auto text-emerald-400 mb-5" />
      <h3 className="font-display text-3xl font-bold">Ajoyib ish!</h3>
      <p className="text-slate-400 mt-3 text-sm">Mashq to‘g‘ri bajarildi.</p>
      <div className="flex justify-center gap-3 mt-5">
        <span className="badge badge-purple">+{exercise.rewardXp} XP</span>
        <span className="badge badge-orange">+{exercise.rewardCoins} 🪙</span>
      </div>
      <button className="btn btn-primary mt-8" onClick={onExit}>Mashqlarga qaytish</button>
    </div>
  )

  const feedbackBox = feedback !== 'idle' && (
    <div className={cx('rounded-xl border px-4 py-3 mt-5 text-sm', feedback === 'correct' ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300' : 'border-rose-500/30 bg-rose-500/10 text-rose-300')}>
      <p className="font-semibold flex items-center gap-2">{feedback === 'correct' ? <><Check size={15} /> To‘g‘ri!</> : <><X size={15} /> Noto‘g‘ri</>}</p>
      <p className="text-xs mt-1.5 opacity-80">{exercise.explanation}</p>
    </div>
  )

  return (
    <div className="max-w-2xl mx-auto">
      <div className="flex items-center justify-between mb-5">
        <span className="badge badge-cyan">{exercise.category}</span>
        <span className="text-[11px] text-slate-500">{exercise.kind.toUpperCase()}</span>
      </div>
      <h3 className="font-display text-xl md:text-2xl font-bold leading-8">{exercise.question}</h3>

      <div className="mt-7">
        {exercise.kind === 'mcq' && (
          <div className="grid sm:grid-cols-2 gap-3">
            {exercise.options.map((o) => (
              <button key={o} disabled={feedback === 'correct'} onClick={() => check(o)}
                className={cx('btn justify-start text-left border', feedback === 'correct' && o === exercise.answer ? 'btn-cyan' : 'btn-ghost')}>{o}</button>
            ))}
          </div>
        )}

        {exercise.kind === 'tf' && (
          <div className="grid grid-cols-2 gap-3">
            {['true', 'false'].map((o) => (
              <button key={o} disabled={feedback === 'correct'} onClick={() => check(o)}
                className={cx('btn border text-lg', feedback === 'correct' && o === exercise.answer ? 'btn-cyan' : 'btn-ghost')}>
                {o === 'true' ? '✅ To‘g‘ri' : '❌ Noto‘g‘ri'}
              </button>
            ))}
          </div>
        )}

        {exercise.kind === 'coding' && (
          <div>
            <pre className="code-block mb-4">{
              exercise.id === 'e3' ? '// o‘zgaruvchi e’lon qiling\n______' : '// kodni yozing'
            }</pre>
            <textarea className="input font-mono" rows={3} value={value} onChange={(e) => { setValue(e.target.value); setFeedback('idle') }} placeholder="Kodingizni yozing..." />
            <button className="btn btn-primary mt-3" disabled={feedback === 'correct'} onClick={() => check(value)}>Tekshirish</button>
          </div>
        )}

        {exercise.kind === 'drag' && (
          <div>
            <div onDragOver={(e) => e.preventDefault()} onDrop={(e) => { const v = e.dataTransfer.getData('text'); if (v) setSlots((s) => [...s, v]) }}
              className="min-h-[64px] rounded-xl border border-dashed border-cyber/40 bg-cyber/5 flex items-center gap-2 flex-wrap p-3">
              {slots.length === 0 && <span className="text-xs text-slate-600">Bu yerga elementlarni sudrab olib keling yoki bosing</span>}
              {slots.map((s, i) => <span key={i} className="badge badge-cyan">{s}</span>)}
            </div>
            <div className="flex flex-wrap gap-2 mt-4">
              {exercise.options.map((o) => (
                <button key={o} draggable onDragStart={(e) => e.dataTransfer.setData('text', o)} onClick={() => setSlots((s) => [...s, o])}
                  disabled={slots.includes(o)} className="badge badge-purple cursor-grab disabled:opacity-30">{o}</button>
              ))}
            </div>
            <div className="flex gap-2 mt-4">
              <button className="btn btn-ghost" onClick={() => setSlots([])}>Tozalash</button>
              <button className="btn btn-primary" disabled={feedback === 'correct'} onClick={() => check(slots.join(' '))}>Tekshirish</button>
            </div>
          </div>
        )}

        {exercise.kind === 'quiz' && (
          <div className="grid sm:grid-cols-2 gap-3">
            {exercise.options.map((o) => (
              <button key={o} disabled={feedback === 'correct'} onClick={() => check(o)}
                className={cx('btn justify-start text-left border', feedback === 'correct' && o === exercise.answer ? 'btn-cyan' : 'btn-ghost')}>{o}</button>
            ))}
          </div>
        )}
      </div>

      {feedbackBox}
      {feedback === 'correct' && <button className="btn btn-primary mt-5" onClick={finish}>Yakunlash <ChevronRight size={16} /></button>}
      {feedback === 'wrong' && <button className="btn btn-ghost mt-5" onClick={() => { setFeedback('idle'); setValue(''); setSlots([]) }}>Qayta urinish</button>}
    </div>
  )
}

export default function ExercisesHub() {
  const { exercises, currentUser } = useStore()
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('all')
  const [active, setActive] = useState<Exercise | null>(null)
  const categories = ['all', ...Array.from(new Set(exercises.map((e) => e.category)))]
  const visible = exercises.filter((e) => e.active && (category === 'all' || e.category === category) && (e.title.toLowerCase().includes(search.toLowerCase()) || e.question.toLowerCase().includes(search.toLowerCase())))

  if (active) return (
    <div>
      <PageHeader eyebrow="Mashq markazi" title={active.title} actions={<button className="btn btn-ghost" onClick={() => setActive(null)}><ArrowLeft size={16} /> Orqaga</button>} />
      <GlassCard className="p-6 md:p-9 neon-border"><ExerciseRunner exercise={active} onExit={() => setActive(null)} /></GlassCard>
    </div>
  )

  const columns: Column<Exercise>[] = [
    { key: 'title', label: 'Mashq', render: (e) => <span className="font-semibold">{e.title}</span> },
    { key: 'cat', label: 'Kategoriya', render: (e) => <span className="badge badge-purple">{e.category}</span> },
    { key: 'type', label: 'Turi', render: (e) => <span className="text-xs text-slate-400">{e.kind.toUpperCase()}</span> },
    { key: 'status', label: 'Holat', render: (e) => currentUser?.completedExercises.includes(e.id) ? <span className="badge badge-green">Bajarildi</span> : <span className="badge">Yangi</span> },
    { key: 'action', label: '', render: (e) => <button className="btn btn-primary !py-1.5 !px-3" onClick={() => setActive(e)}>Boshlash</button> },
  ]

  return (
    <div>
      <PageHeader eyebrow="Practice lab" title="Mashqlar" subtitle="Bilimingizni amalda sinab ko‘ring va XP to‘plang." />
      <div className="grid sm:grid-cols-3 gap-4 mb-6">
        <StatCard label="Mashqlar" value={exercises.length} icon={Puzzle} tone="orange" />
        <StatCard label="Bajarilgan" value={currentUser?.completedExercises.length ?? 0} icon={CheckCircle2} tone="green" />
        <StatCard label="Jami XP" value={exercises.reduce((a, e) => a + e.rewardXp, 0)} icon={Code2} tone="purple" />
      </div>
      <div className="flex flex-col md:flex-row gap-4 mb-5">
        <SearchBar value={search} onChange={setSearch} placeholder="Mashq qidirish..." className="md:w-72" />
        <Tabs tabs={categories.map((c) => ({ id: c, label: c === 'all' ? 'Barchasi' : c }))} active={category} onChange={setCategory} />
      </div>
      <DataTable rows={visible} columns={columns} empty="Mashq topilmadi" />
    </div>
  )
}
