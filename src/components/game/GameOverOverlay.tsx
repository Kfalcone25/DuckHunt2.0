import SplashStat from "./SplashStat";

type GameOverOverlayProps = {
  score: number;
  bestScore: number;
  accuracy: number;
  onRestart: () => void;
};

export default function GameOverOverlay({
  score,
  bestScore,
  accuracy,
  onRestart,
}: GameOverOverlayProps) {
  return (
    <div className="absolute inset-0 z-40 flex items-center justify-center bg-black/45 backdrop-blur-sm">
      <div className="mx-4 w-full max-w-xl rounded-[2rem] border border-white/10 bg-slate-950/80 p-8 text-center shadow-2xl">
        <p className="text-sm uppercase tracking-[0.4em] text-red-300/70">
          Round Over
        </p>
        <h2 className="mt-2 text-5xl font-black">Game Over</h2>

        <div className="mt-6 grid gap-3 sm:grid-cols-3">
          <SplashStat label="Score" value={score} />
          <SplashStat label="Best" value={bestScore} />
          <SplashStat label="Accuracy" value={`${accuracy}%`} />
        </div>

        <button
          onClick={onRestart}
          className="mt-8 rounded-full bg-white px-8 py-4 text-lg font-black text-slate-950 shadow-xl transition hover:scale-[1.02]"
        >
          Play Again
        </button>

        <p className="mt-3 text-sm text-white/60">
          You can also press R to restart.
        </p>
      </div>
    </div>
  );
}
