/**
 * Page inventory for the Frubia site.
 * Every statement here is derived from https://servexa.oxo1.com/ (landing page copy and the
 * product's own interface text). Nothing is invented: no pricing, statistics, customers,
 * integrations or legal text exist in the source, so none appear here.
 */

import RENAMES from "./renames.json";

export type Group = "platform" | "features" | "roles" | "company";

export type Section = {
  h2: string;
  intro?: string;
  body?: string[];
  cards?: { title: string; text: string }[];
  steps?: { title: string; text: string }[];
};

export type Page = {
  slug: string; // "" = home handled separately
  key: string;
  group: Group;
  label: string; // nav label
  icon: string;
  title: string;
  description: string;
  h1: string;
  lead: string;
  sections: Section[];
  related: string[];
};

export const SITE = {
  name: "Frubia",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://frubia.com",
  tagline: "Smart Support Management Platform",
  /** Public contact address (footer, Email icon). Set NEXT_PUBLIC_CONTACT_EMAIL once the real inbox is confirmed; empty = not shown. */
  email: (process.env.NEXT_PUBLIC_CONTACT_EMAIL ?? "").trim(),
  description:
    "Frubia is a centralized support management platform that connects multiple software products with their support teams.",
  app: {
    login: "https://frubia.com/login",
    signup: "https://frubia.com/signup",
    bookCall: "https://frubia.com/book-a-call",
  },
};

export const GROUPS: Record<Group, { label: string; blurb: string }> = {
  platform: { label: "Platform", blurb: "What Frubia is and how a request travels through it." },
  features: { label: "Features", blurb: "The capabilities that keep every request owned and answered." },
  roles: { label: "Teams & roles", blurb: "What Frubia looks like for each person who works a request." },
  company: { label: "Company", blurb: "About Frubia and how to reach the team." },
};

