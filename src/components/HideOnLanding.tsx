"use client";
import { usePathname } from "next/navigation";

/** The landing page at /servexa carries its own footer. */
export default function HideOnLanding({ children }: { children: React.ReactNode }) {
  return usePathname() === "/servexa" ? null : <>{children}</>;
}
