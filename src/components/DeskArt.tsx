export default function DeskArt() {
  return (
    <svg className="desk-art" aria-hidden="true" viewBox="0 0 450 320" fill="none">
      <defs>
        <linearGradient id="sheet" x2="0.8" y2="1">
          <stop stopColor="white" />
          <stop offset="1" stopColor="#f4fbff" />
        </linearGradient>
        <filter id="lift" x="-40%" y="-40%" width="190%" height="200%">
          <feDropShadow dx="3" dy="12" stdDeviation="10" floodColor="#142e53" floodOpacity=".16" />
        </filter>
      </defs>
      <circle cx="226" cy="162" r="141" fill="#c6ece3" />
      <path
        d="M17 204C-9 118 145 58 186 112S89 202 108 130C127 58 312 19 416 69"
        stroke="#28877d"
        strokeWidth="2"
        strokeDasharray="5 7"
      />
      <g transform="rotate(13 267 154)" filter="url(#lift)">
        <rect x="176" y="46" width="190" height="226" rx="18" fill="#203d78" />
        <rect x="192" y="62" width="158" height="194" rx="10" stroke="#6085bf" />
      </g>
      <g transform="rotate(-8 213 157)" filter="url(#lift)">
        <rect x="121" y="31" width="185" height="240" rx="15" fill="url(#sheet)" />
        <path stroke="#162d55" strokeWidth="10" strokeLinecap="round" d="M151 64h70" />
        <path stroke="#b8cadb" strokeWidth="6" strokeLinecap="round" d="M150 83h119" />
        {[0, 1, 2].map((i) => (
          <g key={i} transform={'translate(145 ' + (107 + i * 39) + ')'}>
            <rect width="22" height="22" rx="6" fill={i === 2 ? '#dce7f1' : '#00796c'} />
            {i < 2 && <path d="m6 11 4 4 7-9" stroke="white" strokeWidth="2.6" strokeLinecap="round" />}
            <path d="M36 6h92" stroke="#567190" strokeWidth="5" strokeLinecap="round" />
            <path d="M36 16h60" stroke="#c3d6e3" strokeWidth="4" strokeLinecap="round" />
          </g>
        ))}
      </g>
      <g filter="url(#lift)" transform="rotate(8 311 211)">
        <rect x="245" y="164" width="147" height="104" rx="16" fill="white" />
        <path d="M266 245h104" stroke="#c2d6e5" strokeWidth="2" />
        {[24, 42, 33, 62].map((h, i) => (
          <rect
            key={i}
            x={272 + i * 25}
            y={244 - h}
            width="16"
            height={h}
            rx="4"
            fill={['#9bbfee', '#517dea', '#8dcfc0', '#00776e'][i]}
          />
        ))}
      </g>
      <g transform="rotate(-15 92 218)" filter="url(#lift)">
        <rect x="38" y="180" width="110" height="76" rx="12" fill="#ffb965" />
        <path d="M40 190l53 40 53-40" fill="#e6903c" />
        <path d="M39 187q2-7 12-7h84q10 0 12 7l-54 36Z" fill="#ffdc96" />
      </g>
      <path d="M351 65l77-34-30 75-14-26z" fill="#06776b" />
      <path d="m384 80 44-49-54 44-4 23z" fill="#57b8a7" />
      <path
        d="M79 46q3 21 21 23-18 3-21 23-3-20-21-23 18-2 21-23M399 121q2 13 14 15-12 2-14 15-2-13-14-15 12-2 14-15"
        fill="#2262b2"
      />
    </svg>
  );
}
