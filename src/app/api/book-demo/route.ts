import nodemailer from "nodemailer";

export const runtime = "nodejs";

const deliveryError = "Unable to send your demo request. Please try again later.";

export async function POST(request: Request) {
  const origin = request.headers.get("origin");
  // A reverse proxy can give Next an internal request URL. Also accept the
  // configured public origin so browser submissions work behind HTTPS/Nginx.
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL;
  const publicOrigin = siteUrl ? new URL(siteUrl).origin : undefined;
  if (origin && origin !== new URL(request.url).origin && origin !== publicOrigin) {
    return Response.json({ error: "Invalid request origin." }, { status: 403 });
  }

  let data: Record<string, unknown>;
  try {
    const body = await request.text();
    if (body.length > 16_000) {
      return Response.json({ error: "Request is too large." }, { status: 413 });
    }
    const parsed: unknown = JSON.parse(body);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      throw new Error("Invalid form data");
    }
    data = parsed as Record<string, unknown>;
  } catch {
    return Response.json({ error: "Invalid form data." }, { status: 400 });
  }

  const value = (name: string) => typeof data[name] === "string" ? data[name].trim() : "";
  const fullName = value("fullName");
  const email = value("email");
  const phone = value("phone");
  const organization = value("organization");
  const role = value("role");
  const preferredDate = value("preferredDate");
  const preferredTime = value("preferredTime");
  const message = value("message");
  const date = new Date(`${preferredDate}T00:00:00Z`);

  if (
    [fullName, organization, role].some((field) => field.length < 2 || field.length > 200 || /[\r\n]/.test(field)) ||
    email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
    !/^[+()\d][\d\s()+.-]{6,19}$/.test(phone) ||
    !/^\d{4}-\d{2}-\d{2}$/.test(preferredDate) ||
    Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== preferredDate ||
    !/^([01]\d|2[0-3]):[0-5]\d$/.test(preferredTime) ||
    (data.message !== undefined && typeof data.message !== "string") || message.length > 5000
  ) {
    return Response.json({ error: "Please check your demo request details." }, { status: 400 });
  }

  const user = process.env.GMAIL_USER?.trim();
  const pass = process.env.GMAIL_APP_PASSWORD?.replace(/\s/g, "");
  const recipient = process.env.DEMO_EMAIL_TO?.trim() || "admin@hyperion.com";
  if (!user || !pass) {
    return Response.json({ error: deliveryError }, { status: 503 });
  }

  try {
    const transporter = nodemailer.createTransport({
      host: "smtp.gmail.com",
      port: 465,
      secure: true,
      auth: { user, pass },
      connectionTimeout: 15_000,
      greetingTimeout: 15_000,
      socketTimeout: 20_000,
    });
    const result = await transporter.sendMail({
      from: { name: "SOS Demo", address: user },
      to: recipient,
      replyTo: email,
      subject: `SOS demo request: ${organization}`,
      text: [
        "New SOS: COMMUNITY APP demo request",
        "",
        `Full name: ${fullName}`,
        `Email: ${email}`,
        `Phone: ${phone}`,
        `Organization / Community: ${organization}`,
        `Role / Position: ${role}`,
        `Preferred date: ${preferredDate}`,
        `Preferred time: ${preferredTime} (as entered by the requester; timezone not specified)`,
        "",
        "Message / Notes:",
        message || "None provided.",
      ].join("\n"),
    });

    if (!result.accepted?.length || result.rejected?.length) {
      return Response.json({ error: deliveryError }, { status: 502 });
    }

    return Response.json({ success: true });
  } catch {
    return Response.json({ error: deliveryError }, { status: 502 });
  }
}
