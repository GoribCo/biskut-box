import { useState } from 'react';
import { Home, RotateCcw, Share2, Trophy } from 'lucide-react';
import type { Game, Seat } from '@/game/types';
import { playerStyle } from '@/game/constants';
import { winners } from '@/game/engine';
import { ranking, shareResult } from '@/game/share';
import { CookieIcon } from './Cookie';
import { MarkBadge } from './Mark';

interface GameResultsProps {
  game: Game;
  seats: Seat[];
  onPlayAgain: () => void;
  onNewGame: () => void;
}

const SHARE_LABEL = { shared: 'Shared!', copied: 'Copied!', cancelled: 'Share', failed: 'Could not share' };

export function GameResults({ game, seats, onPlayAgain, onNewGame }: GameResultsProps) {
  const [shareLabel, setShareLabel] = useState('Share');
  const won = winners(game);
  const draw = won.length > 1;
  const best = Math.max(...game.bestTurn);
  const bestPlayers = seats.filter((_, i) => game.bestTurn[i] === best).map((s) => s.name);

  return (
    <div className="relative min-h-[var(--screen)] overflow-hidden bg-gradient-to-b from-felt-800 via-felt-900 to-felt-950 px-4 py-8">
      <div className="pointer-events-none absolute -top-20 left-1/2 h-72 w-72 -translate-x-1/2 rounded-full bg-gold-500/25 blur-3xl" />

      <div className="relative z-10 mx-auto flex max-w-xl flex-col items-center gap-6">
        <div className="flex items-center gap-2 text-gold-300 animate-bannerIn">
          <Trophy className="h-7 w-7" />
          <h1 className="font-display text-3xl font-bold text-white">{draw ? 'Cookies shared!' : 'We have a winner!'}</h1>
        </div>

        <div
          aria-live="polite"
          className={`w-full rounded-3xl bg-gradient-to-br ${
            draw ? 'from-gold-600 to-gold-800' : playerStyle(won[0]).gradient
          } p-5 text-center text-white shadow-pop ring-4 ring-gold-400 animate-bannerIn`}
        >
          <div className="text-xs font-bold uppercase tracking-widest text-white/80">{draw ? 'Draw' : 'Winner'}</div>
          <div className="break-words font-display text-3xl font-bold">{won.map((p) => seats[p].name).join(' & ')}</div>
          <div className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-black/20 px-4 py-1 font-bold">
            <span className="font-hand text-3xl leading-none">{ranking(game)[0].cookies}</span> cookies{draw && ' each'}
          </div>
        </div>

        <ol className="flex w-full flex-col gap-2">
          {ranking(game).map(({ player, cookies, place }, i) => (
            <li
              key={player}
              className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/5 p-3 animate-slideInRight"
              style={{ animationDelay: `${i * 60}ms` }}
            >
              <span className="w-4 text-center font-display text-lg font-bold text-gold-300">{place}</span>
              <MarkBadge player={player} />
              <div className="min-w-0 flex-1">
                <div className="truncate font-extrabold" style={{ color: playerStyle(player).name }}>{seats[player].name}</div>
                <div className="mt-1 flex flex-wrap pl-1.5" aria-hidden="true">
                  {Array.from({ length: cookies }, (_, j) => (
                    <CookieIcon key={j} className="-ml-1.5 h-5 w-5" />
                  ))}
                </div>
              </div>
              <span className="shrink-0 text-right text-xs font-bold text-white/70">
                <span className="font-hand text-2xl text-white tabular-nums">{cookies}</span> cookies
              </span>
            </li>
          ))}
        </ol>

        <p className="text-center text-sm font-semibold text-white/80">
          Biggest turn: {best} {best === 1 ? 'cookie' : 'cookies'} by {bestPlayers.join(' and ')}
        </p>

        <div className="flex w-full flex-col gap-3 sm:flex-row">
          <button
            onClick={onPlayAgain}
            className="flex flex-1 items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-lucky-400 to-lucky-600 px-6 py-4 text-base font-extrabold text-white shadow-pop transition-all hover:scale-[1.02] active:scale-95"
          >
            <RotateCcw className="h-5 w-5" /> Rematch
          </button>
          <button
            onClick={async () => setShareLabel(SHARE_LABEL[await shareResult(game, seats)])}
            className="flex flex-1 items-center justify-center gap-2 rounded-2xl border border-white/20 bg-white/10 px-6 py-4 text-base font-extrabold text-white transition-all hover:bg-white/20 active:scale-95"
          >
            <Share2 className="h-5 w-5" /> <span aria-live="polite">{shareLabel}</span>
          </button>
          <button
            onClick={onNewGame}
            className="flex flex-1 items-center justify-center gap-2 rounded-2xl border border-white/20 bg-white/10 px-6 py-4 text-base font-extrabold text-white transition-all hover:bg-white/20 active:scale-95"
          >
            <Home className="h-5 w-5" /> Home
          </button>
        </div>
      </div>
    </div>
  );
}
