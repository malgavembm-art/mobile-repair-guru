import React from 'react'

const REAL_IMAGES = {
  pmic: '/images/pmic.jpg',
  'charging-port': '/images/usb-port.jpg',
  mosfet: '/images/mosfet.jpg'
}

export default function ComponentVisual({ id, code, size = 'thumb' }) {
  const isLarge = size === 'large'
  const height = isLarge ? 165 : 58
  const width = isLarge ? '100%' : 72

  if (REAL_IMAGES[id]) {
    return (
      <div
        style={{
          width,
          minWidth: isLarge ? undefined : 72,
          height,
          borderRadius: isLarge ? 14 : 10,
          overflow: 'hidden',
          border: '1px solid rgba(56, 189, 248, 0.35)',
          background: '#0a2530'
        }}
      >
        <img
          src={REAL_IMAGES[id]}
          alt={code}
          style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
        />
      </div>
    )
  }

  const renderGraphic = () => {
    switch (id) {
      case 'resistor':
        return (
          <g>
            <line x1="20" y1="60" x2="220" y2="60" stroke="#c89d42" strokeWidth="5" />
            <rect x="65" y="34" width="110" height="52" rx="6" fill="url(#silver)" />
            <rect x="82" y="34" width="76" height="52" rx="2" fill="#181b20" />
            <text x="120" y="67" textAnchor="middle" fill="#e2e8f0" fontSize="22" fontWeight="700" fontFamily="monospace">472</text>
          </g>
        )
      case 'capacitor':
        return (
          <g>
            <line x1="20" y1="60" x2="220" y2="60" stroke="#c89d42" strokeWidth="5" />
            <rect x="62" y="32" width="116" height="56" rx="8" fill="url(#silver)" />
            <rect x="80" y="32" width="80" height="56" fill="url(#mlcc)" />
            <rect x="80" y="36" width="80" height="10" fill="rgba(255,255,255,0.22)" />
          </g>
        )
      case 'coil':
        return (
          <g>
            <line x1="15" y1="60" x2="225" y2="60" stroke="#c89d42" strokeWidth="6" />
            <rect x="52" y="20" width="136" height="80" rx="12" fill="url(#coilBody)" stroke="#64748b" strokeWidth="2.5" />
            <rect x="56" y="42" width="16" height="36" rx="3" fill="url(#silver)" />
            <rect x="168" y="42" width="16" height="36" rx="3" fill="url(#silver)" />
            <text x="120" y="68" textAnchor="middle" fill="#cbd5e1" fontSize="20" fontWeight="800" fontFamily="monospace">2R2</text>
          </g>
        )
      case 'diode':
        return (
          <g>
            <line x1="15" y1="60" x2="225" y2="60" stroke="#c89d42" strokeWidth="5" />
            <rect x="44" y="48" width="24" height="24" rx="2" fill="url(#silver)" />
            <rect x="172" y="48" width="24" height="24" rx="2" fill="url(#silver)" />
            <rect x="64" y="30" width="112" height="60" rx="7" fill="#14181f" stroke="#475569" strokeWidth="1.5" />
            <rect x="74" y="30" width="18" height="60" fill="#cbd5e1" />
            <text x="128" y="66" textAnchor="middle" fill="#94a3b8" fontSize="14" fontWeight="700" fontFamily="monospace">SS14</text>
          </g>
        )
      case 'mosfet':
        return (
          <g>
            <rect x="62" y="38" width="116" height="44" rx="5" fill="#14181f" stroke="#475569" strokeWidth="1.5" />
            <rect x="76" y="16" width="20" height="24" rx="2" fill="url(#silver)" />
            <rect x="144" y="16" width="20" height="24" rx="2" fill="url(#silver)" />
            <rect x="110" y="80" width="20" height="24" rx="2" fill="url(#silver)" />
            <circle cx="80" cy="52" r="4" fill="#94a3b8" />
            <text x="120" y="66" textAnchor="middle" fill="#cbd5e1" fontSize="14" fontWeight="700" fontFamily="monospace">Q-MOS</text>
          </g>
        )
      case 'crystal':
        return (
          <g>
            <rect x="52" y="24" width="136" height="72" rx="10" fill="url(#silver)" stroke="#64748b" strokeWidth="2" />
            <rect x="60" y="32" width="120" height="56" rx="6" fill="url(#chrome)" />
            <text x="120" y="66" textAnchor="middle" fill="#1e293b" fontSize="17" fontWeight="800" fontFamily="monospace">26.0M</text>
          </g>
        )
      case 'pmic':
      case 'charging-ic':
      case 'cpu':
      case 'emmc': {
        const label =
          id === 'pmic' ? 'PMIC' : id === 'charging-ic' ? 'CHG IC' : id === 'cpu' ? 'CPU / SoC' : 'eMMC / UFS'
        const pinCount = id === 'cpu' ? 10 : id === 'pmic' ? 8 : 6
        const step = 96 / pinCount
        const pins = Array.from({ length: pinCount })
        return (
          <g>
            {pins.map((_, i) => {
              const p = 74 + i * step
              return (
                <g key={i}>
                  <rect x={p} y="10" width="5" height="12" fill="url(#gold)" rx="1" />
                  <rect x={p} y="98" width="5" height="12" fill="url(#gold)" rx="1" />
                </g>
              )
            })}
            <rect x="58" y="20" width="124" height="80" rx="8" fill="#11151b" stroke="#64748b" strokeWidth="2" />
            <circle cx="72" cy="34" r="4.5" fill="#cbd5e1" />
            <text x="120" y="66" textAnchor="middle" fill="#e2e8f0" fontSize={id === 'cpu' ? '16' : '15'} fontWeight="800" fontFamily="monospace">
              {label}
            </text>
          </g>
        )
      }
      case 'fuse':
        return (
          <g>
            <line x1="20" y1="60" x2="220" y2="60" stroke="#c89d42" strokeWidth="5" />
            <rect x="64" y="34" width="112" height="52" rx="6" fill="url(#silver)" />
            <rect x="82" y="34" width="76" height="52" rx="2" fill="#e2e8f0" />
            <text x="120" y="67" textAnchor="middle" fill="#0f172a" fontSize="22" fontWeight="800" fontFamily="monospace">F</text>
          </g>
        )
      case 'battery-conn':
        return (
          <g>
            <rect x="44" y="34" width="152" height="52" rx="6" fill="#181c22" stroke="#64748b" strokeWidth="2" />
            {Array.from({ length: 4 }).map((_, i) => (
              <rect key={i} x={64 + i * 32} y="44" width="16" height="32" rx="2" fill="url(#gold)" />
            ))}
          </g>
        )
      case 'mic':
      case 'speaker':
      case 'camera':
        return (
          <g>
            <circle cx="120" cy="60" r="36" fill="#14181f" stroke="#94a3b8" strokeWidth="3" />
            <circle cx="120" cy="60" r={id === 'camera' ? 20 : 12} fill={id === 'camera' ? '#0f3d4c' : '#334155'} stroke="#38bdf8" strokeWidth="2" />
            <circle cx="120" cy="60" r={id === 'camera' ? 8 : 5} fill="#020617" />
          </g>
        )
      case 'charging-conn':
        return null
      case 'display-conn':
        return (
          <g>
            <rect x="30" y="34" width="180" height="52" rx="6" fill="#1c2128" stroke="#64748b" strokeWidth="2" />
            <rect x="42" y="42" width="156" height="36" rx="4" fill="#0d1117" />
            {Array.from({ length: 14 }).map((_, i) => (
              <rect key={i} x={48 + i * 10.5} y="26" width="4" height="10" fill="url(#gold)" />
            ))}
            {Array.from({ length: 14 }).map((_, i) => (
              <rect key={i} x={48 + i * 10.5} y="84" width="4" height="10" fill="url(#gold)" />
            ))}
          </g>
        )
      case 'charging-port':
        return (
          <g>
            <rect x="44" y="26" width="152" height="68" rx="16" fill="url(#silver)" stroke="#475569" strokeWidth="2" />
            <rect x="64" y="42" width="112" height="36" rx="10" fill="#0f172a" />
            <rect x="80" y="56" width="80" height="8" rx="3" fill="#c89d42" />
            <rect x="34" y="42" width="12" height="36" rx="2" fill="url(#silver)" />
            <rect x="194" y="42" width="12" height="36" rx="2" fill="url(#silver)" />
          </g>
        )
      default:
        return (
          <text x="120" y="70" textAnchor="middle" fill="#38bdf8" fontSize="34" fontWeight="800">
            {code}
          </text>
        )
    }
  }

  return (
    <div
      style={{
        width,
        minWidth: isLarge ? undefined : 72,
        height,
        borderRadius: isLarge ? 14 : 10,
        overflow: 'hidden',
        border: '1px solid rgba(56, 189, 248, 0.28)',
        background: '#0a2530',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center'
      }}
    >
      <svg viewBox="0 0 240 120" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
        <defs>
          <linearGradient id="pcb" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#0f3d4c" />
            <stop offset="100%" stopColor="#08242e" />
          </linearGradient>
          <linearGradient id="silver" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#e2e8f0" />
            <stop offset="50%" stopColor="#94a3b8" />
            <stop offset="100%" stopColor="#cbd5e1" />
          </linearGradient>
          <linearGradient id="chrome" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#f1f5f9" />
            <stop offset="100%" stopColor="#94a3b8" />
          </linearGradient>
          <linearGradient id="gold" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#facc15" />
            <stop offset="100%" stopColor="#b45309" />
          </linearGradient>
          <linearGradient id="mlcc" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#c49a6c" />
            <stop offset="100%" stopColor="#7a4e26" />
          </linearGradient>
          <linearGradient id="coilBody" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#3f4652" />
            <stop offset="100%" stopColor="#1e2228" />
          </linearGradient>
        </defs>
        <rect width="240" height="120" fill="url(#pcb)" />
        <path d="M0 24 H55 L70 39 H240 M0 96 H170 L185 81 H240" stroke="rgba(56,189,248,0.16)" strokeWidth="2" fill="none" />
        <circle cx="24" cy="24" r="3" fill="#c89d42" opacity="0.6" />
        <circle cx="216" cy="96" r="3" fill="#c89d42" opacity="0.6" />
        {renderGraphic()}
      </svg>
    </div>
  )
}
