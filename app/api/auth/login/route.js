import { NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import User from "@/models/User";
import { generateToken } from "@/utils/jwt";
import { sendAdminLoginNotification } from "@/lib/nodemailer";
import { getClientIp, rateLimit } from "@/lib/security";

export async function POST(req) {
  try {
    const ip = getClientIp(req);
    const rl = rateLimit(`login:${ip}`, 10, 15 * 60 * 1000);
    if (!rl.allowed) {
      return NextResponse.json(
        { error: "Too many login attempts. Please try again later." },
        { status: 429 }
      );
    }

    await connectDB();

    const body = await req.json().catch(() => null);
    const { username, password } = body || {};

    if (
      typeof username !== "string" ||
      typeof password !== "string" ||
      !username.trim() ||
      !password
    ) {
      return NextResponse.json({ error: "Invalid credentials" }, { status: 400 });
    }

    const user = await User.findOne({ username: username.trim() });
    if (!user) {
      return NextResponse.json({ error: "Invalid credentials" }, { status: 401 });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return NextResponse.json({ error: "Invalid credentials" }, { status: 401 });
    }

    const token = generateToken(user._id);
    const res = NextResponse.json({ success: true });

    res.cookies.set("token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });

    const metadata = {
      ip,
      userAgent: req.headers.get("user-agent") || "Unknown Device",
      referer: req.headers.get("referer") || "Direct Visit",
      city: req.headers.get("x-vercel-ip-city") || "Unknown City",
      country: req.headers.get("x-vercel-ip-country") || "Unknown Country",
    };

    try {
      await sendAdminLoginNotification(user.username, metadata);
    } catch (emailErr) {
      console.error("Login notification email failed:", emailErr);
    }

    return res;
  } catch (err) {
    console.error("Login route error:", err);
    return NextResponse.json(
      { error: "Server error during login. Please try again." },
      { status: 500 }
    );
  }
}
