// Retrieval for the Ask Me Anything assistant: no dependencies, so `node --test` can load it directly.

export type Doc = {
  id: string;
  title: string;
  url: string;
  text: string;
  /** Ordered steps, when the source has them (used for "how do I" answers). */
  steps?: string[];
  /** Extra words that should find this doc. */
  keywords?: string;
  /** Ranking weight: overview pages above narrow product-guide answers. Default 1. */
  boost?: number;
};
/** coverage: share of the question's own words this doc contains. missing: question words found nowhere in the content. */
export type Hit = { doc: Doc; score: number; coverage: number; missing: string[] };
export type Lang = "en" | "hi" | "mr";

const STOP = new Set(
  "a an the and or but if of to in on at by for with from as is are was were be been being do does did can could should would will shall may might must i me my we our you your it its this that these those there here what which who whom whose when where why how about into over under up down out off than then so such too very just also any all some no not only own same other each few more most both either neither please tell explain show give know want need like get got use using used frubia frubias much many whats hows wheres whos work works working management manage offer offers provide provides".split(" "),
);

/** Hindi and Marathi function words ("what", "is", "how", "my"…), dropped like English ones. */
const STOP_HI_MR = "क्या है हैं कैसे कैसा कैसी करता करती करते करें करना करो मैं मुझे मेरा मेरी मेरे हम हमें आप आपका आपकी आपके का की के को में से पर और या यह वह ये वो इस उस इसे उसे कौन कब कहाँ कहां क्यों तो भी ही बताइए बताओ बताएं बताये चाहिए सकते सकता सकती होता होती होते था थी कुछ कोई एक काय कसे कसा कशी कशा कोणते कोणती कोणता आहे आहेत होते होता मला मी आम्ही तुम्ही तुमचे तुमची तुमचा आमचे आमची ची चा चे च्या ला ना ने त मध्ये साठी आणि किंवा हे ते तो ती या करायचे करायची करायचा करू करा करावे सांगा पाहिजे शकतो शकते कुठे केव्हा नाही नहीं";
for (const w of STOP_HI_MR.split(" ")) STOP.add(w);

/** Word forms that should count as the same word. */
const CANON: Record<string, string> = { secure: "security", safe: "security", integrate: "integration", connection: "connect", connected: "connect", pricing: "price", priced: "price", analytic: "analytics", assignment: "assign", notify: "notification", invite: "invitation", invited: "invitation" };

/** Same idea, different words. Each group is searched as one. */
const SYNONYMS: string[][] = [
  ["price", "pricing", "cost", "costs", "plan", "plans", "subscription", "fee", "fees", "charge", "charges", "paid", "pay", "billing", "tier", "tiers", "rate", "quote", "expensive", "cheap"],
  ["free", "trial", "freemium"],
  ["ticket", "tickets", "request", "requests", "issue", "issues", "case", "cases", "query", "queries", "complaint", "complaints"],
  ["team", "teams", "member", "members", "people", "staff", "agent", "agents", "colleague", "colleagues", "user", "users"],
  ["role", "roles", "permission", "permissions", "access", "rights", "manager", "leader", "admin"],
  ["report", "reports", "reporting", "analytics", "dashboard", "dashboards", "metric", "metrics", "insight", "insights", "statistics", "stats", "chart", "charts"],
  ["integration", "integrations", "integrate", "connect", "connection", "connections", "api", "webhook", "webhooks", "plugin", "plugins", "key", "keys", "developer", "sdk"],
  ["security", "secure", "privacy", "private", "safe", "safety", "protect", "protection", "data", "audit", "compliance", "password", "encryption", "2fa"],
  ["signup", "sign", "register", "registration", "account", "onboard", "onboarding", "start", "started", "setup", "begin", "create", "join"],
  ["sla", "deadline", "deadlines", "breach", "response", "resolution"],
  ["chat", "chats", "live", "widget", "message", "messaging"],
  ["suggestion", "suggestions", "idea", "ideas", "roadmap", "wishlist"],
  ["email", "emails", "mail", "notification", "notifications", "alert", "alerts", "smtp"],
  ["canned", "reply", "replies", "template", "templates", "macro", "macros"],
  ["knowledge", "article", "articles", "kb", "documentation", "docs", "guide", "help"],
  ["project", "projects", "product", "products", "application", "applications", "app", "apps"],
  ["task", "tasks", "assignment", "assign", "assigned", "workload", "queue"],
  ["away", "absence", "absent", "leave", "vacation", "holiday", "cover", "reassign"],
  ["demo", "call", "meeting", "book", "booking", "sales", "contact"],
  ["problem", "problems", "error", "errors", "troubleshoot", "troubleshooting", "fix", "broken", "fail", "failed", "failing", "working"],
  ["feedback", "rating", "ratings", "rate", "csat", "satisfaction", "survey"],
];

