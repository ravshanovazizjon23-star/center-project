import { useState } from 'react'
import { Bell, Coins, Palette, Rocket, Settings2, Zap } from 'lucide-react'
import { useStore } from '../../store/StoreContext'
import { ConfirmDialog, GlassCard, PageHeader, SectionTitle } from '../../components/ui'
import { FormBuilder, type FieldDef, type FormValues } from '../../components/fields'

const fields: FieldDef[] = [
  { name: 'platformName', label: 'Platforma nomi', required: true, full: true },
  { name: 'tagline', label: 'Shior', full: true },
  { name: 'logo', label: 'Logo (harf)' },
  { name: 'levelStep', label: 'Level uchun XP', type: 'number', min: 1 },
  { name: 'accent', label: 'Asosiy rang', type: 'color' },
  { name: 'purple', label: 'Binafsha rang', type: 'color' },
  { name: 'cyan', label: 'Cyan rang', type: 'color' },
  { name: 'dailyCoins', label: 'Kunlik coin', type: 'number', min: 0 },
  { name: 'dailyXp', label: 'Kunlik XP', type: 'number', min: 0 },
  { name: 'gameCoins', label: 'O‘yin mukofoti', type: 'number', min: 0 },
  { name: 'exerciseXp', label: 'Mashq XP', type: 'number', min: 0 },
  { name: 'notifications', label: 'Bildirishnomalar', type: 'checkbox', hintText: 'Bildirishnomalar yoqilgan' },
  { name: 'maintenance', label: 'Texnik rejim', type: 'checkbox', hintText: 'Texnik xizmat rejimi' },
]

export function SettingsForm() {
  const { settings, updateSettings } = useStore()
  const [values, setValues] = useState<FormValues>(() => ({
    platformName: settings.platformName,
    tagline: settings.tagline,
    logo: settings.logo,
    levelStep: String(settings.levelStep),
    accent: settings.accent,
    purple: settings.purple,
    cyan: settings.cyan,
    dailyCoins: String(settings.dailyCoins),
    dailyXp: String(settings.dailyXp),
    gameCoins: String(settings.gameCoins),
    exerciseXp: String(settings.exerciseXp),
    notifications: settings.notifications,
    maintenance: settings.maintenance,
  }))
  const [saved, setSaved] = useState(false)

  const save = () => {
    updateSettings({
      platformName: String(values.platformName || 'MARS SPACE'),
      tagline: String(values.tagline || ''),
      logo: String(values.logo || 'M'),
      accent: String(values.accent || '#ff6b35'),
      purple: String(values.purple || '#8b5cf6'),
      cyan: String(values.cyan || '#22d3ee'),
      levelStep: Number(values.levelStep) || 100,
      dailyCoins: Number(values.dailyCoins) || 0,
      dailyXp: Number(values.dailyXp) || 0,
      gameCoins: Number(values.gameCoins) || 0,
      exerciseXp: Number(values.exerciseXp) || 0,
      notifications: Boolean(values.notifications),
      maintenance: Boolean(values.maintenance),
    })
    setSaved(true)
    window.setTimeout(() => setSaved(false), 2200)
  }

  return (
    <div className="space-y-5">
      <GlassCard className="p-6">
        <SectionTitle title="Platforma sozlamalari" hint="Nomi, logosi va ranglar" />
        <FormBuilder fields={fields} values={values} onChange={setValues} />
        <div className="flex items-center gap-3 mt-6">
          <button className="btn btn-primary" onClick={save}>Saqlash</button>
          {saved && <span className="text-xs text-emerald-400">✓ Sozlamalar saqlandi</span>}
        </div>
      </GlassCard>
      <GlassCard className="p-6">
        <p className="font-display font-semibold text-sm mb-4">Jonli ko‘rinish</p>
        <div className="rounded-2xl p-6" style={{ background: `linear-gradient(125deg, ${settings.accent}, ${settings.purple})` }}>
          <div className="w-12 h-12 rounded-xl bg-black/20 flex items-center justify-center font-display font-bold text-lg">{settings.logo}</div>
          <p className="font-display font-bold text-lg mt-4">{settings.platformName}</p>
          <p className="text-white/75 text-xs mt-1">{settings.tagline}</p>
        </div>
      </GlassCard>
    </div>
  )
}

export default function SettingsPage() {
  const { reset } = useStore()
  const [confirm, setConfirm] = useState(false)
  return (
    <div>
      <PageHeader eyebrow="Tizim" title="Sozlamalar" subtitle="Platforma ko‘rinishi va iqtisodiyot parametrlari." />
      <div className="grid lg:grid-cols-[1fr_300px] gap-6">
        <SettingsForm />
        <div className="space-y-4">
          <GlassCard className="p-5">
            <div className="flex items-center gap-2 text-sm font-semibold mb-3"><Palette size={16} className="text-flame" /> Dizayn tizimi</div>
            <div className="space-y-2 text-xs text-slate-400">
              <p className="flex justify-between"><span>Fon</span><span className="font-mono">#070910</span></p>
              <p className="flex justify-between"><span>Yuzalar</span><span className="font-mono">#101521</span></p>
              <p className="flex justify-between"><span>Orange</span><span className="font-mono">#ff6b35</span></p>
              <p className="flex justify-between"><span>Purple</span><span className="font-mono">#8b5cf6</span></p>
              <p className="flex justify-between"><span>Cyan</span><span className="font-mono">#22d3ee</span></p>
            </div>
          </GlassCard>
          <GlassCard className="p-5">
            <div className="flex items-center gap-2 text-sm font-semibold mb-3"><Rocket size={16} className="text-cyber" /> Saqlash</div>
            <p className="text-xs text-slate-500 leading-6">Barcha o‘zgarishlar localStorage’da saqlanadi. Backend ulanganda ham shu interfeys ishlaydi.</p>
          </GlassCard>
          <GlassCard className="p-5">
            <div className="flex items-center gap-2 text-sm font-semibold mb-3"><Settings2 size={16} className="text-nebula" /> Tiklash</div>
            <button className="btn btn-danger w-full" onClick={() => setConfirm(true)}>Barcha ma’lumotlarni tiklash</button>
          </GlassCard>
          <GlassCard className="p-5">
            <div className="flex items-center gap-2 text-sm font-semibold mb-3"><Coins size={16} className="text-flame" /> Iqtisodiyot</div>
            <p className="text-xs text-slate-500 leading-6 flex items-start gap-2"><Zap size={13} className="mt-1 shrink-0" /> XP, coin va level real vaqtada hisoblanadi.</p>
          </GlassCard>
          <div className="flex items-center gap-2 text-[11px] text-slate-600 px-1"><Bell size={12} /> Bildirishnomalar boshqaruv panelida</div>
        </div>
      </div>
      <ConfirmDialog open={confirm} message="Barcha foydalanuvchilar, kurslar, mavzular va natijalar dastlabki holatga qaytariladi." onCancel={() => setConfirm(false)} onConfirm={reset} />
    </div>
  )
}
