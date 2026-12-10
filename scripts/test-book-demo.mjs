import assert from "node:assert/strict";
import { after, test } from "node:test";
import nodemailer from "nodemailer";
import { POST } from "../src/app/api/book-demo/route.ts";

const originalCreateTransport = nodemailer.createTransport;
const keys = ["GMAIL_USER", "GMAIL_APP_PASSWORD", "DEMO_EMAIL_TO", "NEXT_PUBLIC_SITE_URL"];
const originals = keys.map((key) => [key, process.env[key]]);
after(() => {
  nodemailer.createTransport = originalCreateTransport;
  for (const [key, value] of originals) {
    if (value === undefined) delete process.env[key];
    else process.env[key] = value;
  }
});

const details = {
  fullName: "Juan Dela Cruz",
  email: "juan@example.com",
  phone: "+63 912 345 6789",
  organization: "Test Community",
  role: "Administrator",
  preferredDate: "2026-12-15",
  preferredTime: "10:30",
  message: "Please demonstrate reporting.",
};
const request = (body, origin = "https://example.com") => new Request("https://example.com/api/book-demo", {
  method: "POST",
  headers: { "Content-Type": "application/json", Origin: origin },
  body: typeof body === "string" ? body : JSON.stringify(body),
});

test("accepts the configured public origin behind a reverse proxy", async () => {
  const previous = process.env.NEXT_PUBLIC_SITE_URL;
  process.env.NEXT_PUBLIC_SITE_URL = "https://sos.hyperion.com.ph";
  try {
    for (const [origin, status] of [["https://sos.hyperion.com.ph", 400], ["https://other.example", 403]]) {
      const response = await POST(new Request("http://localhost:3000/api/book-demo", {
        method: "POST",
        headers: { Origin: origin, "Content-Type": "application/json" },
        body: "{}",
      }));
      assert.equal(response.status, status);
    }
  } finally {
    if (previous === undefined) delete process.env.NEXT_PUBLIC_SITE_URL;
    else process.env.NEXT_PUBLIC_SITE_URL = previous;
  }
});

test("rejects invalid submissions without contacting the email provider", async () => {
  nodemailer.createTransport = () => { throw new Error("Unexpected provider call"); };
  for (const body of ["{", null, [], {}, { ...details, email: "invalid" },
    { ...details, preferredDate: "2026-02-30" }, { ...details, preferredTime: "25:00" },
    { ...details, fullName: "Name\nInjected" }, { ...details, message: {} }]) {
    assert.equal((await POST(request(body))).status, 400);
  }
  assert.equal((await POST(request("x".repeat(16001)))).status, 413);
  assert.equal((await POST(request(details, "https://other.example"))).status, 403);
});

test("missing configuration returns an error", async () => {
  delete process.env.GMAIL_USER;
  delete process.env.GMAIL_APP_PASSWORD;
  assert.equal((await POST(request(details))).status, 503);
});

test("sends every field with Gmail credentials and the requester as reply-to", async () => {
  process.env.GMAIL_USER = "sender@gmail.com";
  process.env.GMAIL_APP_PASSWORD = "abcd efgh ijkl mnop";
  delete process.env.DEMO_EMAIL_TO;
  nodemailer.createTransport = (options) => {
    assert.equal(options.host, "smtp.gmail.com");
    assert.equal(options.port, 465);
    assert.equal(options.secure, true);
    assert.deepEqual(options.auth, { user: "sender@gmail.com", pass: "abcdefghijklmnop" });
    return { sendMail: async (payload) => {
      assert.equal(payload.to, process.env.DEMO_EMAIL_TO || "admin@hyperion.com");
      assert.equal(payload.from.address, "sender@gmail.com");
      assert.equal(payload.replyTo, details.email);
      for (const value of Object.values(details)) assert.ok(payload.text.includes(value));
      return { accepted: [payload.to], rejected: [] };
    } };
  };
  const response = await POST(request({ ...details, to: "attacker@example.com" }));
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { success: true });
  process.env.DEMO_EMAIL_TO = "another@example.com";
  assert.equal((await POST(request(details))).status, 200);
});

test("SMTP rejection and network failure never report success", async () => {
  for (const sendMail of [
    async () => ({ accepted: [], rejected: ["another@example.com"] }),
    async () => { throw new Error("Private SMTP error"); },
  ]) {
    nodemailer.createTransport = () => ({ sendMail });
    const response = await POST(request(details));
    assert.equal(response.status, 502);
    assert.deepEqual(await response.json(), { error: "Unable to send your demo request. Please try again later." });
  }
});
