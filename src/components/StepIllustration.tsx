import { useState } from 'react';
import { Guitar } from 'lucide-react';
import type { StepVisualType } from '../data/curriculum';
import { guitarAudio } from '../utils/audioEngine';

interface StepIllustrationProps {
  visualType: StepVisualType;
  imageSrc?: string;
  imageAlt: string;
  imageCaption?: string;
  compact?: boolean;
}

interface AnatomyPart {
  id: string;
  name: string;
  short: string;
  description: string;
  cx: number;
  cy: number;
}

const ANATOMY_PARTS: AnatomyPart[] = [
  {
    id: 'headstock',
    name: 'Голова грифа и колки',
    short: '1. Колки',
    description:
      'Шесть колков регулируют натяжение струн. Плавный поворот повышает или понижает высоту ноты при настройке.',
    cx: 88,
    cy: 112,
  },
  {
    id: 'nut',
    name: 'Нулевой порожек',
    short: '2. Порожек',
    description:
      'Фиксирует расстояние между струнами в начале грифа и задаёт звучание открытых струн (лад 0).',
    cx: 168,
    cy: 132,
  },
  {
    id: 'fretboard',
    name: 'Гриф и металлические лады',
    short: '3. Гриф и лады',
    description:
      'Каждый лад повышает звук струны ровно на один полутон. Прижимайте струну вплотную к правому порожку лада.',
    cx: 315,
    cy: 132,
  },
  {
    id: 'pickups',
    name: 'Звукосниматели',
    short: '4. Звукосниматели',
    description:
      'Магнитные катушки считывают колебания металлических струн и передают сигнал на усилитель.',
    cx: 486,
    cy: 132,
  },
  {
    id: 'bridge',
    name: 'Бридж и сёдла',
    short: '5. Бридж',
    description:
      'Точка крепления струн на корпусе. Именно на сёдла бриджа ложится ребро ладони при игре Palm Muting.',
    cx: 560,
    cy: 132,
  },
  {
    id: 'knobs',
    name: 'Ручки Volume / Tone и переключатель',
    short: '6. Регуляторы',
    description:
      'Volume управляет громкостью сигнала, Tone регулирует яркость высоких частот, а переключатель выбирает звукосниматель.',
    cx: 528,
    cy: 196,
  },
];

