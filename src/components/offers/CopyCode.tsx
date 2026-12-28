"use client";
import { useEffect, useState } from "react";
import Icon from "../Icon";

/** A promo code with a one-click Copy button. Falls back to selecting the code if the clipboard is blocked. */
export default function CopyCode({ code }: { code: string }) {
  const [state, setState] = useState<"idle" | "copied" | "failed">("idle");

  useEffect(() => {
    if (state === "idle") return;
    const t = setTimeout(() => setState("idle"), 2000);
    return () => clearTimeout(t);
  }, [state]);

  const copy = async (e: React.MouseEvent<HTMLButtonElement>) => {
    const codeEl = e.currentTarget.parentElement?.querySelector("code");
    try {
      await navigator.clipboard.writeText(code);
      setState("copied");
    } catch {
      // No clipboard permission: select the code so the user can press Ctrl+C.
      if (codeEl) { const r = document.createRange(); r.selectNodeContents(codeEl); const s = getSelection(); s?.removeAllRanges(); s?.addRange(r); }
      setState("failed");
    }
  };

  return (
    <div className="of-code-row">
      <span className="of-code-label">Promo code</span>
      <code className="of-code-val">{code}</code>
      <button type="button" className={`of-copy${state === "copied" ? " is-copied" : ""}`} onClick={copy} aria-label={`Copy code ${code}`}>
        <Icon name={state === "copied" ? "check" : "log"} className="h-4 w-4" />
        {state === "copied" ? "Copied" : state === "failed" ? "Press Ctrl+C" : "Copy"}
      </button>
      <span className="sr-only" role="status" aria-live="polite">{state === "copied" ? "Code copied" : state === "failed" ? "Press Ctrl+C to copy the selected code" : ""}</span>
    </div>
  );
}
