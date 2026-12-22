import type { Game, Seat } from './types.ts';
import { scores, winners } from './engine.ts';

/** Final standings, most cookies first. Tied players share a place. */
export function ranking(game: Game): { player: number; cookies: number; place: number }[] {
  const totals = scores(game);
  return totals
    .map((cookies, player) => ({ player, cookies, place: 1 + totals.filter((t) => t > cookies).length }))
    .sort((a, b) => a.place - b.place);
}

export function shareText(game: Game, seats: Seat[]): string {
  const won = winners(game).map((p) => seats[p].name);
  const title = won.length > 1 ? `${won.join(' and ')} shared the cookies` : `${won[0]} won`;
  const list = ranking(game).map(({ player, cookies }) => `${seats[player].name} ${cookies}`);
  return `🍪 ${title} in Biskut Box!\n${list.join(', ')}`;
}

/** Opens the phone's share sheet, or copies the text where there is none. */
export async function shareResult(game: Game, seats: Seat[]): Promise<'shared' | 'copied' | 'cancelled' | 'failed'> {
  const data = { title: 'Biskut Box', text: shareText(game, seats), url: location.href };
  if (navigator.share) {
    try {
      await navigator.share(data);
      return 'shared';
    } catch (e) {
      if (e instanceof DOMException && e.name === 'AbortError') return 'cancelled';
    }
  }
  try {
    await navigator.clipboard.writeText(`${data.text}\n${data.url}`);
    return 'copied';
  } catch {
    return 'failed';
  }
}
