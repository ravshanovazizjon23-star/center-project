import { ArrowLeft, ArrowRight, Check, CheckCircle2, Code2, PlayCircle, Sparkles, Video } from 'lucide-react'
import { useNavigate, useParams } from 'react-router-dom'
import { useStore } from '../../store/StoreContext'
import { Avatar, GlassCard, ProgressBar } from '../../components/ui'
import { cx, pct } from '../../lib/utils'

export default function TopicReader() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { topics, courses, lessons, currentUser, completeTopic, settings } = useStore()
  const topic = topics.find((t) => t.id === id)
  const index = topics.findIndex((t) => t.id === id)
  const prev = topics[index - 1]
  const next = topics[index + 1]
  const done = currentUser?.completedTopics.includes(id ?? '') ?? false
  const complete = pct(currentUser?.completedTopics.length ?? 0, topics.length)
  const course = courses.find((c) => c.id === topic?.courseId)
  const lesson = lessons.find((l) => l.id === topic?.lessonId)
  const back = currentUser ? `/${currentUser.role}/topics` : '/login'

  if (!topic) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-5xl mb-4">🛰️</p>
          <h1 className="font-display text-2xl font-bold">Mavzu topilmadi</h1>
          <button className="btn btn-primary mt-6" onClick={() => navigate(back)}>Orqaga</button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen relative z-10">
      <header className="sticky top-0 z-30 glass border-b border-white/8 px-4 md:px-8 py-3.5 flex items-center gap-3">
        <button className="btn btn-ghost" onClick={() => navigate(back)}><ArrowLeft size={16} /> Mavzular</button>
        <div className="hidden md:flex items-center gap-2 text-xs text-slate-500">
          <span>{course?.title ?? 'Kurs'}</span><span>/</span><span>{lesson?.title ?? 'Dars'}</span>
        </div>
        <div className="ml-auto flex items-center gap-3">
          <span className="hidden sm:block text-[11px] text-slate-500">{index + 1} / {topics.length} mavzu</span>
          <div className="w-24 hidden sm:block"><ProgressBar value={complete} /></div>
          {currentUser && <Avatar name={currentUser.name} size="sm" color={settings.accent} />}
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 md:px-8 py-8 md:py-12 grid lg:grid-cols-[minmax(0,1fr)_290px] gap-8">
        <article className="min-w-0">
          <div className="reveal">
            <p className="text-[11px] uppercase tracking-[.24em] text-cyber mb-3">{course?.category ?? 'MARS SPACE'} · {lesson?.title ?? 'Dars'}</p>
            <h1 className="font-display text-3xl md:text-5xl font-bold tracking-tight leading-tight">{topic.title}</h1>
            <p className="text-slate-400 mt-4 text-base md:text-lg leading-8">{topic.description}</p>
          </div>
          <div className="w-24 h-1 rounded-full mt-7 mb-10" style={{ background: `linear-gradient(90deg, ${settings.accent}, ${settings.purple})` }} />

          <div className="space-y-7">
            {topic.content.map((paragraph, i) => (
              <GlassCard key={i} className="p-6 md:p-8" hover={false}>
                <div className="flex gap-4">
                  <span className="font-display text-flame font-bold text-sm mt-1">{String(i + 1).padStart(2, '0')}</span>
                  <p className="text-slate-300 leading-8 whitespace-pre-wrap text-[15px]">{paragraph}</p>
                </div>
              </GlassCard>
            ))}

            {topic.images.length > 0 && (
              <div className="grid sm:grid-cols-2 gap-4">
                {topic.images.map((img, i) => (
                  <GlassCard key={i} className="p-2" hover={false}>
                    <img src={img} alt={`${topic.title} rasmi ${i + 1}`} className="rounded-xl w-full h-48 object-cover" onError={(e) => { e.currentTarget.style.display = 'none' }} />
                  </GlassCard>
                ))}
              </div>
            )}

            {topic.videoUrl && (
              <GlassCard className="p-4" hover={false}>
                <div className="flex items-center gap-2 text-sm font-semibold mb-3"><Video size={16} className="text-cyber" /> Video dars</div>
                <div className="aspect-video rounded-xl bg-black/50 border border-white/8 flex items-center justify-center overflow-hidden">
                  {topic.videoUrl.includes('youtube') || topic.videoUrl.includes('http') ? (
                    <iframe src={topic.videoUrl} className="w-full h-full" allowFullScreen title="Video dars" />
                  ) : (
                    <div className="text-center text-slate-500"><PlayCircle size={40} className="mx-auto mb-2" /><p className="text-xs">{topic.videoUrl}</p></div>
                  )}
                </div>
              </GlassCard>
            )}

            {topic.code && (
              <GlassCard className="overflow-hidden" hover={false}>
                <div className="flex items-center justify-between px-5 py-3 border-b border-white/8 bg-white/[.02]">
                  <span className="flex items-center gap-2 text-xs font-semibold text-slate-300"><Code2 size={15} className="text-nebula" /> Kod namunasi</span>
                  <span className="badge badge-purple">{topic.code.language}</span>
                </div>
                <pre className="code-block !rounded-none !border-0 m-0">{topic.code.code}</pre>
              </GlassCard>
            )}

            {topic.examples.length > 0 && (
              <GlassCard className="p-6" hover={false}>
                <h3 className="font-display font-semibold text-sm mb-4 flex items-center gap-2"><Sparkles size={15} className="text-flame" /> Misollar</h3>
                <div className="space-y-2">
                  {topic.examples.map((ex, i) => (
                    <div key={i} className="rounded-lg bg-black/30 border border-white/6 px-4 py-2.5 font-mono text-xs text-cyber">{ex}</div>
                  ))}
                </div>
              </GlassCard>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 mt-10 pt-7 border-t border-white/8">
            <button disabled={!prev} className="btn btn-ghost disabled:opacity-30" onClick={() => prev && navigate(`/topic/${prev.id}`)}><ArrowLeft size={16} /> Oldingi</button>
            <button disabled={done} onClick={() => currentUser && completeTopic(currentUser.id, topic.id)}
              className={cx('btn', done ? 'btn-cyan' : 'btn-primary')}>
              {done ? <><CheckCircle2 size={17} /> Yakunlandi</> : <><Check size={17} /> Yakunlagan deb belgilash</>}
            </button>
            <button disabled={!next} className="btn btn-ghost disabled:opacity-30" onClick={() => next && navigate(`/topic/${next.id}`)}>Keyingi <ArrowRight size={16} /></button>
          </div>
        </article>

        <aside className="space-y-5 lg:sticky lg:top-24 h-fit">
          <GlassCard className="p-5">
            <p className="text-[11px] uppercase tracking-widest text-slate-500 mb-3">Sayohat progressi</p>
            <div className="flex items-end gap-2">
              <span className="font-display text-3xl font-bold">{complete}%</span>
              <span className="text-xs text-slate-500 mb-1.5">mavzular</span>
            </div>
            <ProgressBar value={complete} className="mt-3" />
            <p className="text-[11px] text-slate-500 mt-3">{currentUser?.completedTopics.length ?? 0} / {topics.length} mavzu yakunlandi</p>
          </GlassCard>
          <GlassCard className="p-5">
            <p className="text-[11px] uppercase tracking-widest text-slate-500 mb-3">Bu mavzu</p>
            <div className="space-y-3 text-xs">
              <div className="flex justify-between"><span className="text-slate-500">Kurs</span><span className="font-semibold text-right max-w-[150px]">{course?.title ?? '—'}</span></div>
              <div className="flex justify-between"><span className="text-slate-500">Dars</span><span className="font-semibold">{lesson?.title ?? '—'}</span></div>
              <div className="flex justify-between"><span className="text-slate-500">Tartib</span><span className="font-semibold">#{topic.order}</span></div>
              <div className="flex justify-between"><span className="text-slate-500">Holat</span><span className={done ? 'text-emerald-400' : 'text-flame'}>{done ? 'Yakunlangan' : 'Jarayonda'}</span></div>
            </div>
          </GlassCard>
          <GlassCard className="p-5 bg-gradient-to-br from-flame/10 to-nebula/5">
            <p className="font-display font-semibold text-sm">Mavzuni yakunlang</p>
            <p className="text-[11px] text-slate-500 mt-2 leading-5">Har bir yakunlangan mavzu uchun XP va coin olasiz.</p>
          </GlassCard>
        </aside>
      </div>
    </div>
  )
}
