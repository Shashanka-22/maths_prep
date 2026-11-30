import React from 'react';
import { VisualKind } from '../types/quiz';

export const renderVisualPart2 = (kind: VisualKind): React.ReactNode | null => {
  switch (kind) {
    case 'price-table':
      return (
        <div className="max-w-xs mx-auto overflow-hidden rounded-xl border border-slate-300 bg-white text-sm">
          <table className="w-full text-left">
            <thead className="bg-amber-50 text-amber-900 font-bold">
              <tr>
                <th className="py-2 px-4 border-b border-slate-200">Things</th>
                <th className="py-2 px-4 border-b border-slate-200">Price / Rs.</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 font-mono tabular-nums">
              <tr><td className="py-1.5 px-4 font-sans font-semibold">Book</td><td className="px-4">50</td></tr>
              <tr><td className="py-1.5 px-4 font-sans font-semibold">Doll</td><td className="px-4">150</td></tr>
              <tr><td className="py-1.5 px-4 font-sans font-semibold">Clock</td><td className="px-4">200</td></tr>
              <tr><td className="py-1.5 px-4 font-sans font-semibold">Colour</td><td className="px-4">80</td></tr>
              <tr><td className="py-1.5 px-4 font-sans font-semibold">Ball</td><td className="px-4">20</td></tr>
            </tbody>
          </table>
        </div>
      );

    case 'attendance-table':
      return (
        <div className="max-w-md mx-auto overflow-hidden rounded-xl border border-slate-300 bg-white text-xs sm:text-sm">
          <table className="w-full text-center">
            <thead className="bg-blue-50 text-blue-900 font-bold">
              <tr>
                <th className="py-2 px-2 border-b border-slate-200">Class</th>
                <th className="py-2 px-2 border-b border-slate-200">No. of Students</th>
                <th className="py-2 px-2 border-b border-slate-200">Present</th>
                <th className="py-2 px-2 border-b border-slate-200">Absent</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 font-mono tabular-nums">
              <tr><td className="py-1.5 font-bold">I</td><td>27</td><td>25</td><td>2</td></tr>
              <tr><td className="py-1.5 font-bold">II</td><td>28</td><td>24</td><td>4</td></tr>
              <tr><td className="py-1.5 font-bold">III</td><td>30</td><td>26</td><td>4</td></tr>
              <tr><td className="py-1.5 font-bold">IV</td><td>25</td><td>24</td><td>1</td></tr>
            </tbody>
          </table>
        </div>
      );

    case 'camp-map':
      return (
        <svg viewBox="0 0 340 165" className="w-full max-w-md mx-auto">
          <ellipse cx="170" cy="84" rx="158" ry="74" fill="#F0FDF4" stroke="#64748B" strokeWidth="1.5" />
          {/* Mountains */}
          <polygon points="105,42 135,10 165,42" fill="#94A3B8" />
          <polygon points="145,42 180,8 215,42" fill="#64748B" />
          <text x="160" y="54" textAnchor="middle" fontSize="10" fontWeight="bold" fill="#334155">Mountains</text>
          {/* River */}
          <path d="M165 44 Q145 95 95 148" stroke="#38BDF8" strokeWidth="14" fill="none" />
          <text x="145" y="88" fontSize="10" fontWeight="bold" fill="#0369A1">River</text>
          {/* Rocks */}
          <ellipse cx="198" cy="85" rx="18" ry="12" fill="#475569" />
          <text x="198" y="68" textAnchor="middle" fontSize="10" fontWeight="bold" fill="#334155">Rocks</text>
          {/* Bridge */}
          <rect x="118" y="106" width="32" height="12" fill="#B45309" transform="rotate(24 134 112)" />
          <text x="155" y="122" fontSize="10" fontWeight="bold" fill="#78350F">Bridge</text>
          {/* Camp */}
          <polygon points="168,144 182,126 196,144" fill="#F97316" stroke="#1E293B" strokeWidth="1.2" />
          <polygon points="202,144 216,126 230,144" fill="#F97316" stroke="#1E293B" strokeWidth="1.2" />
          <text x="198" y="154" textAnchor="middle" fontSize="11" fontWeight="bold" fill="#9A3412">Camp</text>
          {/* Forest Rest House */}
          <rect x="255" y="54" width="32" height="22" fill="#FDE047" stroke="#1E293B" strokeWidth="1.2" />
          <polygon points="250,54 271,38 292,54" fill="#EF4444" />
          <text x="271" y="90" textAnchor="middle" fontSize="9.5" fontWeight="bold" fill="#334155">Forest Rest House</text>
          {/* Village */}
          <rect x="28" y="65" width="24" height="16" fill="#FDBA74" stroke="#1E293B" strokeWidth="1" />
          <text x="42" y="95" fontSize="9.5" fontWeight="bold" fill="#334155">Village</text>
        </svg>
      );

    case 'kids-circle':
      return (
        <svg viewBox="0 0 320 175" className="w-full max-w-sm mx-auto">
          {/* Circle connections */}
          <line x1="60" y1="75" x2="135" y2="35" stroke="#94A3B8" strokeWidth="3" />
          <line x1="135" y1="35" x2="245" y2="45" stroke="#94A3B8" strokeWidth="3" />
          <line x1="245" y1="45" x2="255" y2="128" stroke="#94A3B8" strokeWidth="3" />
          <line x1="255" y1="128" x2="155" y2="140" stroke="#94A3B8" strokeWidth="3" />
          <line x1="155" y1="140" x2="60" y2="75" stroke="#94A3B8" strokeWidth="3" />
          {[
            { name: 'Atul', x: 60, y: 75, color: '#3B82F6', labelX: 25, labelY: 78 },
            { name: 'Aashi', x: 135, y: 35, color: '#EC4899', labelX: 135, labelY: 16 },
            { name: 'Mili', x: 245, y: 45, color: '#A855F7', labelX: 278, labelY: 48 },
            { name: 'John', x: 255, y: 128, color: '#10B981', labelX: 275, labelY: 155 },
            { name: 'Rani', x: 155, y: 140, color: '#F59E0B', labelX: 155, labelY: 168 },
          ].map((kid) => (
            <g key={kid.name}>
              <circle cx={kid.x} cy={kid.y} r="14" fill={kid.color} stroke="#1E293B" strokeWidth="1.5" />
              <circle cx={kid.x - 4} cy={kid.y - 2} r="1.5" fill="#FFFFFF" />
              <circle cx={kid.x + 4} cy={kid.y - 2} r="1.5" fill="#FFFFFF" />
              <path d={`M${kid.x - 4} ${kid.y + 4} Q${kid.x} ${kid.y + 7} ${kid.x + 4} ${kid.y + 4}`} stroke="#FFFFFF" strokeWidth="1.5" fill="none" />
              <text x={kid.labelX} y={kid.labelY} textAnchor="middle" fontSize="12" fontWeight="bold" fill="#1E293B">
                {kid.name}
              </text>
            </g>
          ))}
        </svg>
      );

    case 'grid-3x3-xyz': {
      const cols = ['X', 'Y', 'Z'];
      const items = [
        ['🏀 Ball', '🏏 Bat', '🎈 Balloon'],
        ['📏 Ruler', '✏️ Pencil', '🧼 Eraser'],
        ['🥛 Glass', '☕ Cup', '🥄 Spoon'],
      ];
      return (
        <div className="max-w-xs mx-auto">
          <div className="grid grid-cols-4 gap-1 text-center text-xs font-bold">
            <div />
            {cols.map((c) => <div key={c} className="py-1 text-blue-700">{c}</div>)}
            {items.map((row, rIdx) => (
              <React.Fragment key={rIdx}>
                <div className="flex items-center justify-center text-blue-700">{rIdx + 1}</div>
                {row.map((cell, cIdx) => (
                  <div key={cIdx} className="bg-white border border-slate-300 rounded-lg p-2 flex flex-col items-center justify-center">
                    <span className="text-base">{cell.split(' ')[0]}</span>
                    <span className="text-[10px] text-slate-600">{cell.split(' ')[1]}</span>
                  </div>
                ))}
              </React.Fragment>
            ))}
          </div>
        </div>
      );
    }

    case 'symmetry-pictures':
      return (
        <svg viewBox="0 0 340 95" className="w-full max-w-md mx-auto">
          {/* A: Fish cut vertically */}
          <g transform="translate(15,15)">
            <ellipse cx="32" cy="30" rx="22" ry="12" fill="#BAE6FD" stroke="#0284C7" strokeWidth="1.5" />
            <polygon points="52,30 64,20 64,40" fill="#BAE6FD" stroke="#0284C7" strokeWidth="1.5" />
            <line x1="32" y1="8" x2="32" y2="54" stroke="#EF4444" strokeWidth="1.8" strokeDasharray="3 3" />
            <text x="32" y="72" textAnchor="middle" fontSize="12" fontWeight="bold" fill="#1E293B">A.</text>
          </g>
          {/* B: Butterfly cut vertically */}
          <g transform="translate(95,15)">
            <ellipse cx="22" cy="24" rx="13" ry="11" fill="#FDE047" stroke="#CA8A04" strokeWidth="1.5" />
            <ellipse cx="42" cy="24" rx="13" ry="11" fill="#FDE047" stroke="#CA8A04" strokeWidth="1.5" />
            <ellipse cx="24" cy="40" rx="9" ry="8" fill="#FEF08A" stroke="#CA8A04" strokeWidth="1.5" />
            <ellipse cx="40" cy="40" rx="9" ry="8" fill="#FEF08A" stroke="#CA8A04" strokeWidth="1.5" />
            <line x1="32" y1="8" x2="32" y2="54" stroke="#EF4444" strokeWidth="1.8" strokeDasharray="3 3" />
            <text x="32" y="72" textAnchor="middle" fontSize="12" fontWeight="bold" fill="#1E293B">B.</text>
          </g>
          {/* C: Square cut diagonally (uneven) */}
          <g transform="translate(175,15)">
            <rect x="12" y="10" width="46" height="36" fill="#F1F5F9" stroke="#475569" strokeWidth="1.5" />
            <line x1="12" y1="46" x2="58" y2="10" stroke="#EF4444" strokeWidth="1.8" strokeDasharray="3 3" />
            <text x="35" y="72" textAnchor="middle" fontSize="12" fontWeight="bold" fill="#1E293B">C.</text>
          </g>
          {/* D: Flower tilted */}
          <g transform="translate(255,15)">
            <circle cx="36" cy="24" r="12" fill="#FBCFE8" stroke="#DB2777" strokeWidth="1.5" />
            <path d="M36 36 Q42 46 34 54" stroke="#16A34A" strokeWidth="2" fill="none" />
            <line x1="36" y1="6" x2="36" y2="56" stroke="#EF4444" strokeWidth="1.8" strokeDasharray="3 3" />
            <text x="36" y="72" textAnchor="middle" fontSize="12" fontWeight="bold" fill="#1E293B">D.</text>
          </g>
        </svg>
      );

    case 'sams-park-map':
      return (
        <svg viewBox="0 0 320 155" className="w-full max-w-sm mx-auto">
          <rect x="10" y="10" width="300" height="135" rx="8" fill="#F0FDF4" stroke="#1E293B" strokeWidth="2" />
          {/* Swings at top */}
          <line x1="85" y1="22" x2="215" y2="22" stroke="#475569" strokeWidth="3" />
          <text x="150" y="38" textAnchor="middle" fontSize="11" fontWeight="bold" fill="#1E293B">SWINGS</text>
          {/* Slide on left */}
          <path d="M26 42 L60 95 L26 95 Z" fill="#FDBA74" stroke="#9A3412" strokeWidth="1.5" />
          <text x="42" y="108" textAnchor="middle" fontSize="10" fontWeight="bold" fill="#9A3412">SLIDE</text>
          {/* Sand Pit in middle */}
          <ellipse cx="155" cy="80" rx="58" ry="22" fill="#FDE68A" stroke="#B45309" strokeWidth="1.5" />
          <text x="155" y="84" textAnchor="middle" fontSize="11" fontWeight="bold" fill="#78350F">SAND PIT</text>
          {/* Gate on right */}
          <rect x="285" y="55" width="22" height="50" fill="#DBEAFE" stroke="#1E3A8A" strokeWidth="1.5" />
          <text x="296" y="84" textAnchor="middle" fontSize="10" fontWeight="bold" fill="#1E3A8A" transform="rotate(-90 296 84)">GATE</text>
          {/* Trees at bottom */}
          {[75, 130, 185, 240].map((tx, i) => (
            <g key={i}>
              <rect x={tx - 4} y="122" width="8" height="16" fill="#92400E" />
              <circle cx={tx} cy="116" r="13" fill="#4ADE80" stroke="#15803D" strokeWidth="1.2" />
            </g>
          ))}
          <text x="240" y="120" textAnchor="middle" fontSize="10" fontWeight="bold" fill="#14532D">TREE</text>
        </svg>
      );

    case 'symmetry-shapes':
      return (
        <svg viewBox="0 0 340 95" className="w-full max-w-md mx-auto">
          {/* A: Triangle cut horizontally */}
          <g transform="translate(15,15)">
            <polygon points="35,8 10,50 60,50" fill="#E0F2FE" stroke="#1E293B" strokeWidth="1.5" />
            <line x1="12" y1="30" x2="58" y2="30" stroke="#EF4444" strokeWidth="1.8" strokeDasharray="3 3" />
            <text x="35" y="72" textAnchor="middle" fontSize="12" fontWeight="bold">A.</text>
          </g>
          {/* B: Uneven pentagon cut horizontally */}
          <g transform="translate(98,15)">
            <polygon points="35,5 62,25 50,50 20,50 8,25" fill="#E0F2FE" stroke="#1E293B" strokeWidth="1.5" />
            <line x1="5" y1="25" x2="65" y2="25" stroke="#EF4444" strokeWidth="1.8" strokeDasharray="3 3" />
            <text x="35" y="72" textAnchor="middle" fontSize="12" fontWeight="bold">B.</text>
          </g>
          {/* C: M-crown shape cut vertically */}
          <g transform="translate(180,15)">
            <polygon points="10,10 32,28 54,10 54,50 10,50" fill="#DCFCE7" stroke="#1E293B" strokeWidth="1.5" />
            <line x1="32" y1="4" x2="32" y2="56" stroke="#EF4444" strokeWidth="1.8" strokeDasharray="3 3" />
            <text x="32" y="72" textAnchor="middle" fontSize="12" fontWeight="bold">C.</text>
          </g>
          {/* D: Wide rectangle cut diagonally */}
          <g transform="translate(260,15)">
            <rect x="8" y="10" width="52" height="38" fill="#E0F2FE" stroke="#1E293B" strokeWidth="1.5" />
            <line x1="8" y1="48" x2="60" y2="10" stroke="#EF4444" strokeWidth="1.8" strokeDasharray="3 3" />
            <text x="34" y="72" textAnchor="middle" fontSize="12" fontWeight="bold">D.</text>
          </g>
        </svg>
      );

    case 'left-hand':
      return (
        <div className="grid grid-cols-4 gap-2 max-w-md mx-auto text-center">
          {[
            { label: 'A', desc: 'Palm (thumb left)', flip: false, dark: false },
            { label: 'B', desc: 'Sideways (thumb left)', flip: false, dark: true },
            { label: 'C', desc: 'Back (pointing left)', flip: true, dark: false },
            { label: 'D', desc: 'Palm (thumb right)', flip: true, dark: true },
          ].map((h) => (
            <div key={h.label} className="bg-white border border-slate-300 rounded-xl p-2 flex flex-col items-center">
              <div className={`text-3xl ${h.flip ? '-scale-x-100' : ''} ${h.dark ? 'grayscale contrast-200' : ''}`}>
                🤚
              </div>
              <span className="font-bold text-sm text-slate-900 mt-1">{h.label}.</span>
              <span className="text-[10px] text-slate-500 leading-tight">{h.desc}</span>
            </div>
          ))}
        </div>
      );

    case 'mirror-l':
      return (
        <svg viewBox="0 0 320 80" className="w-full max-w-md mx-auto">
          {[
            { label: 'A', path: 'M42 15 V52 H20' },
            { label: 'B', path: 'M102 15 V52 H124' },
            { label: 'C', path: 'M172 15 H202 V52' },
            { label: 'D', path: 'M252 46 L272 20 L292 46' },
          ].map((item, idx) => (
            <g key={item.label}>
              <rect x={12 + idx * 78} y="8" width="54" height="54" rx="6" fill="#F8FAFC" stroke="#94A3B8" strokeWidth="1.5" />
              <path d={item.path} stroke="#1E293B" strokeWidth="4" fill="none" strokeLinecap="round" strokeLinejoin="round" />
              <text x={39 + idx * 78} y="76" textAnchor="middle" fontSize="13" fontWeight="bold" fill="#1E293B">{item.label}</text>
            </g>
          ))}
        </svg>
      );

    case 'grid-shapes-4':
      return (
        <svg viewBox="0 0 320 140" className="w-full max-w-sm mx-auto">
          <rect x="8" y="8" width="304" height="124" fill="#F8FAFC" stroke="#CBD5E1" />
          <rect x="24" y="20" width="90" height="42" fill="#E0F2FE" stroke="#1E293B" strokeWidth="2" />
          <text x="69" y="45" textAnchor="middle" fontSize="12" fontWeight="bold">Shape-1</text>
          <polygon points="200,20 285,20 265,62 180,62" fill="#FEF3C7" stroke="#1E293B" strokeWidth="2" />
          <text x="232" y="45" textAnchor="middle" fontSize="12" fontWeight="bold">Shape-2</text>
          <polygon points="69,76 105,100 69,124 33,100" fill="#FCE7F3" stroke="#1E293B" strokeWidth="2" />
          <text x="69" y="104" textAnchor="middle" fontSize="12" fontWeight="bold">Shape-3</text>
          <polygon points="232,74 190,124 274,124" fill="#DCFCE7" stroke="#1E293B" strokeWidth="2" />
          <text x="232" y="114" textAnchor="middle" fontSize="12" fontWeight="bold">Shape-4</text>
        </svg>
      );

    case 'cricket-ball':
      return (
        <div className="text-center py-2">
          <span className="text-6xl" role="img" aria-label="Cricket ball">🏏🔴</span>
        </div>
      );

    case 'mangoes-grid':
      return (
        <div className="max-w-xs mx-auto bg-amber-50 border border-amber-200 rounded-xl p-3 text-center">
          <div className="grid grid-cols-5 gap-2 text-2xl">
            {Array.from({ length: 10 }).map((_, i) => (
              <span key={i}>🥭</span>
            ))}
          </div>
        </div>
      );

    case 'heavy-items-1kg':
      return (
        <div className="grid grid-cols-4 gap-2 max-w-md mx-auto text-center">
          {[
            { l: 'A', icon: '✏️', name: 'Pencil' },
            { l: 'B', icon: '🕶️', name: 'Glasses' },
            { l: 'C', icon: '😷', name: 'Mask' },
            { l: 'D', icon: '🧱', name: 'Brick' },
          ].map((item) => (
            <div key={item.l} className="bg-white border border-slate-300 rounded-xl p-2">
              <div className="text-3xl">{item.icon}</div>
              <div className="font-bold text-xs mt-1">{item.l} · {item.name}</div>
            </div>
          ))}
        </div>
      );

    case 'birthday-card':
      return (
        <div className="w-40 h-44 mx-auto bg-gradient-to-br from-pink-100 to-amber-100 border-2 border-slate-700 rounded-md flex flex-col items-center justify-center p-3 shadow-sm">
          <span className="text-2xl">🎂</span>
          <span className="font-display font-bold text-pink-700 text-lg leading-tight text-center mt-1">
            HAPPY Birthday
          </span>
        </div>
      );

    case 'utensils-1l':
      return (
        <div className="grid grid-cols-4 gap-2 max-w-md mx-auto text-center">
          {[
            { l: 'A', icon: '☕', name: 'Teacup' },
            { l: 'B', icon: '🪣', name: 'Bucket' },
            { l: 'C', icon: '🛢️', name: 'Water Tank' },
            { l: 'D', icon: '🧊', name: 'Dispenser' },
          ].map((item) => (
            <div key={item.l} className="bg-white border border-slate-300 rounded-xl p-2">
              <div className="text-3xl">{item.icon}</div>
              <div className="font-bold text-xs mt-1">{item.l} · {item.name}</div>
            </div>
          ))}
        </div>
      );

    case 'fish-ruler':
      return (
        <svg viewBox="0 0 360 120" className="w-full max-w-md mx-auto">
          <rect x="14" y="10" width="332" height="72" fill="#F0F9FF" stroke="#334155" strokeWidth="1.5" />
          {/* Fish B (1 to 4.4) */}
          <ellipse cx="82" cy="28" rx="44" ry="10" fill="#94A3B8" stroke="#1E293B" strokeWidth="1.2" />
          <polygon points="124,28 138,20 138,36" fill="#64748B" />
          <text x="82" y="31" textAnchor="middle" fontSize="10" fontWeight="bold" fill="#FFFFFF">Fish B</text>
          {/* Fish C (4.2 to 6) */}
          <ellipse cx="164" cy="24" rx="22" ry="7" fill="#475569" />
          <text x="164" y="27" textAnchor="middle" fontSize="9" fontWeight="bold" fill="#FFFFFF">C</text>
          {/* Fish A (2 to 5) */}
          <ellipse cx="110" cy="60" rx="38" ry="11" fill="#FB923C" stroke="#1E293B" strokeWidth="1.2" />
          <polygon points="146,60 158,52 158,68" fill="#EA580C" />
          <text x="110" y="63" textAnchor="middle" fontSize="10" fontWeight="bold" fill="#FFFFFF">Fish A (3 cm)</text>
          {/* Fish D (7.1 to 11) */}
          <ellipse cx="272" cy="48" rx="48" ry="18" fill="#38BDF8" stroke="#1E293B" strokeWidth="1.5" />
          <polygon points="318,48 338,32 338,64" fill="#0284C7" />
          <text x="272" y="52" textAnchor="middle" fontSize="11" fontWeight="bold" fill="#FFFFFF">Fish D</text>
          {/* Ruler 0 to 11 */}
          <line x1="20" y1="82" x2="340" y2="82" stroke="#1E293B" strokeWidth="2" />
          {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((n) => {
            const x = 20 + n * 29;
            return (
              <g key={n}>
                <line x1={x} y1="82" x2={x} y2="92" stroke="#1E293B" strokeWidth="1.5" />
                <text x={x} y="106" textAnchor="middle" fontSize="11" fontWeight="bold" fill="#1E293B">{n}</text>
              </g>
            );
          })}
        </svg>
      );

    case 'utensils-1000l':
      return (
        <div className="grid grid-cols-4 gap-2 max-w-md mx-auto text-center">
          {[
            { l: 'A', icon: '🪣', name: 'Bucket' },
            { l: 'B', icon: '🏺', name: 'Clay Pot' },
            { l: 'C', icon: '🍼', name: 'Bottle' },
            { l: 'D', icon: '🛢️', name: '1000L Tank' },
          ].map((item) => (
            <div key={item.l} className="bg-white border border-slate-300 rounded-xl p-2">
              <div className="text-3xl">{item.icon}</div>
              <div className="font-bold text-xs mt-1">{item.l} · {item.name}</div>
            </div>
          ))}
        </div>
      );

    case 'measure-meters':
      return (
        <div className="grid grid-cols-4 gap-2 max-w-md mx-auto text-center">
          {[
            { l: 'A', icon: '🍶', name: 'Bottle' },
            { l: 'B', icon: '💡', name: 'Long Tube Light' },
            { l: 'C', icon: '🖊️', name: 'Pen' },
            { l: 'D', icon: '✂️', name: 'Sharpener' },
          ].map((item) => (
            <div key={item.l} className="bg-white border border-slate-300 rounded-xl p-2">
              <div className="text-3xl">{item.icon}</div>
              <div className="font-bold text-xs mt-1">{item.l} · {item.name}</div>
            </div>
          ))}
        </div>
      );

    case 'spoons-groups':
      return (
        <div className="flex flex-wrap justify-center gap-4 py-2">
          {[1, 2, 3].map((g) => (
            <div key={g} className="bg-slate-50 border border-slate-300 rounded-full w-24 h-24 flex flex-wrap items-center justify-center p-2 text-sm">
              🥄🥄🥄🥄🥄🥄🥄🥄
            </div>
          ))}
        </div>
      );

    case 'cups-glass-mug':
      return (
        <div className="flex flex-wrap items-center justify-center gap-4 text-sm font-bold text-slate-800 py-2">
          <div className="bg-white border border-slate-300 rounded-xl px-3 py-2 text-center">
            <div>☕☕☕</div>
            <div className="text-xs text-slate-600 mt-1">3 Cups = 1 Glass</div>
          </div>
          <div className="bg-white border border-slate-300 rounded-xl px-3 py-2 text-center">
            <div>🥛</div>
            <div className="text-xs text-slate-600 mt-1">1 Glass</div>
          </div>
          <div className="bg-amber-50 border border-amber-300 rounded-xl px-3 py-2 text-center">
            <div>🍺 (6 Cups)</div>
            <div className="text-xs text-amber-800 mt-1">? Glasses = 1 Mug</div>
          </div>
        </div>
      );

    case 'joker-cap':
      return (
        <svg viewBox="0 0 180 155" className="w-full max-w-[180px] mx-auto">
          <polygon points="90,22 36,130 144,130" fill="#FEF3C7" stroke="#1E293B" strokeWidth="2.5" />
          <ellipse cx="90" cy="134" rx="64" ry="8" fill="#1E293B" />
          {/* 1 pom-pom circle on top */}
          <circle cx="90" cy="16" r="7" fill="#EF4444" stroke="#1E293B" strokeWidth="1.5" />
          {/* 4 circles inside */}
          <circle cx="90" cy="64" r="9" fill="#3B82F6" stroke="#1E293B" strokeWidth="1.5" />
          <circle cx="107" cy="86" r="8" fill="#10B981" stroke="#1E293B" strokeWidth="1.5" />
          <circle cx="62" cy="112" r="8" fill="#EC4899" stroke="#1E293B" strokeWidth="1.5" />
          <circle cx="118" cy="112" r="8" fill="#F59E0B" stroke="#1E293B" strokeWidth="1.5" />
          {/* Triangles & squares inside */}
          <polygon points="90,34 80,50 100,50" fill="#FFFFFF" stroke="#1E293B" strokeWidth="1.5" />
          <rect x="68" y="80" width="14" height="14" fill="#FFFFFF" stroke="#1E293B" strokeWidth="1.5" />
          <polygon points="90,104 99,114 90,124 81,114" fill="#FFFFFF" stroke="#1E293B" strokeWidth="1.5" />
        </svg>
      );

    case 'curved-shape':
      return (
        <svg viewBox="0 0 320 75" className="w-full max-w-md mx-auto">
          <rect x="12" y="10" width="60" height="40" fill="#94A3B8" stroke="#1E293B" strokeWidth="1.5" />
          <text x="42" y="66" textAnchor="middle" fontSize="12" fontWeight="bold">A.</text>
          <circle cx="122" cy="30" r="22" fill="#FDE047" stroke="#1E293B" strokeWidth="1.5" />
          <text x="122" y="66" textAnchor="middle" fontSize="12" fontWeight="bold">B.</text>
          <polygon points="180,10 218,50 175,50" fill="#BAE6FD" stroke="#1E293B" strokeWidth="1.5" />
          <text x="195" y="66" textAnchor="middle" fontSize="12" fontWeight="bold">C.</text>
          <polygon points="275,6 296,30 275,54 254,30" fill="#FBCFE8" stroke="#1E293B" strokeWidth="1.5" />
          <text x="275" y="66" textAnchor="middle" fontSize="12" fontWeight="bold">D.</text>
        </svg>
      );

    case 'jungle-animals':
      return (
        <div className="max-w-xs mx-auto bg-emerald-50 border border-emerald-200 rounded-xl p-3 text-center space-y-1">
          <div className="text-lg tracking-widest">🐦 🐦 🐦 🐦 🐦 🐦</div>
          <div className="text-2xl">🦒 🦒 🐇 🐱</div>
          <div className="text-xs text-emerald-800 font-semibold">2 Giraffes · 1 Rabbit · 1 Cat · 6 Birds</div>
        </div>
      );

    case 'max-water':
      return (
        <div className="grid grid-cols-4 gap-2 max-w-md mx-auto text-center">
          {[
            { l: 'A', icon: '🍶', name: 'Bottle' },
            { l: 'B', icon: '🫖', name: 'Jug' },
            { l: 'C', icon: '🪣', name: 'Bucket' },
            { l: 'D', icon: '🥛', name: 'Glass' },
          ].map((item) => (
            <div key={item.l} className="bg-white border border-slate-300 rounded-xl p-2">
              <div className="text-3xl">{item.icon}</div>
              <div className="font-bold text-xs mt-1">{item.l} · {item.name}</div>
            </div>
          ))}
        </div>
      );

    case 'frog-steps':
      return (
        <div className="flex flex-wrap items-center justify-center gap-1 text-xs font-mono font-bold py-2">
          <span className="text-xl mr-1">🐸</span>
          {Array.from({ length: 16 }, (_, i) => i + 1).map((n) => (
            <span
              key={n}
              className={`w-6 h-6 rounded border flex items-center justify-center ${
                n === 14 ? 'bg-emerald-500 text-white border-emerald-700' : 'bg-white border-slate-300 text-slate-700'
              }`}
            >
              {n}
            </span>
          ))}
        </div>
      );

    case 'three-vases':
      return (
        <div className="flex items-center justify-center gap-6 py-2 text-center">
          {[1, 2, 3].map((v) => (
            <div key={v} className="bg-rose-50 border border-rose-200 rounded-xl px-4 py-2">
              <div className="text-3xl">🏺</div>
              <div className="text-xs font-bold text-rose-800">Vase {v}</div>
            </div>
          ))}
        </div>
      );

    case 'milk-scales':
      return (
        <div className="grid grid-cols-4 gap-2 max-w-md mx-auto text-center">
          {[
            { l: 'A', icon: '📏', name: 'Ruler' },
            { l: 'B', icon: '⚖️', name: 'Balance' },
            { l: 'C', icon: '🪝', name: 'Hook Scale' },
            { l: 'D', icon: '🥛', name: 'Litre Mug' },
          ].map((item) => (
            <div key={item.l} className="bg-white border border-slate-300 rounded-xl p-2">
              <div className="text-3xl">{item.icon}</div>
              <div className="font-bold text-xs mt-1">{item.l} · {item.name}</div>
            </div>
          ))}
        </div>
      );

    case 'house-numbers':
      return (
        <div className="flex flex-wrap justify-center gap-2 py-2">
          {['102', '104', '106', '108', '?', '?'].map((n, i) => (
            <div
              key={i}
              className={`w-12 h-14 rounded-t-2xl border-2 flex items-center justify-center font-mono font-bold text-sm ${
                n === '?'
                  ? 'bg-amber-100 border-amber-500 text-amber-800'
                  : 'bg-sky-50 border-sky-500 text-sky-900'
              }`}
            >
              {n}
            </div>
          ))}
        </div>
      );

    case 'heavy-items-10kg':
      return (
        <div className="grid grid-cols-4 gap-2 max-w-md mx-auto text-center">
          {[
            { l: 'A', icon: '👟', name: 'Shoe' },
            { l: 'B', icon: '🧰', name: 'Pencil Box' },
            { l: 'C', icon: '🧯', name: 'Gas Cylinder' },
            { l: 'D', icon: '📱', name: 'Phone' },
          ].map((item) => (
            <div key={item.l} className="bg-white border border-slate-300 rounded-xl p-2">
              <div className="text-3xl">{item.icon}</div>
              <div className="font-bold text-xs mt-1">{item.l} · {item.name}</div>
            </div>
          ))}
        </div>
      );

    case 'corner-shapes':
      return (
        <div className="grid grid-cols-4 gap-2 max-w-md mx-auto text-center">
          {[
            { l: 'A', icon: '🪙', name: 'Coin' },
            { l: 'B', icon: '🍓', name: 'Strawberry' },
            { l: 'C', icon: '🪁', name: 'Kite' },
            { l: 'D', icon: '⚾', name: 'Ball' },
          ].map((item) => (
            <div key={item.l} className="bg-white border border-slate-300 rounded-xl p-2">
              <div className="text-3xl">{item.icon}</div>
              <div className="font-bold text-xs mt-1">{item.l} · {item.name}</div>
            </div>
          ))}
        </div>
      );

    case 'cotton-potato':
      return (
        <div className="flex justify-center gap-6 py-2 text-center">
          <div className="bg-white border border-slate-300 rounded-xl p-3">
            <div className="text-3xl">☁️</div>
            <div className="font-bold text-xs mt-1">1 kilogram cotton</div>
          </div>
          <div className="bg-white border border-slate-300 rounded-xl p-3">
            <div className="text-3xl">🥔</div>
            <div className="font-bold text-xs mt-1">1 kilogram potato</div>
          </div>
        </div>
      );

    case 'rabbit-jumps':
      return (
        <div className="text-center py-2 space-y-1">
          <div className="text-2xl">🐇 💨 0 → 6 → 12 → 18 → 24</div>
          <div className="text-xs text-slate-600 font-semibold">Number track from 0 to 30 (6 steps per jump)</div>
        </div>
      );

    case 'park-walk-sides':
      return (
        <svg viewBox="0 0 260 120" className="w-full max-w-xs mx-auto">
          <rect x="24" y="24" width="212" height="72" fill="#ECFDF5" stroke="#1E293B" strokeWidth="2" />
          <text x="24" y="16" fontSize="13" fontWeight="bold" fill="#2563EB">Raj</text>
          <text x="130" y="42" textAnchor="middle" fontSize="13" fontWeight="bold" fill="#1E293B">13 m</text>
          <text x="214" y="64" textAnchor="middle" fontSize="13" fontWeight="bold" fill="#1E293B">12 m</text>
          <text x="200" y="112" fontSize="13" fontWeight="bold" fill="#E11D48">Kabeer</text>
        </svg>
      );

    case 'tile-grid-x':
      return (
        <svg viewBox="0 0 320 135" className="w-full max-w-sm mx-auto">
          {/* 4x2 grid of tiles with X + horizontal */}
          {[0, 1, 2, 3].map((col) =>
            [0, 1].map((row) => {
              const x = 68 + col * 46;
              const y = 10 + row * 28;
              return (
                <g key={`${col}-${row}`}>
                  <rect x={x} y={y} width="46" height="28" fill="#F8FAFC" stroke="#1E293B" strokeWidth="1.3" />
                  <line x1={x} y1={y} x2={x + 46} y2={y + 28} stroke="#475569" strokeWidth="1" />
                  <line x1={x + 46} y1={y} x2={x} y2={y + 28} stroke="#475569" strokeWidth="1" />
                  <line x1={x} y1={y + 14} x2={x + 46} y2={y + 14} stroke="#475569" strokeWidth="1" />
                </g>
              );
            })
          )}
          {/* Options A B C D */}
          <g transform="translate(22,82)">
            <polygon points="22,0 0,32 44,32" fill="#FFFFFF" stroke="#1E293B" strokeWidth="1.5" />
            <text x="22" y="46" textAnchor="middle" fontSize="12" fontWeight="bold">A</text>
          </g>
          <g transform="translate(95,84)">
            <rect x="0" y="0" width="44" height="28" fill="#FFFFFF" stroke="#1E293B" strokeWidth="1.5" />
            <line x1="0" y1="0" x2="44" y2="28" stroke="#1E293B" strokeWidth="1.2" />
            <line x1="44" y1="0" x2="0" y2="28" stroke="#1E293B" strokeWidth="1.2" />
            <text x="22" y="44" textAnchor="middle" fontSize="12" fontWeight="bold">B</text>
          </g>
          <g transform="translate(172,84)">
            <rect x="0" y="0" width="44" height="28" fill="#FFFFFF" stroke="#1E293B" strokeWidth="1.5" />
            <line x1="0" y1="0" x2="44" y2="28" stroke="#1E293B" strokeWidth="1.2" />
            <line x1="44" y1="0" x2="0" y2="28" stroke="#1E293B" strokeWidth="1.2" />
            <line x1="0" y1="14" x2="44" y2="14" stroke="#1E293B" strokeWidth="1.2" />
            <line x1="22" y1="0" x2="22" y2="28" stroke="#1E293B" strokeWidth="1.2" />
            <text x="22" y="44" textAnchor="middle" fontSize="12" fontWeight="bold">C</text>
          </g>
          <g transform="translate(248,84)">
            <rect x="0" y="0" width="44" height="28" fill="#DBEAFE" stroke="#1E293B" strokeWidth="1.5" />
            <line x1="0" y1="0" x2="44" y2="28" stroke="#1E293B" strokeWidth="1.2" />
            <line x1="44" y1="0" x2="0" y2="28" stroke="#1E293B" strokeWidth="1.2" />
            <line x1="0" y1="14" x2="44" y2="14" stroke="#1E293B" strokeWidth="1.2" />
            <text x="22" y="44" textAnchor="middle" fontSize="12" fontWeight="bold">D</text>
          </g>
        </svg>
      );

    case 'tile-grid-triangles':
      return (
        <svg viewBox="0 0 280 185" className="w-full max-w-xs mx-auto">
          {/* Main grid showing UP-pointing shaded triangles */}
          {[0, 1, 2].map((row) => (
            <g key={row} transform={`translate(55, ${8 + row * 24})`}>
              <rect x="0" y="0" width="160" height="24" fill="#FFFFFF" stroke="#1E293B" strokeWidth="1.5" />
              {[0, 1, 2, 3].map((i) => (
                <polygon
                  key={i}
                  points={`${i * 40},24 ${i * 40 + 20},0 ${i * 40 + 40},24`}
                  fill="#94A3B8"
                  stroke="#1E293B"
                  strokeWidth="1.2"
                />
              ))}
            </g>
          ))}
          {/* Options A B C D */}
          {[
            { l: 'A.', y: 92, up: false },
            { l: 'B.', y: 115, up: true },
            { l: 'C.', y: 138, up: false },
            { l: 'D.', y: 161, up: false },
          ].map((opt) => (
            <g key={opt.l} transform={`translate(55, ${opt.y})`}>
              <text x="-22" y="15" fontSize="12" fontWeight="bold" fill="#1E293B">{opt.l}</text>
              <rect x="0" y="0" width="160" height="19" fill="#FFFFFF" stroke="#1E293B" strokeWidth="1.2" />
              {[0, 1, 2, 3].map((i) => (
                <polygon
                  key={i}
                  points={
                    opt.up
                      ? `${i * 40},19 ${i * 40 + 20},0 ${i * 40 + 40},19`
                      : `${i * 40},0 ${i * 40 + 20},19 ${i * 40 + 40},0`
                  }
                  fill={opt.up ? '#94A3B8' : opt.l === 'A.' ? '#CBD5E1' : '#FFFFFF'}
                  stroke="#1E293B"
                  strokeWidth="1"
                />
              ))}
            </g>
          ))}
        </svg>
      );

    case 'button-packets':
      return (
        <div className="max-w-sm mx-auto flex flex-wrap gap-1.5 justify-center py-2">
          {Array.from({ length: 13 }).map((_, i) => (
            <div key={i} className="w-12 h-8 bg-slate-100 border border-slate-500 rounded flex items-center justify-center text-[10px] font-bold text-slate-700">
              5 🔘
            </div>
          ))}
        </div>
      );

    case 'items-ruler':
      return (
        <svg viewBox="0 0 340 120" className="w-full max-w-md mx-auto">
          {/* Biscuit 0 to 2.7 */}
          <rect x="20" y="15" width="76" height="24" rx="2" fill="#E2E8F0" stroke="#475569" strokeWidth="1.5" />
          <text x="58" y="31" textAnchor="middle" fontSize="10" fontWeight="bold">Biscuit</text>
          {/* Color Pencil 5 to 10 */}
          <rect x="165" y="42" width="132" height="12" fill="#3B82F6" stroke="#1E3A8A" strokeWidth="1.2" />
          <polygon points="297,42 310,48 297,54" fill="#FDE68A" stroke="#1E3A8A" strokeWidth="1" />
          <text x="230" y="37" textAnchor="middle" fontSize="10" fontWeight="bold" fill="#1E3A8A">Color Pencil</text>
          {/* Toffee 4 to 7 */}
          <ellipse cx="180" cy="70" rx="34" ry="8" fill="#F472B6" stroke="#831843" strokeWidth="1.2" />
          <text x="180" y="73" textAnchor="middle" fontSize="9" fontWeight="bold" fill="#FFFFFF">Toffee</text>
          {/* Dice 7 to 8 */}
          <rect x="225" y="61" width="24" height="22" rx="3" fill="#FFFFFF" stroke="#1E293B" strokeWidth="1.5" />
          <text x="237" y="76" textAnchor="middle" fontSize="9" fontWeight="bold">Dice</text>
          {/* Ruler */}
          <line x1="20" y1="92" x2="310" y2="92" stroke="#1E293B" strokeWidth="2" />
          {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => (
            <g key={n}>
              <line x1={20 + n * 29} y1="87" x2={20 + n * 29} y2="97" stroke="#1E293B" strokeWidth="1.5" />
              <text x={20 + n * 29} y="110" textAnchor="middle" fontSize="10" fontWeight="bold">{n}</text>
            </g>
          ))}
        </svg>
      );

    case 'rat-cat-distance':
      return (
        <svg viewBox="0 0 340 100" className="w-full max-w-md mx-auto">
          <ellipse cx="35" cy="40" rx="18" ry="10" fill="#CBD5E1" stroke="#475569" strokeWidth="1.5" />
          <text x="35" y="43" textAnchor="middle" fontSize="9" fontWeight="bold">Bowl</text>
          <line x1="55" y1="40" x2="210" y2="40" stroke="#2563EB" strokeWidth="2" />
          <text x="132" y="34" textAnchor="middle" fontSize="11" fontWeight="bold" fill="#2563EB">60 cm</text>
          <text x="222" y="45" fontSize="22">🐀</text>
          <ellipse cx="35" cy="76" rx="18" ry="10" fill="#CBD5E1" stroke="#475569" strokeWidth="1.5" />
          <line x1="55" y1="76" x2="290" y2="76" stroke="#E11D48" strokeWidth="2" />
          <text x="172" y="70" textAnchor="middle" fontSize="11" fontWeight="bold" fill="#E11D48">100 cm</text>
          <text x="300" y="80" fontSize="24">🐈</text>
        </svg>
      );

    case 'pots-water':
      return (
        <div className="flex items-center justify-center gap-6 py-2 text-center">
          <div className="bg-amber-50 border border-amber-300 rounded-xl px-4 py-2">
            <div className="text-3xl">🏺</div>
            <div className="font-bold text-xs">Pot 1 (Half)</div>
          </div>
          <div className="bg-blue-50 border border-blue-300 rounded-xl px-4 py-2">
            <div className="text-3xl">🏺</div>
            <div className="font-bold text-xs">Pot 2 (10 Glasses)</div>
          </div>
        </div>
      );

    case 'triangle-in-circle':
      return (
        <svg viewBox="0 0 110 110" className="w-24 h-24 mx-auto">
          <circle cx="55" cy="55" r="46" fill="#FFFFFF" stroke="#1E293B" strokeWidth="2.5" />
          <polygon points="55,16 21,82 89,82" fill="#3B82F6" stroke="#1E3A8A" strokeWidth="2" />
        </svg>
      );

    case 'watermelon-seeds':
      return (
        <svg viewBox="0 0 240 100" className="w-full max-w-xs mx-auto">
          <path d="M20 20 Q120 95 220 20 Z" fill="#FB7185" stroke="#16A34A" strokeWidth="8" />
          {[
            [62, 32], [85, 30], [110, 32], [135, 30], [160, 32], [182, 30],
            [74, 46], [98, 48], [122, 46], [146, 48], [170, 46],
            [95, 60], [122, 62], [148, 60],
          ].map(([cx, cy], i) => (
            <ellipse key={i} cx={cx} cy={cy} rx="3.2" ry="5" fill="#1E293B" />
          ))}
        </svg>
      );

    case 'mirror-cup':
      return (
        <div className="space-y-3 text-center">
          <div className="inline-block bg-blue-600 rounded-xl px-5 py-2 text-white font-bold text-xs">
            Original: ☕ (Handle on RIGHT)
          </div>
          <div className="grid grid-cols-4 gap-2 max-w-sm mx-auto">
            {[
              { n: '1', desc: 'Upside down' },
              { n: '2', desc: 'Handle LEFT (exact)' },
              { n: '3', desc: 'Tall narrow cup' },
              { n: '4', desc: 'Small wide bowl' },
            ].map((c) => (
              <div key={c.n} className="bg-blue-50 border border-blue-300 rounded-xl p-2">
                <div className={`text-2xl ${c.n === '2' || c.n === '3' ? '-scale-x-100' : ''} ${c.n === '1' ? 'rotate-180' : ''}`}>
                  ☕
                </div>
                <div className="font-bold text-xs text-blue-900 mt-1">{c.n}</div>
                <div className="text-[10px] text-slate-600 leading-tight">{c.desc}</div>
              </div>
            ))}
          </div>
        </div>
      );

    case 'pictograph-fund':
      return (
        <div className="max-w-sm mx-auto overflow-hidden rounded-xl border border-slate-300 bg-white text-xs sm:text-sm">
          <table className="w-full text-left">
            <thead className="bg-purple-50 text-purple-900 font-bold">
              <tr>
                <th className="py-2 px-3 border-b border-slate-200">Name</th>
                <th className="py-2 px-3 border-b border-slate-200">Amount raised (1 O = Rs. 305)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 font-semibold">
              <tr><td className="py-1.5 px-3">Sam</td><td className="px-3 font-mono tracking-wider">O O O O O</td></tr>
              <tr><td className="py-1.5 px-3">Sony</td><td className="px-3 font-mono tracking-wider">O O O O</td></tr>
              <tr><td className="py-1.5 px-3">Shireen</td><td className="px-3 font-mono tracking-wider">O O O O O O O</td></tr>
              <tr><td className="py-1.5 px-3">Maureen</td><td className="px-3 font-mono tracking-wider">O O O O O O O O</td></tr>
            </tbody>
          </table>
        </div>
      );

    case 'ram-order-table':
      return (
        <div className="max-w-sm mx-auto overflow-hidden rounded-xl border border-slate-300 bg-white text-xs sm:text-sm">
          <table className="w-full text-left">
            <thead className="bg-emerald-50 text-emerald-900 font-bold">
              <tr>
                <th className="py-1.5 px-3 border-b border-slate-200">No.</th>
                <th className="py-1.5 px-3 border-b border-slate-200">Item Name</th>
                <th className="py-1.5 px-3 border-b border-slate-200">Amount paid</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 font-mono tabular-nums">
              <tr><td className="py-1 px-3">1</td><td className="font-sans">Sugar</td><td className="px-3">Rs.300</td></tr>
              <tr><td className="py-1 px-3">2</td><td className="font-sans">Oil</td><td className="px-3">Rs.215</td></tr>
              <tr><td className="py-1 px-3">3</td><td className="font-sans">Rice</td><td className="px-3">Rs.1000</td></tr>
              <tr><td className="py-1 px-3">4</td><td className="font-sans">Shoes</td><td className="px-3">Rs.2000</td></tr>
              <tr><td className="py-1 px-3">5</td><td className="font-sans">Stationery</td><td className="px-3">Rs.3000</td></tr>
              <tr><td className="py-1 px-3">6</td><td className="font-sans">Biscuits</td><td className="px-3">Rs.30</td></tr>
              <tr><td className="py-1 px-3">7</td><td className="font-sans">Umbrella</td><td className="px-3">Rs.500</td></tr>
              <tr><td className="py-1 px-3">8</td><td className="font-sans">Table cloth</td><td className="px-3">Rs.700</td></tr>
            </tbody>
          </table>
        </div>
      );

    case 'clock-9':
      return (
        <svg viewBox="0 0 130 130" className="w-28 h-28 mx-auto">
          <circle cx="65" cy="65" r="56" fill="#FFFFFF" stroke="#1E293B" strokeWidth="5" />
          {[12, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((num, idx) => {
            const angle = ((idx * 30 - 90) * Math.PI) / 180;
            const tx = 65 + Math.cos(angle) * 42;
            const ty = 65 + Math.sin(angle) * 42 + 4;
            return (
              <text key={num} x={tx} y={ty} textAnchor="middle" fontSize="11" fontWeight="bold" fill="#1E293B">
                {num}
              </text>
            );
          })}
          {/* Minute hand pointing to 12 */}
          <line x1="65" y1="65" x2="65" y2="26" stroke="#2563EB" strokeWidth="3" strokeLinecap="round" />
          {/* Hour hand pointing to 9 */}
          <line x1="65" y1="65" x2="36" y2="65" stroke="#1E293B" strokeWidth="4.5" strokeLinecap="round" />
          <circle cx="65" cy="65" r="4" fill="#1E293B" />
        </svg>
      );

    case 'kite-triangles':
      return (
        <svg viewBox="0 0 320 95" className="w-full max-w-md mx-auto">
          {/* A, B, C have 4 triangles + tail; D has 4 triangles only */}
          {[
            { l: 'A.', x: 35, tail: true },
            { l: 'B.', x: 112, tail: true },
            { l: 'C.', x: 189, tail: true },
            { l: 'D.', x: 266, tail: false },
          ].map((k) => (
            <g key={k.l}>
              <text x={k.x - 24} y="22" fontSize="12" fontWeight="bold">{k.l}</text>
              <polygon points={`${k.x},8 ${k.x + 22},30 ${k.x},64 ${k.x - 22},30`} fill="#EFF6FF" stroke="#1E293B" strokeWidth="1.5" />
              <line x1={k.x} y1="8" x2={k.x} y2="64" stroke="#1E293B" strokeWidth="1.2" />
              <line x1={k.x - 22} y1="30" x2={k.x + 22} y2="30" stroke="#1E293B" strokeWidth="1.2" />
              {k.tail && (
                <polygon points={`${k.x},64 ${k.x - 7},78 ${k.x + 7},78`} fill="#FDE047" stroke="#1E293B" strokeWidth="1.2" />
              )}
            </g>
          ))}
        </svg>
      );

    default:
      return null;
  }
};
