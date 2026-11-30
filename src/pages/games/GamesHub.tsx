import { ArrowLeft, Clock, Coins, Gamepad2, Play, RotateCcw, Trophy, Zap } from 'lucide-react'
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useStore } from '../../store/StoreContext'
import { DataTable, GlassCard, PageHeader, StatCard, type Column } from '../../components/ui'
import type { GameRecord, User } from '../../types'
import { cx } from '../../lib/utils'

type Finish = (won: boolean, score: number) => void

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

/* ---------------- INDIVIDUAL GAMES ---------------- */
function MemoryGame({ onFinish }: { onFinish: Finish }) {
  const emojis = ['🚀', '🪐', '👽', '🌟']
  const deck = useMemo(() => shuffle(emojis.flatMap((v) => [v, v]).map((v, i) => ({ id: i, v }))), [])
  const [open, setOpen] = useState<number[]>([])
  const [matched, setMatched] = useState<string[]>([])
  const [moves, setMoves] = useState(0)

  useEffect(() => { if (matched.length === 4) onFinish(true, Math.max(0, 100 - moves * 4)) }, [matched.length]) // eslint-disable-line

  const click = (i: number) => {
    if (open.length === 2 || open.includes(i) || matched.includes(deck[i].v)) return
    const next = [...open, i]
    setOpen(next)
    if (next.length === 2) {
      setMoves((m) => m + 1)
      if (deck[next[0]].v === deck[next[1]].v) {
        setMatched((prev) => [...prev, deck[i].v])
        setOpen([])
      } else {
        window.setTimeout(() => setOpen([]), 750)
      }
    }
  }

  return (
    <div>
      <p className="text-xs text-slate-500 mb-4">Juftlarni toping · Harakatlar: <b className="text-white">{moves}</b></p>
      <div className="grid grid-cols-4 gap-3 max-w-md mx-auto">
        {deck.map((card, i) => {
          const visible = open.includes(i) || matched.includes(card.v)
          return (
            <button key={card.id} onClick={() => click(i)}
              className={cx('aspect-square rounded-2xl border text-3xl font-bold transition-all duration-300',
                visible ? 'border-flame/50 bg-flame/12 text-white' : 'border-white/10 bg-white/[.03] text-transparent hover:border-cyber/40')}>
              {visible ? card.v : '?'}
            </button>
          )
        })}
      </div>
    </div>
  )
}

const quizQuestions = [
  { q: 'HTML nima uchun ishlatiladi?', options: ['Sahifa tuzilishi', 'Dizayn', 'Ma’lumotlar bazasi', 'Server'], a: 'Sahifa tuzilishi' },
  { q: 'CSS ning asosiy vazifasi?', options: ['Dizayn berish', 'Kod yozish', 'Rasm yuklash', 'Ma’lumot saqlash'], a: 'Dizayn berish' },
  { q: 'JavaScript qaysi tur?', options: ['Dasturlash tili', 'Markup tili', 'Stil tili', 'Rasm formati'], a: 'Dasturlash tili' },
  { q: 'Flexbox nima?', options: ['Joylashuv tizimi', 'Rasm tegi', 'Ma’lumot turi', 'Brauzer'], a: 'Joylashuv tizimi' },
  { q: 'const bilan e’lon qilingan qiymat?', options: ['Qayta tayinlanmaydi', 'O‘chiriladi', 'O‘zgaradi', 'Faqat son'], a: 'Qayta tayinlanmaydi' },
]

