// Every lead form that is sent to Salesforge. Adding a form = one entry here, plus one
// sendLeadToSalesforge() call in its submit handler (and salesforgeTracking() in its JSON).
// Not sent: none. The only other inputs on the site are search boxes and a comparison slider.

export type LeadKey = "name" | "first_name" | "last_name" | "phone" | "email" | "city" | "state" | "pincode" | "language" | "notes";

export type FormEntry = {
  name: string;
  /** Salesforge lead key -> this form's field name. */
  fields: Partial<Record<LeadKey, string>>;
  extras?: string[];
  product?: { fixed: string } | { field: string; options: string[] } | { fromPage: true };
  route?: string;
};

export const SALESFORGE_FORMS: Record<string, FormEntry> = {
  contact: {
    name: "Send A Message",
    fields: { name: "name", phone: "phone", email: "email", notes: "message" },
    extras: ["company", "website", "country", "topic", "topicOther"],
  },
};
