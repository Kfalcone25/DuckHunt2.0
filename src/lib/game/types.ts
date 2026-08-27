export type GameState = "menu" | "countdown" | "playing" | "paused" | "gameover";

export type Duck = {
  id: number;
  x: number;
  y: number;
  size: number;
  speedX: number;
  speedY: number;
  direction: 1 | -1;
  wingOffset: number;
  hue: number;
  alive: boolean;
};

export type FloatingText = {
  id: number;
  x: number;
  y: number;
  text: string;
  createdAt: number;
};