const RAW_PAGES: Omit<Page, "key">[] = [
  /* ───────────── PLATFORM ───────────── */
  {
    slug: "platform",
    group: "platform",
    label: "Platform overview",
    icon: "layers",
    title: "Frubia Platform | Centralized Support for Every Product",
    description:
      "Frubia connects your software products with their support teams: tickets, live chat, SLAs and routing in one tracked workspace.",
    h1: "One support workspace for every product you run",
    lead:
      "Frubia is a centralized support management platform that connects multiple software products with their support teams. One product or dozens, every request lands in one organized workspace.",
    sections: [
      {
        h2: "What Frubia does",
        body: [
          "Frubia connects your projects with their support teams, helping teams receive, route, track and resolve requests from one centralized platform.",
          "Centralized support for every product: tickets, live chat, SLAs and routing in one tracked workspace.",
        ],
      },
      {
        h2: "Core capabilities",
        intro: "From the first request to the customer's rating, Frubia gives every team and every connected product the same clear, tracked workflow.",
        cards: [
          { title: "One workflow from request to resolution", text: "Every ticket moves through clear stages, with an owner and a full timeline." },
          { title: "SLA clocks that keep promises", text: "Policy targets, paused while waiting on the customer." },
          { title: "Smart assignment", text: "Oldest request first, matched to availability and capacity." },
          { title: "Role-based visibility", text: "Everyone sees only what their role and applications allow." },
          { title: "Live chat inside your product", text: "Customers chat from your app and reach an available agent." },
          { title: "Reports and analytics", text: "Tickets, chats, SLA and satisfaction by team and period." },
          { title: "Feedback after every close", text: "Every closed ticket and chat is rated and reported." },
          { title: "Engineering handoff", text: "Hand tickets to engineering and follow dev, QA and release." },
        ],
      },
      {
        h2: "Every product's tickets and feature requests, one workspace",
        body: [
          "Each product you register connects securely with its own project API key. Tickets and feature ideas from those products land in Frubia automatically, so support teams work from a single place instead of one inbox per product.",
        ],
      },
    ],
    related: ["how-it-works", "features", "roles"],
  },
  {
    slug: "how-it-works",
    group: "platform",
    label: "How it works",
    icon: "flow",
    title: "How Frubia Works | From Connected Product to Resolved Request",
    description:
      "Connect your products, receive requests, route them to the right team, and track every resolution through Frubia.",
    h1: "From connected product to resolved request",
    lead: "Connect your products, receive requests, route them to the right team, and track every resolution through Frubia.",
    sections: [
      {
        h2: "Four steps, one tracked flow",
        steps: [
          { title: "Connect your products", text: "Register each product and connect it securely with its own project API key." },
          { title: "Receive requests", text: "Tickets and feature ideas from your products land in Frubia automatically." },
          { title: "Route to the right team", text: "Requests flow from Manager to Team Leader to Member, so the right person owns each one." },
          { title: "Track to resolution", text: "Follow every request to resolution, with status tracking and a full audit trail." },
        ],
      },
      {
        h2: "Inside the line: intake, route, resolve, quality check",
        steps: [
          { title: "Intake", text: "Every request is captured with its product, customer and context. Nothing falls off the belt." },
          { title: "Route", text: "Assigned automatically to the right team and agent by skill, workload and SLA." },
          { title: "Resolve", text: "Support, managers and developers work it in one place, with the SLA clock running." },
          { title: "Quality check", text: "Verified and closed, then rated by the customer before it leaves the line." },
        ],
      },
      {
        h2: "Every request, owned and answered on time",
        body: ["Connect your products, route to the right team, and track every request to a rating."],
      },
    ],
    related: ["project-connections", "smart-assignment", "ticket-workflow"],
  },

  /* ───────────── FEATURES ───────────── */
  {
    slug: "features/ticket-workflow",
    group: "features",
    label: "Ticket workflow",
    icon: "ticket",
    title: "Ticket Workflow: One Flow from Request to Resolution | Frubia",
    description: "Every Frubia ticket moves through clear stages, with an owner and a full timeline, from intake to a customer rating.",
    h1: "One workflow from request to resolution",
    lead: "Every ticket moves through clear stages, with an owner and a full timeline.",
    sections: [
      {
        h2: "Captured with context",
        body: ["Every request is captured with its product, customer and context, so nothing falls off the belt. Tickets arrive from your connected products automatically."],
      },
      {
        h2: "Owned at every stage",
        body: [
          "Requests flow from Manager to Team Leader to Member, so the right person owns each one. Support, managers and developers work a ticket in one place, with the SLA clock running.",
          "Teams can insert checklists into 'Troubleshooting performed' when they transfer a ticket or chat, or send a ticket to Development.",
        ],
      },
      {
        h2: "Verified, closed, rated",
        body: ["Tickets are verified and closed, then rated by the customer before they leave the line. The rating lands in your reports."],
      },
    ],
    related: ["sla-management", "smart-assignment", "audit-trail"],
  },
  {
    slug: "features/sla-management",
    group: "features",
    label: "SLA management",
    icon: "clock",
    title: "SLA Management: Clocks That Keep Promises | Frubia",
    description: "Set first-response and resolution targets for tickets in Frubia. Clocks pause while waiting on the customer.",
    h1: "SLA clocks that keep promises",
    lead: "Policy targets, paused while waiting on the customer.",
    sections: [
      {
        h2: "First-response and resolution targets",
        body: [
          "SLA policies define first-response and resolution targets for tickets. The most specific active policy that matches a ticket applies.",
          "For chats, the first-response clock starts the moment the customer opens chat from inside your product.",
        ],
      },
      {
        h2: "Fairness built in",
        body: ["Clocks are paused while a ticket is waiting on the customer, so teams are measured on the time they control."],
      },
      {
        h2: "See how you are doing",
        body: ["How tickets are doing against SLA policies is available in Reports & Analytics under SLA performance. Routing also takes SLA into account when assigning work."],
      },
    ],
    related: ["reports-analytics", "smart-assignment", "ticket-workflow"],
  },
  {
    slug: "features/smart-assignment",
    group: "features",
    label: "Smart assignment",
    icon: "route",
    title: "Smart Assignment: Work Moves When Someone's Away | Frubia",
    description: "Frubia routes requests oldest-first, matched to availability and capacity, and moves work when someone is away.",
    h1: "Work moves when someone's away",
    lead: "Oldest request first, matched to availability and capacity. When someone is away, Frubia moves their work using the mode your team picks.",
    sections: [
      {
        h2: "Routed by skill, workload and SLA",
        body: ["Requests are assigned automatically to the right team and agent by skill, workload and SLA. Chats are routed to an available agent with capacity, in seconds."],
      },
      {
        h2: "Pick one mode per team",
        intro: "The ticket never sits with someone who's away. Choose one mode per team:",
        cards: [
          { title: "Auto-switch", text: "The ticket is reassigned automatically to the teammate with the lowest workload." },
          { title: "Open queue", text: "A free teammate claims it from the open queue, visible to available teammates." },
          { title: "Team leader assigns", text: "The team leader assigns the ticket to a teammate." },
        ],
      },
      {
        h2: "Keep the load balanced",
        body: ["Workload and reassignment tools let managers see who is carrying what and move work when needed."],
      },
    ],
    related: ["role-based-access", "sla-management", "team-leader"],
  },
  {
    slug: "features/live-chat",
    group: "features",
    label: "Live chat",
    icon: "chat",
    title: "Live Chat Inside Your Product | Frubia",
    description: "Customers chat from inside your app and reach an available agent. Frubia routes, times and closes the loop with a rating.",
    h1: "Live chat inside your product",
    lead: "Customers chat from your app and reach an available agent. Frubia routes, times, and closes the loop.",
    sections: [
      {
        h2: "From your product to Frubia",
        steps: [
          { title: "Customer opens chat", text: "From inside your product. The first-response clock starts." },
          { title: "Routed to an agent", text: "To an available agent with capacity, in seconds." },
          { title: "Stay in the conversation", text: "If the customer minimizes the window, a red badge shows support has replied." },
          { title: "Close and rate", text: "The chat closes, the customer rates it, and the rating lands in your reports." },
        ],
      },
      {
        h2: "Conversations in two places",
        body: ["Your customer chats in your product; your support agent works the conversation in Frubia. Frubia also supports live conversations between staff, private from customers."],
      },
      {
        h2: "Queue and capacity",
        body: ["Agents see mine, waiting, missed and queue views, with capacity-aware assignment so chats reach someone who can take them."],
      },
    ],
    related: ["canned-replies", "customer-ratings", "smart-assignment", "integrations"],
  },
  {
    slug: "features/feature-suggestions",
    group: "features",
    label: "Feature suggestions",
    icon: "idea",
    title: "Feature Suggestions: Ideas, Approved Before Dev | Frubia",
    description: "Feature suggestions from connected products flow into Frubia for validation and approval, never straight to a developer's queue.",
    h1: "Turn user ideas into better products",
    lead: "Feature suggestions raised inside connected products flow into Frubia for validation, approval and development, never straight to a developer's queue.",
    sections: [
      {
        h2: "The developer queue stays locked until a manager approves",
        steps: [
          { title: "Raised in a product", text: "A user raises a suggestion from inside a connected product. Frubia logs it; it does not reach the dev queue." },
          { title: "Validated", text: "Checked for duplicates, fit and demand, for example, how many users want it." },
          { title: "Approved and prioritised", text: "The gate to development opens." },
          { title: "Built", text: "It lands in the developer workspace with full context attached." },
          { title: "Verified", text: "Checked against the original request before shipping." },
          { title: "Released", text: "Everyone who voted is notified." },
        ],
      },
      {
        h2: "Why the gate matters",
        body: ["Because suggestions are approved before development, engineering time goes to ideas that have been checked for duplicates, fit and demand."],
      },
    ],
    related: ["engineering-handoff", "project-connections", "manager"],
  },
  {
    slug: "features/role-based-access",
    group: "features",
    label: "Role-based access",
    icon: "shield",
    title: "Role-Based Access: Everyone Sees Only What They Should | Frubia",
    description: "Frubia shows everyone only what their role and applications allow, with per-portal menus and page permissions.",
    h1: "Everyone sees only what their role allows",
    lead: "Everyone sees only what their role and applications allow.",
    sections: [
      {
        h2: "Portals by role",
        body: ["Frubia has sign-in portals for managers, team leaders, team members, engineering, knowledge base publishers, customers and administrators."],
      },
      {
        h2: "Configurable menus and permissions",
        body: ["Each portal's sidebar, the page permissions and the menu catalog are configurable by administrators. Changes apply on the next request."],
      },
      {
        h2: "People, teams and roles",
        body: ["Administrators manage the people who run support: users and staff, their invitations and availability, teams and roles."],
      },
    ],
    related: ["manager", "team-leader", "team-member"],
  },
  {
    slug: "features/reports-analytics",
    group: "features",
    label: "Reports & analytics",
    icon: "chart",
    title: "Reports & Analytics: Tickets, Chats, SLA and Satisfaction | Frubia",
    description: "Frubia reports on tickets, chats, SLA and satisfaction by team and period, including SLA performance and customer ratings.",
    h1: "Tickets, chats, SLA and satisfaction by team and period",
    lead: "See how support is performing across tickets, chats, SLA and customer satisfaction.",
    sections: [
      {
        h2: "What you can report on",
        cards: [
          { title: "Tickets and chats", text: "Volume and outcomes by team and period." },
          { title: "SLA performance", text: "How tickets are doing against first-response and resolution targets." },
          { title: "Satisfaction", text: "Every closed ticket and chat is rated and reported." },
        ],
      },
      {
        h2: "Scheduled and shared",
        body: ["Frubia can send scheduled management email about every registered application: its status, activation and activity."],
      },
    ],
    related: ["sla-management", "customer-ratings", "audit-trail"],
  },
  {
    slug: "features/customer-ratings",
    group: "features",
    label: "Customer ratings",
    icon: "star",
    title: "Customer Ratings: Feedback After Every Close | Frubia",
    description: "Every closed ticket and chat in Frubia is rated by the customer and reported.",
    h1: "Feedback after every close",
    lead: "Every closed ticket and chat is rated and reported.",
    sections: [
      {
        h2: "Rated before it leaves the line",
        body: ["Tickets are verified and closed, then rated by the customer. For chats, the customer rates the conversation as it closes and the rating lands in your reports."],
      },
      {
        h2: "Rating phrases",
        body: ["Administrators can set the phrases customers can pick after rating a ticket or chat Bad, Good or Best."],
      },
    ],
    related: ["reports-analytics", "live-chat", "ticket-workflow"],
  },
  {
    slug: "features/engineering-handoff",
    group: "features",
    label: "Engineering handoff",
    icon: "code",
    title: "Engineering Handoff: Follow Dev, QA and Release | Frubia",
    description: "Hand tickets from support to engineering in Frubia and follow them through development, QA and release.",
    h1: "Hand tickets to engineering and follow dev, QA and release",
    lead: "Support, managers and developers work in one place, with context carried across.",
    sections: [
      {
        h2: "Send a ticket to Development",
        body: ["Agents can send a ticket to Development with a checklist in Troubleshooting performed, so engineers start with what was already tried."],
      },
      {
        h2: "Developers and QA in the same workspace",
        body: ["Frubia tracks people with a Developer, Senior Developer or QA Tester role, along with their applications and workload."],
      },
    ],
    related: ["feature-suggestions", "engineering", "ticket-workflow"],
  },
  {
    slug: "features/canned-replies",
    group: "features",
    label: "Canned replies",
    icon: "reply",
    title: "Canned Replies: Saved Replies for Tickets and Chats | Frubia",
    description: "Use a shared library of saved replies, plus private ones, across Frubia tickets and chats.",
    h1: "Saved replies for tickets and chats",
    lead: "The shared library and your private ones, available while you work tickets and chats.",
    sections: [
      {
        h2: "Shared and private",
        body: ["Canned replies cover both tickets and chats. Teams can keep a shared library, and each person can keep their own private replies."],
      },
      {
        h2: "Controlled access",
        body: ["Administrators control who has access to the shared canned replies."],
      },
    ],
    related: ["live-chat", "ticket-workflow", "role-based-access"],
  },
  {
    slug: "features/audit-trail",
    group: "features",
    label: "Audit trail",
    icon: "log",
    title: "Audit Trail: Full History of Every Request | Frubia",
    description: "Frubia keeps status tracking and a full audit trail for every request, with exportable audit logs.",
    h1: "Status tracking and a full audit trail",
    lead: "Follow every request to resolution, with status tracking and a full audit trail.",
    sections: [
      {
        h2: "A timeline on every ticket",
        body: ["Every ticket moves through clear stages, with an owner and a full timeline."],
      },
      {
        h2: "Platform-wide logs",
        body: ["For administrators, platform health includes the login, activity, mail and change logs and the feature flags. Audit logs can be filtered and exported."],
      },
    ],
    related: ["ticket-workflow", "account-security", "reports-analytics", "integrations"],
  },
  {
    slug: "features/project-connections",
    group: "features",
    label: "Project connections",
    icon: "plug",
    title: "Project Connections: Connect Products with an API Key | Frubia",
    description: "Register each product in Frubia and connect it securely with its own project API key. Approve connection requests.",
    h1: "Connect every product with its own project API key",
    lead: "Register each product and connect it securely with its own project API key.",
    sections: [
      {
        h2: "Register and connect",
        body: ["Each connected project is given the Frubia API address and chat widget URL. Once connected, tickets and feature ideas land in Frubia automatically."],
      },
      {
        h2: "Approve or reject",
        body: ["External projects can request a connection. Approve to let them submit tickets and feature suggestions, or reject to block them."],
      },
      {
        h2: "Central platforms",
        body: ["Central platforms such as SoftwareWatch may read a product's data through the gateway, with their keys and what each key may read managed in Frubia."],
      },
    ],
    related: ["how-it-works", "feature-suggestions", "live-chat", "integrations"],
  },
  {
    slug: "features/email-notifications",
    group: "features",
    label: "Email & notifications",
    icon: "mail",
    title: "Email & Notifications: SMTP Failover and Templates | Frubia",
    description: "Frubia sends through SMTP accounts in priority order with automatic failover, with editable email wording and notification sounds.",
    h1: "Email delivery with automatic failover",
    lead: "The platform sends through SMTP accounts in priority order, with automatic failover and delivery history.",
    sections: [
      {
        h2: "Reliable delivery",
        body: ["Administrators configure the SMTP accounts the platform sends through, in priority order with automatic failover, and can review delivery history."],
      },
      {
        h2: "Your wording",
        body: ["The wording of the emails the platform sends is editable through email templates."],
      },
      {
        h2: "Notification sounds",
        body: ["A default sound can be set per event type and role. Everyone can still pick their own in Profile."],
      },
    ],
    related: ["audit-trail", "role-based-access", "reports-analytics", "integrations"],
  },
  {
    slug: "features/account-security",
    group: "features",
    label: "Account security",
    icon: "lock",
    title: "Account Security: 2FA, Sessions and Maintenance Mode | Frubia",
    description: "Frubia supports two-factor authentication with recovery codes, session management and a scheduled maintenance mode.",
    h1: "Account security and platform control",
    lead: "Protect accounts with two-factor authentication and control access during maintenance.",
    sections: [
      {
        h2: "Two-factor authentication",
        body: ["Accounts can enable two-factor authentication, with recovery codes if a device is unavailable. Password changes are verified with a one-time code."],
      },
      {
        h2: "Sessions",
        body: ["People can review their signed-in sessions and sign out of all of them."],
      },
      {
        h2: "Maintenance mode",
        body: ["Super Admins can close Frubia now or schedule a window, choose who it shuts out, warn them first and post updates while it runs. During maintenance only staff can sign in."],
      },
    ],
    related: ["role-based-access", "audit-trail", "email-notifications"],
  },

  /* ───────────── ROLES ───────────── */
  {
    slug: "roles/manager",
    group: "roles",
    label: "Managers",
    icon: "users",
    title: "Frubia for Managers | Oversight Across Teams",
    description: "How managers use Frubia: receive requests, approve feature suggestions, and route work to team leaders.",
    h1: "Frubia for managers",
    lead: "Requests flow from Manager to Team Leader to Member, so the right person owns each one.",
    sections: [
      {
        h2: "Route work to the right team",
        body: ["Managers sit at the top of the flow: requests from connected products reach them first and move down to team leaders and members."],
      },
      {
        h2: "Hold the gate on feature ideas",
        body: ["The developer queue stays locked until a manager approves a feature suggestion, so engineering sees validated, prioritised work."],
      },
      {
        h2: "See the whole picture",
        body: ["Reports show tickets, chats, SLA and satisfaction by team and period."],
      },
    ],
    related: ["feature-suggestions", "reports-analytics", "team-leader"],
  },
  {
    slug: "roles/team-leader",
    group: "roles",
    label: "Team leaders",
    icon: "users",
    title: "Frubia for Team Leaders | Lead Your Team's Queue",
    description: "How team leaders use Frubia: see everyone across the teams they lead, assign tickets and keep work moving when someone is away.",
    h1: "Frubia for team leaders",
    lead: "Everyone across the team(s) you lead, and the work they own.",
    sections: [
      {
        h2: "Your team, one view",
        body: ["Team leaders see everyone across the teams they lead, along with workload and availability."],
      },
      {
        h2: "Assignment on your terms",
        body: ["With a team-leader assignment mode, the team leader assigns the ticket to a teammate when someone is away. Other modes auto-switch to the lowest workload or open the ticket to a free teammate."],
      },
    ],
    related: ["smart-assignment", "team-member", "manager"],
  },
  {
    slug: "roles/team-member",
    group: "roles",
    label: "Team members",
    icon: "user",
    title: "Frubia for Team Members | Tickets and Chats in One Place",
    description: "How support team members use Frubia to work tickets and live chats with SLA clocks, saved replies and clear ownership.",
    h1: "Frubia for team members",
    lead: "Your tickets and chats, with the SLA clock and full context in one place.",
    sections: [
      {
        h2: "Work what is yours",
        body: ["Members own the requests assigned to them. Requests arrive with the product, customer and context attached."],
      },
      {
        h2: "Reply faster",
        body: ["Canned replies cover tickets and chats, shared and private. Chats reach agents with capacity, and the first-response clock is visible."],
      },
    ],
    related: ["live-chat", "canned-replies", "sla-management"],
  },
  {
    slug: "roles/engineering",
    group: "roles",
    label: "Engineering",
    icon: "code",
    title: "Frubia for Engineering | Developers, Senior Developers and QA",
    description: "How developers, senior developers and QA testers use Frubia to receive escalated tickets and approved feature work with full context.",
    h1: "Frubia for engineering",
    lead: "Escalated tickets and approved feature work arrive with full context attached.",
    sections: [
      {
        h2: "Roles",
        body: ["Frubia tracks people with a Developer, Senior Developer or QA Tester role, along with their applications and workload."],
      },
      {
        h2: "Context, not guesswork",
        body: ["Approved feature suggestions land in the developer workspace with full context attached, and are verified against the original request before shipping."],
      },
    ],
    related: ["engineering-handoff", "feature-suggestions", "ticket-workflow"],
  },

  /* ───────────── COMPANY ───────────── */
  {
    slug: "about",
    group: "company",
    label: "About Frubia",
    icon: "info",
    title: "About Frubia | Smart Support Management Platform",
    description: "Learn about Frubia: what the platform does, how teams use it to receive, route, track and resolve requests, and where to start.",
    h1: "About Frubia",
    lead: "Frubia is a centralized support management platform that connects multiple software products with their support teams.",
    sections: [
      {
        h2: "What we build",
        body: ["Frubia helps teams receive, route, track and resolve requests from one centralized platform. One product or dozens, every request lands in one organized workspace."],
      },
      {
        h2: "How teams use it",
        body: ["Teams connect products, receive requests, route them to the right team, and track every resolution to a customer rating."],
      },
    ],
    related: ["platform", "how-it-works", "contact"],
  },
  {
    slug: "contact",
    group: "company",
    label: "Contact us",
    icon: "phone",
    title: "Contact Frubia | Book a Call",
    description: "Talk to the Frubia team: book a call to see how Frubia can centralize support for your products.",
    h1: "Talk to the Frubia team",
    lead: "Book a call to see how Frubia can bring every product's requests into one tracked workspace.",
    sections: [
      {
        h2: "Book a call",
        body: ["Calls are booked through Frubia's own scheduling page, where you can choose from the available times."],
      },
      {
        h2: "Already a customer?",
        body: ["Sign in to your Frubia workspace, or raise an issue from inside your connected product."],
      },
    ],
    related: ["about", "platform", "how-it-works"],
  },
];

