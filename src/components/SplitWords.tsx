import { Fragment } from "react";

// Server-rendered word-by-word reveal. Real spaces stay between words, so the text reads normally.
export default function SplitWords({ text, start = 0 }: { text: string; start?: number }) {
  return text.split(" ").map((word, i) => (
    <Fragment key={i}>
      {i > 0 && " "}
      <span className="split-word" style={{ animationDelay: `${(start + i) * 70}ms` }}>{word}</span>
    </Fragment>
  ));
}
