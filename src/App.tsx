import { useCallback, useEffect, useState } from 'react';
import type { Game, GameConfig, GameStatus, HighCard, Player } from '@/game/types';
import { BOARD_SIZES, COMPUTER_CARD_MS, COMPUTER_LINE_MS, GAME_OVER_MS, TOO_BIG_MS } from '@/game/constants';
import { defaultConfig, drawCard, drawHighCard, drawLine, newGame, passTurn, rematchStarter } from '@/game/engine';
import { chooseLine } from '@/game/ai';
import { playSound, vibrate } from '@/game/sound';
import { loadConfig, loadGame, loadMuted, saveConfig, saveGame, saveMuted } from '@/game/storage';
import { HomeScreen } from '@/components/HomeScreen';
import { GameSetup } from '@/components/GameSetup';
import { HighCardScreen } from '@/components/HighCardScreen';
import { GameBoard } from '@/components/GameBoard';
import { GameResults } from '@/components/GameResults';
import { Confetti } from '@/components/Confetti';

export default function App() {
  const [status, setStatus] = useState<GameStatus>('home');
  const [config, setConfig] = useState<GameConfig>(() => loadConfig() ?? defaultConfig());
  const [highCard, setHighCard] = useState<HighCard | null>(null);
  const [game, setGame] = useState<Game | null>(null);
  const [saved, setSaved] = useState(loadGame);
  const [muted, setMuted] = useState(loadMuted);
  const [celebrate, setCelebrate] = useState(false);

  const sound = useCallback(
    (...args: Parameters<typeof playSound>) => {
      if (!muted) playSound(...args);
    },
    [muted]
  );
  const flipSound = useCallback(() => sound('card'), [sound]);

  const toggleMute = () => {
    setMuted(!muted);
    saveMuted(!muted);
    if (muted) playSound('card');
  };

  const enterFullscreen = () => {
    // must run inside the click; iPhone Safari has no element fullscreen, so it just stays windowed
    if (!document.fullscreenElement) document.documentElement.requestFullscreen?.().catch(() => {});
  };
  const leaveFullscreen = () => {
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
  };

  const startSetup = (cfg: GameConfig) => {
    enterFullscreen();
    setConfig(cfg);
    saveConfig(cfg);
    setHighCard(drawHighCard(cfg.seats.length));
    setStatus('highcard');
  };
  const startGame = (starter: Player) => {
    enterFullscreen();
    setGame(newGame(config.seats.length, BOARD_SIZES[config.size], starter));
    setStatus('playing');
  };
  const continueGame = () => {
    if (!saved) return;
    enterFullscreen();
    setConfig(saved.config);
    setGame(saved.game);
    setStatus('playing');
  };

  // Keep an unfinished game, so closing the browser or a phone call does not lose it.
  useEffect(() => {
    if (status === 'playing' && game) saveGame(game.phase === 'over' ? null : { config, game });
  }, [status, game, config]);

  const takeCard = useCallback(
    (g: Game) => {
      const next = drawCard(g);
      if (next === g) return;
      sound('card');
      vibrate(15);
      setGame(next);
    },
    [sound]
  );
  const putLine = useCallback(
    (g: Game, line: number) => {
      const next = drawLine(g, line);
      if (next === g) return;
      const won = next.turnWon > g.turnWon;
      sound('line', next.turnLines.length);
      if (won) sound('cookie');
      vibrate(won ? 40 : 10);
      setGame(next);
    },
    [sound]
  );

  // Computer players take their turn one step at a time, slowly enough to follow.
  useEffect(() => {
    if (status !== 'playing' || !game || (game.phase !== 'draw' && game.phase !== 'lines')) return;
    const { kind } = config.seats[game.turn];
    if (kind === 'human') return;
    const drawing = game.phase === 'draw';
    const t = window.setTimeout(
      () => (drawing ? takeCard(game) : putLine(game, chooseLine(game, kind))),
      drawing || game.turnLines.length === 0 ? COMPUTER_CARD_MS : COMPUTER_LINE_MS
    );
    return () => window.clearTimeout(t);
  }, [status, game, config, takeCard, putLine]);

  // A card that is too big stays on show for a moment, then the next player tries.
  useEffect(() => {
    if (status !== 'playing' || game?.phase !== 'toobig') return;
    const t = window.setTimeout(() => setGame(passTurn(game)), TOO_BIG_MS);
    return () => window.clearTimeout(t);
  }, [status, game]);

  // Leave the full board on screen for a moment before the results.
  const over = status === 'playing' && game?.phase === 'over';
  useEffect(() => {
    if (!over) return;
    const t = window.setTimeout(() => {
      sound('win');
      setStatus('results');
    }, GAME_OVER_MS);
    return () => window.clearTimeout(t);
  }, [over, sound]);

  useEffect(() => {
    if (status !== 'results') return;
    setCelebrate(true);
    const t = window.setTimeout(() => setCelebrate(false), 5000);
    return () => window.clearTimeout(t);
  }, [status]);

  const goHome = () => {
    leaveFullscreen();
    setSaved(loadGame());
    setStatus('home');
  };
  const toSetup = () => {
    leaveFullscreen();
    setStatus('setup');
  };
  const quit = () => {
    saveGame(null);
    toSetup();
  };

  return (
    <>
      {status === 'home' && (
        <HomeScreen muted={muted} onToggleMute={toggleMute} onNewGame={toSetup} onContinue={saved ? continueGame : undefined} />
      )}
      {status === 'setup' && <GameSetup initial={config} onCancel={goHome} onStart={startSetup} />}
      {status === 'highcard' && highCard && (
        <HighCardScreen
          seats={config.seats}
          highCard={highCard}
          onFlip={flipSound}
          onCancel={toSetup}
          onStart={() => startGame(highCard.starter)}
        />
      )}
      {status === 'playing' && game && (
        <GameBoard
          game={game}
          seats={config.seats}
          muted={muted}
          onToggleMute={toggleMute}
          onCard={() => takeCard(game)}
          onLine={(line) => putLine(game, line)}
          onQuit={quit}
        />
      )}
      {status === 'results' && game && (
        <>
          {celebrate && <Confetti />}
          <GameResults game={game} seats={config.seats} onPlayAgain={() => startGame(rematchStarter(game))} onNewGame={goHome} />
        </>
      )}
    </>
  );
}
