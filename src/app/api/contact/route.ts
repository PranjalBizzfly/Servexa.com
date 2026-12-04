import { after } from "next/server";
import { handleContact } from "@/lib/contact-handler";

// Time limit for the response plus the background send.
export const maxDuration = 60;

export async function POST(request: Request) {
  // Retries are held in memory: a restart or deploy loses them. This runs on serverless, so there are
  // 2 retries, not 3 (worst case 3 x 10 s + 1 s + 5 s = 36 s, inside maxDuration). A queue would do better.
  return handleContact(request, { defer: after, salesforge: { retries: 2 } });
}
