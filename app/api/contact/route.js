import { NextResponse } from "next/server";
import { sendEmail } from "@/lib/nodemailer";
import { escapeHtml, getClientIp, isValidEmail, rateLimit } from "@/lib/security";

export async function POST(req) {
  try {
    const ip = getClientIp(req);
    const rl = rateLimit(`contact:${ip}`, 5, 10 * 60 * 1000);
    if (!rl.allowed) {
      return NextResponse.json(
        { error: "Too many messages sent. Please wait a few minutes." },
        { status: 429 }
      );
    }

    const body = await req.json();
    const { name, email, message, captchaId, captchaInput } = body || {};

    /* ---------- Basic validation ---------- */
    if (
      typeof name !== "string" ||
      typeof email !== "string" ||
      typeof message !== "string" ||
      typeof captchaId !== "string" ||
      typeof captchaInput !== "string" ||
      !name.trim() ||
      !email.trim() ||
      !message.trim() ||
      !captchaId.trim() ||
      !captchaInput.trim()
    ) {
      return NextResponse.json(
        { error: "All fields are required" },
        { status: 400 }
      );
    }

    if (!isValidEmail(email.trim())) {
      return NextResponse.json(
        { error: "Please enter a valid email address" },
        { status: 400 }
      );
    }

    if (name.length > 120 || message.length > 5000) {
      return NextResponse.json(
        { error: "Input exceeds maximum allowed length" },
        { status: 400 }
      );
    }

    if (!process.env.ADMIN_EMAIL) {
      console.error("❌ ADMIN_EMAIL is missing");
      return NextResponse.json(
        { error: "Server misconfiguration" },
        { status: 500 }
      );
    }

    /* ---------- CAPTCHA validation ---------- */
    let captchaData;
    try {
      const captchaRes = await fetch(
        "https://freeimagecaptcha.vercel.app/api/validate",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            captchaId,
            userInput: captchaInput,
          }),
        }
      );

      captchaData = await captchaRes.json();
    } catch (err) {
      console.error("❌ CAPTCHA SERVICE ERROR:", err);
      return NextResponse.json(
        { error: "CAPTCHA service unavailable" },
        { status: 503 }
      );
    }

    if (!captchaData?.success) {
      return NextResponse.json(
        { error: "Invalid CAPTCHA" },
        { status: 400 }
      );
    }

    /* ---------- Send email to ADMIN ---------- */
    const safeName = escapeHtml(name.trim());
    const safeEmail = escapeHtml(email.trim());
    const safeMessage = escapeHtml(message.trim()).replace(/\n/g, "<br />");

    try {
      await sendEmail({
        to: process.env.ADMIN_EMAIL,
        subject: `New Contact Message from ${name.trim()}`,
        html: `
          <p><strong>Name:</strong> ${safeName}</p>
          <p><strong>Email:</strong> ${safeEmail}</p>
          <p><strong>Message:</strong></p>
          <p>${safeMessage}</p>
        `,
        text: `Name: ${name.trim()}
Email: ${email.trim()}

Message:
${message.trim()}`,
      });
    } catch (emailError) {
      console.error("❌ EMAIL SEND FAILED:", emailError);
      return NextResponse.json(
        { error: "Failed to send email" },
        { status: 500 }
      );
    }

    return NextResponse.json({ success: true });

  } catch (error) {
    console.error("❌ CONTACT_API_FATAL_ERROR:", error);
    return NextResponse.json(
      { error: "Server error" },
      { status: 500 }
    );
  }
}