/** Hindi and Marathi words mapped to the English words the content uses. */
const LEXICON: Record<string, string> = {
  // pricing
  किंमत: "price", कीमत: "price", दाम: "price", मूल्य: "price", शुल्क: "fee", भाव: "price", प्लॅन: "plan", प्लान: "plan", योजना: "plan", सदस्यता: "subscription", पैसे: "price", पैसा: "price", खर्च: "cost", मोफत: "free", मुफ्त: "free", मुफ़्त: "free", फ्री: "free", चाचणी: "trial", ट्रायल: "trial",
  // core objects
  तिकीट: "ticket", टिकट: "ticket", तिकिट: "ticket", विनंती: "request", अनुरोध: "request", तक्रार: "complaint", शिकायत: "complaint", समस्या: "problem", अडचण: "problem", त्रुटी: "error", एरर: "error",
  टीम: "team", संघ: "team", सदस्य: "member", कर्मचारी: "staff", भूमिका: "role", रोल: "role", परवानगी: "permission", अनुमति: "permission", व्यवस्थापक: "manager", मॅनेजर: "manager", मैनेजर: "manager",
  अहवाल: "report", रिपोर्ट: "report", विश्लेषण: "analytics", डॅशबोर्ड: "dashboard", डैशबोर्ड: "dashboard",
  एकत्रीकरण: "integration", इंटिग्रेशन: "integration", एकीकरण: "integration", जोडणी: "connect", जोडणे: "connect", जोडायचे: "connect", जोड़ना: "connect", जोड़ें: "connect", कनेक्ट: "connect", एपीआय: "api", एपीआई: "api", वेबहुक: "webhook", प्लगइन: "plugin",
  सुरक्षा: "security", सुरक्षित: "secure", गोपनीयता: "privacy", गोपनीय: "privacy", पासवर्ड: "password",
  खाते: "account", खाता: "account", अकाउंट: "account", नोंदणी: "register", पंजीकरण: "register", रजिस्टर: "register", साइन: "signup", लॉगिन: "login", सुरुवात: "start", शुरू: "start", सुरू: "start", शुरुआत: "start",
  वैशिष्ट्ये: "features", वैशिष्ट्य: "feature", सुविधा: "feature", सुविधाएं: "features", सुविधाएँ: "features", फीचर: "feature", फीचर्स: "features", क्षमता: "feature",
  मदत: "help", मदद: "help", सहायता: "support", समर्थन: "support", सपोर्ट: "support", ग्राहक: "customer", चॅट: "chat", चैट: "chat", संवाद: "chat", ईमेल: "email", सूचना: "notification", सूचनाएं: "notification",
  प्रकल्प: "project", परियोजना: "project", प्रोजेक्ट: "project", उत्पादन: "product", उत्पाद: "product", प्रॉडक्ट: "product", ॲप: "application", ऐप: "application",
  काम: "work", कार्य: "work", टास्क: "task", नियुक्त: "assign", सोपवणे: "assign", सौंपना: "assign",
  सुट्टी: "away", छुट्टी: "away", गैरहजर: "absence", अनुपस्थित: "absence",
  डेमो: "demo", बैठक: "meeting", विक्री: "sales", बिक्री: "sales", संपर्क: "contact",
  अभिप्राय: "feedback", प्रतिक्रिया: "feedback", रेटिंग: "rating",
  सर्व्हेक्सा: "frubia", सर्वेक्सा: "frubia", सर्वेक्सा्: "frubia",
  ज्ञान: "knowledge", लेख: "article", मार्गदर्शक: "guide", गाइड: "guide",
  एसएलए: "sla", अंतिम: "deadline",
};

