import { ArrowLeft, LayoutGrid, Minus, Plus, Play, Users } from 'lucide-react';
import { useState } from 'react';
import type { BoardSizeName, GameConfig, Seat, SeatKind } from '@/game/types';
import { BOARD_SIZES, MAX_PLAYERS, MIN_PLAYERS } from '@/game/constants';
import { boxCount } from '@/game/board';
import { clamp, defaultName } from '@/game/engine';
import { MarkBadge } from './Mark';

interface GameSetupProps {
  initial: GameConfig;
  onCancel: () => void;
  onStart: (config: GameConfig) => void;
}

const SIZE_NAMES: BoardSizeName[] = ['small', 'medium', 'large'];

export function GameSetup({ initial, onCancel, onStart }: GameSetupProps) {
  const [playerCount, setPlayerCount] = useState(initial.seats.length);
  const [size, setSize] = useState(initial.size);
  // a name left at its default is kept empty, so it follows the seat when that becomes a computer
  const [seats, setSeats] = useState<Seat[]>(() =>
    Array.from({ length: MAX_PLAYERS }, (_, i) => {
      const seat = initial.seats[i] ?? { name: '', kind: 'human' };
      return seat.name === defaultName(i, seat.kind) ? { ...seat, name: '' } : seat;
    })
  );

  const updateSeat = (i: number, change: Partial<Seat>) => {
    setSeats((prev) => prev.map((s, j) => (j === i ? { ...s, ...change } : s)));
  };
  const adjustPlayers = (delta: number) => {
    setPlayerCount((prev) => clamp(prev + delta, MIN_PLAYERS, MAX_PLAYERS));
  };

  const start = () => {
    onStart({
      seats: seats.slice(0, playerCount).map((s, i) => ({ ...s, name: s.name.trim() || defaultName(i, s.kind) })),
      size,
    });
  };

  return (
    <div className="min-h-[var(--screen)] bg-gradient-to-b from-felt-800 via-felt-900 to-felt-950 px-4 py-6">
      <div className="mx-auto flex max-w-lg flex-col gap-5">
        <header className="flex items-center justify-between">
          <button
            onClick={onCancel}
            className="flex items-center gap-1.5 rounded-xl bg-white/10 px-3 py-2 text-sm font-bold text-white transition hover:bg-white/20 active:scale-95"
          >
            <ArrowLeft className="h-4 w-4" /> Back
          </button>
          <h1 className="font-display text-2xl font-bold text-white">Game Setup</h1>
          <span className="w-16" />
        </header>

        {/* Players */}
        <section className="rounded-2xl border border-white/10 bg-white/5 p-4">
          <SectionTitle icon={<Users className="h-4 w-4" />} title="Players">
            <Stepper value={playerCount} min={MIN_PLAYERS} max={MAX_PLAYERS} onDec={() => adjustPlayers(-1)} onInc={() => adjustPlayers(1)} />
          </SectionTitle>

          <div className="mt-3 flex flex-col gap-2">
            {seats.slice(0, playerCount).map((seat, i) => (
              <div key={i} className="flex items-center gap-2">
                <MarkBadge player={i} />
                <input
                  type="text"
                  value={seat.name}
                  onChange={(e) => updateSeat(i, { name: e.target.value })}
                  maxLength={14}
                  aria-label={`Name of player ${i + 1}`}
                  placeholder={defaultName(i, seat.kind)}
                  className="w-full min-w-0 rounded-xl border border-white/10 bg-white/10 px-3 py-2 text-base font-semibold text-white placeholder-white/60 outline-none transition focus:border-white/40 focus:bg-white/15"
                />
                {i > 0 && (
                  <select
                    value={seat.kind}
                    onChange={(e) => updateSeat(i, { kind: e.target.value as SeatKind })}
                    aria-label={`Who plays seat ${i + 1}`}
                    className="w-[7.75rem] shrink-0 rounded-xl border border-white/10 bg-felt-800 px-2 py-2 text-base font-semibold text-white outline-none focus:border-white/40"
                  >
                    <option value="human">Person</option>
                    <option value="easy">Easy bot</option>
                    <option value="normal">Normal bot</option>
                  </select>
                )}
              </div>
            ))}
          </div>
        </section>

        {/* Board size */}
        <section className="rounded-2xl border border-white/10 bg-white/5 p-4">
          <SectionTitle icon={<LayoutGrid className="h-4 w-4" />} title="Board" />
          <div role="radiogroup" aria-label="Board" className="mt-3 grid grid-cols-3 gap-2">
            {SIZE_NAMES.map((name) => (
              <label
                key={name}
                className="flex cursor-pointer flex-col items-center gap-2 rounded-xl border border-white/10 bg-white/5 p-3 text-white transition has-[:checked]:border-gold-300 has-[:checked]:bg-white/20 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-white"
              >
                <input type="radio" name="size" value={name} checked={size === name} onChange={() => setSize(name)} className="sr-only" />
                <SizePicture name={name} />
                <span className="text-sm font-extrabold capitalize">{name}</span>
                <span className="text-xs font-semibold text-white/70">{boxCount(BOARD_SIZES[name])} cookies</span>
              </label>
            ))}
          </div>
          {playerCount > 2 && size !== 'large' && (
            <p className="mt-3 text-xs font-semibold text-gold-200">
              With {playerCount} players, Large gives everyone more turns.
            </p>
          )}
        </section>

        <button
          onClick={start}
          className="mt-2 flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-lucky-400 to-lucky-600 px-6 py-4 text-lg font-extrabold text-white shadow-pop transition-all hover:scale-[1.02] active:scale-95"
        >
          <Play className="h-5 w-5" />
          Start Game
        </button>
      </div>
    </div>
  );
}

function SizePicture({ name }: { name: BoardSizeName }) {
  const { rows, cols } = BOARD_SIZES[name];
  return (
    <svg viewBox="0 0 60 50" className="h-10" aria-hidden="true">
      {Array.from({ length: rows * cols }, (_, i) => (
        <circle
          key={i}
          cx={30 + ((i % cols) - (cols - 1) / 2) * 10}
          cy={25 + (Math.floor(i / cols) - (rows - 1) / 2) * 10}
          r={3.8}
          fill="#e0a458"
        />
      ))}
    </svg>
  );
}

function SectionTitle({
  icon,
  title,
  children,
}: {
  icon: React.ReactNode;
  title: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="flex items-center justify-between gap-2">
      <div className="flex items-center gap-2 text-white">
        <span className="text-gold-300">{icon}</span>
        <h2 className="text-sm font-extrabold uppercase tracking-wide">{title}</h2>
      </div>
      {children}
    </div>
  );
}

function Stepper({
  value,
  min,
  max,
  onDec,
  onInc,
}: {
  value: number;
  min: number;
  max: number;
  onDec: () => void;
  onInc: () => void;
}) {
  return (
    <div className="flex items-center gap-2">
      <button
        onClick={onDec}
        aria-label="Decrease"
        disabled={value <= min}
        className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/10 text-white transition hover:bg-white/20 active:scale-90 disabled:opacity-30"
      >
        <Minus className="h-4 w-4" />
      </button>
      <span className="w-8 text-center text-lg font-extrabold tabular-nums text-white">{value}</span>
      <button
        onClick={onInc}
        aria-label="Increase"
        disabled={value >= max}
        className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/10 text-white transition hover:bg-white/20 active:scale-90 disabled:opacity-30"
      >
        <Plus className="h-4 w-4" />
      </button>
    </div>
  );
}
