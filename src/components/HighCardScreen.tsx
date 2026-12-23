import { useEffect, useState } from 'react';
import { ArrowLeft, Play } from 'lucide-react';
import type { HighCard, Seat } from '@/game/types';
import { COMPUTER_CARD_MS } from '@/game/constants';
import { playerStyle } from '@/game/constants';
import { FlipCard } from './Card';
import { MarkBadge } from './Mark';

interface HighCardScreenProps {
  seats: Seat[];
  highCard: HighCard;
  onFlip: () => void;
  onCancel: () => void;
  onStart: () => void;
}

/** Everyone flips a card; the highest starts. Tied players go again. */
export function HighCardScreen({ seats, highCard, onFlip, onCancel, onStart }: HighCardScreenProps) {
  const [roundNo, setRoundNo] = useState(0);
  const [shown, setShown] = useState(0);
  const round = highCard.rounds[roundNo];
  const lastRound = roundNo === highCard.rounds.length - 1;
  const allShown = shown === round.length;
  const done = allShown && lastRound;
  const next = allShown ? null : round[shown].player;
  const computerNext = next !== null && seats[next].kind !== 'human';
  const highest = Math.max(...round.map((d) => d.card));

  const flip = () => {
    onFlip();
    setShown((n) => n + 1);
  };

  useEffect(() => {
    if (!computerNext) return;
    const t = window.setTimeout(() => {
      onFlip();
      setShown((n) => n + 1);
    }, COMPUTER_CARD_MS);
    return () => window.clearTimeout(t);
  }, [computerNext, shown, roundNo, onFlip]);

  const message = done
    ? `${seats[highCard.starter].name} starts!`
    : allShown
      ? "It's a tie! Draw again."
      : `${seats[next!].name}, flip a card`;

  return (
    <div className="flex min-h-[var(--screen)] flex-col items-center gap-6 bg-gradient-to-b from-felt-800 via-felt-900 to-felt-950 px-4 py-6 text-white">
      <header className="flex w-full max-w-lg items-center justify-between">
        <button
          onClick={onCancel}
          className="flex items-center gap-1.5 rounded-xl bg-white/10 px-3 py-2 text-sm font-bold transition hover:bg-white/20 active:scale-95"
        >
          <ArrowLeft className="h-4 w-4" /> Back
        </button>
        <h1 className="whitespace-nowrap font-display text-xl font-bold min-[360px]:text-2xl">High card starts</h1>
        <span className="w-4 min-[360px]:w-16" />
      </header>

      <div className="flex flex-1 flex-col items-center justify-center gap-5">
        <div className="flex flex-wrap items-start justify-center gap-x-3 gap-y-4">
          {round.map(({ player, card }, i) => {
            const isNext = i === shown;
            const won = allShown && card === highest;
            return (
              <div key={`${roundNo}-${player}`} className="flex w-32 flex-col items-center gap-2">
                <FlipCard
                  value={i < shown ? card : null}
                  canFlip={isNext && !computerNext}
                  onFlip={flip}
                  label={i < shown ? `${seats[player].name} drew ${card}` : `Flip a card for ${seats[player].name}`}
                  className={`rounded-lg ${round.length > 2 ? 'w-[clamp(4.5rem,calc((var(--screen)-23.5rem)/2.8),7rem)]' : 'w-28'} transition ${isNext && !computerNext ? 'card-ready' : ''} ${
                    won ? 'ring-4 ring-gold-400' : ''
                  } ${allShown && !won ? 'opacity-50' : ''}`}
                />
                <span className="mt-1 flex max-w-full items-center gap-1.5 text-base font-bold">
                  <MarkBadge player={player} className="h-6 w-6" />
                  <span className="truncate" style={{ color: playerStyle(player).name }}>
                    {seats[player].name}
                  </span>
                </span>
              </div>
            );
          })}
        </div>

        <p aria-live="polite" className="text-center font-display text-2xl font-bold text-gold-200">
          {message}
        </p>

        {/* always takes up its space, so the cards do not jump */}
        <button
          onClick={
            done
              ? onStart
              : () => {
                  setRoundNo((n) => n + 1);
                  setShown(0);
                }
          }
          className={`flex items-center gap-2 rounded-2xl bg-gradient-to-r from-lucky-400 to-lucky-600 px-8 py-4 text-lg font-extrabold shadow-pop transition active:scale-95 ${
            allShown ? '' : 'invisible'
          }`}
        >
          <Play className="h-5 w-5" /> {done ? 'Play' : 'Draw again'}
        </button>
      </div>
    </div>
  );
}
