import SplashStat from "./SplashStat";

type MenuOverlayProps = {
  onStart: () => void;
  bestScore: number;
};

export default function MenuOverlay({ onStart, bestScore }: MenuOverlayProps) {
  return (
    <div className="absolute inset-0 z-40 flex items-center justify-center bg-black/30 backdrop-blur-sm">
      <div className="mx-4 w-full max-w-2xl rounded-[2rem] border border-white/10 bg-slate-950/75 p-8 shadow-2xl">
        <div className="text-center">
          <p className="text-sm uppercase tracking-[0.5em] text-emerald-300/80">
            Arcade Revival
          </p>
          <h2 className="mt-3 text-5xl font-black tracking-tight sm:text-7xl">
            Duck Hunt
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-base leading-7 text-white/75 sm:text-lg">
            A modern browser remake with cleaner visuals, better game flow,
            combo scoring, round progression, and a polished HUD.
          </p>
        </div>

        <div className="mt-8 grid gap-3 sm:grid-cols-3">
          <SplashStat label="Best Score" value={bestScore} />
          <SplashStat label="Ammo" value="6 shots" />
          <SplashStat label="Rounds" value="Endless" />
        </div>

        <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <button
            onClick={onStart}
            className="rounded-full bg-emerald-400 px-8 py-4 text-lg font-black text-slate-950 shadow-xl transition hover:scale-[1.02]"
          >
            Start Hunt
          </button>
          <div className="rounded-full border border-white/15 bg-white/5 px-5 py-4 text-sm text-white/70">
            Press <span className="font-bold text-white">Enter</span> to start
          </div>
        </div>
      </div>
    </div>
  );
}