function QuizGame({ onFinish }: { onFinish: Finish }) {
  const [index, setIndex] = useState(0)
  const [score, setScore] = useState(0)
  const [locked, setLocked] = useState(false)
  const [choice, setChoice] = useState('')
  const q = quizQuestions[index]

  const answer = (option: string) => {
    if (locked) return
    setLocked(true)
    setChoice(option)
    const correct = option === q.a
    if (correct) setScore((s) => s + 20)
    window.setTimeout(() => {
      if (index === quizQuestions.length - 1) onFinish(score + (correct ? 20 : 0) >= 60, score + (correct ? 20 : 0))
      else { setIndex((i) => i + 1); setChoice(''); setLocked(false) }
    }, 650)
  }

  return (
    <div className="max-w-2xl mx-auto">
      <p className="text-xs text-slate-500 mb-3">Savol {index + 1} / {quizQuestions.length}</p>
      <h3 className="font-display text-xl font-bold mb-6">{q.q}</h3>
      <div className="grid sm:grid-cols-2 gap-3">
        {q.options.map((o) => (
          <button key={o} onClick={() => answer(o)} disabled={locked}
            className={cx('btn justify-start text-left border', choice === o ? (o === q.a ? 'btn-cyan' : 'btn-danger') : 'btn-ghost')}>
            {o}
          </button>
        ))}
      </div>
    </div>
  )
}

const codingTasks = [
  { task: 'O‘zgaruvchi e’lon qiling:', code: '___ name = "Mars";', answer: 'let name = "Mars"' },
  { task: 'Konsolga chiqarish:', code: 'console.___("Salom");', answer: 'console.log("Salom")' },
  { task: 'Shart yozing:', code: '___ (x > 5) { }', answer: 'if (x > 5)' },
]

