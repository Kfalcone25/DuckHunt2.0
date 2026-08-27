type HudPillProps = {
  label: string;
  value: string | number;
  danger?: boolean;
};

export default function HudPill({
  label,
  value,
  danger = false,
}: HudPillProps) {
  return (
    <div
      className={`rounded-full px-4 py-2 shadow-lg ring-1 ${
        danger
          ? "bg-red-400/15 text-red-100 ring-red-300/30"
          : "bg-white/10 text-white ring-white/15"
      }`}
    >
      <span className="mr-2 text-xs uppercase tracking-[0.2em] text-white/60">
        {label}
      </span>
      <span className="text-lg font-black">{value}</span>
    </div>
  );
}
