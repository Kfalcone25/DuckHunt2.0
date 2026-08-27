import { Duck } from "@/lib/game/types";
import { GAME_HEIGHT, GAME_WIDTH } from "@/lib/game/constants";

type DuckSpriteProps = {
  duck: Duck;
};

export default function DuckSprite({ duck }: DuckSpriteProps) {
  const wing = Math.sin(duck.wingOffset) * 12;

  return (
    <div
      className="pointer-events-none absolute"
      style={{
        left: `${(duck.x / GAME_WIDTH) * 100}%`,
        top: `${(duck.y / GAME_HEIGHT) * 100}%`,
        width: `${(duck.size / GAME_WIDTH) * 100}%`,
        height: `${(duck.size / GAME_HEIGHT) * 100}%`,
        transform: `scaleX(${duck.direction})`,
      }}
    >
      <div className="relative h-full w-full">
        <div
          className="absolute left-[12%] top-[26%] h-[26%] w-[38%] rounded-full bg-emerald-900"
          style={{ filter: "drop-shadow(0 5px 10px rgba(0,0,0,0.25))" }}
        />
        <div className="absolute left-[36%] top-[34%] h-[22%] w-[42%] rounded-full bg-emerald-950" />
        <div className="absolute left-[65%] top-[28%] h-[16%] w-[16%] rounded-full bg-emerald-950" />
        <div className="absolute left-[77%] top-[32%] h-[7%] w-[11%] skew-x-[25deg] bg-orange-400" />
        <div className="absolute left-[70%] top-[33%] h-[4%] w-[4%] rounded-full bg-white" />
        <div
          className="absolute left-[28%] top-[16%] h-[16%] w-[30%] rounded-full bg-[rgba(16,185,129,0.9)]"
          style={{
            transform: `rotate(${wing}deg)`,
            transformOrigin: "right center",
          }}
        />
        <div
          className="absolute left-[24%] top-[44%] h-[14%] w-[28%] rounded-full bg-[rgba(5,150,105,0.85)]"
          style={{
            transform: `rotate(${-wing}deg)`,
            transformOrigin: "right center",
          }}
        />
      </div>
    </div>
  );
}
