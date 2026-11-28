import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { isAdminAuthenticated } from "@/lib/auth";
import { ensureDbReady } from "@/lib/db";
import { getAllCompetitionWins } from "@/lib/competitions";

export async function GET() {
    if (!isAdminAuthenticated()) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    try {
        const wins = await getAllCompetitionWins();
        return NextResponse.json({ wins });
    } catch (error) {
        console.error("GET /api/admin/competitions error:", error);
        return NextResponse.json(
            { error: "Failed to load competition wins." },
            { status: 500 }
        );
    }
}

export async function POST(request) {
    if (!isAdminAuthenticated()) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    try {
        const body = await request.json();
        const award = String(body?.award || "").trim();
        const competition = String(body?.competition || "").trim();
        if (!award || !competition) {
            return NextResponse.json(
                { error: "Award and competition name are required." },
                { status: 400 }
            );
        }

        const level = String(body?.level || "").trim();
        const year = String(body?.year || "").trim();
        const students = String(body?.students || "").trim();
        const summary = String(body?.summary || "").trim();
        const image = String(body?.image || "").trim();
        const sortOrder = Number.isFinite(Number(body?.sortOrder))
            ? Math.trunc(Number(body.sortOrder))
            : 0;
        const isFeatured = body?.isFeatured !== undefined ? Boolean(body.isFeatured) : true;

        const pool = await ensureDbReady();
        const result = await pool.query(
            `INSERT INTO competition_wins (award, competition, level, year, students, summary, image, sort_order, is_featured)
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
             RETURNING id, award, competition, level, year, students, summary, image, sort_order, is_featured, created_at, updated_at`,
            [award, competition, level, year, students, summary, image, sortOrder, isFeatured]
        );

        revalidatePath("/");
        revalidatePath("/competitions");

        const row = result.rows[0];
        return NextResponse.json(
            {
                win: {
                    id: row.id,
                    award: row.award,
                    competition: row.competition,
                    level: row.level,
                    year: row.year,
                    students: row.students,
                    summary: row.summary,
                    image: row.image,
                    sortOrder: row.sort_order,
                    isFeatured: row.is_featured,
                    createdAt: row.created_at,
                    updatedAt: row.updated_at,
                },
            },
            { status: 201 }
        );
    } catch (error) {
        console.error("POST /api/admin/competitions error:", error);
        return NextResponse.json(
            { error: "Failed to save competition win." },
            { status: 500 }
        );
    }
}
