import test from "node:test";
import assert from "node:assert/strict";
import { Webhook } from "standardwebhooks";
import { handleContact } from "../src/lib/contact-handler.ts";
import { SALESFORGE_FORMS } from "../src/lib/salesforge-forms.ts";
import { sendLeadToSalesforge, toInternationalPhone } from "../src/lib/salesforge.ts";

const URL_ = "https://sf.example/default";
const SECRET = `whsec_${Buffer.from("default-secret-default-secret").toString("base64")}`;
const ROUTE_SECRET = `whsec_${Buffer.from("route-secret-route-secret-123").toString("base64")}`;
const lead = { name: "Asha Rao", phone: "9800000000", email: "asha@example.com", message: "Please call me back", company: "Acme", website: "acme.com", country: "IN", topic: "Sales Inquiry", consent: true };

function harness(env = { SALESFORGE_INBOUND_URL: URL_ }, answers = [201]) {
  const calls = [];
  const logs = [];
  const log = (m) => logs.push(m);
  const fetch = async (url, init) => {
    calls.push({ url, ...init, json: JSON.parse(init.body) });
    const answer = answers[Math.min(calls.length, answers.length) - 1];
    if (answer === "timeout") {
      return new Promise((_, reject) => {
        // Keeps node alive while AbortSignal.timeout (an unref'd timer) counts down.
        const alive = setTimeout(() => {}, 1000);
        init.signal.addEventListener("abort", () => { clearTimeout(alive); reject(init.signal.reason); });
      });
    }
    return new Response("{}", { status: answer });
  };
  return { calls, logs, options: { env, fetch, logger: { info: log, warn: log, error: log }, delaysMs: [1], timeoutMs: 20 } };
}

async function submit(h, extra = {}, save = async () => {}) {
  const tasks = [];
  const request = new Request("http://localhost/api/contact", { method: "POST", body: JSON.stringify({ ...lead, ...extra }) });
  const response = await handleContact(request, { defer: (t) => tasks.push(t()), save, salesforge: h.options });
  await Promise.all(tasks);
  return response;
}

test("contact form builds the standard body and calls the listener once", async () => {
  const h = harness();
  const response = await submit(h, { page: { url: "https://site.example/company/contact-sales", title: "Contact" }, utm: { source: "google", bad: "x" }, hack: "x" });
  assert.equal(response.status, 200);
  assert.equal(h.calls.length, 1);
  const { external_id, ...body } = h.calls[0].json;
  assert.match(external_id, /^[0-9a-f-]{36}$/);
  assert.equal(h.calls[0].headers["webhook-id"], `lead_${external_id}`);
  assert.deepEqual(body, {
    name: "Asha Rao", phone: "+919800000000", email: "asha@example.com", notes: "Please call me back",
    company: "Acme", website: "acme.com", country: "IN", topic: "Sales Inquiry",
    form: { id: "contact", name: "Send A Message" },
    page: { url: "https://site.example/company/contact-sales", title: "Contact" }, utm: { source: "google" },
  });
});

test("every form in the list sends its mapped fields", async () => {
  for (const [id, entry] of Object.entries(SALESFORGE_FORMS)) {
    const h = harness();
    const data = Object.fromEntries(Object.entries(entry.fields).map(([key, field]) => [field, key === "phone" ? "+919800000000" : "x"]));
    await sendLeadToSalesforge(id, data, {}, h.options);
    assert.equal(h.calls.length, 1);
    assert.equal(h.calls[0].json.form.id, id);
    assert.equal(h.calls[0].json.phone, "+919800000000");
  }
});

test("fixed and chosen products, a clashing extra and a secret extra", async () => {
  const forms = {
    a: { name: "A", fields: { phone: "p" }, product: { fixed: "Campus Visit" } },
    b: { name: "B", fields: { phone: "p" }, product: { field: "course", options: ["X"] }, extras: ["email", "password"] },
  };
  const h = harness();
  await sendLeadToSalesforge("a", { p: "+1" }, {}, { ...h.options, forms });
  await sendLeadToSalesforge("b", { p: "+1", course: "Data", email: "e@x.io", password: "no" }, {}, { ...h.options, forms });
  assert.equal(h.calls[0].json.product, "Campus Visit");
  assert.equal(h.calls[1].json.product, "Data");
  assert.equal(h.calls[1].json.form_email, "e@x.io");
  assert.equal(h.calls[1].json.email, undefined);
  assert.equal(h.calls[1].json.password, undefined);
});

test("routes use their own secret, and fall back to default with one warning", async () => {
  const forms = { v: { name: "V", fields: { phone: "p" }, route: "VISITS" } };
  const h = harness({ SALESFORGE_INBOUND_URL: URL_, SALESFORGE_INBOUND_SECRET: SECRET, SALESFORGE_INBOUND_URL_VISITS: "https://sf.example/v", SALESFORGE_INBOUND_SECRET_VISITS: ROUTE_SECRET });
  await sendLeadToSalesforge("v", { p: "+1" }, {}, { ...h.options, forms });
  assert.equal(h.calls[0].url, "https://sf.example/v");
  new Webhook(ROUTE_SECRET).verify(h.calls[0].body, h.calls[0].headers);
  assert.throws(() => new Webhook(SECRET).verify(h.calls[0].body, h.calls[0].headers));

  const f = harness();
  const first = await sendLeadToSalesforge("v", { p: "+1" }, {}, { ...f.options, forms });
  await sendLeadToSalesforge("v", { p: "+1" }, {}, { ...f.options, forms });
  assert.equal(first.fallback, true);
  assert.equal(first.listener, "default");
  assert.equal(f.logs.length, 1);
});

