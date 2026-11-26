import { NextResponse } from "next/server";
import { ensureDbReady } from "@/lib/db";

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function GET(request, { params }) {
    if (!UUID_REGEX.test(params.id || "")) {
        return new NextResponse("Invalid media ID", { status: 400 });
    }

    try {
        const pool = await ensureDbReady();
        const result = await pool.query(
            `SELECT mime_type, data FROM blog_media WHERE id = $1 LIMIT 1`,
            [params.id]
        );

        if (result.rowCount === 0) {
            return new NextResponse("Not found", { status: 404 });
        }

        const { mime_type, data } = result.rows[0];
        return new NextResponse(data, {
            status: 200,
            headers: {
                "Content-Type": mime_type,
                "Cache-Control": "public, max-age=31536000, immutable",
            },
        });
    } catch (error) {
        console.error("GET /api/media/[id] error:", error);
        return new NextResponse("Internal server error", { status: 500 });
    }
}
