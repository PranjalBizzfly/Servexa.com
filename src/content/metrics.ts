/**
 * Home page metrics strip (src/components/signature/MetricsStrip.tsx).
 * These figures were supplied and approved by the Frubia team on 28 Dec 2026. Change a number here and the
 * count-up, the SLA ring and the rating stars all follow.
 */
export type Metric = { value: number; decimals?: number; prefix?: string; suffix?: string; label: string; note: string; viz: "speed" | "ring" | "stars" | "live" };

export const METRICS: Metric[] = [
  { value: 30, prefix: "< ", suffix: "s", label: "Average First Response", note: "Chats are picked up while the customer is still on the page.", viz: "speed" },
  { value: 99.9, decimals: 1, suffix: "%", label: "SLA Compliance", note: "Response targets met across live conversations.", viz: "ring" },
  { value: 4.9, decimals: 1, suffix: "/5", label: "Customer Satisfaction", note: "Average rating customers give when a chat closes.", viz: "stars" },
  { value: 24, suffix: "/7", label: "Always-On Coverage", note: "The chat widget stays live around the clock.", viz: "live" },
];
