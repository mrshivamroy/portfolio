import { NextResponse } from "next/server";
import { getPublicIdFromUrl } from "@/lib/cloudinary";
import { requireAdmin } from "@/lib/requireAdmin";

// API route: /api/getPublicId
export async function POST(req) {
  try {
    await requireAdmin();
    const { url } = await req.json();
    if (typeof url !== "string" || !url.trim()) {
      return NextResponse.json({ error: "Invalid url" }, { status: 400 });
    }
    const publicId = getPublicIdFromUrl(url); // server-side
    return NextResponse.json({ publicId });
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
}
