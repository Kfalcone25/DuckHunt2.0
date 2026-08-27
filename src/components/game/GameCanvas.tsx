"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import CenterOverlay from "./CenterOverlay";
import DuckSprite from "./DuckSprite";
import ForegroundGrass from "./ForegroundGrass";
import GameOverOverlay from "./GameOverOverlay";
import HudPill from "./HudPill";
import InfoCard from "./InfoCard";
import MenuOverlay from "./MenuOverlay";
import ParallaxMountains from "./ParallaxMountains";
import SkyDecor from "./SkyDecor";
import StatRow from "./StatRow";
import {
  GAME_HEIGHT,
  GAME_WIDTH,
  INITIAL_LIVES,
  MAX_AMMO,
  MAX_DUCKS,
  RELOAD_MS,
  ROUND_LENGTH_MS,
  SPAWN_EVERY_MS,
} from "@/lib/game/constants";
import { getBestScore, saveBestScore } from "@/lib/game/storage";
import { Duck, FloatingText, GameState } from "@/lib/game/types";

export default function GameCanvas() {
  const [gameState, setGameState] = useState<GameState>("menu");
  const [ducks, setDucks] = useState<Duck[]>([]);
  const [score, setScore] = useState(0);
  const [round, setRound] = useState(1);
  const [lives, setLives] = useState(INITIAL_LIVES);
  const [ammo, setAmmo] = useState(MAX_AMMO);
  const [combo, setCombo] = useState(0);
  const [bestScore, setBestScore] = useState<number>(() => getBestScore());
  const [floatingTexts, setFloatingTexts] = useState<FloatingText[]>([]);
  const [countdown, setCountdown] = useState(3);
  const [timeLeftMs, setTimeLeftMs] = useState(ROUND_LENGTH_MS);
  const [shotsFired, setShotsFired] = useState(0);
  const [ducksHit, setDucksHit] = useState(0);
  const [flashCrosshair, setFlashCrosshair] = useState(false);

  const gameAreaRef = useRef<HTMLDivElement | null>(null);
  const crosshairElRef = useRef<HTMLDivElement | null>(null);
  const mousePosRef = useRef({ x: GAME_WIDTH / 2, y: GAME_HEIGHT / 2 });

  const animationRef = useRef<number | null>(null);
  const lastFrameRef = useRef<number>(0);
  const spawnTimerRef = useRef<number>(0);
  const reloadTimerRef = useRef<number>(0);
  const duckIdRef = useRef(1);
  const textIdRef = useRef(1);
  const roundStartRef = useRef<number>(0);

  useEffect(() => {
    saveBestScore(bestScore);
  }, [bestScore]);

  const accuracy = useMemo(() => {
    if (shotsFired === 0) return 100;
    return Math.max(0, Math.round((ducksHit / shotsFired) * 100));
  }, [ducksHit, shotsFired]);

  const positionCrosshair = useCallback((x: number, y: number) => {
    const el = crosshairElRef.current;
    if (!el) return;

    const leftPercent = (x / GAME_WIDTH) * 100;
    const topPercent = (y / GAME_HEIGHT) * 100;

    el.style.left = `${leftPercent}%`;
    el.style.top = `${topPercent}%`;
  }, []);

  const createDuck = useCallback((level: number): Duck => {
    const fromLeft = Math.random() > 0.5;
    const size = 54 + Math.random() * 26;
    const speedBoost = 0.25 * (level - 1);
    const x = fromLeft ? -size : GAME_WIDTH + size;
    const y = 120 + Math.random() * (GAME_HEIGHT - 320);

    return {
      id: duckIdRef.current++,
      x,
      y,
      size,
      speedX: (2.6 + Math.random() * 1.6 + speedBoost) * (fromLeft ? 1 : -1),
      speedY: (Math.random() - 0.5) * (1.5 + level * 0.15),
      direction: fromLeft ? 1 : -1,
      wingOffset: Math.random() * Math.PI * 2,
      hue: 30 + Math.random() * 50,
      alive: true,
    };
  }, []);

  const addFloatingText = useCallback((x: number, y: number, text: string) => {
    const item: FloatingText = {
      id: textIdRef.current++,
      x,
      y,
      text,
      createdAt: performance.now(),
    };

    setFloatingTexts((prev) => [...prev, item]);
  }, []);

  const resetGameState = useCallback(() => {
    setDucks([]);
    setScore(0);
    setRound(1);
    setLives(INITIAL_LIVES);
    setAmmo(MAX_AMMO);
    setCombo(0);
    setShotsFired(0);
    setDucksHit(0);
    setFloatingTexts([]);
    setTimeLeftMs(ROUND_LENGTH_MS);
    setCountdown(3);
    setFlashCrosshair(false);

    mousePosRef.current = { x: GAME_WIDTH / 2, y: GAME_HEIGHT / 2 };

    spawnTimerRef.current = 0;
    reloadTimerRef.current = 0;
    lastFrameRef.current = 0;
    roundStartRef.current = 0;

    requestAnimationFrame(() => {
      positionCrosshair(mousePosRef.current.x, mousePosRef.current.y);
    });
  }, [positionCrosshair]);

  const startGame = useCallback(() => {
    resetGameState();
    setGameState("countdown");
  }, [resetGameState]);

  useEffect(() => {
    positionCrosshair(mousePosRef.current.x, mousePosRef.current.y);
  }, [positionCrosshair]);

  useEffect(() => {
    if (gameState !== "countdown") return;

    const timer = window.setTimeout(() => {
      if (countdown <= 1) {
        roundStartRef.current = performance.now();
        setTimeLeftMs(ROUND_LENGTH_MS);
        setGameState("playing");
        setCountdown(3);
      } else {
        setCountdown((prev) => prev - 1);
      }
    }, 700);

    return () => window.clearTimeout(timer);
  }, [countdown, gameState]);

  useEffect(() => {
    if (gameState !== "playing") return;

    const tick = (time: number) => {
      if (!lastFrameRef.current) {
        lastFrameRef.current = time;
      }

      const delta = time - lastFrameRef.current;
      lastFrameRef.current = time;

      spawnTimerRef.current += delta;
      reloadTimerRef.current += delta;

      const elapsed = time - roundStartRef.current;
      const left = Math.max(0, ROUND_LENGTH_MS - elapsed);
      setTimeLeftMs(left);

      if (left <= 0) {
        const nextRound = round + 1;
        setRound(nextRound);
        setAmmo(MAX_AMMO);
        setCombo(0);
        roundStartRef.current = time;
        setTimeLeftMs(ROUND_LENGTH_MS);
        addFloatingText(GAME_WIDTH / 2, 120, `ROUND ${nextRound}`);
      }

      if (ammo === 0 && reloadTimerRef.current >= RELOAD_MS) {
        reloadTimerRef.current = 0;
        setAmmo(MAX_AMMO);
        addFloatingText(
          mousePosRef.current.x,
          mousePosRef.current.y - 20,
          "RELOAD",
        );
      }

      if (spawnTimerRef.current >= SPAWN_EVERY_MS) {
        spawnTimerRef.current = 0;
        setDucks((prev) => {
          if (prev.length >= MAX_DUCKS) return prev;
          return [...prev, createDuck(round)];
        });
      }

      setDucks((prev) => {
        const next: Duck[] = [];
        let missedThisFrame = 0;

        for (const duck of prev) {
          const nx = duck.x + duck.speedX * (delta / 16.67);
          const ny =
            duck.y +
            duck.speedY * (delta / 16.67) +
            Math.sin(time / 120 + duck.wingOffset) * 0.7;

          const bouncedY = ny < 80 || ny > GAME_HEIGHT - 220;

          const updated: Duck = {
            ...duck,
            x: nx,
            y: bouncedY ? duck.y : ny,
            speedY: bouncedY ? duck.speedY * -1 : duck.speedY,
            wingOffset: duck.wingOffset + delta * 0.02,
          };

          const escaped = updated.x < -140 || updated.x > GAME_WIDTH + 140;
          if (escaped) {
            missedThisFrame += 1;
            continue;
          }

          next.push(updated);
        }

        if (missedThisFrame > 0) {
          setLives((prevLives) => {
            const nextLives = Math.max(0, prevLives - missedThisFrame);

            if (nextLives === 0) {
              setGameState("gameover");
              setBestScore((prevBest) => Math.max(prevBest, score));
            }

            return nextLives;
          });

          setCombo(0);
        }

        return next;
      });

      setFloatingTexts((prev) =>
        prev.filter((item) => time - item.createdAt < 700),
      );
      animationRef.current = requestAnimationFrame(tick);
    };

    animationRef.current = requestAnimationFrame(tick);

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }

      animationRef.current = null;
      lastFrameRef.current = 0;
    };
  }, [addFloatingText, ammo, createDuck, gameState, round, score]);

  const updateMousePosition = useCallback(
    (clientX: number, clientY: number) => {
      const area = gameAreaRef.current;
      if (!area) return null;

      const rect = area.getBoundingClientRect();
      const x = ((clientX - rect.left) / rect.width) * GAME_WIDTH;
      const y = ((clientY - rect.top) / rect.height) * GAME_HEIGHT;

      mousePosRef.current = { x, y };
      positionCrosshair(x, y);

      return { x, y };
    },
    [positionCrosshair],
  );

  const shoot = useCallback(
    (clientX: number, clientY: number) => {
      if (gameState !== "playing") return;
      if (!gameAreaRef.current) return;
      if (ammo <= 0) return;

      const pos = updateMousePosition(clientX, clientY);
      if (!pos) return;

      const { x, y } = pos;

      setShotsFired((prev) => prev + 1);
      setAmmo((prev) => Math.max(0, prev - 1));
      setFlashCrosshair(true);

      window.setTimeout(() => {
        setFlashCrosshair(false);
      }, 90);

      let hitDuck = false;

      setDucks((prev) => {
        const survivors: Duck[] = [];

        for (const duck of prev) {
          const centerX = duck.x + duck.size / 2;
          const centerY = duck.y + duck.size / 2;
          const distance = Math.hypot(centerX - x, centerY - y);
          const hitRadius = duck.size * 0.52;

          if (distance <= hitRadius) {
            hitDuck = true;

            const nextCombo = combo + 1;
            const points =
              100 + Math.min(400, (nextCombo - 1) * 50) + round * 15;

            setCombo(nextCombo);
            setScore((prevScore) => {
              const total = prevScore + points;
              setBestScore((prevBest) => Math.max(prevBest, total));
              return total;
            });
            setDucksHit((prevHits) => prevHits + 1);
            addFloatingText(x, y, `+${points}`);
            continue;
          }

          survivors.push(duck);
        }

        return survivors;
      });

      if (!hitDuck) {
        setCombo(0);
        addFloatingText(x, y, "MISS");
      }
    },
    [addFloatingText, ammo, combo, gameState, round, updateMousePosition],
  );

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.code === "Enter" && gameState === "menu") {
        startGame();
      }

      if (event.code === "Space") {
        event.preventDefault();

        if (gameState === "playing") {
          setGameState("paused");
        } else if (gameState === "paused") {
          setGameState("playing");
        }
      }

      if (event.key.toLowerCase() === "r" && gameState === "gameover") {
        startGame();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [gameState, startGame]);

  return (
    <main className="min-h-screen overflow-hidden bg-gradient-to-b from-sky-950 via-sky-800 to-emerald-950 text-white">
      <div className="mx-auto flex min-h-screen w-full max-w-[1500px] flex-col px-4 py-5 lg:px-6">
        <header className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-3xl border border-white/10 bg-black/20 px-5 py-4 shadow-2xl backdrop-blur-md">
          <div>
            <p className="text-xs uppercase tracking-[0.35em] text-emerald-300/80">
              Next.js Browser Game Revamp
            </p>
            <h1 className="text-3xl font-black tracking-tight sm:text-4xl">
              Duck Hunt
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-sm sm:text-base">
            <HudPill label="Score" value={score} />
            <HudPill label="Best" value={bestScore} />
            <HudPill label="Round" value={round} />
            <HudPill label="Lives" value={lives} danger={lives <= 1} />
            <HudPill
              label="Ammo"
              value={`${ammo}/${MAX_AMMO}`}
              danger={ammo === 0}
            />
            <HudPill label="Accuracy" value={`${accuracy}%`} />
          </div>
        </header>

        <div className="grid flex-1 gap-4 xl:grid-cols-[1fr_320px]">
          <section
            ref={gameAreaRef}
            className="relative isolate overflow-hidden rounded-[2rem] border border-white/10 bg-gradient-to-b from-sky-400 via-sky-200 to-emerald-300 shadow-2xl cursor-none"
            style={{ aspectRatio: `${GAME_WIDTH} / ${GAME_HEIGHT}` }}
            onMouseMove={(e) => {
              updateMousePosition(e.clientX, e.clientY);
            }}
            onClick={(e) => shoot(e.clientX, e.clientY)}
          >
            <SkyDecor />
            <ParallaxMountains />
            <ForegroundGrass />

            {ducks.map((duck) => (
              <DuckSprite key={duck.id} duck={duck} />
            ))}

            {floatingTexts.map((item) => (
              <div
                key={item.id}
                className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 text-xl font-black tracking-wide text-white drop-shadow-[0_3px_10px_rgba(0,0,0,0.55)]"
                style={{
                  left: `${(item.x / GAME_WIDTH) * 100}%`,
                  top: `${(item.y / GAME_HEIGHT) * 100}%`,
                  animation: "floatUp 700ms ease-out forwards",
                }}
              >
                {item.text}
              </div>
            ))}

            <div
              ref={crosshairElRef}
              className={`pointer-events-none absolute z-30 h-10 w-10 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 ${
                flashCrosshair ? "scale-110 border-red-500" : "border-white/95"
              } transition-transform duration-75`}
              style={{
                left: "50%",
                top: "50%",
                boxShadow: flashCrosshair
                  ? "0 0 20px rgba(239,68,68,0.7)"
                  : "0 0 18px rgba(255,255,255,0.35)",
              }}
            >
              <span className="absolute left-1/2 top-[-10px] h-2.5 w-0.5 -translate-x-1/2 bg-white" />
              <span className="absolute bottom-[-10px] left-1/2 h-2.5 w-0.5 -translate-x-1/2 bg-white" />
              <span className="absolute left-[-10px] top-1/2 h-0.5 w-2.5 -translate-y-1/2 bg-white" />
              <span className="absolute right-[-10px] top-1/2 h-0.5 w-2.5 -translate-y-1/2 bg-white" />
            </div>

            <div className="absolute left-5 top-5 z-20 h-3 w-[32%] overflow-hidden rounded-full bg-black/20 ring-1 ring-white/20">
              <div
                className="h-full rounded-full bg-gradient-to-r from-emerald-400 via-yellow-300 to-orange-400 transition-all"
                style={{ width: `${(timeLeftMs / ROUND_LENGTH_MS) * 100}%` }}
              />
            </div>

            {gameState === "menu" && (
              <MenuOverlay onStart={startGame} bestScore={bestScore} />
            )}

            {gameState === "countdown" && (
              <CenterOverlay title={String(countdown)} subtitle="Get ready" />
            )}

            {gameState === "paused" && (
              <CenterOverlay
                title="Paused"
                subtitle="Press Space to continue"
              />
            )}

            {gameState === "gameover" && (
              <GameOverOverlay
                score={score}
                bestScore={bestScore}
                accuracy={accuracy}
                onRestart={startGame}
              />
            )}
          </section>

          <aside className="rounded-[2rem] border border-white/10 bg-black/20 p-5 shadow-2xl backdrop-blur-md">
            <div className="mb-5">
              <p className="text-xs uppercase tracking-[0.35em] text-emerald-300/80">
                Game Flow
              </p>
              <h2 className="mt-1 text-2xl font-black">Arcade Panel</h2>
            </div>

            <div className="space-y-3">
              <InfoCard title="How to play">
                Click flying ducks to score. Missing shots breaks your combo.
                Letting ducks escape costs lives.
              </InfoCard>

              <InfoCard title="Controls">
                Mouse aim + click shoot. Press Space to pause. Press Enter to
                start.
              </InfoCard>

              <InfoCard title="Scoring">
                Longer hit streaks increase points. Each new round slightly
                increases difficulty.
              </InfoCard>
            </div>

            <div className="mt-6 rounded-3xl border border-white/10 bg-white/5 p-4">
              <div className="mb-3 flex items-center justify-between">
                <span className="text-sm uppercase tracking-[0.25em] text-white/60">
                  Live Stats
                </span>
                <span className="rounded-full bg-emerald-400/20 px-3 py-1 text-xs font-semibold text-emerald-200">
                  {gameState.toUpperCase()}
                </span>
              </div>

              <div className="space-y-3 text-sm">
                <StatRow label="Combo" value={`${combo}x`} />
                <StatRow label="Shots Fired" value={shotsFired} />
                <StatRow label="Ducks Hit" value={ducksHit} />
                <StatRow
                  label="Time Left"
                  value={`${Math.ceil(timeLeftMs / 1000)}s`}
                />
              </div>
            </div>

            <div className="mt-6 rounded-3xl border border-amber-300/20 bg-amber-300/10 p-4 text-sm text-amber-100">
              <p className="font-semibold">Next upgrades</p>
              <p className="mt-2 text-amber-50/90">
                Add real sprites, sound effects, difficulty settings, mobile
                controls, and leaderboard persistence.
              </p>
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}
