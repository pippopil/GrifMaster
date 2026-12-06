import { useState } from 'react';
import type { FretDot } from '../data/curriculum';
import { guitarAudio, type AmpTone } from '../utils/audioEngine';
import { getNoteNameAtFret } from '../utils/pitchDetection';

interface InteractiveFretboardProps {
  title?: string;
  dots?: FretDot[];
  fretRange?: [number, number];
  tone?: AmpTone;
  activeNotes?: { stringNumber: 6 | 5 | 4 | 3 | 2 | 1; fret: number }[];
  onNoteClick?: (stringNumber: 6 | 5 | 4 | 3 | 2 | 1, fret: number, noteName: string) => void;
}

const STRING_ORDER: (6 | 5 | 4 | 3 | 2 | 1)[] = [1, 2, 3, 4, 5, 6];
const OPEN_LABELS: Record<number, string> = {
  1: '1 · e',
  2: '2 · B',
  3: '3 · G',
  4: '4 · D',
  5: '5 · A',
  6: '6 · E',
};
const INLAY_FRETS = new Set([3, 5, 7, 9, 12]);

export function InteractiveFretboard({
  title,
  dots = [],
  fretRange = [0, 7],
  tone = 'clean',
  activeNotes = [],
  onNoteClick,
}: InteractiveFretboardProps) {
  const [lastPlayed, setLastPlayed] = useState<string | null>(null);

  const startFret = Math.max(0, fretRange[0]);
  const endFret = Math.max(startFret + 4, fretRange[1]);
  const displayFrets: number[] = [];
  for (let f = Math.max(1, startFret); f <= endFret; f++) {
    displayFrets.push(f);
  }

  const showOpenColumn = startFret === 0;
  const openColWidth = 56;
  const leftPadding = 66;
  const fretWidth = Math.min(82, Math.max(54, Math.floor(540 / displayFrets.length)));
  const boardX = leftPadding + (showOpenColumn ? openColWidth : 0);
  const boardWidth = displayFrets.length * fretWidth;
  const totalWidth = boardX + boardWidth + 24;
  const topY = 28;
  const stringGap = 28;
  const boardHeight = stringGap * 5 + 24;
  const totalHeight = topY + boardHeight + 34;

  const handlePluck = (stringNumber: 6 | 5 | 4 | 3 | 2 | 1, fret: number) => {
    guitarAudio.playStringFret(stringNumber, fret, { tone, duration: 1.4 });
    const note = getNoteNameAtFret(stringNumber, fret);
    setLastPlayed(`Струна ${stringNumber}, лад ${fret} — нота ${note}`);
    onNoteClick?.(stringNumber, fret, note);
  };

  return (
    <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
      <div className="px-4 py-3 border-b border-slate-100 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-sm font-semibold text-slate-900">
            {title ?? 'Интерактивный гриф электрогитары'}
          </h3>
          <p className="text-xs text-slate-500">
            Нажмите на любой лад или открытую струну, чтобы услышать звучание
          </p>
        </div>
        {lastPlayed && (
          <span className="font-mono text-xs font-medium text-[#1D4ED8] tabular-nums">
            {lastPlayed}
          </span>
        )}
      </div>

      <div className="p-3 sm:p-4 overflow-x-auto bg-[#F8FAFC]">
        <svg
          viewBox={`0 0 ${totalWidth} ${totalHeight}`}
          className="w-full min-w-[540px] h-auto select-none"
          role="img"
          aria-label={title ?? 'Интерактивный гриф электрогитары'}
        >
          {/* Wood neck background */}
          <rect
            x={boardX}
            y={topY}
            width={boardWidth}
            height={boardHeight}
            rx="4"
            fill="#27272A"
          />

          {/* Nut if starting from open strings */}
          {showOpenColumn && (
            <rect
              x={boardX - 5}
              y={topY}
              width="7"
              height={boardHeight}
              rx="1.5"
              fill="#F5F5F4"
              stroke="#A8A29E"
              strokeWidth="1"
            />
          )}

          {/* Fret wires & inlay markers */}
          {displayFrets.map((fretNum, idx) => {
            const xRight = boardX + (idx + 1) * fretWidth;
            const xCenter = boardX + idx * fretWidth + fretWidth / 2;
            const midY = topY + boardHeight / 2;
            return (
              <g key={fretNum}>
                <line
                  x1={xRight}
                  y1={topY}
                  x2={xRight}
                  y2={topY + boardHeight}
                  stroke="#D4D4D8"
                  strokeWidth="2.2"
                />
                {INLAY_FRETS.has(fretNum) &&
                  (fretNum === 12 ? (
                    <>
                      <circle cx={xCenter} cy={midY - 30} r="5" fill="#E4E4E7" opacity="0.45" />
                      <circle cx={xCenter} cy={midY + 30} r="5" fill="#E4E4E7" opacity="0.45" />
                    </>
                  ) : (
                    <circle cx={xCenter} cy={midY} r="5.5" fill="#E4E4E7" opacity="0.45" />
                  ))}
                <text
                  x={xCenter}
                  y={topY + boardHeight + 21}
                  textAnchor="middle"
                  fill="#475569"
                  fontSize="12"
                  fontWeight="600"
                  fontFamily="IBM Plex Mono, monospace"
                >
                  {fretNum}
                </text>
              </g>
            );
          })}

          {showOpenColumn && (
            <text
              x={boardX - openColWidth / 2 - 4}
              y={topY + boardHeight + 21}
              textAnchor="middle"
              fill="#64748B"
              fontSize="11.5"
              fontFamily="IBM Plex Mono, monospace"
            >
              0
            </text>
          )}

          {/* Strings & clickable fret zones */}
          {STRING_ORDER.map((strNum, rowIdx) => {
            const y = topY + 12 + rowIdx * stringGap;
            const strokeW = 1.1 + rowIdx * 0.42;
            const openDot = dots.find((d) => d.stringNumber === strNum && d.fret === 0);
            const hasFrettedDot = dots.some((d) => d.stringNumber === strNum && d.fret > 0);
            const openActive = activeNotes.some(
              (n) => n.stringNumber === strNum && n.fret === 0
            );
            const showOpenVisual = Boolean(openDot || openActive || !hasFrettedDot);

            return (
              <g key={strNum}>
                {/* String name label */}
                <text
                  x="10"
                  y={y + 4}
                  fill="#475569"
                  fontSize="11.5"
                  fontWeight="600"
                  fontFamily="IBM Plex Mono, monospace"
                >
                  {OPEN_LABELS[strNum]}
                </text>

                {/* Metallic string line */}
                <line
                  x1={boardX}
                  y1={y}
                  x2={boardX + boardWidth}
                  y2={y}
                  stroke={openDot?.finger === 'X' ? '#71717A' : '#E4E4E7'}
                  strokeDasharray={openDot?.finger === 'X' ? '4 4' : undefined}
                  strokeWidth={strokeW}
                />

                {/* Open string button */}
                {showOpenColumn && (
                  <g
                    onClick={() => openDot?.finger !== 'X' && handlePluck(strNum, 0)}
                    className={
                      openDot?.finger === 'X'
                        ? 'cursor-default'
                        : 'cursor-pointer group'
                    }
                    role="button"
                    tabIndex={openDot?.finger === 'X' ? -1 : 0}
                    aria-label={`Открытая струна ${strNum}`}
                    onKeyDown={(e) => {
                      if (openDot?.finger !== 'X' && (e.key === 'Enter' || e.key === ' ')) {
                        e.preventDefault();
                        handlePluck(strNum, 0);
                      }
                    }}
                  >
                    <circle
                      cx={boardX - openColWidth / 2 - 4}
                      cy={y}
                      r="11.5"
                      className={showOpenVisual ? '' : 'opacity-0 group-hover:opacity-100 transition-opacity'}
                      fill={
                        openActive
                          ? '#059669'
                          : openDot?.finger === 'X'
                          ? '#FEF2F2'
                          : openDot
                          ? '#FFFFFF'
                          : '#F1F5F9'
                      }
                      stroke={
                        openActive
                          ? '#047857'
                          : openDot?.finger === 'X'
                          ? '#DC2626'
                          : openDot
                          ? '#1D4ED8'
                          : '#CBD5E1'
                      }
                      strokeWidth="1.8"
                    />
                    {showOpenVisual && (
                      <text
                        x={boardX - openColWidth / 2 - 4}
                        y={y + 4}
                        textAnchor="middle"
                        fill={
                          openActive
                            ? '#FFFFFF'
                            : openDot?.finger === 'X'
                            ? '#DC2626'
                            : openDot
                            ? '#1D4ED8'
                            : '#64748B'
                        }
                        fontSize="11"
                        fontWeight="700"
                        fontFamily="IBM Plex Mono, monospace"
                      >
                        {openDot?.finger === 'X' ? '×' : openDot?.label ?? 'O'}
                      </text>
                    )}
                  </g>
                )}

                {/* Individual fret clickable targets */}
                {displayFrets.map((fretNum, fIdx) => {
                  const cx = boardX + fIdx * fretWidth + fretWidth / 2;
                  const dot = dots.find(
                    (d) => d.stringNumber === strNum && d.fret === fretNum
                  );
                  const isActiveNow = activeNotes.some(
                    (n) => n.stringNumber === strNum && n.fret === fretNum
                  );

                  return (
                    <g
                      key={fretNum}
                      onClick={() => handlePluck(strNum, fretNum)}
                      className="cursor-pointer group"
                      role="button"
                      tabIndex={0}
                      aria-label={`Струна ${strNum}, лад ${fretNum}`}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          handlePluck(strNum, fretNum);
                        }
                      }}
                    >
                      {/* Invisible generous hit area */}
                      <rect
                        x={boardX + fIdx * fretWidth}
                        y={y - stringGap / 2}
                        width={fretWidth}
                        height={stringGap}
                        fill="transparent"
                      />
                      {dot || isActiveNow ? (
                        <>
                          <circle
                            cx={cx}
                            cy={y}
                            r={isActiveNow ? 13 : 11.5}
                            fill={
                              isActiveNow
                                ? '#059669'
                                : dot?.accent
                                ? '#1D4ED8'
                                : '#0F172A'
                            }
                            stroke="#FFFFFF"
                            strokeWidth="2"
                          />
                          <text
                            x={cx}
                            y={y + 4}
                            textAnchor="middle"
                            fill="#FFFFFF"
                            fontSize="11"
                            fontWeight="700"
                            fontFamily="IBM Plex Mono, monospace"
                          >
                            {dot?.finger ?? dot?.label ?? getNoteNameAtFret(strNum, fretNum)}
                          </text>
                        </>
                      ) : (
                        <circle
                          cx={cx}
                          cy={y}
                          r="8"
                          fill="#1D4ED8"
                          className="opacity-0 group-hover:opacity-65 transition-opacity"
                        />
                      )}
                    </g>
                  );
                })}
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
}
