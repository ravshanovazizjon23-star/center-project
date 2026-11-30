import { cx } from '../lib/utils'

export type FormValues = Record<string, string | boolean | string[]>
export type FieldDef = {
  name: string
  label: string
  type?: 'text' | 'password' | 'number' | 'textarea' | 'select' | 'multi' | 'checkbox' | 'color' | 'email' | 'url'
  value?: string | boolean | string[]
  options?: Array<string | { value: string; label: string }>
  placeholder?: string
  required?: boolean
  full?: boolean
  rows?: number
  min?: number
  help?: string
  hintText?: string
}

export function emptyValues(fields: FieldDef[]): FormValues {
  return Object.fromEntries(fields.map((f) => [f.name, f.value ?? (f.type === 'checkbox' ? false : f.type === 'multi' ? [] : '')]))
}

export function FormBuilder({ fields, values, onChange }: { fields: FieldDef[]; values: FormValues; onChange: (v: FormValues) => void }) {
  const set = (name: string, value: string | boolean | string[]) => onChange({ ...values, [name]: value })

  return (
    <div className="grid md:grid-cols-2 gap-4">
      {fields.map((f) => {
        const value = values[f.name]
        const common = { id: `f-${f.name}`, className: 'input', placeholder: f.placeholder, required: f.required }
        let control
        if (f.type === 'textarea') {
          control = <textarea {...common} rows={f.rows ?? 4} value={String(value ?? '')} onChange={(e) => set(f.name, e.target.value)} />
        } else if (f.type === 'select') {
          control = (
            <select {...common} value={String(value ?? '')} onChange={(e) => set(f.name, e.target.value)}>
              {(f.options ?? []).map((o) => {
                const v = typeof o === 'string' ? o : o.value
                const label = typeof o === 'string' ? o : o.label
                return <option key={v} value={v}>{label}</option>
              })}
            </select>
          )
        } else if (f.type === 'checkbox') {
          control = (
            <label className="flex items-center gap-2 text-sm text-slate-300 cursor-pointer h-11">
              <input type="checkbox" checked={Boolean(value)} onChange={(e) => set(f.name, e.target.checked)}
                className="w-4 h-4 accent-[#ff6b35]" />
              <span>{f.hintText ?? 'Faol'}</span>
            </label>
          )
        } else if (f.type === 'multi') {
          control = (
            <div className="flex flex-wrap gap-2">
              {(f.options ?? []).map((o) => {
                const v = typeof o === 'string' ? o : o.value
                const label = typeof o === 'string' ? o : o.label
                const current = Array.isArray(value) ? value : []
                const checked = current.includes(v)
                return (
                  <button type="button" key={v} onClick={() => set(f.name, checked ? current.filter((x) => x !== v) : [...current, v])}
                    className={cx('badge transition-all', checked ? 'badge-orange' : 'hover:text-white')}>
                    {checked ? '✓ ' : ''}{label}
                  </button>
                )
              })}
            </div>
          )
        } else {
          control = <input {...common} type={f.type ?? 'text'} min={f.min} value={String(value ?? '')} onChange={(e) => set(f.name, e.target.value)} />
        }
        return (
          <div key={f.name} className={cx(f.full || f.type === 'textarea' || f.type === 'multi' ? 'md:col-span-2' : '')}>
            <label htmlFor={`f-${f.name}`} className="field-label">{f.label}{f.required && ' *'}</label>
            {control}
            {f.help && <p className="text-[11px] text-slate-600 mt-1.5">{f.help}</p>}
          </div>
        )
      })}
    </div>
  )
}

export function asString(v: string | boolean | string[] | undefined) { return Array.isArray(v) ? v.join(',') : String(v ?? '') }
export function asArray(v: string | boolean | string[] | undefined) { return Array.isArray(v) ? v : [] }