export function StepIllustration({
  visualType,
  imageSrc,
  imageAlt,
  imageCaption,
  compact = false,
}: StepIllustrationProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const [selectedPartId, setSelectedPartId] = useState<string>('pickups');

  if (visualType === 'photo' && imageSrc && !imgFailed) {
    return (
      <figure className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className={compact ? 'aspect-[4/3] w-full overflow-hidden bg-slate-100' : 'aspect-[16/10] w-full overflow-hidden bg-slate-100'}>
          <img
            src={imageSrc}
            alt={imageAlt}
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className="w-full h-full object-cover"
          />
        </div>
        {imageCaption && !compact && (
          <figcaption className="px-4 py-3 text-xs sm:text-sm text-slate-600 border-t border-slate-100 bg-slate-50/70">
            {imageCaption}
          </figcaption>
        )}
      </figure>
    );
  }

  if (visualType === 'anatomy-diagram') {
    const activePart = ANATOMY_PARTS.find((p) => p.id === selectedPartId) ?? ANATOMY_PARTS[0];
    return (
      <figure className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className="p-4 sm:p-5 bg-[#F8FAFC]">
          <svg
            viewBox="0 0 680 270"
            role="img"
            aria-label={imageAlt}
            className="w-full h-auto select-none"
          >
            {/* Subtle studio blueprint grid */}
            <defs>
              <pattern id="anatomyGrid" width="24" height="24" patternUnits="userSpaceOnUse">
                <path d="M 24 0 L 0 0 0 24" fill="none" stroke="#E2E8F0" strokeWidth="0.7" />
              </pattern>
            </defs>
            <rect width="680" height="270" rx="8" fill="url(#anatomyGrid)" />

            {/* Electric guitar body (Strat-inspired silhouette) */}
            <path
              d="M 410 92 C 428 60, 470 50, 502 68 C 520 78, 540 62, 578 66 C 626 70, 646 105, 644 142 C 642 186, 608 228, 548 226 C 495 224, 466 204, 434 206 C 402 208, 386 184, 396 158 C 402 142, 398 112, 410 92 Z"
              fill="#1E3A8A"
              stroke="#0F172A"
              strokeWidth="2"
            />
            {/* White pickguard */}
            <path
              d="M 432 104 C 454 90, 490 92, 514 102 C 528 108, 558 118, 566 154 C 572 184, 556 212, 520 212 C 482 212, 456 186, 424 182 C 414 166, 418 122, 432 104 Z"
              fill="#F8FAFC"
              stroke="#CBD5E1"
              strokeWidth="1.5"
            />

            {/* Maple Neck & Fretboard */}
            <rect x="166" y="114" width="276" height="36" rx="2" fill="#D97706" fillOpacity="0.22" stroke="#78350F" strokeWidth="1.5" />
            <rect x="166" y="116" width="274" height="32" fill="#78350F" fillOpacity="0.82" />

            {/* Headstock */}
            <path
              d="M 166 114 L 122 100 C 86 90, 48 96, 40 120 C 34 138, 52 152, 86 150 L 166 150 Z"
              fill="#FDE68A"
              stroke="#92400E"
              strokeWidth="1.8"
            />
            {/* 6 Tuning pegs */}
            {[62, 78, 94, 110, 126, 142].map((px, i) => (
              <g key={px}>
                <line x1={px} y1={94 - i * 0.4} x2={px} y2={106} stroke="#475569" strokeWidth="2.5" />
                <ellipse cx={px} cy={88} rx="5.5" ry="4" fill="#CBD5E1" stroke="#475569" strokeWidth="1.2" />
                <circle cx={px} cy={113} r="3.5" fill="#94A3B8" stroke="#334155" strokeWidth="1" />
              </g>
            ))}

            {/* Nut */}
            <rect x="165" y="115" width="5" height="34" fill="#FEF3C7" stroke="#92400E" strokeWidth="1" />

            {/* Frets */}
            {[190, 214, 236, 258, 278, 298, 316, 334, 350, 366, 381, 396, 410, 424].map((fx, idx) => (
              <g key={fx}>
                <line x1={fx} y1={116} x2={fx} y2={148} stroke="#E2E8F0" strokeWidth="1.4" />
                {[2, 4, 6, 8].includes(idx) && (
                  <circle cx={fx - 10} cy={132} r="2.5" fill="#F8FAFC" opacity="0.85" />
                )}
              </g>
            ))}

            {/* 3 Single-Coil Pickups */}
            {[456, 486, 516].map((px, i) => (
              <rect
                key={px}
                x={px}
                y={109}
                width="14"
                height="46"
                rx="6"
                transform={i === 2 ? `rotate(-7 ${px + 7} 132)` : undefined}
                fill="#FFFFFF"
                stroke="#64748B"
                strokeWidth="1.5"
              />
            ))}

            {/* Bridge */}
            <rect x="548" y="108" width="24" height="48" rx="3" fill="#CBD5E1" stroke="#475569" strokeWidth="1.5" />
            {[114, 121, 128, 135, 142, 149].map((sy) => (
              <rect key={sy} x="552" y={sy - 2} width="12" height="4" rx="1" fill="#64748B" />
            ))}

            {/* 6 Strings */}
            {[119, 124, 129, 134, 139, 144].map((sy, idx) => (
              <line
                key={sy}
                x1="145"
                y1={sy}
                x2="558"
                y2={sy}
                stroke="#E2E8F0"
                strokeWidth={1.8 - idx * 0.18}
              />
            ))}

            {/* Controls & Switch */}
            <line x1="486" y1="176" x2="508" y2="188" stroke="#334155" strokeWidth="3" strokeLinecap="round" />
            <circle cx="520" cy="186" r="8" fill="#FFFFFF" stroke="#475569" strokeWidth="1.5" />
            <circle cx="542" cy="198" r="8" fill="#FFFFFF" stroke="#475569" strokeWidth="1.5" />
            <circle cx="564" cy="184" r="7" fill="#E2E8F0" stroke="#475569" strokeWidth="1.2" />

            {/* Interactive Hotspots */}
            {ANATOMY_PARTS.map((part, idx) => {
              const isSelected = part.id === selectedPartId;
              return (
                <g
                  key={part.id}
                  onClick={() => setSelectedPartId(part.id)}
                  className="cursor-pointer"
                  role="button"
                  tabIndex={0}
                  aria-label={`Узел электрогитары: ${part.name}`}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setSelectedPartId(part.id);
                    }
                  }}
                >
                  <circle
                    cx={part.cx}
                    cy={part.cy}
                    r={isSelected ? 17 : 13}
                    fill={isSelected ? '#1D4ED8' : '#FFFFFF'}
                    stroke={isSelected ? '#1E3A8A' : '#1D4ED8'}
                    strokeWidth="2.2"
                  />
                  <text
                    x={part.cx}
                    y={part.cy + 4.5}
                    textAnchor="middle"
                    fill={isSelected ? '#FFFFFF' : '#1D4ED8'}
                    fontSize="12"
                    fontWeight="700"
                    fontFamily="IBM Plex Mono, monospace"
                  >
                    {idx + 1}
                  </text>
                </g>
              );
            })}
          </svg>

          {/* Interactive hotspot selector bar + active detail */}
          <div className="mt-4 flex flex-wrap gap-1.5">
            {ANATOMY_PARTS.map((part) => {
              const active = part.id === selectedPartId;
              return (
                <button
                  key={part.id}
                  type="button"
                  onClick={() => setSelectedPartId(part.id)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                    active
                      ? 'bg-[#1D4ED8] text-white'
                      : 'bg-white border border-slate-200 text-slate-700 hover:border-slate-300 hover:bg-slate-50'
                  }`}
                >
                  {part.short}
                </button>
              );
            })}
          </div>
          <div className="mt-3 p-3.5 rounded-lg bg-white border border-slate-200">
            <p className="text-sm font-semibold text-slate-900">{activePart.name}</p>
            <p className="mt-1 text-sm text-slate-600 leading-relaxed">{activePart.description}</p>
          </div>
        </div>
        {imageCaption && !compact && (
          <figcaption className="px-4 py-3 text-xs sm:text-sm text-slate-600 border-t border-slate-100 bg-slate-50/70">
            {imageCaption}
          </figcaption>
        )}
      </figure>
    );
  }

  if (visualType === 'spider-diagram') {
    const spiderNotes = [
      { fret: 5, finger: '1', label: 'Указательный', x: 145 },
      { fret: 6, finger: '2', label: 'Средний', x: 265 },
      { fret: 7, finger: '3', label: 'Безымянный', x: 385 },
      { fret: 8, finger: '4', label: 'Мизинец', x: 505 },
    ];
    return (
      <figure
        className={
          compact
            ? 'w-full overflow-hidden'
            : 'overflow-hidden rounded-xl border border-slate-200 bg-white'
        }
      >
        <div className={compact ? 'p-2 bg-[#F8FAFC]' : 'p-5 bg-[#F8FAFC]'}>
          <svg viewBox="0 0 640 240" role="img" aria-label={imageAlt} className="w-full h-auto">
            <rect width="640" height="240" rx="8" fill="#F8FAFC" />
            {/* Rosewood fretboard */}
            <rect x="40" y="38" width="560" height="148" rx="6" fill="#292524" />
            {/* Fret wires */}
            {[80, 200, 320, 440, 560].map((fx, i) => (
              <g key={fx}>
                <line x1={fx} y1="38" x2={fx} y2="186" stroke="#CBD5E1" strokeWidth="3" />
                {i < 4 && (
                  <text
                    x={fx + 60}
                    y="208"
                    textAnchor="middle"
                    fill="#475569"
                    fontSize="13"
                    fontWeight="600"
                    fontFamily="IBM Plex Mono, monospace"
                  >
                    Лад {5 + i}
                  </text>
                )}
              </g>
            ))}
            {/* Fret markers (5th and 7th fret dots) */}
            <circle cx="140" cy="112" r="7" fill="#E7E5E4" opacity="0.55" />
            <circle cx="380" cy="112" r="7" fill="#E7E5E4" opacity="0.55" />

            {/* 6 Strings */}
            {[54, 77, 100, 123, 146, 169].map((sy, idx) => (
              <line
                key={sy}
                x1="40"
                y1={sy}
                x2="600"
                y2={sy}
                stroke="#D6D3D1"
                strokeWidth={1.2 + idx * 0.4}
              />
            ))}

            {/* 1-2-3-4 Finger Dots positioned close to the right fret wire */}
            {spiderNotes.map((n) => (
              <g
                key={n.fret}
                onClick={() => guitarAudio.playStringFret(6, n.fret, { tone: 'clean' })}
                className="cursor-pointer"
                role="button"
                tabIndex={0}
                aria-label={`Палец ${n.finger}, ${n.label}, лад ${n.fret}`}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    guitarAudio.playStringFret(6, n.fret, { tone: 'clean' });
                  }
                }}
              >
                <circle cx={n.x + 25} cy={169} r="18" fill="#1D4ED8" stroke="#FFFFFF" strokeWidth="2.5" />
                <text
                  x={n.x + 25}
                  y={174}
                  textAnchor="middle"
                  fill="#FFFFFF"
                  fontSize="14"
                  fontWeight="700"
                  fontFamily="IBM Plex Mono, monospace"
                >
                  {n.finger}
                </text>
                {!compact && (
                  <text
                    x={n.x + 25}
                    y={24}
                    textAnchor="middle"
                    fill="#334155"
                    fontSize="12"
                    fontWeight="600"
                  >
                    {n.label}
                  </text>
                )}
              </g>
            ))}

            {/* Optimal zone arrow */}
            <text x="320" y="228" textAnchor="middle" fill="#1D4ED8" fontSize="11.5" fontWeight="600">
              Ставьте подушечки пальцев вплотную к правому порожку каждого лада · Нажмите на круг для звука
            </text>
          </svg>
        </div>
        {imageCaption && !compact && (
          <figcaption className="px-4 py-3 text-xs sm:text-sm text-slate-600 border-t border-slate-100 bg-slate-50/70">
            {imageCaption}
          </figcaption>
        )}
      </figure>
    );
  }

  if (visualType === 'power-chord-diagram') {
    return (
      <figure
        className={
          compact
            ? 'w-full overflow-hidden'
            : 'overflow-hidden rounded-xl border border-slate-200 bg-white'
        }
      >
        <div className={compact ? 'p-2 bg-[#F8FAFC]' : 'p-5 bg-[#F8FAFC]'}>
          <svg viewBox="0 0 640 245" role="img" aria-label={imageAlt} className="w-full h-auto">
            <rect width="640" height="245" rx="8" fill="#F8FAFC" />

            {/* Left panel: Power chord shape */}
            <text x="160" y="24" textAnchor="middle" fill="#0F172A" fontSize="13" fontWeight="700">
              Левая рука: форма квинтаккорда G5
            </text>
            <rect x="28" y="40" width="268" height="156" rx="6" fill="#292524" />
            {[74, 134, 194, 254].map((fx, i) => (
              <g key={fx}>
                <line x1={fx} y1="40" x2={fx} y2="196" stroke="#CBD5E1" strokeWidth="2.5" />
                <text
                  x={fx - 26}
                  y="214"
                  textAnchor="middle"
                  fill="#475569"
                  fontSize="11.5"
                  fontFamily="IBM Plex Mono, monospace"
                >
                  {i + 3} лад
                </text>
              </g>
            ))}
            {[56, 80, 104, 128, 152, 176].map((sy, idx) => (
              <line
                key={sy}
                x1="28"
                y1={sy}
                x2="296"
                y2={sy}
                stroke={idx < 3 ? '#64748B' : '#E2E8F0'}
                strokeDasharray={idx < 3 ? '4 4' : undefined}
                strokeWidth={1.2 + idx * 0.4}
              />
            ))}
            {/* Muted X marks on strings 1-3 */}
            {[56, 80, 104].map((sy) => (
              <text
                key={sy}
                x="48"
                y={sy + 4}
                textAnchor="middle"
                fill="#F87171"
                fontSize="12"
                fontWeight="700"
                fontFamily="IBM Plex Mono, monospace"
              >
                ×
              </text>
            ))}
            {/* Active G5 notes */}
            <circle cx="56" cy="176" r="14" fill="#1D4ED8" stroke="#FFFFFF" strokeWidth="2" />
            <text x="56" y="180" textAnchor="middle" fill="#FFFFFF" fontSize="12" fontWeight="700">
              1
            </text>
            <circle cx="176" cy="152" r="14" fill="#1D4ED8" stroke="#FFFFFF" strokeWidth="2" />
            <text x="176" y="156" textAnchor="middle" fill="#FFFFFF" fontSize="12" fontWeight="700">
              3
            </text>
            <circle cx="176" cy="128" r="12" fill="#0F172A" stroke="#93C5FD" strokeWidth="2" />
            <text x="176" y="132" textAnchor="middle" fill="#FFFFFF" fontSize="11" fontWeight="700">
              4
            </text>

            {/* Right panel: Palm Muting zone at bridge */}
            <text x="480" y="24" textAnchor="middle" fill="#0F172A" fontSize="13" fontWeight="700">
              Правая рука: зона Palm Muting
            </text>
            <rect x="334" y="40" width="278" height="156" rx="6" fill="#0F172A" />
            {/* Pickup */}
            <rect x="364" y="60" width="38" height="116" rx="6" fill="#1E293B" stroke="#64748B" strokeWidth="1.5" />
            {/* Bridge saddles */}
            <rect x="524" y="58" width="52" height="120" rx="4" fill="#CBD5E1" stroke="#475569" strokeWidth="1.5" />
            {/* Strings */}
            {[74, 92, 110, 128, 146, 164].map((sy, idx) => (
              <line
                key={sy}
                x1="334"
                y1={sy}
                x2="576"
                y2={sy}
                stroke="#E2E8F0"
                strokeWidth={1.2 + idx * 0.35}
              />
            ))}
            {/* Highlighted Palm Mute Strip */}
            <rect
              x="506"
              y="52"
              width="28"
              height="132"
              rx="6"
              fill="#D97706"
              fillOpacity="0.32"
              stroke="#F59E0B"
              strokeWidth="2"
              strokeDasharray="5 3"
            />
            <text x="476" y="214" textAnchor="middle" fill="#B45309" fontSize="11.5" fontWeight="600">
              Ребро ладони касается струн прямо у сёдел бриджа
            </text>
          </svg>
        </div>
        {imageCaption && !compact && (
          <figcaption className="px-4 py-3 text-xs sm:text-sm text-slate-600 border-t border-slate-100 bg-slate-50/70">
            {imageCaption}
          </figcaption>
        )}
      </figure>
    );
  }

  if (visualType === 'pick-angle-diagram') {
    return (
      <figure className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className="p-5 bg-[#F8FAFC]">
          <svg viewBox="0 0 640 215" role="img" aria-label={imageAlt} className="w-full h-auto">
            <rect width="640" height="215" rx="8" fill="#F8FAFC" />
            {/* Left: Pick attack angle */}
            <text x="165" y="26" textAnchor="middle" fill="#0F172A" fontSize="13" fontWeight="700">
              Угол атаки медиатора (15–25°)
            </text>
            <line x1="45" y1="120" x2="285" y2="120" stroke="#334155" strokeWidth="4" strokeLinecap="round" />
            <text x="275" y="138" textAnchor="end" fill="#64748B" fontSize="11">
              Струна
            </text>
            {/* Tilted pick */}
            <g transform="translate(155, 118) rotate(-22)">
              <path
                d="M -22 -52 C 0 -60, 22 -52, 22 -24 C 22 0, 8 18, 0 24 C -8 18, -22 0, -22 -24 Z"
                fill="#1D4ED8"
                fillOpacity="0.88"
                stroke="#1E3A8A"
                strokeWidth="2"
              />
            </g>
            <path d="M 190 120 A 42 42 0 0 0 175 88" fill="none" stroke="#059669" strokeWidth="2" />
            <text x="202" y="96" fill="#059669" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
              ~20°
            </text>
            <text x="165" y="186" textAnchor="middle" fill="#475569" fontSize="11.5">
              Ребро мягко скользит по струне без зацепа
            </text>

            {/* Divider */}
            <line x1="320" y1="24" x2="320" y2="195" stroke="#E2E8F0" strokeWidth="1.5" />

            {/* Right: Alternate picking motion */}
            <text x="480" y="26" textAnchor="middle" fill="#0F172A" fontSize="13" fontWeight="700">
              Переменный штрих (Вниз / Вверх)
            </text>
            <line x1="360" y1="114" x2="600" y2="114" stroke="#334155" strokeWidth="3.5" strokeLinecap="round" />
            {/* Downstroke arrow */}
            <line x1="430" y1="62" x2="430" y2="150" stroke="#1D4ED8" strokeWidth="3" strokeLinecap="round" />
            <path d="M 420 138 L 430 154 L 440 138" fill="none" stroke="#1D4ED8" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
            <text x="430" y="52" textAnchor="middle" fill="#1D4ED8" fontSize="12" fontWeight="700">
              Удар вниз (↓)
            </text>
            {/* Upstroke arrow */}
            <line x1="530" y1="154" x2="530" y2="66" stroke="#059669" strokeWidth="3" strokeLinecap="round" />
            <path d="M 520 78 L 530 62 L 540 78" fill="none" stroke="#059669" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
            <text x="530" y="176" textAnchor="middle" fill="#059669" fontSize="12" fontWeight="700">
              Удар вверх (↑)
            </text>
          </svg>
        </div>
        {imageCaption && !compact && (
          <figcaption className="px-4 py-3 text-xs sm:text-sm text-slate-600 border-t border-slate-100 bg-slate-50/70">
            {imageCaption}
          </figcaption>
        )}
      </figure>
    );
  }

  if (visualType === 'headstock-diagram') {
    const rows = [
      { str: '1-я (тонкая)', note: 'E4', tabLine: 'e |---0---', freq: '329.6 Гц' },
      { str: '2-я', note: 'B3', tabLine: 'B |-------', freq: '246.9 Гц' },
      { str: '3-я', note: 'G3', tabLine: 'G |-------', freq: '196.0 Гц' },
      { str: '4-я', note: 'D3', tabLine: 'D |-------', freq: '146.8 Гц' },
      { str: '5-я', note: 'A2', tabLine: 'A |---2---', freq: '110.0 Гц' },
      { str: '6-я (толстая)', note: 'E2', tabLine: 'E |---3---', freq: '82.4 Гц' },
    ];
    return (
      <figure className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className="p-5 bg-[#F8FAFC]">
          <p className="text-sm font-semibold text-slate-900 mb-3">
            Как 6 струн на гитаре отображаются в табулатуре (сверху вниз: от 1-й к 6-й)
          </p>
          <div className="space-y-1.5 font-mono text-xs sm:text-sm">
            {rows.map((r, i) => (
              <div
                key={r.str}
                className="grid grid-cols-[120px_56px_1fr_84px] items-center gap-2 px-3 py-2 rounded-lg bg-white border border-slate-200"
              >
                <span className="font-sans text-xs font-medium text-slate-700">{r.str}</span>
                <span className="font-semibold text-[#1D4ED8]">{r.note}</span>
                <span className="text-slate-800 tracking-wider">{r.tabLine}</span>
                <span className="text-right text-xs text-slate-500 tabular-nums">
                  {i === 0 ? 'верх TAB' : i === 5 ? 'низ TAB' : r.freq}
                </span>
              </div>
            ))}
          </div>
        </div>
        {imageCaption && !compact && (
          <figcaption className="px-4 py-3 text-xs sm:text-sm text-slate-600 border-t border-slate-100 bg-slate-50/70">
            {imageCaption}
          </figcaption>
        )}
      </figure>
    );
  }

  if (visualType === 'strumming-diagram') {
    const beats = [
      { count: '1', dir: '↓', active: true },
      { count: 'и', dir: '↑', active: false },
      { count: '2', dir: '↓', active: true },
      { count: 'и', dir: '↑', active: true },
      { count: '3', dir: '↓', active: false },
      { count: 'и', dir: '↑', active: true },
      { count: '4', dir: '↓', active: true },
      { count: 'и', dir: '↑', active: true },
    ];
    return (
      <figure className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className="p-5 bg-[#F8FAFC]">
          <p className="text-sm font-semibold text-slate-900 mb-3">
            Схема базового боя «Шестёрка» (счёт на 4 доли: 1-и 2-и 3-и 4-и)
          </p>
          <div className="grid grid-cols-8 gap-2">
            {beats.map((b, idx) => (
              <div
                key={idx}
                className={`flex flex-col items-center justify-center py-3 rounded-lg border ${
                  b.active
                    ? 'bg-white border-[#1D4ED8]/40 text-slate-900'
                    : 'bg-slate-100/70 border-slate-200 text-slate-400'
                }`}
              >
                <span className="font-mono text-xs font-medium text-slate-500">{b.count}</span>
                <span
                  className={`mt-1 text-2xl font-bold leading-none ${
                    b.active ? 'text-[#1D4ED8]' : 'text-slate-300'
                  }`}
                >
                  {b.dir}
                </span>
                <span className="mt-1.5 text-[11px] font-medium">
                  {b.active ? 'удар' : 'мимо'}
                </span>
              </div>
            ))}
          </div>
        </div>
        {imageCaption && !compact && (
          <figcaption className="px-4 py-3 text-xs sm:text-sm text-slate-600 border-t border-slate-100 bg-slate-50/70">
            {imageCaption}
          </figcaption>
        )}
      </figure>
    );
  }

  // Fallback container per Zero-Broken-Image Policy
  return (
    <figure className="overflow-hidden rounded-xl border border-slate-200 bg-gradient-to-br from-slate-50 to-slate-100">
      <div className="aspect-[16/10] flex flex-col items-center justify-center p-6 text-center">
        <Guitar className="w-10 h-10 text-slate-400 mb-2" />
        <p className="text-sm font-medium text-slate-700">{imageAlt}</p>
      </div>
      {imageCaption && !compact && (
        <figcaption className="px-4 py-3 text-xs sm:text-sm text-slate-600 border-t border-slate-200 bg-white">
          {imageCaption}
        </figcaption>
      )}
    </figure>
  );
}
