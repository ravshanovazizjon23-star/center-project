import { Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { GlassCard } from './ui'

const tooltipStyle = {
  background: '#0d1220',
  border: '1px solid rgba(255,255,255,.12)',
  borderRadius: 12,
  fontSize: 12,
  color: '#f5f7ff',
}

export function AreaChartCard({ title, data, color = '#ff6b35', height = 220 }: {
  title: string; data: { name: string; value: number }[]; color?: string; height?: number
}) {
  return (
    <GlassCard className="p-5">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-display font-semibold text-sm text-starlight">{title}</h3>
        <span className="pulse-dot w-2 h-2 rounded-full" style={{ background: color }} />
      </div>
      <div style={{ height }}>
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 5, right: 5, left: -25, bottom: 0 }}>
            <defs>
              <linearGradient id={`area-${title.replace(/\W/g, '')}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={color} stopOpacity={.45} />
                <stop offset="100%" stopColor={color} stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid stroke="rgba(255,255,255,.06)" vertical={false} />
            <XAxis dataKey="name" tick={{ fill: '#718096', fontSize: 11 }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fill: '#718096', fontSize: 11 }} axisLine={false} tickLine={false} />
            <Tooltip contentStyle={tooltipStyle} cursor={{ stroke: 'rgba(255,255,255,.15)' }} />
            <Area type="monotone" dataKey="value" stroke={color} strokeWidth={2.5} fill={`url(#area-${title.replace(/\W/g, '')})`} dot={{ r: 3, fill: color }} activeDot={{ r: 5 }} />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </GlassCard>
  )
}

export function BarChartCard({ title, data, color = '#8b5cf6', height = 220 }: {
  title: string; data: { name: string; value: number }[]; color?: string; height?: number
}) {
  return (
    <GlassCard className="p-5">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-display font-semibold text-sm text-starlight">{title}</h3>
        <span className="pulse-dot w-2 h-2 rounded-full" style={{ background: color }} />
      </div>
      <div style={{ height }}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 5, right: 5, left: -25, bottom: 0 }}>
            <CartesianGrid stroke="rgba(255,255,255,.06)" vertical={false} />
            <XAxis dataKey="name" tick={{ fill: '#718096', fontSize: 11 }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fill: '#718096', fontSize: 11 }} axisLine={false} tickLine={false} />
            <Tooltip contentStyle={tooltipStyle} cursor={{ fill: 'rgba(255,255,255,.04)' }} />
            <Bar dataKey="value" fill={color} radius={[6, 6, 0, 0]} maxBarSize={44} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </GlassCard>
  )
}

export function DonutChartCard({ title, data }: { title: string; data: { name: string; value: number; color?: string }[] }) {
  const palette = ['#ff6b35', '#8b5cf6', '#22d3ee', '#34d399', '#f472b6']
  return (
    <GlassCard className="p-5">
      <h3 className="font-display font-semibold text-sm text-starlight mb-4">{title}</h3>
      <div className="h-[210px]">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie data={data} dataKey="value" nameKey="name" innerRadius={55} outerRadius={82} paddingAngle={4} stroke="none">
              {data.map((entry, i) => <Cell key={entry.name} fill={entry.color ?? palette[i % palette.length]} />)}
            </Pie>
            <Tooltip contentStyle={tooltipStyle} />
          </PieChart>
        </ResponsiveContainer>
      </div>
      <div className="flex flex-wrap gap-3 justify-center mt-2">
        {data.map((d, i) => (
          <span key={d.name} className="flex items-center gap-1.5 text-[11px] text-slate-400">
            <i className="w-2 h-2 rounded-full" style={{ background: d.color ?? palette[i % palette.length] }} />{d.name}
          </span>
        ))}
      </div>
    </GlassCard>
  )
}
