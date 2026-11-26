import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import { ensureDbReady } from "@/lib/db";

const ALLOWED_TYPES = new Set(["image/png", "image/jpeg", "image/webp", "image/gif"]);
const MAX_SIZE_BYTES = 4 * 1024 * 1024; // 4 MB

export async function POST(request) {
    if (!isAdminAuthenticated()) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    try {
        const formData = await request.formData();
        const file = formData.get("file");

        if (!file || typeof file === "string") {
            return NextResponse.json({ error: "Image file not found." }, { status: 400 });
        }

        if (!ALLOWED_TYPES.has(file.type)) {
            return NextResponse.json(
                { error: "Image must be PNG, JPG, WEBP, or GIF." },
                { status: 400 }
            );
        }

        if (file.size > MAX_SIZE_BYTES) {
            return NextResponse.json(
                { error: "Maximum image size is 4 MB." },
                { status: 400 }
            );
        }

        const arrayBuffer = await file.arrayBuffer();
        const buffer = Buffer.from(arrayBuffer);

        const pool = await ensureDbReady();
        const result = await pool.query(
            `INSERT INTO blog_media (filename, mime_type, data, size_bytes)
             VALUES ($1, $2, $3, $4)
             RETURNING id`,
            [file.name || "image", file.type, buffer, buffer.length]
        );

        const mediaId = result.rows[0].id;
        return NextResponse.json({ url: `/api/media/${mediaId}` }, { status: 201 });
    } catch (error) {
        console.error("POST /api/admin/upload error:", error);
        return NextResponse.json({ error: "Failed to upload image." }, { status: 500 });
    }
}
