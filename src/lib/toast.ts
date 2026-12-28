// Site-wide notifications. Any client component calls toast(); <Toaster /> in the root layout shows them.
// A browser event keeps the two apart, so a form needs no provider or context to report its result.

export type ToastKind = "success" | "error";
export type Toast = { kind: ToastKind; title: string; text?: string };

export const TOAST_EVENT = "frubia-toast";

/** Show a notification. Call it only after the server has answered, so success is never claimed early. */
export function toast(t: Toast) {
  if (typeof window !== "undefined") window.dispatchEvent(new CustomEvent<Toast>(TOAST_EVENT, { detail: t }));
}

/** Messages per form, so every form says the same kind of thing. */
export const FORM_MESSAGES = {
  contact: { title: "Your message has been submitted successfully!", text: "Thank you for contacting Frubia. Our team will reply to the email address you gave." },
  inquiry: { title: "Your inquiry has been submitted successfully!", text: "Our sales team will get back to you about your inquiry." },
  support: { title: "Your support request has been submitted successfully!", text: "Our support team will look into it and reply by email." },
  demo: { title: "Your demo request has been submitted successfully!", text: "We will confirm your demo time by email." },
  feedback: { title: "Thank you! Your feedback has been submitted successfully!", text: "We read every piece of feedback." },
  registration: { title: "Your registration has been completed successfully!", text: "You can now sign in to your Frubia workspace." },
} as const;
export type FormKind = keyof typeof FORM_MESSAGES;