function CodingGame({ onFinish }: { onFinish: Finish }) {
  const [index, setIndex] = useState(0)
  const [value, setValue] = useState('')
  const [error, setError] = useState('')
  const task = codingTasks[index]
  const norm = (s: string) => s.toLowerCase().replace(/\s+/g, '').replace(/['"]/g, '"')

  const check = () => {
    if (norm(value) === norm(task.answer)) {
      if (index === codingTasks.length - 1) onFinish(true, 100)
      else { setIndex((i) => i + 1); setValue(''); setError('') }
    } else setError('Noto‘g‘ri. Qayta urunib ko‘ring.')
  }

  return (
    <div className="max-w-2xl mx-auto">
      <p className="text-xs text-slate-500 mb-3">Vazifa {index + 1} / {codingTasks.length}</p>
      <h3 className="font-display text-xl font-bold mb-4">{task.task}</h3>
      <pre className="code-block mb-5">{task.code}</pre>
      <input className="input font-mono" value={value} onChange={(e) => { setValue(e.target.value); setError('') }} placeholder="Kodni yozing..." />
      {error && <p className="text-xs text-rose-400 mt-2">{error}</p>}
      <button className="btn btn-primary mt-4" onClick={check}>Tekshirish</button>
    </div>
  )
}

function MathGame({ onFinish }: { onFinish: Finish }) {
  const questions = useMemo(() => Array.from({ length: 8 }, () => {
    const a = Math.floor(Math.random() * 20) + 3
    const b = Math.floor(Math.random() * 12) + 2
    const op = ['+', '-', '×'][Math.floor(Math.random() * 3)]
    const answer = op === '+' ? a + b : op === '-' ? a - b : a * b
    return { text: `${a} ${op} ${b}`, answer }
  }), [])
  const [index, setIndex] = useState(0)
  const [value, setValue] = useState('')
  const [score, setScore] = useState(0)
  const [error, setError] = useState('')

  const check = () => {
    if (Number(value) === questions[index].answer) {
      const nextScore = score + 15
      setScore(nextScore)
      if (index === questions.length - 1) onFinish(nextScore >= 60, nextScore)
      else { setIndex((i) => i + 1); setValue(''); setError('') }
    } else setError('Xato! Qayta hisoblang.')
  }

  return (
    <div className="max-w-lg mx-auto text-center">
      <p className="text-xs text-slate-500 mb-4">Misol {index + 1} / {questions.length}</p>
      <p className="font-display text-5xl font-bold mb-8">{questions[index].text} = ?</p>
      <input className="input text-center text-2xl font-mono" type="number" value={value} onChange={(e) => { setValue(e.target.value); setError('') }} placeholder="javob" />
      {error && <p className="text-xs text-rose-400 mt-2">{error}</p>}
      <button className="btn btn-primary mt-5 w-full" onClick={check}>Keyingi</button>
    </div>
  )
}

const puzzles = [
  { seq: '2, 4, 6, 8, ?', options: ['9', '10', '12', '14'], a: '10' },
  { seq: '3, 6, 12, 24, ?', options: ['36', '48', '30', '42'], a: '48' },
  { seq: '1, 4, 9, 16, ?', options: ['20', '25', '24', '30'], a: '25' },
  { seq: '🚀, 🚀, 🪐, 🚀, 🚀, ?', options: ['🚀', '🪐', '🌟', '👽'], a: '🪐' },
  { seq: '5, 10, 20, 40, ?', options: ['60', '80', '70', '100'], a: '80' },
]

function LogicGame({ onFinish }: { onFinish: Finish }) {
  const [index, setIndex] = useState(0)
  const [score, setScore] = useState(0)
  const p = puzzles[index]
  const answer = (o: string) => {
    const next = score + (o === p.a ? 20 : 0)
    setScore(next)
    if (index === puzzles.length - 1) onFinish(next >= 60, next)
    else setIndex((i) => i + 1)
  }
  return (
    <div className="max-w-2xl mx-auto">
      <p className="text-xs text-slate-500 mb-3">Topishmoq {index + 1} / {puzzles.length}</p>
      <p className="font-display text-3xl font-bold text-center mb-8 tracking-wider">{p.seq}</p>
      <div className="grid grid-cols-2 gap-3">
        {p.options.map((o) => <button key={o} className="btn btn-ghost text-lg" onClick={() => answer(o)}>{o}</button>)}
      </div>
    </div>
  )
}

/* ---------------- GAME SESSION ---------------- */
function GameSession({ game, user, onExit }: { game: GameRecord; user: User; onExit: () => void }) {
  const { reward } = useStore()
  const [seconds, setSeconds] = useState(0)
  const [status, setStatus] = useState<'play' | 'won' | 'lost'>('play')
  const [score, setScore] = useState(0)
  const [key, setKey] = useState(0)
  const rewarded = useRef(false)

  useEffect(() => {
    if (status !== 'play') return
    const timer = window.setInterval(() => setSeconds((s) => s + 1), 1000)
    return () => window.clearInterval(timer)
  }, [status, key])

  useEffect(() => { if (seconds >= 120 && status === 'play') finish(false, score) }, [seconds]) // eslint-disable-line

  const finish = (won: boolean, points: number) => {
    if (rewarded.current) return
    rewarded.current = true
    setScore(points)
    setStatus(won ? 'won' : 'lost')
    if (won) reward(user.id, { coins: game.rewardCoins, xp: game.rewardXp, reason: `${game.title} g‘alabasi`, type: 'game' })
  }

  const restart = () => {
    rewarded.current = false
    setSeconds(0); setScore(0); setStatus('play'); setKey((k) => k + 1)
  }

  const renderGame = (): ReactNode => {
    const props = { onFinish: finish }
    if (game.kind === 'memory') return <MemoryGame key={key} {...props} />
    if (game.kind === 'quiz') return <QuizGame key={key} {...props} />
    if (game.kind === 'coding') return <CodingGame key={key} {...props} />
    if (game.kind === 'math') return <MathGame key={key} {...props} />
    return <LogicGame key={key} {...props} />
  }

  return (
    <div>
      <PageHeader eyebrow="Game arena" title={game.title} subtitle={game.description}
        actions={<button className="btn btn-ghost" onClick={onExit}><ArrowLeft size={16} /> O‘yinlarga qaytish</button>} />
      <div className="grid sm:grid-cols-4 gap-3 mb-6">
        <GlassCard className="p-4"><p className="text-[10px] uppercase tracking-widest text-slate-500">Score</p><p className="font-display text-xl font-bold mt-1">{score}</p></GlassCard>
        <GlassCard className="p-4"><p className="text-[10px] uppercase tracking-widest text-slate-500">Vaqt</p><p className="font-display text-xl font-bold mt-1 flex items-center gap-2"><Clock size={16} className="text-cyber" />{seconds}s</p></GlassCard>
        <GlassCard className="p-4"><p className="text-[10px] uppercase tracking-widest text-slate-500">Level</p><p className="font-display text-xl font-bold mt-1">1</p></GlassCard>
        <GlassCard className="p-4"><p className="text-[10px] uppercase tracking-widest text-slate-500">Mukofot</p><p className="font-display text-sm font-bold mt-1 text-flame">+{game.rewardCoins} 🪙 · +{game.rewardXp} XP</p></GlassCard>
      </div>
      <GlassCard className="p-6 md:p-9 neon-border relative overflow-hidden">
        <div className="scan-line absolute left-0 right-0 top-0" />
        {status === 'play' ? renderGame() : (
          <div className="text-center py-12">
            <div className="text-6xl mb-5">{status === 'won' ? '🏆' : '⏰'}</div>
            <h3 className="font-display text-3xl font-bold">{status === 'won' ? 'G‘alaba!' : 'Vaqt tugadi'}</h3>
            <p className="text-sm text-slate-400 mt-3">Score: <b className="text-white">{score}</b></p>
            {status === 'won' && <p className="text-xs text-emerald-400 mt-2">+{game.rewardCoins} coin va +{game.rewardXp} XP hisobingizga qo‘shildi</p>}
            <div className="flex justify-center gap-3 mt-7">
              <button className="btn btn-primary" onClick={restart}><RotateCcw size={16} /> Qayta o‘ynash</button>
              <button className="btn btn-ghost" onClick={onExit}>Chiqish</button>
            </div>
          </div>
        )}
      </GlassCard>
    </div>
  )
}

/* ---------------- HUB ---------------- */
export default function GamesHub() {
  const { games, currentUser } = useStore()
  const { id } = useParams()
  const navigate = useNavigate()
  const game = games.find((g) => g.id === id && g.active)

  if (game && currentUser) return <GameSession game={game} user={currentUser} onExit={() => navigate('/student/games')} />

  const columns: Column<GameRecord>[] = [
    { key: 'title', label: 'O‘yin', render: (g) => <span className="font-semibold">{g.icon} {g.title}</span> },
    { key: 'desc', label: 'Tavsif', render: (g) => <span className="text-slate-500 text-xs">{g.description}</span> },
    { key: 'reward', label: 'Mukofot', render: (g) => <span className="text-flame text-xs font-bold">+{g.rewardCoins} 🪙 · +{g.rewardXp} XP</span> },
    { key: 'action', label: '', render: (g) => <button className="btn btn-primary !py-1.5 !px-3" onClick={() => navigate(`/student/games/${g.id}`)}><Play size={14} /> O‘ynash</button> },
  ]

  return (
    <div>
      <PageHeader eyebrow="Game zone" title="O‘yinlar" subtitle="O‘ynang, g‘alaba qozoning, coin va XP to‘plang." />
      <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-7">
        <StatCard label="O‘yinlar" value={games.length} icon={Gamepad2} tone="orange" />
        <StatCard label="Jami mukofot" value={games.reduce((a, g) => a + g.rewardCoins, 0)} icon={Coins} tone="cyan" />
        <StatCard label="Eng yuqori XP" value={Math.max(...games.map((g) => g.rewardXp), 0)} icon={Zap} tone="purple" />
        <StatCard label="Rekordlar" value={currentUser?.completedExercises.length ?? 0} icon={Trophy} tone="green" />
      </div>
      <DataTable rows={games.filter((g) => g.active)} columns={columns} />
    </div>
  )
}
