import { BEST_SCORE_KEY } from "./constants";

export function getBestScore(): number {
  if (typeof window === "undefined") return 0;

  const raw = localStorage.getItem(BEST_SCORE_KEY);
  const parsed = Number(raw ?? "0");

  return Number.isFinite(parsed) ? parsed : 0;
}

export function saveBestScore(score: number): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(BEST_SCORE_KEY, String(score));
}
