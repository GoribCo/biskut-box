import { useLayoutEffect, useRef } from 'react';
import { CookieIcon } from './Cookie';

export interface Flight {
  id: string;
  from: DOMRect;
  to: DOMRect;
}

/** A won cookie on its way from the board to the player's score. */
export function FlyingCookie({ flight, onDone }: { flight: Flight; onDone: (id: string) => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const { id, from, to } = flight;

  useLayoutEffect(() => {
    const dx = to.x + to.width / 2 - (from.x + from.width / 2);
    const dy = to.y + to.height / 2 - (from.y + from.height / 2);
    const animation = ref.current!.animate(
      [
        { transform: 'scale(1)' },
        { transform: 'scale(1.35) rotate(-15deg)', offset: 0.25 },
        { transform: `translate(${dx}px, ${dy}px) scale(0.35) rotate(200deg)` },
      ],
      { duration: 700, easing: 'ease-in-out', fill: 'forwards' }
    );
    animation.onfinish = () => onDone(id);
    return () => animation.cancel();
  }, [id, from, to, onDone]);

  return (
    <div
      ref={ref}
      className="pointer-events-none fixed z-40"
      style={{ left: from.x, top: from.y, width: from.width, height: from.height }}
    >
      <CookieIcon bitten className="h-full w-full" />
    </div>
  );
}
