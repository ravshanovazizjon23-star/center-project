import { Edit3, Eye, EyeOff, Plus, Save, Trash2, UserPlus, Users } from 'lucide-react'
import { useMemo, useState } from 'react'
import { useStore } from '../../store/StoreContext'
import { Avatar, ConfirmDialog, DataTable, Modal, PageHeader, SearchBar, StatCard, type Column } from '../../components/ui'
import { cx } from '../../lib/utils'
import type { User } from '../../types'

type ParentForm = {
  name: string
  phone: string
  login: string
  password: string
  childIds: string[]
}

const emptyForm = (): ParentForm => ({ name: '', phone: '', login: '', password: '', childIds: [] })

export function AdminParents() {
  const { users, saveParent, deleteUser } = useStore()
  const parents = users.filter((u) => u.role === 'parent')
  const students = users.filter((u) => u.role === 'student')
  const [query, setQuery] = useState('')
  const [editing, setEditing] = useState<User | 'new' | null>(null)
  const [form, setForm] = useState<ParentForm>(emptyForm())
  const [showPass, setShowPass] = useState(false)
  const [error, setError] = useState('')
  const [saved, setSaved] = useState(false)
  const [removing, setRemoving] = useState<User | null>(null)

  const childById = useMemo(() => new Map(students.map((s) => [s.id, s])), [students])
  const visible = parents.filter((p) => {
    const hay = `${p.name} ${p.id} ${p.phone ?? ''}`.toLowerCase()
    return hay.includes(query.toLowerCase())
  })

  const openNew = () => {
    setEditing('new')
    setForm({ ...emptyForm(), login: `par${String(Math.floor(100 + Math.random() * 900))}`, password: String(Math.floor(100000 + Math.random() * 900000)) })
    setError('')
    setShowPass(false)
  }
  const openEdit = (p: User) => {
    setEditing(p)
    setForm({ name: p.name, phone: p.phone ?? '', login: p.id, password: p.password, childIds: [...(p.childIds ?? [])] })
    setError('')
    setShowPass(false)
  }
  const flash = () => { setSaved(true); window.setTimeout(() => setSaved(false), 2000) }

  const toggleChild = (id: string) => {
    setForm((f) => ({ ...f, childIds: f.childIds.includes(id) ? f.childIds.filter((x) => x !== id) : [...f.childIds, id] }))
  }

  const submit = () => {
    const login = form.login.trim()
    const name = form.name.trim()
    const password = form.password.trim()
    if (!name) { setError('Ism-familiyani kiriting.'); return }
    if (!login) { setError('Login kiriting.'); return }
    if (!password) { setError('Parol kiriting.'); return }
    const conflict = users.find((u) => u.id === login)
    const isSame = editing !== 'new' && editing?.id === login
    if (conflict && !isSame) {
      if (conflict.role === 'parent') { setError('Bu login band. Boshqa login kiriting.'); return }
      // allow linking isn't possible for non-parent id; block
      setError('Bu login boshqa rolga tegishli. Boshqa login kiriting.')
      return
    }
    const ok = saveParent({ id: login, name, phone: form.phone.trim(), password, childIds: form.childIds })
    if (!ok) { setError('Saqlashda xatolik. Login boshqa foydalanuvchiga tegishli.'); return }
    // If login changed (editing existing parent with different id) remove old record
    if (editing !== 'new' && editing && editing.id !== login) {
      deleteUser(editing.id)
    }
    setEditing(null)
    flash()
  }

  const columns: Column<User>[] = [
    { key: 'name', label: 'Ota-ona', render: (p) => (
      <div className="flex items-center gap-3">
        <Avatar name={p.name} size="sm" color="#10b981" />
        <div>
          <p className="text-xs font-semibold">{p.name}</p>
          <p className="text-[10px] text-slate-600">{p.phone || 'Telefon kiritilmagan'}</p>
        </div>
      </div>
    ) },
    { key: 'login', label: 'Login / Parol', render: (p) => (
      <div className="text-[11px]">
        <p className="font-mono text-slate-300">{p.id}</p>
        <p className="font-mono text-slate-600">{p.password}</p>
      </div>
    ) },
    { key: 'children', label: 'Bog‘langan farzandlar', render: (p) => {
      const kids = (p.childIds ?? []).map((id) => childById.get(id)).filter(Boolean) as User[]
      if (kids.length === 0) return <span className="text-[11px] text-slate-600">Bog‘lanmagan</span>
      return (
        <div className="flex flex-wrap gap-1.5">
          {kids.map((k) => <span key={k.id} className="badge badge-green">{k.name} <span className="text-slate-500 ml-1">({k.id})</span></span>)}
        </div>
      )
    } },
    { key: 'actions', label: '', render: (p) => (
      <div className="flex gap-1">
        <button className="icon-btn !w-8 !h-8" title="Tahrirlash" onClick={() => openEdit(p)}><Edit3 size={14} /></button>
        <button className="icon-btn !w-8 !h-8 hover:!text-rose-400" title="O‘chirish" onClick={() => setRemoving(p)}><Trash2 size={14} /></button>
      </div>
    ) },
  ]

  const selectedChildren = form.childIds.map((id) => childById.get(id)).filter(Boolean) as User[]

  return (
    <div>
      <PageHeader
        eyebrow="Parents management"
        title="Ota-onalar"
        subtitle="Ota-ona akkauntlarini yarating, farzandlarga bog‘lang va kirish ma'lumotlarini boshqaring."
        actions={<button className="btn btn-primary" onClick={openNew}><Plus size={16} /> Yangi ota-ona</button>}
      />

      <div className="grid sm:grid-cols-3 gap-4 mb-6">
        <StatCard label="Ota-onalar" value={parents.length} icon={Users} tone="green" />
        <StatCard label="Bog‘langan farzandlar" value={parents.reduce((s, p) => s + (p.childIds?.length ?? 0), 0)} icon={UserPlus} tone="cyan" />
        <StatCard label="O‘quvchilar" value={students.length} icon={Users} tone="purple" />
      </div>

      <div className="flex items-center gap-3 mb-5">
        <SearchBar value={query} onChange={setQuery} placeholder="Ism, login yoki telefon..." className="md:w-72" />
        {saved && <span className="text-xs text-emerald-400">✓ Saqlandi</span>}
      </div>

      <DataTable rows={visible} columns={columns} pageSize={10} empty="Ota-ona akkaunti topilmadi" />

      <Modal
        open={editing !== null}
        onClose={() => setEditing(null)}
        title={editing === 'new' ? 'Yangi ota-ona akkaunti' : 'Ota-ona akkauntini tahrirlash'}
        subtitle="Login va parol orqali ota-ona o‘z kabinetiga kiradi."
        width="max-w-2xl"
        footer={<>
          <button className="btn btn-ghost" onClick={() => setEditing(null)}>Bekor</button>
          <button className="btn btn-primary" onClick={submit}><Save size={15} /> Saqlash</button>
        </>}
      >
        <div className="grid sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2">
            <label className="field-label">Ota-ona ismi va familiyasi</label>
            <input className="input" value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} placeholder="Masalan: Anvar Ravshanov" />
          </div>
          <div>
            <label className="field-label">Telefon raqami</label>
            <input className="input" value={form.phone} onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))} placeholder="+998 90 123 45 67" />
          </div>
          <div>
            <label className="field-label">Login (ID)</label>
            <input className="input font-mono" value={form.login} onChange={(e) => setForm((f) => ({ ...f, login: e.target.value }))} placeholder="par501" />
          </div>
          <div className="sm:col-span-2">
            <label className="field-label">Parol</label>
            <div className="relative">
              <input className="input pr-11 font-mono" type={showPass ? 'text' : 'password'} value={form.password} onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))} placeholder="Parol" />
              <button type="button" className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white" onClick={() => setShowPass((v) => !v)} aria-label="Parolni ko‘rsatish">
                {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
            <p className="text-[10px] text-slate-600 mt-1.5">Admin parolni yangilashi mumkin. Ota-ona shu login/parol bilan kiradi.</p>
          </div>
        </div>

        <div className="divider my-5" />
        <div>
          <div className="flex items-center justify-between gap-3 mb-3">
            <div>
              <p className="text-sm font-semibold text-slate-200">Farzandlarni bog‘lash</p>
              <p className="text-[11px] text-slate-500 mt-0.5">Bir ota-onaga bir nechta farzand tanlash mumkin.</p>
            </div>
            <span className="badge badge-cyan">{form.childIds.length} ta tanlandi</span>
          </div>

          {selectedChildren.length > 0 && (
            <div className="flex flex-wrap gap-2 mb-3">
              {selectedChildren.map((c) => (
                <span key={c.id} className="badge badge-green">
                  {c.name} <span className="text-slate-500 ml-1">({c.id})</span>
                  <button type="button" className="ml-2 text-slate-400 hover:text-white" onClick={() => toggleChild(c.id)} aria-label={`${c.name}ni olib tashlash`}>×</button>
                </span>
              ))}
            </div>
          )}

          <div className="max-h-56 overflow-y-auto rounded-2xl border border-white/8 bg-white/[.02] p-2 space-y-1">
            {students.map((s) => {
              const checked = form.childIds.includes(s.id)
              const linkedToOther = parents.find((p) => p.id !== (editing !== 'new' ? editing?.id : '') && (p.childIds ?? []).includes(s.id))
              return (
                <label key={s.id} className={cx('flex items-center gap-3 rounded-xl px-3 py-2.5 cursor-pointer transition-colors', checked ? 'bg-emerald-500/10 border border-emerald-500/20' : 'hover:bg-white/[.03] border border-transparent')}>
                  <input type="checkbox" checked={checked} onChange={() => toggleChild(s.id)} className="w-4 h-4 accent-[#10b981]" />
                  <Avatar name={s.name} size="sm" color="#ff6b35" />
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-semibold truncate">{s.name}</p>
                    <p className="text-[10px] text-slate-600">ID: {s.id} · {s.group || 'Guruhsiz'}</p>
                  </div>
                  {linkedToOther && <span className="text-[10px] text-amber-400">Bog‘langan: {linkedToOther.name}</span>}
                </label>
              )
            })}
          </div>
          <p className="text-[10px] text-slate-600 mt-2">Tanlangan farzand IDlari: {form.childIds.length ? form.childIds.join(', ') : '—'}</p>
        </div>

        {error && <p className="mt-4 text-xs text-rose-400 bg-rose-500/10 border border-rose-500/20 rounded-lg px-3 py-2">{error}</p>}
      </Modal>

      <ConfirmDialog
        open={removing !== null}
        message={`«${removing?.name}» ota-ona akkauntini o‘chirishni tasdiqlaysizmi?`}
        onCancel={() => setRemoving(null)}
        onConfirm={() => { if (removing) { deleteUser(removing.id); flash() } }}
      />
    </div>
  )
}
