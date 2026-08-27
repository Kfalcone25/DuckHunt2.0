type StatRowProps = {
  label: string;
  value: string | number;
};

export default function StatRow({ label, value }: StatRowProps) {
  return (
    <div className="flex items-center justify-between rounded-2xl bg-white/5 px-3 py-2">
      <span className="text-white/70">{label}</span>
      <span className="font-bold text-white">{value}</span>
    </div>
  );
}
