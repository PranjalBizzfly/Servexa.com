import Link from "next/link";

export function Section({ id, label, title, text, children }: { id?: string; label: string; title: string; text?: string; children: React.ReactNode }) {
  return (
    <section id={id} className="wrap scroll-mt-24 py-16 md:py-24">
      <div className="mx-auto mb-10 max-w-2xl text-center">
        <span className="eyebrow">{label}</span>
        <h2 className="mt-4 text-3xl font-bold md:text-4xl">{title}</h2>
        {text && <p className="mt-4 text-muted">{text}</p>}
      </div>
      {children}
    </section>
  );
}

export function Band({ title, text, primary, secondary }: { title: string; text: string; primary: [string, string]; secondary?: [string, string] }) {
  return (
    <div className="wrap py-8">
      <div className="relative overflow-hidden rounded-3xl bg-linear-to-br from-[#1268d0] to-[#0a3a75] px-6 py-12 text-center text-white">
        <span className="orb -left-10 -top-10" aria-hidden="true" />
        <span className="orb -bottom-16 -right-6" aria-hidden="true" />
        <p className="relative text-2xl font-bold md:text-3xl">{title}</p>
        <p className="relative mx-auto mt-3 max-w-xl text-white/85">{text}</p>
        <div className="relative mt-6 flex flex-wrap justify-center gap-3">
          <Link href={primary[1]} className="btn !bg-white !text-[#0a3a75]">{primary[0]}</Link>
          {secondary && <Link href={secondary[1]} className="btn border border-white/40">{secondary[0]}</Link>}
        </div>
      </div>
    </div>
  );
}
