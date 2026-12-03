/** Typing effect. Every letter is already in place (only opacity changes), so nothing jumps. */
export default function Typed({ text, accent }: { text: string; accent: string }) {
  let i = 0;
  const type = (part: string, cls = "") =>
    part.split(" ").map((word, w) => (
      <span key={`${cls}${w}`}>
        <span className="inline-block whitespace-nowrap">
          {[...word].map((ch, c) => (
            <span key={c} className={`typed ${cls}`} style={{ animationDelay: `${i++ * 30}ms` }}>{ch}</span>
          ))}
        </span>{" "}
      </span>
    ));
  return (
    <>
      <span className="sr-only">{`${text} ${accent}`}</span>
      <span aria-hidden="true">{type(text)}{type(accent, "text-accent")}</span>
    </>
  );
}
