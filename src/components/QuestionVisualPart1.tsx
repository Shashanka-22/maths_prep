import React from 'react';
import { VisualKind } from '../types/quiz';

export const renderVisualPart1 = (kind: VisualKind, data?: Record<string, unknown>): React.ReactNode | null => {
  switch (kind) {
    case 'box-equation':
      return (
        <div className="flex items-center justify-center gap-3 py-3 text-2xl sm:text-3xl font-bold font-mono text-slate-800">
          <span className="w-16 h-12 border-2 border-blue-500 bg-blue-50 rounded-xl inline-flex items-center justify-center text-blue-600">
            ?
          </span>
          <span>− 27 = 30</span>
        </div>
      );

    case 'pencils-ruler':
      return (
        <svg viewBox="0 0 360 135" className="w-full max-w-md mx-auto">
          {/* Pencil A: ~0.3 to 4.2 cm */}
          <text x="72" y="18" fontSize="13" fontWeight="bold" fill="#1E3A8A">A</text>
          <rect x="25" y="24" width="110" height="12" rx="2" fill="#FBBF24" stroke="#92400E" strokeWidth="1.5" />
          <polygon points="25,24 12,30 25,36" fill="#FDE68A" stroke="#92400E" strokeWidth="1.2" />
          <polygon points="15,28.5 12,30 15,31.5" fill="#1E293B" />
          {/* Pencil B: 5 to 9 cm */}
          <text x="235" y="18" fontSize="13" fontWeight="bold" fill="#1E3A8A">B</text>
          <rect x="175" y="24" width="115" height="12" rx="2" fill="#38BDF8" stroke="#0369A1" strokeWidth="1.5" />
          <polygon points="290,24 303,30 290,36" fill="#FDE68A" stroke="#0369A1" strokeWidth="1.2" />
          <polygon points="300,28.5 303,30 300,31.5" fill="#1E293B" />
          {/* Pencil C: 0 to 4.7 cm */}
          <text x="8" y="61" fontSize="13" fontWeight="bold" fill="#1E3A8A">C</text>
          <rect x="20" y="50" width="142" height="13" rx="2" fill="#FB7185" stroke="#9F1239" strokeWidth="1.5" />
          <polygon points="162,50 175,56.5 162,63" fill="#FDE68A" stroke="#9F1239" strokeWidth="1.2" />
          <polygon points="172,55 175,56.5 172,58" fill="#1E293B" />
          {/* Pencil D: 6.5 to 10 cm */}
          <text x="342" y="61" fontSize="13" fontWeight="bold" fill="#1E3A8A">D</text>
          <rect x="230" y="50" width="106" height="13" rx="2" fill="#34D399" stroke="#065F46" strokeWidth="1.5" />
          <polygon points="230,50 218,56.5 230,63" fill="#FDE68A" stroke="#065F46" strokeWidth="1.2" />
          <polygon points="221,55 218,56.5 221,58" fill="#1E293B" />
          {/* Ruler */}
          <rect x="20" y="78" width="316" height="36" fill="#F8FAFC" stroke="#334155" strokeWidth="1.8" rx="3" />
          <text x="20" y="127" fontSize="12" fontWeight="bold" fill="#475569">cm</text>
          {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => {
            const x = 20 + n * 31;
            return (
              <g key={n}>
                <line x1={x} y1="78" x2={x} y2="93" stroke="#334155" strokeWidth="1.5" />
                {n > 0 && n < 10 && (
                  <text x={x - 3} y="108" fontSize="11" fontWeight="bold" fill="#1E293B">{n}</text>
                )}
              </g>
            );
          })}
        </svg>
      );

    case 'doll-blocks':
      return (
        <svg viewBox="0 0 220 165" className="w-full max-w-xs mx-auto">
          {/* 4 Blocks M I T A */}
          {['M', 'I', 'T', 'A'].map((letter, idx) => (
            <g key={letter} transform={`translate(35, ${15 + idx * 34})`}>
              <rect x="0" y="0" width="38" height="34" rx="4" fill="#FEF08A" stroke="#CA8A04" strokeWidth="2" />
              <text x="19" y="23" textAnchor="middle" fontSize="16" fontWeight="bold" fill="#854D0E">
                {letter}
              </text>
            </g>
          ))}
          <text x="16" y="102" fontSize="10" fill="#64748B" transform="rotate(-90 16,102)">10 cm each</text>
          {/* Doll reaching 3.5 blocks (middle of top block M) */}
          <line x1="75" y1="32" x2="155" y2="32" stroke="#94A3B8" strokeDasharray="4 3" strokeWidth="1.2" />
          <line x1="75" y1="151" x2="155" y2="151" stroke="#94A3B8" strokeDasharray="4 3" strokeWidth="1.2" />
          {/* Doll silhouette */}
          <circle cx="122" cy="52" r="20" fill="#FDBA74" stroke="#9A3412" strokeWidth="2" />
          <path d="M102 52 C102 32, 142 32, 142 52" fill="#431407" />
          <circle cx="115" cy="52" r="2.2" fill="#1E293B" />
          <circle cx="129" cy="52" r="2.2" fill="#1E293B" />
          <path d="M117 60 Q122 64 127 60" stroke="#9A3412" strokeWidth="1.8" fill="none" />
          <path d="M98 151 L106 74 L138 74 L146 151 Z" fill="#EC4899" stroke="#9D174D" strokeWidth="2" />
          <text x="122" y="118" textAnchor="middle" fontSize="12" fontWeight="bold" fill="#FFFFFF">DOLL</text>
        </svg>
      );

    case 'number-line': {
      const variant = (data?.variant as string) || 'q203';
      if (variant === 'q219') {
        return (
          <svg viewBox="0 0 340 90" className="w-full max-w-md mx-auto">
            <line x1="20" y1="32" x2="320" y2="32" stroke="#1E293B" strokeWidth="2.5" />
            {[32, 36, 40, '?', 48, 52].map((val, i) => {
              const x = 35 + i * 54;
              return (
                <g key={i}>
                  <line x1={x} y1="22" x2={x} y2="42" stroke="#1E293B" strokeWidth="2" />
                  {val === '?' ? (
                    <rect x={x - 16} y="48" width="32" height="28" rx="4" fill="#DBEAFE" stroke="#2563EB" strokeWidth="2" />
                  ) : (
                    <text x={x} y="65" textAnchor="middle" fontSize="15" fontWeight="bold" fill="#1E293B">{val}</text>
                  )}
                </g>
              );
            })}
          </svg>
        );
      }
      if (variant === 'q221') {
        return (
          <svg viewBox="0 0 360 95" className="w-full max-w-md mx-auto">
            <line x1="18" y1="32" x2="342" y2="32" stroke="#1E293B" strokeWidth="2.5" />
            <polygon points="18,32 26,27 26,37" fill="#1E293B" />
            <polygon points="342,32 334,27 334,37" fill="#1E293B" />
            {[55, 60, 65, '?', 75, 80, 85].map((val, i) => {
              const x = 42 + i * 46;
              return (
                <g key={i}>
                  <line x1={x} y1="22" x2={x} y2="42" stroke="#1E293B" strokeWidth="2" />
                  {val === '?' ? (
                    <g>
                      <rect x={x - 14} y="48" width="28" height="28" rx="4" fill="#FEF3C7" stroke="#D97706" strokeWidth="2" />
                      <text x={x} y="67" textAnchor="middle" fontSize="16" fontWeight="bold" fill="#B45309">?</text>
                    </g>
                  ) : (i === 0 || i === 2 || i === 4 || i === 6) ? (
                    <text x={x} y="66" textAnchor="middle" fontSize="14" fontWeight="bold" fill="#1E293B">{val}</text>
                  ) : null}
                </g>
              );
            })}
          </svg>
        );
      }
      // q203: 60 to 76 by 2s
      return (
        <svg viewBox="0 0 360 95" className="w-full max-w-md mx-auto">
          <line x1="15" y1="54" x2="345" y2="54" stroke="#1E293B" strokeWidth="2.5" />
          <polygon points="15,54 23,49 23,59" fill="#1E293B" />
          <polygon points="345,54 337,49 337,59" fill="#1E293B" />
          {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((step) => {
            const x = 36 + step * 36;
            const isMajor = step === 0 || step === 4 || step === 8;
            const num = 60 + step * 2;
            const label = step === 1 ? 'A' : step === 3 ? 'B' : step === 5 ? 'C' : step === 6 ? 'D' : null;
            return (
              <g key={step}>
                <line x1={x} y1={isMajor ? 44 : 48} x2={x} y2={isMajor ? 64 : 60} stroke="#1E293B" strokeWidth={isMajor ? 2.5 : 1.5} />
                {isMajor && <text x={x} y="80" textAnchor="middle" fontSize="14" fontWeight="bold" fill="#1E293B">{num}</text>}
                {label && (
                  <g>
                    <text x={x} y="20" textAnchor="middle" fontSize="14" fontWeight="bold" fill="#2563EB">{label}</text>
                    <line x1={x} y1="25" x2={x} y2="41" stroke="#2563EB" strokeWidth="2" />
                    <polygon points={`${x},43 ${x - 4},36 ${x + 4},36`} fill="#2563EB" />
                  </g>
                )}
              </g>
            );
          })}
        </svg>
      );
    }

    case 'straight-lines-box':
      return (
        <svg viewBox="0 0 240 120" className="w-full max-w-xs mx-auto">
          <rect x="15" y="12" width="210" height="96" rx="4" fill="#FFFFFF" stroke="#334155" strokeWidth="2" />
          <line x1="40" y1="68" x2="90" y2="34" stroke="#1E293B" strokeWidth="3" strokeLinecap="round" />
          <line x1="108" y1="54" x2="150" y2="54" stroke="#1E293B" strokeWidth="3" strokeLinecap="round" />
          <line x1="192" y1="22" x2="192" y2="92" stroke="#1E293B" strokeWidth="3" strokeLinecap="round" />
          <path d="M55 92 Q65 82 75 92 T95 92 T115 92 T135 92 T155 92 T170 92" stroke="#1E293B" strokeWidth="3" fill="none" strokeLinecap="round" />
        </svg>
      );

    case 'diary-jan':
      return (
        <svg viewBox="0 0 260 140" className="w-full max-w-xs mx-auto">
          <rect x="14" y="14" width="232" height="114" rx="8" fill="#1E293B" />
          <rect x="22" y="20" width="106" height="100" rx="4" fill="#FFFFFF" />
          <rect x="132" y="20" width="106" height="100" rx="4" fill="#FFFFFF" />
          <text x="75" y="42" textAnchor="middle" fontSize="13" fontWeight="bold" fill="#0F172A">28 January</text>
          <line x1="36" y1="58" x2="114" y2="58" stroke="#CBD5E1" strokeWidth="1.5" />
          <line x1="36" y1="74" x2="114" y2="74" stroke="#CBD5E1" strokeWidth="1.5" />
          <text x="75" y="104" textAnchor="middle" fontSize="13" fontWeight="bold" fill="#2563EB">Saturday</text>
          <text x="185" y="42" textAnchor="middle" fontSize="13" fontWeight="bold" fill="#0F172A">29 January</text>
          <line x1="146" y1="58" x2="224" y2="58" stroke="#CBD5E1" strokeWidth="1.5" />
          <line x1="146" y1="74" x2="224" y2="74" stroke="#CBD5E1" strokeWidth="1.5" />
          <text x="185" y="104" textAnchor="middle" fontSize="13" fontWeight="bold" fill="#E11D48">Sunday</text>
        </svg>
      );

    case 'park-run':
      return (
        <svg viewBox="0 0 300 155" className="w-full max-w-sm mx-auto">
          <text x="200" y="18" fontSize="11" fontWeight="bold" fill="#0F172A">Manju starts and ends here</text>
          <line x1="190" y1="22" x2="152" y2="22" stroke="#1E293B" strokeWidth="2" />
          <polygon points="150,22 158,18 158,26" fill="#1E293B" />
          <rect x="42" y="34" width="160" height="106" fill="#F0FDF4" stroke="#16A34A" strokeWidth="2.5" />
          <text x="122" y="92" textAnchor="middle" fontSize="16" fontWeight="bold" fill="#15803D">PARK</text>
          <circle cx="42" cy="34" r="5" fill="#1E293B" />
          <text x="24" y="38" fontSize="14" fontWeight="bold" fill="#2563EB">A</text>
          <circle cx="42" cy="87" r="5" fill="#1E293B" />
          <text x="24" y="91" fontSize="14" fontWeight="bold" fill="#2563EB">B</text>
          <circle cx="42" cy="140" r="5" fill="#1E293B" />
          <text x="24" y="144" fontSize="14" fontWeight="bold" fill="#2563EB">C</text>
          <circle cx="202" cy="140" r="5" fill="#1E293B" />
          <text x="212" y="144" fontSize="14" fontWeight="bold" fill="#2563EB">D</text>
          <circle cx="202" cy="34" r="6" fill="#EF4444" />
        </svg>
      );

    case 'calendar-jan-2005':
      return (
        <div className="max-w-xs mx-auto bg-white border-2 border-slate-300 rounded-xl overflow-hidden text-xs sm:text-sm">
          <div className="bg-blue-600 text-white font-bold px-3 py-1.5 flex justify-between">
            <span>January</span>
            <span>2005</span>
          </div>
          <div className="grid grid-cols-7 text-center font-bold bg-slate-100 py-1 border-b border-slate-200">
            <span>S</span><span>M</span><span>T</span><span>W</span><span>T</span><span>F</span><span>S</span>
          </div>
          <div className="grid grid-cols-7 text-center py-1.5 gap-y-1 font-mono tabular-nums">
            <span /><span /><span /><span /><span /><span /><span>1</span>
            <span>2</span><span className="font-bold text-blue-600">3</span><span>4</span><span>5</span><span>6</span><span className="font-bold text-emerald-600">7</span><span>8</span>
            <span>9</span><span className="font-bold text-blue-600">10</span><span>11</span><span>12</span><span>13</span><span className="font-bold text-emerald-600">14</span><span>15</span>
            <span>16</span><span className="font-bold text-blue-600">17</span><span>18</span><span>19</span><span>20</span><span className="font-bold text-emerald-600">21</span><span>22</span>
            <span>23</span><span className="font-bold text-blue-600">24</span><span>25</span><span>26</span><span>27</span><span className="font-bold text-emerald-600">28</span><span>29</span>
            <span>30</span><span className="font-bold text-blue-600">31</span>
          </div>
        </div>
      );

    case 'chunmun-park-fee':
      return (
        <div className="max-w-xs mx-auto bg-emerald-50 border-2 border-emerald-700 rounded-xl p-4 text-center shadow-sm">
          <div className="font-display font-bold text-lg text-emerald-900 tracking-wide mb-2">
            CHUNMUN PARK
          </div>
          <div className="bg-white border-2 border-slate-800 rounded-lg p-3 text-left text-sm space-y-1">
            <div className="font-bold text-slate-900 border-b border-slate-200 pb-1">ENTRY FEE</div>
            <div className="font-semibold text-slate-800">Adult - Rs. 2</div>
            <div className="font-semibold text-slate-800">Child - 50 paise</div>
          </div>
        </div>
      );

    case 'balloons-boys':
      return (
        <svg viewBox="0 0 340 135" className="w-full max-w-md mx-auto">
          {[
            { x: 42, count: 3 },
            { x: 122, count: 1 },
            { x: 202, count: 2 },
            { x: 282, count: 4 },
          ].map((boy, idx) => (
            <g key={idx}>
              {/* Balloons */}
              {Array.from({ length: boy.count }).map((_, b) => {
                const bx = boy.x + 12 + (b % 2) * 14;
                const by = 22 + Math.floor(b / 2) * 14;
                return (
                  <g key={b}>
                    <line x1={boy.x + 16} y1="78" x2={bx} y2={by + 7} stroke="#64748B" strokeWidth="1.2" />
                    <ellipse cx={bx} cy={by} rx="7" ry="9" fill={['#38BDF8', '#F472B6', '#FACC15', '#34D399'][b % 4]} stroke="#1E293B" strokeWidth="1" />
                  </g>
                );
              })}
              {/* Boy stick figure */}
              <circle cx={boy.x} cy="62" r="10" fill="#FDE68A" stroke="#1E293B" strokeWidth="1.5" />
              <circle cx={boy.x - 3} cy="60" r="1.2" fill="#1E293B" />
              <circle cx={boy.x + 3} cy="60" r="1.2" fill="#1E293B" />
              <path d={`M${boy.x - 3} 65 Q${boy.x} 68 ${boy.x + 3} 65`} stroke="#1E293B" strokeWidth="1.2" fill="none" />
              <rect x={boy.x - 7} y="73" width="14" height="26" rx="4" fill="#60A5FA" stroke="#1E293B" strokeWidth="1.3" />
              <line x1={boy.x + 7} y1="78" x2={boy.x + 16} y2="78" stroke="#1E293B" strokeWidth="2" />
              <line x1={boy.x - 4} y1="99" x2={boy.x - 4} y2="118" stroke="#1E293B" strokeWidth="2" />
              <line x1={boy.x + 4} y1="99" x2={boy.x + 4} y2="118" stroke="#1E293B" strokeWidth="2" />
              <text x={boy.x} y="130" textAnchor="middle" fontSize="10" fontWeight="bold" fill="#475569">
                {boy.count} balloon{boy.count > 1 ? 's' : ''}
              </text>
            </g>
          ))}
        </svg>
      );

    case 'class-table':
      return (
        <div className="max-w-sm mx-auto overflow-hidden rounded-xl border border-slate-300 bg-white text-sm">
          <table className="w-full text-center">
            <thead className="bg-blue-50 text-blue-900 font-bold">
              <tr>
                <th className="py-2 px-3 border-b border-slate-200">Class</th>
                <th className="py-2 px-3 border-b border-slate-200">Number of boys</th>
                <th className="py-2 px-3 border-b border-slate-200">Number of girls</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 font-mono tabular-nums">
              <tr><td className="py-1.5 font-bold">3-A</td><td>24</td><td>21</td></tr>
              <tr><td className="py-1.5 font-bold">3-B</td><td>22</td><td>22</td></tr>
              <tr><td className="py-1.5 font-bold">3-C</td><td>24</td><td>23</td></tr>
              <tr><td className="py-1.5 font-bold">3-D</td><td>20</td><td>21</td></tr>
            </tbody>
          </table>
        </div>
      );

    case 'calendar-nov-2004':
      return (
        <div className="max-w-xs mx-auto bg-white border-2 border-slate-300 rounded-xl overflow-hidden text-xs sm:text-sm">
          <div className="bg-slate-800 text-white font-bold px-3 py-1.5 flex justify-between">
            <span>???? Month</span>
            <span>2004</span>
          </div>
          <div className="grid grid-cols-7 text-center font-bold bg-slate-100 py-1 border-b border-slate-200">
            <span>Mon</span><span>Tue</span><span>Wed</span><span>Thu</span><span>Fri</span><span>Sat</span><span>Sun</span>
          </div>
          <div className="grid grid-cols-7 text-center py-1.5 gap-y-1 font-mono tabular-nums">
            <span /><span /><span>1</span><span>2</span><span>3</span><span>4</span><span>5</span>
            <span>6</span><span>7</span><span>8</span><span>9</span><span>10</span><span>11</span><span>12</span>
            <span>13</span><span>14</span><span>15</span><span>16</span><span>17</span><span>18</span><span>19</span>
            <span>20</span><span>21</span><span>22</span><span>23</span><span>24</span><span>25</span><span>26</span>
            <span>27</span><span>28</span><span>29</span><span className="font-bold text-blue-600">30</span>
          </div>
        </div>
      );

    case 'balance-scale':
      return (
        <svg viewBox="0 0 220 130" className="w-full max-w-xs mx-auto">
          <line x1="110" y1="15" x2="110" y2="40" stroke="#334155" strokeWidth="4" />
          <line x1="40" y1="40" x2="180" y2="40" stroke="#1E293B" strokeWidth="4" strokeLinecap="round" />
          <line x1="40" y1="40" x2="22" y2="95" stroke="#64748B" strokeWidth="1.5" />
          <line x1="40" y1="40" x2="58" y2="95" stroke="#64748B" strokeWidth="1.5" />
          <path d="M18 95 Q40 115 62 95 Z" fill="#94A3B8" stroke="#334155" strokeWidth="1.5" />
          <line x1="180" y1="40" x2="162" y2="95" stroke="#64748B" strokeWidth="1.5" />
          <line x1="180" y1="40" x2="198" y2="95" stroke="#64748B" strokeWidth="1.5" />
          <path d="M158 95 Q180 115 202 95 Z" fill="#94A3B8" stroke="#334155" strokeWidth="1.5" />
        </svg>
      );

    case 'dot-groups':
      return (
        <svg viewBox="0 0 260 95" className="w-full max-w-xs mx-auto">
          {[45, 130, 215].map((cx, i) => (
            <g key={i}>
              <ellipse cx={cx} cy="48" rx="26" ry="38" fill="#EFF6FF" stroke="#3B82F6" strokeWidth="2.5" />
              {[25, 40, 56, 71].map((cy, j) => (
                <circle key={j} cx={cx} cy={cy} r="5.5" fill="#1E293B" />
              ))}
            </g>
          ))}
        </svg>
      );

    case 'block-flats':
      return (
        <svg viewBox="0 0 140 160" className="w-full max-w-[140px] mx-auto">
          <rect x="35" y="15" width="70" height="135" rx="4" fill="#1E293B" />
          {[0, 1, 2, 3, 4, 5].map((f) => (
            <rect key={f} x="45" y={25 + f * 20} width="50" height="11" rx="2" fill="#FEF08A" />
          ))}
        </svg>
      );

    case 'crayon-boxes':
      return (
        <div className="flex flex-wrap items-center justify-center gap-2 py-2">
          {[1, 2, 3, 4, 5].map((b) => (
            <div key={b} className="w-16 h-16 bg-amber-100 border-2 border-amber-500 rounded-lg flex flex-col items-center justify-center shadow-sm">
              <span className="font-bold text-lg text-amber-900 leading-none">6</span>
              <span className="text-[11px] text-amber-800 font-semibold">Crayons</span>
            </div>
          ))}
        </div>
      );

    case 'sweet-boxes':
      return (
        <div className="flex flex-wrap items-center justify-center gap-3 py-2">
          {[1, 2, 3].map((b) => (
            <div key={b} className="px-4 py-3 bg-pink-100 border-2 border-pink-400 rounded-full text-center shadow-sm">
              <div className="text-xs font-bold text-pink-900">🍬 10 Jelly Sweets</div>
            </div>
          ))}
        </div>
      );

    case 'start-finish-boxes':
      return (
        <div className="flex flex-wrap items-center justify-center gap-1.5 py-2 text-sm font-bold">
          <span className="px-2 py-1 text-slate-700">START →</span>
          {[
            { val: 20, shaded: false },
            { val: 5, shaded: true },
            { val: 10, shaded: true },
            { val: 5, shaded: false },
            { val: 15, shaded: false },
            { val: 5, shaded: true },
          ].map((box, i) => (
            <div
              key={i}
              className={`w-11 h-11 rounded-lg border-2 border-slate-700 flex items-center justify-center font-mono ${
                box.shaded ? 'bg-slate-300 text-slate-900' : 'bg-white text-blue-700'
              }`}
            >
              {box.val}
            </div>
          ))}
          <span className="px-2 py-1 text-slate-700">→ FINISH</span>
        </div>
      );

    case 'balloons-subtraction':
      return (
        <svg viewBox="0 0 330 115" className="w-full max-w-md mx-auto">
          {/* Panel 1: 7 balloons held */}
          <rect x="8" y="8" width="90" height="98" rx="6" fill="#F8FAFC" stroke="#64748B" strokeWidth="1.5" />
          {[0, 1, 2, 3, 4, 5, 6].map((i) => (
            <ellipse key={i} cx={32 + (i % 4) * 14} cy={24 + Math.floor(i / 4) * 14} rx="5" ry="7" fill="#FB7185" stroke="#1E293B" strokeWidth="1" />
          ))}
          <text x="53" y="96" textAnchor="middle" fontSize="11" fontWeight="bold" fill="#1E293B">7 balloons</text>
          <text x="108" y="60" fontSize="16" fontWeight="bold" fill="#2563EB">→</text>
          {/* Panel 2: 2 fly away, 5 held */}
          <rect x="120" y="8" width="90" height="98" rx="6" fill="#F8FAFC" stroke="#64748B" strokeWidth="1.5" />
          <ellipse cx="145" cy="20" rx="5" ry="7" fill="#94A3B8" stroke="#1E293B" strokeWidth="1" />
          <ellipse cx="185" cy="20" rx="5" ry="7" fill="#94A3B8" stroke="#1E293B" strokeWidth="1" />
          {[0, 1, 2, 3, 4].map((i) => (
            <ellipse key={i} cx={142 + i * 11} cy={52} rx="5" ry="7" fill="#FB7185" stroke="#1E293B" strokeWidth="1" />
          ))}
          <text x="165" y="96" textAnchor="middle" fontSize="11" fontWeight="bold" fill="#E11D48">2 flew away</text>
          <text x="220" y="60" fontSize="16" fontWeight="bold" fill="#2563EB">→</text>
          {/* Panel 3: 5 left */}
          <rect x="232" y="8" width="90" height="98" rx="6" fill="#F8FAFC" stroke="#64748B" strokeWidth="1.5" />
          {[0, 1, 2, 3, 4].map((i) => (
            <ellipse key={i} cx={254 + i * 11} cy={42} rx="5" ry="7" fill="#34D399" stroke="#1E293B" strokeWidth="1" />
          ))}
          <text x="277" y="96" textAnchor="middle" fontSize="11" fontWeight="bold" fill="#059669">5 left</text>
        </svg>
      );

    case 'abacus-31':
      return (
        <svg viewBox="0 0 200 135" className="w-full max-w-[200px] mx-auto">
          <line x1="25" y1="100" x2="175" y2="100" stroke="#1E293B" strokeWidth="3" />
          <line x1="65" y1="20" x2="65" y2="100" stroke="#475569" strokeWidth="3" />
          <line x1="135" y1="20" x2="135" y2="100" stroke="#475569" strokeWidth="3" />
          {[88, 70, 52].map((cy, i) => (
            <circle key={i} cx="65" cy={cy} r="8" fill="#2563EB" />
          ))}
          <circle cx="135" cy="88" r="8" fill="#F59E0B" />
          <rect x="38" y="106" width="54" height="22" rx="4" fill="#EFF6FF" stroke="#2563EB" strokeWidth="1.5" />
          <text x="65" y="121" textAnchor="middle" fontSize="11" fontWeight="bold" fill="#1E3A8A">TENS</text>
          <rect x="108" y="106" width="54" height="22" rx="4" fill="#FEF3C7" stroke="#D97706" strokeWidth="1.5" />
          <text x="135" y="121" textAnchor="middle" fontSize="11" fontWeight="bold" fill="#92400E">ONES</text>
        </svg>
      );

    case 'unit-test-card':
      return (
        <div className="max-w-sm mx-auto bg-white border-2 border-slate-800 rounded-xl p-4 text-center shadow-sm">
          <div className="font-bold text-slate-900 text-base">UNIT TEST 3 · CLASS 4</div>
          <div className="flex justify-between text-sm font-bold text-slate-800 mt-2 border-b border-slate-200 pb-2">
            <span>Total Marks : 25</span>
            <span>Time : 45 minutes</span>
          </div>
          <div className="text-xs text-slate-600 mt-2">
            This paper contains 15 questions. Attempt all questions
          </div>
        </div>
      );

    case 'race-boys':
      return (
        <svg viewBox="0 0 360 85" className="w-full max-w-md mx-auto">
          <line x1="334" y1="10" x2="334" y2="75" stroke="#EF4444" strokeWidth="3" strokeDasharray="4 3" />
          <text x="344" y="45" fontSize="10" fontWeight="bold" fill="#EF4444" transform="rotate(90 344,45)">FINISH</text>
          {[
            { name: 'RAJU', x: 32 },
            { name: 'AJAY', x: 86 },
            { name: 'JOY', x: 136 },
            { name: 'SAM', x: 196 },
            { name: 'VEERU', x: 256 },
            { name: 'ALI', x: 306 },
          ].map((b) => (
            <g key={b.name}>
              <circle cx={b.x} cy="24" r="7" fill="#3B82F6" />
              <line x1={b.x} y1="31" x2={b.x} y2="48" stroke="#1E293B" strokeWidth="2.5" />
              <line x1={b.x - 8} y1="38" x2={b.x + 8} y2="35" stroke="#1E293B" strokeWidth="2" />
              <line x1={b.x} y1="48" x2={b.x - 7} y2="60" stroke="#1E293B" strokeWidth="2" />
              <line x1={b.x} y1="48" x2={b.x + 7} y2="60" stroke="#1E293B" strokeWidth="2" />
              <text x={b.x} y="75" textAnchor="middle" fontSize="10" fontWeight="bold" fill="#1E293B">{b.name}</text>
            </g>
          ))}
        </svg>
      );

    case 'picture-grid-4x4': {
      const cells = [
        ['✏️ Pencil', '📖 Book', '🍦 Ice cream', '🥛 Glass'],
        ['🦋 Butterfly', '🖊️ Pen', '🏛️ House', '🌙 Moon'],
        ['☀️ Sun', '🌸 Flower', '🍬 Candy', '🚗 Car'],
        ['🪑 Chair', '🍃 Leaf', '⭐ Star', '☕ Cup'],
      ];
      return (
        <div className="max-w-xs mx-auto grid grid-cols-4 border-2 border-slate-400 rounded-lg overflow-hidden bg-white text-[11px] sm:text-xs font-semibold">
          {cells.flat().map((item, idx) => (
            <div
              key={idx}
              className="border border-slate-200 p-1.5 sm:p-2 text-center flex flex-col items-center justify-center min-h-[48px]"
            >
              <span>{item.split(' ')[0]}</span>
              <span className="text-[10px] text-slate-600 leading-tight">{item.split(' ').slice(1).join(' ')}</span>
            </div>
          ))}
        </div>
      );
    }

    case 'kite-price':
      return (
        <svg viewBox="0 0 180 120" className="w-full max-w-[180px] mx-auto">
          <polygon points="65,12 100,45 65,88 30,45" fill="#FDE047" stroke="#1E293B" strokeWidth="2" />
          <line x1="65" y1="12" x2="65" y2="88" stroke="#1E293B" strokeWidth="1.5" />
          <line x1="30" y1="45" x2="100" y2="45" stroke="#1E293B" strokeWidth="1.5" />
          <polygon points="65,88 55,105 75,105" fill="#FB7185" stroke="#1E293B" strokeWidth="1.5" />
          <rect x="108" y="72" width="60" height="26" rx="4" fill="#EFF6FF" stroke="#2563EB" strokeWidth="1.5" />
          <text x="138" y="89" textAnchor="middle" fontSize="13" fontWeight="bold" fill="#1E3A8A">Rs. 3/-</text>
        </svg>
      );

    case 'squares-2x2':
      return (
        <svg viewBox="0 0 120 120" className="w-full max-w-[120px] mx-auto">
          <rect x="15" y="15" width="90" height="90" fill="#EFF6FF" stroke="#1E293B" strokeWidth="2.5" />
          <line x1="60" y1="15" x2="60" y2="105" stroke="#1E293B" strokeWidth="2" />
          <line x1="15" y1="60" x2="105" y2="60" stroke="#1E293B" strokeWidth="2" />
        </svg>
      );

    case 'stars-equation':
      return (
        <div className="space-y-2 text-center font-bold text-lg text-slate-800 py-2">
          <div>⭐⭐⭐⭐⭐ = 25</div>
          <div>⭐⭐⭐⭐⭐⭐⭐⭐ = ?</div>
        </div>
      );

    case 'circles-in-box':
      return (
        <svg viewBox="0 0 220 140" className="w-full max-w-xs mx-auto">
          <rect x="10" y="8" width="200" height="124" rx="4" fill="#FFFFFF" stroke="#1E293B" strokeWidth="2" />
          {/* 6 circles */}
          <circle cx="42" cy="34" r="16" fill="#DBEAFE" stroke="#1E293B" strokeWidth="1.5" />
          <circle cx="42" cy="72" r="16" fill="#DBEAFE" stroke="#1E293B" strokeWidth="1.5" />
          <circle cx="105" cy="34" r="16" fill="#DBEAFE" stroke="#1E293B" strokeWidth="1.5" />
          <circle cx="105" cy="72" r="16" fill="#DBEAFE" stroke="#1E293B" strokeWidth="1.5" />
          <circle cx="105" cy="110" r="16" fill="#DBEAFE" stroke="#1E293B" strokeWidth="1.5" />
          <circle cx="172" cy="110" r="16" fill="#DBEAFE" stroke="#1E293B" strokeWidth="1.5" />
          {/* 1 triangle */}
          <polygon points="172,16 154,48 190,48" fill="#FEF3C7" stroke="#1E293B" strokeWidth="1.5" />
          {/* 2 rectangles */}
          <rect x="150" y="58" width="44" height="24" fill="#FCE7F3" stroke="#1E293B" strokeWidth="1.5" />
          <rect x="20" y="96" width="46" height="26" fill="#FCE7F3" stroke="#1E293B" strokeWidth="1.5" />
        </svg>
      );

    case 'underlined-9587':
      return (
        <div className="text-center py-2 font-mono text-3xl font-bold tracking-widest text-slate-900">
          <span className="underline decoration-4 decoration-blue-600 underline-offset-4 text-blue-700">9</span>587
        </div>
      );

    default:
      return null;
  }
};
