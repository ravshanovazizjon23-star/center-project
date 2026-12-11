import { Award, Coins, Edit3, Flame, ShieldCheck, Sparkles, Zap } from 'lucide-react'
import { useState } from 'react'
import { useStore } from '../../store/StoreContext'
import { Avatar, ConfirmDialog, GlassCard, Modal, PageHeader, ProgressBar, SectionTitle, StatCard } from '../../components/ui'
import { FormBuilder, emptyValues, type FieldDef, type FormValues } from '../../components/fields'
import { formatDate, levelFromXp } from '../../lib/utils'

export default function ProfilePage() {
  const { currentUser, updateUser, achievements, transactions, settings, reset, courses } = useStore()
  const [edit, setEdit] = useState(false)
  const [confirmReset, setConfirmReset] = useState(false)
  const [values, setValues] = useState<FormValues>({})

  if (!currentUser) return null
  const level = levelFromXp(currentUser.xp, settings.levelStep)
  const xpInLevel = currentUser.xp % settings.levelStep
  const myAchievements = achievements.filter((a) => currentUser.achievements.includes(a.id))

  const openEdit = () => {
    const fields: FieldDef[] = [
      { name: 'name', label: 'Ism', value: currentUser.name, required: true },
      { name: 'email', label: 'Email', type: 'email', value: currentUser.email },
      { name: 'avatar', label: 'Avatar (harf)', value: currentUser.avatar },
      { name: 'group', label: 'Guruh', value: currentUser.group },
      { name: 'specialty', label: 'Mutaxassislik', value: currentUser.specialty },
    ]
    setValues(emptyValues(fields))
    setEdit(true)
  }

  const save = () => {
    updateUser(currentUser.id, {
      name: String(values.name || currentUser.name),
      email: String(values.email || ''),
      avatar: String(values.avatar || 'M'),
      group: String(values.group || ''),
      specialty: String(values.specialty || ''),
    })
    setEdit(false)
  }

  return (
    <div>
      <PageHeader eyebrow="Shaxsiy kosmos" title="Mening profilim" subtitle="Yutuqlaringiz, statistika va faoliyat tarixi." actions={<button className="btn btn-primary" onClick={openEdit}><Edit3 size={16} /> Profilni tahrirlash</button>} />

      <div className="grid lg:grid-cols-[330px_1fr] gap-6">
        <div className="space-y-5">
          <GlassCard className="p-7 text-center relative overflow-hidden">
            <div className="absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-flame/20 to-transparent" />
            <div className="relative">
              <Avatar name={currentUser.name} size="xl" color={settings.accent} />
              <span className="absolute -bottom-2 left-1/2 -translate-x-1/2 badge badge-orange whitespace-nowrap">Level {level}</span>
            </div>
            <h2 className="font-display text-xl font-bold mt-5">{currentUser.name}</h2>
            <p className="text-xs text-slate-500 mt-1">ID: {currentUser.id} · {currentUser.role === 'student' ? 'O‘quvchi' : currentUser.role === 'teacher' ? 'O‘qituvchi' : currentUser.role === 'parent' ? 'Ota-ona' : 'Administrator'}</p>
            <p className="text-[11px] text-slate-600 mt-2">{currentUser.email}</p>
            <div className="divider my-5" />
            <div className="flex justify-center gap-2 flex-wrap">
              <span className="badge badge-cyan"><Flame size={12} /> {currentUser.streak} kunlik seriya</span>
              <span className="badge badge-purple"><Sparkles size={12} /> {myAchievements.length} yutuq</span>
            </div>
          </GlassCard>

          <GlassCard className="p-5">
            <div className="flex justify-between text-xs mb-2"><span className="text-slate-400">Level progress</span><span className="text-flame font-bold">{xpInLevel}/{settings.levelStep} XP</span></div>
            <ProgressBar value={xpInLevel} total={settings.levelStep} />
            <p className="text-[11px] text-slate-600 mt-2">Keyingi darajaga {settings.levelStep - xpInLevel} XP qoldi</p>
          </GlassCard>

          <GlassCard className="p-5">
            <SectionTitle title="Yutuqlar" hint="Qo‘lga kiritilgan nishonlar" />
            <div className="grid grid-cols-3 gap-2">
              {achievements.map((a) => {
                const has = currentUser.achievements.includes(a.id)
                return (
                  <div key={a.id} title={`${a.name} — ${a.description}`} className={`rounded-xl border p-3 text-center ${has ? 'border-flame/30 bg-flame/10' : 'border-white/6 bg-white/[.02] opacity-35'}`}>
                    <div className="text-xl">{a.icon}</div>
                    <p className="text-[9px] text-slate-400 mt-1.5 truncate">{a.name}</p>
                  </div>
                )
              })}
            </div>
          </GlassCard>
        </div>

        <div className="space-y-6">
          <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4">
            <StatCard label="Coin balansi" value={currentUser.coins} icon={Coins} tone="orange" />
            <StatCard label="Jami XP" value={currentUser.xp} icon={Zap} tone="purple" />
            <StatCard label="Level" value={level} icon={ShieldCheck} tone="cyan" />
            <StatCard label="Yakunlangan kurs" value={`${currentUser.completedCourses.length}/${courses.length}`} icon={Award} tone="green" />
          </div>

          <GlassCard className="p-6">
            <SectionTitle title="Faoliyat tarixi" hint="Coin va XP operatsiyalari" />
            <div className="space-y-2 max-h-[420px] overflow-y-auto pr-1">
              {transactions.filter((t) => t.userId === currentUser.id).slice(0, 30).map((t) => (
                <div key={t.id} className="flex items-center gap-3 rounded-xl border border-white/6 bg-white/[.02] px-4 py-3">
                  <div className={`w-9 h-9 rounded-lg flex items-center justify-center ${t.amount >= 0 ? 'bg-emerald-500/10 text-emerald-400' : 'bg-rose-500/10 text-rose-400'}`}>
                    {t.amount >= 0 ? <Zap size={15} /> : <Coins size={15} />}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-semibold truncate">{t.reason}</p>
                    <p className="text-[10px] text-slate-600 mt-0.5">{formatDate(t.date)}</p>
                  </div>
                  <span className={`text-xs font-bold ${t.amount >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>{t.amount >= 0 ? '+' : ''}{t.amount}</span>
                </div>
              ))}
              {transactions.filter((t) => t.userId === currentUser.id).length === 0 && <p className="text-sm text-slate-500 text-center py-8">Hozircha faoliyat yo‘q</p>}
            </div>
          </GlassCard>

          <GlassCard className="p-6">
            <SectionTitle title="Ma’lumotlar" hint="Lokal saqlash haqida" />
            <p className="text-xs text-slate-500 leading-6">Barcha ma’lumotlar brauzeringizda saqlanadi va refresh qilinganda yo‘qolmaydi. Test ma’lumotlarini tiklash uchun quyidagi tugmadan foydalaning.</p>
            <button className="btn btn-danger mt-4" onClick={() => setConfirmReset(true)}>Ma’lumotlarni tiklash</button>
          </GlassCard>
        </div>
      </div>

      <Modal open={edit} onClose={() => setEdit(false)} title="Profilni tahrirlash" footer={<><button className="btn btn-ghost" onClick={() => setEdit(false)}>Bekor</button><button className="btn btn-primary" onClick={save}>Saqlash</button></>}>
        <FormBuilder fields={[
          { name: 'name', label: 'Ism', value: currentUser.name, required: true },
          { name: 'email', label: 'Email', type: 'email', value: currentUser.email },
          { name: 'avatar', label: 'Avatar (harf)', value: currentUser.avatar },
          { name: 'group', label: 'Guruh', value: currentUser.group },
          { name: 'specialty', label: 'Mutaxassislik', value: currentUser.specialty },
        ]} values={values} onChange={setValues} />
      </Modal>
      <ConfirmDialog open={confirmReset} message="Barcha ma’lumotlar dastlabki holatga qaytariladi. Davom etishni tasdiqlang?" onCancel={() => setConfirmReset(false)} onConfirm={reset} />
    </div>
  )
}
