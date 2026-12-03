// Same mark as the logo on servexa.oxo1.com: /logo.png on a white rounded tile, white wordmark ; navy wordmark when onLight.
export default function Logo({ onLight = false }: { onLight?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2.5">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/logo.png" width={28} height={28} alt="" aria-hidden="true" className="block shrink-0 rounded-lg bg-white object-contain p-[3px]" />
      <span className={`text-xl font-extrabold tracking-[-0.01em] ${onLight ? "text-navy" : "text-white"}`}>Servexa</span>
    </span>
  );
}
