import { kbDocs } from "@/lib/ask/kb";

// Written once at build time as a plain static file (/ask-index.json). No server code runs when it is requested.
export const dynamic = "force-static";

export function GET() {
  return Response.json(kbDocs());
}
