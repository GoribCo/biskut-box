import { Users, Play, Sparkles, Hand, RotateCcw, Volume2, VolumeX, LayoutGrid } from 'lucide-react';
import { CardFace } from './Card';
import { CookieIcon } from './Cookie';

interface HomeScreenProps {
  muted: boolean;
  onToggleMute: () => void;
  onNewGame: () => void;
  /** Set when an unfinished game can be picked up again. */
  onContinue?: () => void;
}

const STEPS = ['Draw a card', 'Draw that many lines', 'Close a box, win its cookie'];

export function HomeScreen({ muted, onToggleMute, onNewGame, onContinue }: HomeScreenProps) {
  return (
    <div className="relative flex min-h-[var(--screen)] flex-col items-center justify-center overflow-hidden bg-gradient-to-b from-felt-800 via-felt-900 to-felt-950 px-6 py-10">
      {/* decorative glow */}
      <div className="pointer-events-none absolute -top-24 left-1/2 h-72 w-72 -translate-x-1/2 rounded-full bg-lucky-500/20 blur-3xl" />
      <div className="pointer-events-none absolute bottom-0 right-0 h-72 w-72 rounded-full bg-gold-500/15 blur-3xl" />

      <MuteButton muted={muted} onToggle={onToggleMute} className="absolute right-4 top-4 z-20" />

      <div className="relative z-10 flex flex-col items-center text-center">
        <div className="mb-5 flex items-center justify-center animate-bannerIn">
          <div className="-mr-3 w-16 -rotate-12">
            <CardFace value={4} />
          </div>
          <CookieIcon bitten className="z-10 h-24 w-24 drop-shadow-lg" />
        </div>

        <h1 className="font-display text-5xl font-bold tracking-tight text-white sm:text-7xl">
          <span className="bg-gradient-to-b from-gold-200 to-gold-500 bg-clip-text text-transparent">Biskut</span>{' '}
          <span className="bg-gradient-to-b from-white to-felt-200 bg-clip-text text-transparent">Box</span>
        </h1>
        <p lang="bn" className="mt-1 text-2xl font-bold text-gold-200">
          বিস্কুট বক্স
        </p>

        <ol className="mt-6 flex flex-col gap-2 text-left text-base font-semibold text-white/80">
          {STEPS.map((step, i) => (
            <li key={step} className="flex items-center gap-3">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-gold-400 font-display font-bold text-felt-950">
                {i + 1}
              </span>
              {step}
            </li>
          ))}
        </ol>
        <p className="mt-3 text-sm font-semibold text-white/60">Most cookies wins!</p>

        <div className="mt-7 flex flex-col items-center gap-3 sm:flex-row">
          {onContinue && (
            <button
              onClick={onContinue}
              className="flex items-center gap-2 rounded-2xl border border-white/20 bg-white/10 px-8 py-4 text-lg font-extrabold text-white transition-all hover:bg-white/20 active:scale-95"
            >
              <RotateCcw className="h-5 w-5" />
              Continue
            </button>
          )}
          <button
            onClick={onNewGame}
            className="group flex items-center gap-2 rounded-2xl bg-gradient-to-r from-lucky-400 to-lucky-600 px-8 py-4 text-lg font-extrabold text-white shadow-pop transition-all hover:scale-105 active:scale-95"
          >
            <Play className="h-5 w-5 transition-transform group-hover:translate-x-0.5" />
            New Game
          </button>
        </div>

        <div className="mt-8 grid w-full max-w-md grid-cols-3 gap-3">
          <Feature icon={<Users className="h-5 w-5" />} label="2–4 players" />
          <Feature icon={<LayoutGrid className="h-5 w-5" />} label="3 board sizes" />
          <Feature icon={<Sparkles className="h-5 w-5" />} label="Offline play" />
        </div>

        <div className="mt-6 flex items-center gap-2 text-xs font-semibold text-white/60">
          <Hand className="h-4 w-4" />
          Pass one phone around, or play the computer
        </div>

        <p className="mt-6 text-xs font-semibold text-white/60">© {new Date().getFullYear()} <a href="https://goribco.github.io/" target="_blank" rel="noopener" className="underline underline-offset-2 hover:text-white">GoribCo</a> · <a href="https://github.com/GoribCo/biskut-box" target="_blank" rel="noopener" className="underline underline-offset-2 hover:text-white">GitHub</a></p>
      </div>
    </div>
  );
}

export function MuteButton({
  muted,
  onToggle,
  className = '',
}: {
  muted: boolean;
  onToggle: () => void;
  className?: string;
}) {
  return (
    <button
      onClick={onToggle}
      aria-label="Sound"
      aria-pressed={!muted}
      className={`flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 text-white transition hover:bg-white/20 active:scale-95 ${className}`}
    >
      {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
    </button>
  );
}

function Feature({ icon, label }: { icon: React.ReactNode; label: string }) {
  return (
    <div className="flex flex-col items-center gap-1.5 rounded-2xl border border-white/10 bg-white/5 px-2 py-3">
      <span className="text-gold-300">{icon}</span>
      <span className="text-xs font-bold text-white/80">{label}</span>
    </div>
  );
}
