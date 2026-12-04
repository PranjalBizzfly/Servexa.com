// npm run salesforge:test -- --form <id> | --all | --resend <file>
import { readFile } from "node:fs/promises";
import { randomInt } from "node:crypto";
import { SALESFORGE_FORMS } from "../src/lib/salesforge-forms.ts";
import { deliverPayload, getSalesforgeSettings, sendLeadToSalesforge } from "../src/lib/salesforge.ts";

const [flag, value] = process.argv.slice(2);

function testLead(id) {
  const entry = SALESFORGE_FORMS[id];
  const code = getSalesforgeSettings().countryCode ?? "";
  const phone = code + String(randomInt(6e9, 1e10));
  const samples = { name: `Test Lead (${id})`, first_name: "Test", last_name: `Lead (${id})`, phone, email: "test.lead@example.com", notes: "Test from Servexa" };
  const data = {};
  for (const [key, field] of Object.entries(entry.fields)) if (samples[key]) data[field] = samples[key];
  for (const field of entry.extras ?? []) data[field] = "Test";
  if (entry.product && "field" in entry.product) data[entry.product.field] = entry.product.options[0];
  return data;
}

async function run() {
  if (flag === "--resend" && value) {
    // PowerShell redirects write UTF-8 with a BOM; slicing from the first "{" drops it with the log prefix.
    const text = await readFile(value, "utf8");
    const { body } = JSON.parse(text.slice(text.indexOf("{")));
    return [await deliverPayload(body, { retries: 0 })];
  }
  const ids = flag === "--all" ? Object.keys(SALESFORGE_FORMS) : flag === "--form" && Object.hasOwn(SALESFORGE_FORMS, value) ? [value] : null;
  if (!ids) throw new Error(`Use --form <${Object.keys(SALESFORGE_FORMS).join("|")}>, --all or --resend <file>`);
  const results = [];
  for (const id of ids) results.push(await sendLeadToSalesforge(id, testLead(id), {}, { retries: 0 }));
  return results;
}

try {
  const results = await run();
  for (const r of results) console.log(`${r.formId} · ${r.listener ?? "none"} · ${r.status ?? "no response"} · ${r.body}`);
  process.exitCode = results.every((r) => r.delivered) ? 0 : 1;
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
