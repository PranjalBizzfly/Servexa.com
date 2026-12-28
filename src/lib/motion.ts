/**
 * Which page family a path belongs to. Each family has its own motion language: Motion3D picks its scroll reveals
 * from it, and <html data-motion="…"> lets CSS scope page-specific effects (see src/components/signature/).
 */
export type MotionFamily = "home" | "about" | "platform" | "features" | "roles" | "guide" | "pricing" | "contact" | "recognition" | "default";

export function motionFamily(path: string): MotionFamily {
  if (path === "/") return "home";
  if (path === "/company/about-frubia") return "about";
  if (path.startsWith("/platform")) return "platform";
  if (path === "/features" || path.startsWith("/features/")) return "features";
  if (path.startsWith("/teams-and-roles")) return "roles";
  if (path.startsWith("/product-guide")) return "guide";
  if (path.startsWith("/pricing")) return "pricing";
  if (path === "/company/contact-sales" || path.startsWith("/contact-sales") || path.startsWith("/support/contact")) return "contact";
  if (path.startsWith("/about-frubia/awards")) return "recognition";
  return "default";
}
