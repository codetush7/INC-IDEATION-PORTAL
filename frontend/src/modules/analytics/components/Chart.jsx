import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'

export default function Chart({ data, x, bars, format, sideways }) {
  return (
  <ResponsiveContainer width="100%" height={260}>
    <BarChart data={data} layout={sideways ? 'vertical' : 'horizontal'} margin={{ left: 8, right: 16 }}>
      <CartesianGrid horizontal={!sideways} vertical={!!sideways} stroke="#e4e7ee" />
      {sideways
        ? <><XAxis type="number" tick={{ fontSize: 11 }} allowDecimals={false} /><YAxis type="category" dataKey={x} tick={{ fontSize: 11 }} width={130} interval={0} /></>
        : <><XAxis dataKey={x} tick={{ fontSize: 11 }} /><YAxis tickFormatter={format} tick={{ fontSize: 11 }} width={64} /></>}
      <Tooltip formatter={v => format ? format(v) : v} />{bars.length > 1 && <Legend />}
      {bars.map(([key, name, color]) => <Bar key={key} dataKey={key} name={name} fill={color} isAnimationActive={false} />)}
    </BarChart>
  </ResponsiveContainer>
  )
}
