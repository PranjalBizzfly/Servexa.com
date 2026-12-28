import type { EEntry } from "@/lib/enriched";
import { ContentSections, Faq } from "./Flow";

/** Extra written sections and questions for a page, laid out by their shape (see Flow). */
export default function Extra({ entry, start = 0 }: { entry?: EEntry; start?: number }) {
  if (!entry) return null;
  return (
    <>
      <ContentSections sections={entry.sections} start={start} />
      <Faq items={entry.faq} />
    </>
  );
}
