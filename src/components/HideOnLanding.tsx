"use client";
import { usePathname } from "next/navigation";

/** The landing page at /frubia carries its own footer. */
export default function HideOnLanding({ children }: { children: React.ReactNode }) {
  return usePathname() === "/frubia" ? null : <>{children}</>;
}
