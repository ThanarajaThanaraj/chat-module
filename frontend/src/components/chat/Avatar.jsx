import React from 'react'
import { getInitials } from '../../utils/helpers'

const COLORS = [
  'bg-violet-100 text-violet-700',
  'bg-teal-100 text-teal-700',
  'bg-orange-100 text-orange-700',
  'bg-blue-100 text-blue-700',
  'bg-rose-100 text-rose-700',
  'bg-emerald-100 text-emerald-700',
]

function colorFor(name = '') {
  let hash = 0
  for (let i = 0; i < name.length; i++) hash = name.charCodeAt(i) + ((hash << 5) - hash)
  return COLORS[Math.abs(hash) % COLORS.length]
}

export default function Avatar({ name = '', src, size = 'md', online = false }) {
  const sz = { sm: 'w-8 h-8 text-xs', md: 'w-10 h-10 text-sm', lg: 'w-12 h-12 text-base' }[size]

  return (
    <div className="relative flex-shrink-0">
      <div className={`${sz} rounded-full overflow-hidden flex items-center justify-center font-semibold ${colorFor(name)}`}>
        {src
          ? <img src={src} alt={name} className="w-full h-full object-cover" />
          : getInitials(name)
        }
      </div>
      {online !== undefined && (
        <span className={`absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full border-2 border-white ${online ? 'bg-emerald-400' : 'bg-slate-300'}`} />
      )}
    </div>
  )
}
