type SplashStatProps = {
  label: string;
  value: string | number;
};

export default function SplashStat({ label, value }: SplashStatProps) {
  return (
    <div className="rounded-3xl border border-white/10 bg-white/5 p-4 text-center">
      <p className="text-xs uppercase tracking-[0.3em] text-white/50">
        {label}
      </p>
      <p className="mt-2 text-2xl font-black text-white">{value}</p>
    </div>
  );
}
