import type { Rng } from './types.ts';
import { COPIES, MAX_CARD } from './constants.ts';

/** A full deck in random order. */
export function shuffledDeck(rng: Rng): number[] {
  const deck = Array.from({ length: MAX_CARD * COPIES }, (_, i) => (i % MAX_CARD) + 1);
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

/** Takes the top card, shuffling a new deck first if this one is empty. */
export function takeCard(deck: readonly number[], rng: Rng): { card: number; deck: number[] } {
  const [card, ...rest] = deck.length ? deck : shuffledDeck(rng);
  return { card, deck: rest };
}
