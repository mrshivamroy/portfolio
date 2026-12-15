import { NextResponse } from "next/server";
import { uploadToCloudinary } from "@/lib/cloudinary";
import { requireAdmin } from "@/lib/requireAdmin";

export async function POST(req, { params }) {
  try {
    // 🔐 Allow only logged-in admin
    await requireAdmin();

    // ✅ params must be awaited in App Router
    const { type } = await params; // profile | projects | gallery

    const allowedTypes = ["profile", "projects", "gallery"];
    if (!allowedTypes.includes(type)) {
      return NextResponse.json(
        { error: "Invalid upload type" },
        { status: 400 }
      );
    }

    // 📦 Read multipart form data
    const formData = await req.formData();
    const file = formData.get("file");

    if (!file || typeof file === "string") {
      return NextResponse.json(
        { error: "No file provided" },
        { status: 400 }
      );
    }

    // Validate MIME type & file size (max 50MB)
    const maxBytes = 50 * 1024 * 1024;
    if (file.size > maxBytes) {
      return NextResponse.json(
        { error: "File exceeds 50MB limit" },
        { status: 400 }
      );
    }

    if (file.type && !file.type.startsWith("image/") && !file.type.startsWith("video/")) {
      return NextResponse.json(
        { error: "Only image and video files are allowed" },
        { status: 400 }
      );
    }

    // 📁 Folder mapping
    const folderMap = {
      profile: "Portfolio/profile",
      projects: "Portfolio/projects",
      gallery: "Portfolio/gallery",
    };

    const folder = folderMap[type] || "Portfolio";

    // ☁️ Upload to Cloudinary
    const result = await uploadToCloudinary(file, folder);

    // ✅ Return everything client needs
    return NextResponse.json({
      url: result.secure_url,
      public_id: result.public_id,
      type,
    });
  } catch (err) {
    console.error("Upload failed:", err);

    return NextResponse.json(
      { error: "Unauthorized or upload failed" },
      { status: 401 }
    );
  }
}