/** Small, safe suffix trimming so "tickets", "ticketing" and "ticket" meet. */
export function stem(w: string): string {
  const c = baseStem(w);
  return CANON[c] ?? c;
}
function baseStem(w: string): string {
  if (!/^[a-z]+$/.test(w) || w.length <= 3) return w;
  if (w.endsWith("ies") && w.length > 4) return w.slice(0, -3) + "y";
  // rated/rating -> rate, created/creating -> create, routed/routing -> route
  if (/(at|ut|iz|ag|uc|ir)ing$/.test(w) && w.length > 5) return w.slice(0, -3) + "e";
  if (/(at|ut|iz|ag|uc|ir)ed$/.test(w) && w.length > 4) return w.slice(0, -1);
  if (w.endsWith("ing") && w.length > 5) return w.slice(0, -3);
  if (w.endsWith("ed") && w.length > 4) return w.slice(0, -2);
  if (w.endsWith("es") && /(ss|sh|ch|x|z)es$/.test(w)) return w.slice(0, -2);
  if (w.endsWith("s") && !w.endsWith("ss")) return w.slice(0, -1);
  return w;
}

const SYN_INDEX = new Map<string, string[]>();
for (const group of SYNONYMS) {
  const stems = [...new Set(group.map(stem))];
  for (const s of stems) SYN_INDEX.set(s, [...new Set([...(SYN_INDEX.get(s) ?? []), ...stems])]);
}

/** Lowercased words, Devanagari mapped to English, stop words dropped, stemmed. */
export function tokens(text: string): string[] {
  const out: string[] = [];
  for (const raw of text.toLowerCase().normalize("NFC").split(/[^\p{L}\p{M}\p{N}]+/u)) {
    if (!raw) continue;
    const mapped = LEXICON[raw] ?? (/[\u0900-\u097F]/.test(raw) ? LEXICON[raw.replace(/(ला|ना|चे|ची|चा|च्या|मध्ये|ने|ते|त|ही|ं)$/u, "")] : undefined);
    for (const w of (mapped ?? raw).split(" ")) if (!STOP.has(w) && w.length > 1) out.push(stem(w));
  }
  return out;
}

export type Index = { docs: Doc[]; tf: Map<string, number>[]; len: number[]; df: Map<string, number>; avg: number; heads: string[][] };

/** BM25 index. Titles and keywords count three times. */
export function buildIndex(docs: Doc[]): Index {
  const tf: Map<string, number>[] = [];
  const len: number[] = [];
  const df = new Map<string, number>();
  const heads: string[][] = [];
  for (const d of docs) {
    const head = tokens(`${d.title} ${d.keywords ?? ""}`);
    heads.push(tokens(d.title));
    const words = [...head, ...head, ...head, ...tokens(`${d.text} ${(d.steps ?? []).join(" ")}`)];
    const m = new Map<string, number>();
    for (const w of words) m.set(w, (m.get(w) ?? 0) + 1);
    tf.push(m);
    len.push(words.length);
    for (const w of m.keys()) df.set(w, (df.get(w) ?? 0) + 1);
  }
  return { docs, tf, len, df, heads, avg: len.reduce((a, b) => a + b, 0) / Math.max(docs.length, 1) };
}

/** Best matching docs. Synonyms score at half weight so the user's own word wins. */
export function search(index: Index, query: string, k = 6): Hit[] {
  let q = [...new Set(tokens(query))];
  // "What is Frubia?" leaves no words once common ones are dropped: look for the overview.
  if (!q.length && /frubia|सर्व्हेक्सा|सर्वेक्सा/iu.test(query)) q = tokens("overview introduction");
  if (!q.length) return [];
  const pairs = q.slice(1).map((w, i) => `${q[i]} ${w}`);
  // Words the content never uses and that are not ordinary vocabulary (no synonym group): usually a named product.
  const missing = q.filter((w) => !index.df.has(w) && !SYN_INDEX.has(w));
  const weights = new Map<string, number>();
  for (const w of q) {
    weights.set(w, Math.max(weights.get(w) ?? 0, 1));
    for (const s of SYN_INDEX.get(w) ?? []) if (s !== w) weights.set(s, Math.max(weights.get(s) ?? 0, 0.45));
  }
  const N = index.docs.length;
  const hits: Hit[] = [];
  index.docs.forEach((doc, i) => {
    let score = 0;
    let matched = 0;
    for (const [w, wt] of weights) {
      const f = index.tf[i].get(w);
      if (!f) continue;
      const n = index.df.get(w) ?? 0;
      const idf = Math.log(1 + (N - n + 0.5) / (n + 0.5));
      score += wt * idf * ((f * 2.2) / (f + 1.2 * (0.25 + 0.75 * (index.len[i] / index.avg))));
      if (wt === 1) matched++;
    }
    if (score <= 0) return;
    // Docs that match more of the user's own words rank higher, and more again when the title has their phrase.
    const head = index.heads[i];
    const headPairs = new Set(head.slice(1).map((w, j) => `${head[j]} ${w}`));
    const phrase = pairs.filter((p) => headPairs.has(p)).length;
    const coverage = matched / q.length;
    hits.push({ doc, coverage, missing, score: score * (1 + coverage) * (1 + 0.6 * phrase) * (doc.boost ?? 1) });
  });
  return hits.sort((a, b) => b.score - a.score).slice(0, k);
}

