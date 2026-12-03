/**
 * Pages from "Master Website & Subdomain Architecture - SaaS" (sections 1-5 and 7; section 6 excluded).
 * Row: path | label | topics the page covers (from the document's Purpose column) | what is true today | related pages.
 * An empty "today" means Servexa has published nothing for this page yet: the page says so, is marked
 * noindex and is left out of the sitemap. Do not fill these with invented facts.
 * Subdomains are served as /<section>-ecosystem/<name> until real subdomains exist (see renames.json;
 * the "ecosystem/..." values below are stable keys for the page copy, not URLs).
 */

import RENAMES from "./renames.json";

export type CorpPage = { key: string; slug: string; label: string; group: string; covers: string[]; today: string; related: string[] };

type Row = [slug: string, label: string, covers: string, today?: string, related?: string];

const build = (group: string, related: string, rows: Row[]): CorpPage[] =>
  rows.map(([slug, label, covers, today = "", rel]) => ({ key: slug, slug: (RENAMES as Record<string, string>)[slug] ?? slug, label, group, covers: covers.split(";"), today, related: (rel ?? related).split(",") }));

const WHAT = "Servexa is a centralized support management platform that connects multiple software products with their support teams.";
const CALL = "Enquiries are handled through Servexa's booking page, where you can choose an available time to talk to the team.";

