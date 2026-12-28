"use client";
import { useEffect, useRef, useState } from "react";
import { SITE } from "@/content/pages";
// the dialog opens with the contact pages' curtain reveal (signature.css, "warm and welcoming")
import "./signature/signature.css";

/**
 * Book Demo popup, site-wide. Every link to the booking page (Book a Demo, Book A Call, Watch Demo) opens the
 * booking page in a centred dialog instead of leaving the site. Ctrl/Cmd/Shift-click and middle-click still open
 * it normally, and without JavaScript the links work as plain links.
 * The native <dialog> gives a focus trap, Esc to close and a backdrop; clicking the backdrop also closes it.
 * While it is open the page behind does not scroll; on short screens the booking page scrolls inside the dialog.
 */
function lockScroll(lock: boolean) {
  const root = document.documentElement;
  if (lock) {
    // Keep the layout still when the scrollbar disappears.
    root.style.setProperty("--bd-gap", `${window.innerWidth - root.clientWidth}px`);
    root.classList.add("bd-lock");
  } else root.classList.remove("bd-lock");
}

export default function BookDemo() {
  const ref = useRef<HTMLDialogElement>(null);
  const [src, setSrc] = useState<string | null>(null);
  const opener = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element).closest?.("a[href]") as HTMLAnchorElement | null;
      if (!a || !a.href.startsWith(SITE.app.bookCall) || a.target === "_blank" || a.closest("dialog")) return;
      e.preventDefault();
      opener.current = a;
      setSrc(a.href);
      lockScroll(true);
      ref.current?.showModal();
    };
    document.addEventListener("click", onClick);
    return () => {
      document.removeEventListener("click", onClick);
      lockScroll(false);
    };
  }, []);

  const close = () => ref.current?.close();

  return (
    <dialog
      ref={ref}
      aria-labelledby="book-demo-title"
      onClose={() => {
        lockScroll(false);
        opener.current?.focus({ preventScroll: true });
      }}
      onClick={(e) => { if (e.target === ref.current) close(); }}
      className="book-demo m-auto max-h-[calc(100dvh-24px)] w-[min(960px,calc(100vw-24px))] max-w-none flex-col overflow-hidden open:flex rounded-2xl border border-line bg-white p-0 text-ink shadow-2xl backdrop:bg-[rgb(6_11_22/.6)] backdrop:backdrop-blur-sm"
    >
      <div className="flex shrink-0 items-center justify-between gap-4 border-b border-line px-5 py-3.5">
        <div>
          <h2 id="book-demo-title" className="text-lg font-bold">Book a Demo</h2>
          <p className="hidden text-sm text-muted sm:block">Choose a time that suits you to walk through Frubia with the team.</p>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <a href={src ?? SITE.app.bookCall} target="_blank" rel="noopener noreferrer" className="hidden text-sm font-semibold text-accent2 underline sm:inline">Open in a new tab</a>
          <button type="button" onClick={close} aria-label="Close" autoFocus className="grid h-9 w-9 place-items-center rounded-full border border-line text-xl leading-none hover:bg-ice">×</button>
        </div>
      </div>
      {src && <iframe title="Book a demo with Frubia" src={src} className="block h-[min(78dvh,720px)] min-h-0 w-full flex-auto bg-white" />}
    </dialog>
  );
}
