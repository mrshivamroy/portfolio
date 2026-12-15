import { NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import User from "@/models/User";
import { getClientIp, rateLimit } from "@/lib/security";

export async function PUT(req) {
  const ip = getClientIp(req);
  const rl = rateLimit(`reset:${ip}`, 5, 15 * 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many attempts. Please try again later." },
      { status: 429 }
    );
  }

  await connectDB();
  const body = await req.json();
  const { token, password } = body || {};

  if (typeof token !== "string" || typeof password !== "string" || !token.trim() || !password) {
    return NextResponse.json(
      { error: "Missing token or password" },
      { status: 400 }
    );
  }

  if (password.length < 8) {
    return NextResponse.json(
      { error: "Password must be at least 8 characters long" },
      { status: 400 }
    );
  }

  const user = await User.findOne({
    resetToken: token,
    resetTokenExpiry: { $gt: Date.now() },
  });

  if (!user) {
    return NextResponse.json(
      { error: "Invalid or expired token" },
      { status: 400 }
    );
  }

  // ✅ plain password
  user.password = password;

  user.resetToken = undefined;
  user.resetTokenExpiry = undefined;

  await user.save(); // pre-save hook hashes once

  return NextResponse.json({ success: true });
}