export const CORP_GROUPS: CorpPage[][] = [
  build("About", "about,platform,how-it-works", [
    ["about/our-story", "Our story", "company history;founding journey;milestones and challenges;how the organization developed"],
    ["about/mission-vision", "Mission and vision", "mission;vision;long-term objectives;guiding principles"],
    ["about/values", "Values", "core values;professional principles;ethical standards;organizational culture"],
    ["about/leadership", "Leadership", "founders and executives;professional biographies;roles;leadership responsibilities"],
    ["about/team", "Team", "departments and teams;team profiles;professional roles;organizational capabilities"],
    ["about/locations", "Our locations", "offices;regional operations;addresses and maps;location contact details"],
    ["about/awards", "Awards", "verified awards;certifications;achievements;professional recognition"],
  ]),
  build("Offerings", "platform,features,how-it-works", [
    ["products", "Products", "the software platform;product features;use cases;enquiry options", `${WHAT} It brings tickets, live chat, SLAs and routing into one tracked workspace. You can start with a free 14-day trial or book a call.`],
    ["services", "Services", "consulting and implementation;support services;scope;business value"],
    ["solutions", "Solutions", "customer problems;business requirements;operational challenges;use cases", "Servexa addresses support spread across several products: every product's tickets and feature requests arrive in one workspace, are routed from Manager to Team Leader to Member, and are tracked to a customer rating.", "how-it-works,smart-assignment,feature-suggestions"],
    ["industries", "Industries", "market segments;industry challenges;relevant workflows;solutions"],
  ]),
  build("Customers", "about,customer-ratings,contact", [
    ["customers", "Customers", "customer segments;customer relationships;approved references;experience"],
    ["case-studies", "Case studies", "challenges;implementation approach;project execution;verified outcomes"],
    ["testimonials", "Testimonials", "authorized testimonials;reviews;feedback;recommendations"],
    ["success-stories", "Success stories", "customer success;implementations;business improvements;documented outcomes"],
  ]),
  build("Resources", "product,features,how-it-works", [
    ["resources", "Resource library", "guides;documentation;educational content;product information", "The Servexa product guide is the resource library today. It explains each module screen by screen, alongside the feature and role pages on this site."],
    ["blog", "Blog", "articles;tutorials;product updates;industry news"],
    ["insights", "Insights", "expert perspectives;industry analysis;technology trends;strategic observations"],
    ["guides", "Guides", "practical guides;instructions;checklists;educational resources", "Practical, module-by-module guides are available now in the Servexa product guide, covering the knowledge base, applications, reports, email delivery, clients, release notes and more."],
    ["reports", "Research reports", "research reports;industry studies;survey findings;analytical publications", "", "reports-analytics,product,about"],
    ["whitepapers", "Whitepapers", "technical whitepapers;business topics;technologies;challenges"],
    ["webinars", "Webinars", "online presentations;product demonstrations;educational sessions;expert discussions", `No webinar is scheduled. For a live walkthrough, book a call. ${CALL}`, "contact,platform,how-it-works"],
    ["events", "Events", "conferences;workshops;seminars;networking activities"],
  ]),
  build("Partners and affiliates", "contact,platform,about", [
    ["partners", "Partner programme", "partner ecosystem;collaboration opportunities;partner benefits;partnership models"],
    ["partners/become-a-partner", "Become a partner", "application process;business information;qualifications;next steps"],
    ["partners/find-a-partner", "Find a partner", "location;industry;expertise;business capabilities"],
    ["vendors", "Vendors", "vendor ecosystem;supplier requirements;registration;procurement information"],
    ["vendors/become-a-vendor", "Become a vendor", "business details;documents;qualifications;onboarding"],
    ["vendors/requirements", "Vendor requirements", "eligibility;documentation;compliance requirements;onboarding conditions"],
    ["vendors/policies", "Vendor policies", "supplier standards;purchasing conditions;ethical requirements;guidelines"],
    ["affiliates", "Affiliate programme", "referral opportunities;commission structure;eligibility;promotional methods"],
    ["affiliates/join", "Join as an affiliate", "registration;contact details;promotional channels;review"],
    ["affiliates/terms", "Affiliate terms", "programme conditions;commission rules;referral requirements;restrictions"],
  ]),
  build("Pricing", "platform,features,contact", [
    ["pricing", "Pricing", "plans;prices;what is included;billing terms"],
    ["pricing/free-plan", "Free plan", "what is included;usage limits;eligibility;how to start"],
  ]),
  build("Corporate", "about,contact,platform", [
    ["careers", "Careers", "job vacancies;company culture;employee benefits;recruitment"],
    ["news", "News", "company announcements;product announcements;partnerships;milestones"],
    ["media", "Media", "press releases;brand assets;media kits;resources for journalists"],
    ["investors", "Investors", "investor information;financial updates;announcements;presentations"],
    ["sustainability", "Sustainability", "environmental commitments;responsible practices;initiatives;progress"],
    ["esg", "ESG", "environmental initiatives;social commitments;governance;ESG policies"],
    ["csr", "Social responsibility", "community engagement;charitable activities;social programmes;initiatives"],
    ["governance", "Governance", "governance framework;oversight;accountability;decision making"],
  ]),
  build("Trust and security", "account-security,role-based-access,audit-trail", [
    ["trust", "Trust centre", "security;privacy;compliance;responsible disclosure", "Product security features are documented today: two-factor authentication with recovery codes, session management, role-based access and an exportable audit trail. Formal policies and certifications have not been published."],
    ["trust/security", "Security", "access controls;account protection;monitoring;security processes", "Servexa offers two-factor authentication with recovery codes, one-time codes for password changes, review and sign-out of sessions, role-based page permissions, audit logs and a scheduled maintenance mode."],
    ["trust/privacy", "Privacy practices", "personal information handling;data protection;privacy measures;rights"],
    ["trust/compliance", "Compliance", "compliance programmes;regulatory obligations;standards;policies"],
    ["trust/certifications", "Certifications", "verified certifications;accredited standards;credentials;audits"],
    ["trust/responsible-disclosure", "Responsible disclosure", "reporting guidelines;reporting channel;security researchers;vulnerabilities"],
  ]),
  build("Feedback and reporting", "contact,feature-suggestions,customer-ratings", [
    ["feedback", "Feedback", "suggestions;product ideas;customer experiences;improvement requests", "Inside a connected product, users can raise feature suggestions, which flow into Servexa for validation and manager approval. Customers also rate every closed ticket and chat."],
    ["feedback/complaints", "Complaints", "service complaints;operational issues;customer experience;formal channel"],
    ["speak-up", "Speak up", "ethical concerns;misconduct;workplace issues;fraud"],
    ["speak-up/anonymous-report", "Anonymous report", "anonymous submission;confidentiality;procedure;eligibility"],
    ["speak-up/ethics", "Ethics concerns", "bribery;conflicts of interest;fraud;policy violations"],
    ["speak-up/workplace", "Workplace concerns", "harassment;discrimination;inappropriate behaviour;misconduct"],
    ["speak-up/whistleblower", "Whistleblowing", "reporting procedure;confidentiality;protections;channels"],
  ]),
  build("Support and contact", "contact,ticket-workflow,live-chat", [
    ["support", "Support", "help resources;support channels;ticketing;customer assistance", "Customers of a connected product can raise a ticket or chat from inside that product. Staff and customers can sign in to Servexa, and the product guide explains each module."],
    ["support/help-centre", "Help centre", "help articles;troubleshooting;user guides;self-service", "The Servexa product guide is the self-service help available on this site, organised by module and topic."],
    ["support/faq", "Support FAQ", "products;accounts;operations;customer support", "Register each product with its own project API key. Tickets and feature ideas then arrive automatically, are routed to an owner, and are rated by the customer after closing. When someone is away, their work moves using the mode the team picks."],
    ["support/contact", "Contact support", "support requests;escalation;assistance procedure;channels", "Raise issues from inside your connected product, or sign in to Servexa to follow your tickets. A ticket can be followed after verifying your email address."],
    ["contact/sales", "Sales enquiries", "consultations;quotation requests;product enquiries;next steps", CALL],
    ["contact/media", "Media enquiries", "journalists;publishers;communications;enquiry channel"],
    ["contact/partners", "Partnership enquiries", "partnership proposals;collaboration;business information;next steps"],
    ["contact/locations", "Office contacts", "office addresses;maps;business hours;location contacts"],
  ]),
  build("Legal", "about,contact,account-security", [
    ["legal", "Legal", "agreements;notices;policies;disclaimers"],
    ["legal/terms", "Terms and conditions", "website access;product usage;service usage;contractual relationship"],
    ["legal/privacy", "Privacy policy", "data collection;processing and storage;sharing;privacy rights"],
    ["legal/cookies", "Cookie policy", "cookie usage;tracking technologies;preferences;consent"],
    ["legal/accessibility", "Accessibility", "accessibility commitments;available features;known limitations;reporting problems"],
    ["legal/notices", "Legal notices", "copyright;intellectual property;legal disclosures;notices"],
    ["legal/disclaimer", "Disclaimer", "website information;third-party content;limitations;liability"],
    ["legal/licenses", "Licences", "software licensing;third-party notices;open source;documentation"],
    ["legal/dpa", "Data processing agreement", "processing responsibilities;protection requirements;contract terms;parties"],
  ]),
  build("Customer ecosystem", "platform,features,contact", [
    ["ecosystem/account", "Account", "registration and login;profile management;password recovery;account security", "Sign up and sign in are available in the Servexa app, with password recovery, two-factor authentication and session management.", "account-security,role-based-access,platform"],
    ["ecosystem/portal", "Customer portal", "tickets and requests;activity;notifications;customer workflows", "Servexa has a customer portal sign-in, where customers can follow their tickets and chat with the support team.", "ticket-workflow,live-chat,platform"],
    ["ecosystem/support", "Support desk", "support tickets;communication history;attachments;ticket status", "This is what the Servexa platform does: every ticket moves through clear stages with an owner, a full timeline and SLA clocks.", "ticket-workflow,sla-management,canned-replies"],
    ["ecosystem/community", "Community", "discussion forums;knowledge sharing;questions and answers;groups"],
    ["ecosystem/academy", "Academy", "courses;training programmes;assessments;learner progress"],
    ["ecosystem/billing", "Billing", "subscriptions;invoices;payments;renewals"],
    ["ecosystem/onboarding", "Onboarding", "registration;configuration;onboarding checklist;activation", "Onboarding starts by signing up, registering each product and connecting it with its own project API key. Tickets and feature ideas then arrive automatically.", "how-it-works,project-connections,platform"],
    ["ecosystem/feedback", "Product feedback", "feature requests;suggestions;improvement ideas;structured input", "Feature suggestions are raised inside connected products and flow into Servexa for validation, approval and development.", "feature-suggestions,engineering-handoff,manager"],
  ]),
  build("Business ecosystem", "contact,platform,about", [
    ["ecosystem/partners", "Partner portal", "partner onboarding;profiles;collaboration programmes;partner resources"],
    ["ecosystem/vendors", "Vendor portal", "vendor registration;document collection;qualification;approvals"],
    ["ecosystem/affiliates", "Affiliate portal", "referral links;conversion tracking;commissions;payouts"],
    ["ecosystem/resellers", "Resellers", "reseller registration;sales opportunities;pricing arrangements;performance"],
    ["ecosystem/marketplace", "Marketplace", "third-party applications;integrations;extensions;complementary offerings"],
    ["ecosystem/procurement", "Procurement", "purchasing requests;purchase orders;supplier selection;approvals"],
  ]),
  build("Technology ecosystem", "project-connections,platform,how-it-works", [
    ["ecosystem/developers", "Developers", "integration resources;API access;implementation guidance;tools", "A product connects with its own project API key, and is given the Servexa API address and chat widget URL. The product guide documents the Claude plugin integration guide."],
    ["ecosystem/docs", "Documentation", "user guides;configuration;tutorials;troubleshooting", "User-facing documentation is available in the Servexa product guide. A separate API reference has not been published."],
    ["ecosystem/api", "API", "application endpoints;authentication;data exchange;API documentation", "Connected products use a project API key, and approved central data platforms can read data through a gateway with their own keys. Public API reference documentation has not been published."],
    ["ecosystem/status", "System status", "service availability;incidents;scheduled maintenance;resolution updates", "No public status feed is published here. Inside the app, administrators have a platform health view, and maintenance windows are announced with warnings and updates.", "account-security,audit-trail,platform"],
    ["ecosystem/integrations", "Integrations", "connected applications;setup;connection management;third-party connectivity", "Your own products connect to Servexa with a project API key and chat widget. Connection requests are approved or rejected by an administrator. Third-party integrations have not been listed."],
    ["ecosystem/sandbox", "Sandbox", "isolated testing;API testing;configuration changes;workflow testing"],
    ["ecosystem/labs", "Labs", "experimental features;beta access;prototypes;research"],
    ["ecosystem/changelog", "Changelog", "releases;new features;bug fixes;release history", "Servexa includes release notes for managing and publishing application releases. A public changelog for Servexa itself has not been published.", "engineering-handoff,feature-suggestions,platform"],
  ]),
  build("Corporate ecosystem", "about,contact,platform", [
    ["ecosystem/careers", "Careers portal", "vacancies;candidate applications;company culture;career development"],
    ["ecosystem/trust", "Trust portal", "security;data protection;certifications;governance", "Security features of the product are described on the Security page. Certifications and formal governance documents have not been published.", "account-security,role-based-access,audit-trail"],
    ["ecosystem/media", "Media portal", "press releases;logos;media kits;images"],
    ["ecosystem/investors", "Investor portal", "financial reports;announcements;presentations;governance documents"],
    ["ecosystem/sustainability", "Sustainability portal", "environmental commitments;activities;responsible practices;progress"],
  ]),
  build(
    "Deals and offers",
    "platform,features,contact",
    [
      ["black-friday", "Black Friday"], ["cyber-monday", "Cyber Monday"], ["11-11-singles-day", "11.11 Singles' Day"], ["christmas", "Christmas"], ["new-year", "New Year"],
      ["boxing-day", "Boxing Day"], ["year-end-clearance", "Year-end clearance"], ["easter", "Easter"], ["valentines-day", "Valentine's Day"], ["summer-sale", "Summer sale"],
      ["back-to-business", "Back to business"], ["spring-sale", "Spring sale"], ["anniversary", "Anniversary"], ["founders-day", "Founders' Day"], ["flash-sale", "Flash sale"],
      ["lifetime-deal", "Lifetime deal"], ["startup-small-business", "Startups and small business"], ["world-productivity-day", "World Productivity Day"], ["halloween", "Halloween"], ["secret-deal", "Invitation-only"],
    ].map(([s, l]): Row => [`deals/${s}`, `${l} offer`, `${l} campaign;pricing and discounts;eligibility;access conditions`]),
  ),
];

export const CORP: CorpPage[] = CORP_GROUPS.flat();
export const CORP_FACT = WHAT;
export const CORP_CALL = CALL;
export const corpBySlug = (slug: string) => CORP.find((p) => p.slug === slug);