// URLs follow the page name. `key` is the stable id used by content lookups.
const SECTION_PATH: Record<Group, string> = { platform: "platform", features: "features", roles: "teams-and-roles", company: "company" };
const urlFor = (group: Group, key: string) => {
  const name = (RENAMES as Record<string, string>)[key] ?? key;
  return `${SECTION_PATH[group]}/${name.split("/").pop()}`;
};
export const PAGES: Page[] = RAW_PAGES.map((p) => ({ ...p, key: p.slug, slug: urlFor(p.group, p.slug) }));

/** URL path (without leading slash) of a hub page. */
export const hubPath = (key: string) => SECTION_PATH[key as Group];

export const pageHref = (p: Page) => `/${p.slug}`;
export const bySlug = (slug: string) => PAGES.find((p) => p.key === slug || p.key.endsWith(`/${slug}`));
export const byFullSlug = (full: string) => PAGES.find((p) => p.slug === full);
export const inGroup = (g: Group) => PAGES.filter((p) => p.group === g);

/** Hub pages that list a group. */
export const HUBS: Record<string, { group: Group; title: string; description: string; h1: string; lead: string; related: string[] }> = {
  features: {
    group: "features",
    title: "Frubia Features | Tickets, Chat, SLA, Routing and Reports",
    description: "Explore Frubia's features: ticket workflow, SLA management, smart assignment, live chat, feature suggestions, reports and more.",
    h1: "Everything support needs, in one workspace",
    lead: "From the first request to the customer's rating, Frubia gives every team and every connected product the same clear, tracked workflow.",
    related: ["platform", "how-it-works"],
  },
  roles: {
    group: "roles",
    title: "Frubia for Teams & Roles | Managers, Leaders, Members, Engineering",
    description: "See how managers, team leaders, team members and engineers each use Frubia.",
    h1: "Built for every role in support",
    lead: "Everyone sees only what their role and applications allow.",
    related: ["role-based-access", "platform"],
  },
};
