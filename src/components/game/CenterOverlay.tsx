type CenterOverlayProps = {
  title: string;
  subtitle: string;
};

export default function CenterOverlay({ title, subtitle }: CenterOverlayProps) {
  return (
    <div className="absolute inset-0 z-40 flex items-center justify-center bg-black/35 backdrop-blur-sm">
      <div className="rounded-[2rem] border border-white/10 bg-black/45 px-10 py-8 text-center shadow-2xl">
        <p className="text-6xl font-black sm:text-7xl">{title}</p>
        <p className="mt-3 text-lg text-white/80">{subtitle}</p>
      </div>
    </div>
  );
}
