// Ask Me Anything: retrieval, language handling and the answer used when no AI model is configured.
import { test } from "node:test";
import assert from "node:assert/strict";
import { buildIndex, search, tokens, stem, detectLang, smallTalk, isFollowUp } from "../src/lib/ask/search.ts";
import { relevant, localAnswer, contextBlock, smallTalkReply, SYSTEM_PROMPT } from "../src/lib/ask/answer.ts";

const docs = [
  { id: "site", title: "What is Frubia", url: "/", text: "Frubia is a centralized support management platform that connects multiple software products with their support teams.", keywords: "about overview introduction", boost: 2 },
  { id: "tw", title: "Ticket Workflow: One Flow from Request to Resolution", url: "/features/ticket-workflow", text: "Every ticket is captured with context, owned at every stage, verified, closed and rated.", boost: 1.6 },
  { id: "sla", title: "SLA management", url: "/features/sla-management", text: "Set first-response and resolution targets. Tickets near or past a target are flagged.", boost: 1.6 },
  { id: "plans", title: "Frubia pricing plans", url: "/pricing", text: "Frubia has 3 plans: Free, Pro, Customised. Pro plan: price not published yet. Free 14-day trial. No card needed.", keywords: "pricing price cost plans subscription trial", boost: 1.6 },
  { id: "start", title: "How to get started with Frubia", url: "https://frubia.com/signup", text: "Create your account on the sign-up page.", steps: ["Sign up", "Register each product", "Requests arrive in Frubia"], keywords: "get started signup register", boost: 1.6 },
  { id: "sec", title: "Account Security: 2FA and sessions", url: "/features/account-security", text: "Two-factor authentication, session controls and maintenance mode keep accounts safe.", boost: 1.6 },
  { id: "int", title: "Frubia integrations directory", url: "/technology-ecosystem/integrations", text: "Every way Frubia connects: project API keys, webhooks, the chat widget and the Claude plugin.", keywords: "integrations connect", boost: 1.3 },
];
// Neutral filler so word weights behave as they do over the real content (about 1,800 passages).
const words = "table column filter export list page module topic view setting option tab menu field record status date owner note".split(" ");
for (let i = 0; i < 120; i++) docs.push({ id: `f${i}`, title: `${words[i % 19]} ${words[(i * 7) % 19]}`, url: `/product-guide/x/${i}`, text: Array.from({ length: 30 }, (_, j) => words[(i + j * 3) % 19]).join(" ") });
const index = buildIndex(docs);
const top = (q) => relevant(search(index, q))[0]?.doc.url ?? null;

test("word forms meet", () => {
  assert.equal(stem("tickets"), "ticket");
  assert.equal(stem("replies"), "reply");
  assert.equal(stem("rated"), "rate");
  assert.equal(stem("rating"), "rate");
  assert.equal(stem("routing"), "route");
  assert.equal(stem("secure"), "security");
  assert.deepEqual(tokens("How do I reset the tickets?"), ["reset", "ticket"]);
});

test("Hindi and Marathi words map to the content's English words", () => {
  assert.deepEqual(tokens("Frubia की कीमत क्या है?"), ["price"]);
  assert.deepEqual(tokens("मला सुरुवात कशी करायची?"), ["start"]);
  assert.ok(tokens("Frubia ची वैशिष्ट्ये काय आहेत?").includes("feature"));
});

test("questions find the right page, in any of the three languages", () => {
  assert.equal(top("What is Frubia?"), "/");
  assert.equal(top("How does ticket management work?"), "/features/ticket-workflow");
  assert.equal(top("What are the pricing plans?"), "/pricing");
  assert.equal(top("whats the cost"), "/pricing");
  assert.equal(top("How can I get started?"), "https://frubia.com/signup");
  assert.equal(top("Is my data secure?"), "/features/account-security");
  assert.equal(top("How do integrations work?"), "/technology-ecosystem/integrations");
  assert.equal(top("Frubia की कीमत क्या है?"), "/pricing");
  assert.equal(top("क्या Frubia सुरक्षित है?"), "/features/account-security");
  assert.equal(top("मला सुरुवात कशी करायची?"), "https://frubia.com/signup");
});

test("questions the content does not cover find nothing, so nothing is guessed", () => {
  for (const q of ["What's the weather in Paris?", "Write me a poem about cats", "Does Frubia integrate with Salesforce?", "Is there an on-premise version?", ""]) assert.equal(top(q), null, q);
});

test("language detection", () => {
  assert.equal(detectLang("How much does it cost?"), "en");
  assert.equal(detectLang("Frubia की कीमत क्या है?"), "hi");
  assert.equal(detectLang("Frubia ची किंमत काय आहे?"), "mr");
});

test("small talk is recognised, questions are not", () => {
  assert.equal(smallTalk("Hi!"), "greeting");
  assert.equal(smallTalk("नमस्कार"), "greeting");
  assert.equal(smallTalk("thanks a lot"), "thanks");
  assert.equal(smallTalk("धन्यवाद"), "thanks");
  assert.equal(smallTalk("ok"), "yes");
  assert.equal(smallTalk("bye"), "bye");
  assert.equal(smallTalk("hi, how do I connect a product to Frubia and set up webhooks?"), null);
  assert.equal(smallTalk("What is Frubia?"), null);
  assert.notEqual(smallTalkReply("thanks", "en", 1), smallTalkReply("thanks", "en", 2), "replies vary");
  assert.match(smallTalkReply("greeting", "mr", 0), /नमस्कार/);
});

test("follow-ups are recognised", () => {
  for (const q of ["and the price?", "tell me more", "how do I set it up?", "why?", "त्याची किंमत?"]) assert.ok(isFollowUp(q), q);
  for (const q of ["How does ticket management work?", "What are the available pricing plans?"]) assert.ok(!isFollowUp(q), q);
});

test("the local answer quotes the content, gives steps for how-to questions and links its sources", () => {
  const a = localAnswer("How can I get started?", "en", search(index, "How can I get started?"), new Set(), 0);
  assert.match(a, /\*\*How to get started with Frubia\*\*/);
  assert.match(a, /1\. Sign up\n2\. Register each product/);
  assert.match(a, /\[How to get started with Frubia\]\(https:\/\/frubia\.com\/signup\)/);
  // A lower-ranked passage with steps does not take over a "how" question.
  const t = localAnswer("How does ticket management work?", "en", search(index, "How does ticket management work?"), new Set(), 0);
  assert.match(t, /^[^\n]+\n\n\*\*Ticket Workflow/);
  const p = localAnswer("How much is Pro?", "en", search(index, "How much is Pro plan price?"), new Set(), 0);
  assert.match(p, /price not published yet/);
  assert.match(localAnswer("Salesforce?", "en", search(index, "Does Frubia integrate with Salesforce?"), new Set(), 0), /couldn't find that/);
  assert.match(localAnswer("Frubia की कीमत क्या है?", "hi", search(index, "Frubia की कीमत क्या है?"), new Set(), 0), /^Frubia .*अंग्रेज़ी/);
});

test("context sent to the model carries each passage's URL; the prompt forbids inventing facts", () => {
  const c = contextBlock(search(index, "pricing plans"));
  assert.match(c, /<frubia_context>/);
  assert.match(c, /url="\/pricing"/);
  assert.match(contextBlock([]), /No matching passages/);
  assert.match(SYSTEM_PROMPT, /Never invent features, prices/);
  assert.match(SYSTEM_PROMPT, /English, Hindi or Marathi/);
});
