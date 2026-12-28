// Contact form rules, used by the browser form before it opens the email.
import { test } from "node:test";
import assert from "node:assert/strict";
import { validate, validateField, tidy, phoneHint, phoneMax, cleanPhone, MOBILE_10 } from "../src/lib/validate.ts";

const ok = { name: "Asha Rao", email: "asha@example.com", phone: "9876543210", company: "Acme Ltd", website: "", topic: "Sales Inquiry", topicOther: "", message: "We would like a walkthrough.", country: "IN" };
const err = (field, patch) => validateField(field, { ...ok, ...patch });

test("a complete form passes", () => assert.deepEqual(validate(ok), {}));

test("empty submission flags every required field and not the optional website", () => {
  const empty = Object.fromEntries(Object.keys(ok).map((k) => [k, ""]));
  const errors = validate({ ...empty, country: "IN" });
  assert.deepEqual(Object.keys(errors).sort(), ["company", "email", "message", "name", "phone", "topic"]);
});

test("whitespace-only values count as empty", () => {
  for (const f of ["name", "email", "company", "message"]) assert.match(err(f, { [f]: "   \n " }), /^Enter/);
});

test("email format", () => {
  for (const bad of ["asha", "asha@", "@example.com", "asha@example", "asha@example.c", "asha@@example.com", "as ha@example.com", ".asha@example.com", "asha.@example.com", "as..ha@example.com", "asha@exa..mple.com", "asha@-example.com"]) assert.ok(err("email", { email: bad }), bad);
  for (const good of ["asha@example.com", "asha.rao+sales@mail.example.co.in", "A_R@sub-domain.example.org"]) assert.equal(err("email", { email: good }), "", good);
});

test("phone length follows the selected country", () => {
  assert.equal(err("phone", { phone: "9876543210", country: "IN" }), "");
  assert.equal(err("phone", { phone: "987654321", country: "IN" }), MOBILE_10);
  assert.equal(err("phone", { phone: "98765432101", country: "IN" }), MOBILE_10);
  assert.equal(err("phone", { phone: "7400123456", country: "GB" }), "");
  assert.equal(err("phone", { phone: "07400123456", country: "GB" }), "", "trunk 0 is not counted");
  assert.equal(err("phone", { phone: "91234567", country: "SG" }), "");
  assert.match(err("phone", { phone: "9123456", country: "SG" }), /8 digits for Singapore/);
  assert.match(err("phone", { phone: "98765-43210" }), /digits only/);
  assert.match(err("phone", { phone: "0000000000" }), /valid phone/);
  assert.match(err("phone", { country: "XX" }), /country code/);
  assert.equal(phoneHint("IN"), "10-digit number");
  assert.equal(phoneHint("GB"), "9–10-digit number");
});

test("text limits", () => {
  assert.match(err("name", { name: "A" }), /2 to 60/);
  assert.match(err("name", { name: "A".repeat(61) }), /2 to 60/);
  assert.match(err("name", { name: "Asha123" }), /letters/);
  assert.match(err("company", { company: "A" }), /2 to 100/);
  assert.match(err("message", { message: "Too short" }), /10 to 2000/);
  assert.match(err("message", { message: "x".repeat(2001) }), /10 to 2000/);
  assert.match(err("website", { website: "not a site" }), /web address/);
  assert.equal(err("website", { website: "example.com" }), "");
});

test("dropdown accepts only listed topics", () => {
  assert.match(err("topic", { topic: "" }), /Select an inquiry topic/);
  assert.match(err("topic", { topic: "Free stuff" }), /from the list/);
});

test("Other needs its own topic; other topics ignore it", () => {
  assert.match(err("topicOther", { topic: "Other", topicOther: "" }), /specify/);
  assert.match(err("topicOther", { topic: "Other", topicOther: "  " }), /specify/);
  assert.match(err("topicOther", { topic: "Other", topicOther: "ab" }), /3 to 100/);
  assert.equal(err("topicOther", { topic: "Other", topicOther: "Data migration" }), "");
  assert.equal(err("topicOther", { topic: "Billing", topicOther: "" }), "");
});

test("tidy trims and collapses spaces, keeping line breaks in the message", () => {
  assert.equal(tidy("name", "  Asha   Rao "), "Asha Rao");
  assert.equal(tidy("message", "  Line one\n\nLine two  "), "Line one\n\nLine two");
});

test("10-digit countries: exactly 10 digits, digits only, no leading 0", () => {
  for (const country of ["IN", "US", "CA"]) {
    assert.equal(err("phone", { phone: "9876543210", country }), "");
    assert.equal(err("phone", { phone: "98765", country }), MOBILE_10);
    assert.equal(err("phone", { phone: "98765432109", country }), MOBILE_10);
    assert.equal(phoneMax(country), 10);
  }
  assert.equal(err("phone", { phone: "09876543210", country: "IN" }), MOBILE_10, "11 digits even with a trunk 0");
  assert.match(err("phone", { phone: "0987654321", country: "IN" }), /leading 0/);
  assert.match(err("phone", { phone: "98765 4321", country: "IN" }), /digits only/);
  assert.match(err("phone", { phone: "98765-4321", country: "IN" }), /digits only/);
  assert.match(err("phone", { phone: "0000000000", country: "IN" }), /valid phone/);
});

test("other countries keep their own length", () => {
  assert.equal(err("phone", { phone: "91234567", country: "SG" }), "");
  assert.equal(phoneMax("SG"), 9);
  assert.notEqual(err("phone", { phone: "9123456", country: "SG" }), MOBILE_10);
});

test("phone input cleaning: digits only, country code dropped, capped", () => {
  assert.equal(cleanPhone("98a7 6-5.4!3", "IN"), "9876543");
  assert.equal(cleanPhone("+91 98765-43210", "IN"), "9876543210");
  assert.equal(cleanPhone("987654321012345", "IN"), "9876543210");
  assert.equal(cleanPhone("+1 (415) 555-0134", "US"), "4155550134");
  assert.equal(cleanPhone("+65 9123 4567", "SG"), "91234567");
});