const MR_WORDS = new Set("नमस्कार आहे आहेत काय कसे कसा कशी मला आम्ही तुम्ही आणि नाही करू करायचे करायची कोणते कोणती च्या मध्ये साठी सांगा पाहिजे होते ची चा चे ला आहात शकतो शकते".split(" "));
const HI_WORDS = new Set("नमस्ते है हैं क्या कैसे मुझे हम आप और नहीं करें करना कौन लिए में बताइए बताओ चाहिए था का की के को से सकते सकता".split(" "));

/** English, Hindi or Marathi, from the script and whole common words. */
export function detectLang(text: string): Lang {
  if (!/[\u0900-\u097F]/.test(text)) return "en";
  let mr = 0;
  let hi = 0;
  for (const w of text.normalize("NFC").split(/[^\p{L}\p{M}]+/u)) {
    if (MR_WORDS.has(w)) mr++;
    if (HI_WORDS.has(w)) hi++;
  }
  return mr > hi ? "mr" : "hi";
}

export type SmallTalk = "greeting" | "thanks" | "bye" | "yes" | "no" | "howareyou" | "who";

const TALK: [SmallTalk, RegExp][] = [
  ["howareyou", /^(how (are|r) (you|u)|how's it going|how are things|कसे आहात|कसा आहेस|कैसे हो|आप कैसे हैं|कैसे हैं)(?=$|[\s,!.?])/iu],
  ["who", /^(who are you|what are you|are you (a )?(bot|human|ai)|तू कोण|तुम्ही कोण|आप कौन|तुम कौन)/iu],
  ["greeting", /^(hi+|hey+|hello+|hiya|howdy|yo|good (morning|afternoon|evening)|greetings|namaste|namaskar|नमस्ते|नमस्कार|राम राम|हाय|हॅलो|हैलो)(?=$|[\s,!.?])/iu],
  ["thanks", /^(thanks?|thank you|thx|ty|cheers|great,? thanks|awesome|perfect|धन्यवाद|शुक्रिया|आभारी|थँक्यू|थैंक्यू|थँक्स)/iu],
  ["bye", /^(bye|goodbye|see you|see ya|that'?s all|nothing else|अलविदा|बाय|फिर मिलेंगे|पुन्हा भेटू)/iu],
  ["yes", /^(yes|yeah|yep|sure|ok(ay)?|right|correct|हो|होय|हां|हाँ|ठीक|बरोबर|ठीक है)$/iu],
  ["no", /^(no|nope|nah|not really|नाही|नहीं|नको)$/iu],
];

/** A message that is only small talk ("hi", "thanks!"), not a question about Frubia. */
export function smallTalk(text: string): SmallTalk | null {
  const t = text.trim().replace(/[!.?,🙂😊👍🙏\s]+$/u, "");
  if (t.split(/\s+/).length > 6) return null;
  for (const [kind, re] of TALK) if (re.test(t)) return kind;
  return null;
}

/** A short question that leans on the previous one ("and the price?", "tell me more", "त्याची किंमत?"). */
export function isFollowUp(text: string): boolean {
  const t = text.trim().toLowerCase();
  if (/^(and|also|what about|how about|tell me more|more|more details|explain more|what else|then|so)\b/.test(t)) return true;
  if (/^(why|how|how so|really|example|for example)\??$/.test(t)) return true;
  if (/\b(it|its|this|that|they|them|those|these|there|one)\b/.test(t) && t.split(/\s+/).length <= 8) return true;
  if (/(त्याचे|त्याची|त्याचा|त्या|हे|ते|आणि|याचे|इसके|इसका|इसकी|उसके|उसका|यह|वह|और)/u.test(t) && t.split(/\s+/).length <= 6) return true;
  return t.split(/\s+/).length <= 3 && tokens(t).length <= 1;
}
