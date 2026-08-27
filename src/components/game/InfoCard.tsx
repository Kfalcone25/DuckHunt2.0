type InfoCardProps = {
  title: string;
  children: React.ReactNode;
};

export default function InfoCard({ title, children }: InfoCardProps) {
  return (
    <div className="rounded-3xl border border-white/10 bg-white/5 p-4">
      <p className="text-sm font-bold uppercase tracking-[0.2em] text-emerald-200">
        {title}
      </p>
      <p className="mt-2 text-sm leading-6 text-white/80">{children}</p>
    </div>
  );
}