test("no URL: nothing posted, lead logged as NOT delivered", async () => {
  const h = harness({});
  await submit(h);
  assert.equal(h.calls.length, 0);
  assert.ok(h.logs.some((m) => m.startsWith("Salesforge lead NOT delivered {") && m.includes('"formId":"contact"')));
});

test("an unlisted form sends nothing", async () => {
  const h = harness();
  assert.equal((await sendLeadToSalesforge("newsletter", { email: "a@b.co" }, {}, h.options)).delivered, false);
  assert.equal(h.calls.length, 0);
});

test("signature and bearer headers", async () => {
  const signed = harness({ SALESFORGE_INBOUND_URL: URL_, SALESFORGE_INBOUND_SECRET: SECRET, SALESFORGE_INBOUND_TOKEN: "t" });
  await submit(signed);
  const { body, headers } = signed.calls[0];
  new Webhook(SECRET).verify(body, headers);
  assert.equal(headers.authorization, undefined);
  const bearer = harness({ SALESFORGE_INBOUND_URL: URL_, SALESFORGE_INBOUND_TOKEN: "tok" });
  await submit(bearer);
  assert.equal(bearer.calls[0].headers.authorization, "Bearer tok");
  assert.ok(bearer.calls[0].headers["webhook-id"]);
});

test("5xx retries with the same id; 401 does not retry; 409 is delivered", async () => {
  const h = harness(undefined, [500, 503, 201]);
  await submit(h);
  assert.equal(h.calls.length, 3);
  assert.equal(new Set(h.calls.map((c) => c.headers["webhook-id"])).size, 1);
  const denied = harness(undefined, [401]);
  await submit(denied);
  assert.equal(denied.calls.length, 1);
  assert.ok(denied.logs.at(-1).includes('NOT delivered {"formId":"contact"') && denied.logs.at(-1).includes("Please call me back"));
  const duplicate = harness(undefined, [409]);
  assert.equal((await sendLeadToSalesforge("contact", lead, {}, duplicate.options)).delivered, true);
});

test("Salesforge failing never breaks the submit", async () => {
  for (const answer of ["timeout", 500]) {
    const h = harness(undefined, [answer]);
    assert.equal((await submit(h)).status, 200);
    assert.equal(h.calls.length, 4);
  }
});

test("a failed disk write succeeds only when a listener is set", async (t) => {
  t.mock.method(console, "error", () => {});
  const readOnly = async () => { throw new Error("EROFS"); };
  const h = harness();
  assert.equal((await submit(h, {}, readOnly)).status, 200);
  assert.equal(h.calls.length, 1);
  assert.equal((await submit(harness({}), {}, readOnly)).status, 500);
});

test("phone rules", () => {
  assert.equal(toInternationalPhone("098765 43210", "+91"), "+919876543210");
  assert.equal(toInternationalPhone("0091 98765 43210", "+91"), "+919876543210");
  assert.equal(toInternationalPhone("919876543210", "+91"), "+919876543210");
  assert.equal(toInternationalPhone("98765 43210"), "98765 43210");
});

test("contact form checks the topic and the Other topic field", async () => {
  const h = harness();
  const missing = await submit(h, { topic: "" });
  assert.equal(missing.status, 422);
  assert.ok((await missing.json()).errors.topic);
  const unknown = await submit(h, { topic: "Free Money" });
  assert.equal(unknown.status, 422);
  const noOther = await submit(h, { topic: "Other", topicOther: "" });
  assert.equal(noOther.status, 422);
  assert.ok((await noOther.json()).errors.topicOther);
  assert.equal(h.calls.length, 0);

  const other = await submit(h, { topic: "Other", topicOther: "Data export" });
  assert.equal(other.status, 200);
  assert.equal(h.calls[0].json.topic, "Other");
  assert.equal(h.calls[0].json.topicOther, "Data export");

  // An Other topic sent with another topic is dropped, not stored or sent.
  const saved = [];
  const h2 = harness();
  await submit(h2, { topic: "Billing", topicOther: "leftover" }, async (line) => { saved.push(JSON.parse(line)); });
  assert.equal(saved[0].topicOther, "");
  assert.equal(h2.calls[0].json.topicOther, undefined);
});

test("contact form without consent is refused and nothing is sent or saved", async () => {
  for (const consent of [false, undefined, "true"]) {
    const h = harness();
    let saved = 0;
    const response = await submit(h, { consent }, async () => { saved++; });
    assert.equal(response.status, 422);
    assert.match((await response.json()).errors.consent, /agree to the Terms/);
    assert.equal(h.calls.length, 0);
    assert.equal(saved, 0);
  }
});

test("consent is stored with the message but not sent to Salesforge", async () => {
  const h = harness();
  let line = "";
  await submit(h, {}, async (l) => { line = l; });
  const row = JSON.parse(line);
  assert.equal(row.consent, true);
  assert.equal(row.consentAt, row.receivedAt);
  assert.equal("consent" in h.calls[0].json, false);
});
