import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { isAdminAuthenticated } from "@/lib/auth";
import { ensureDbReady } from "@/lib/db";
import { getCompetitionWinById } from "@/lib/competitions";

export async function PATCH(request, { params }) {
    if (!isAdminAuthenticated()) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    try {
        const existing = await getCompetitionWinById(params.id);
        if (!existing) {
            return NextResponse.json(
                { error: "Competition win not found." },
                { status: 404 }
            );
        }

        const body = await request.json();
        const award = body?.award !== undefined ? String(body.award).trim() : existing.award;
        const competition =
            body?.competition !== undefined
                ? String(body.competition).trim()
                : existing.competition;
        if (!award || !competition) {
            return NextResponse.json(
                { error: "Award and competition name are required." },
                { status: 400 }
            );
        }

        const level = body?.level !== undefined ? String(body.level).trim() : existing.level;
        const year = body?.year !== undefined ? String(body.year).trim() : existing.year;
        const students =
            body?.students !== undefined ? String(body.students).trim() : existing.students;
        const summary =
            body?.summary !== undefined ? String(body.summary).trim() : existing.summary;
        const image = body?.image !== undefined ? String(body.image).trim() : existing.image;
        const sortOrder =
            body?.sortOrder !== undefined && Number.isFinite(Number(body.sortOrder))
                ? Math.trunc(Number(body.sortOrder))
                : existing.sortOrder;
        const isFeatured =
            body?.isFeatured !== undefined ? Boolean(body.isFeatured) : existing.isFeatured;

        const pool = await ensureDbReady();
        const result = await pool.query(
            `UPDATE competition_wins
             SET award = $1,
                 competition = $2,
                 level = $3,
                 year = $4,
                 students = $5,
                 summary = $6,
                 image = $7,
                 sort_order = $8,
                 is_featured = $9,
                 updated_at = NOW()
             WHERE id = $10
             RETURNING id, award, competition, level, year, students, summary, image, sort_order, is_featured, created_at, updated_at`,
            [
                award,
                competition,
                level,
                year,
                students,
                summary,
                image,
                sortOrder,
                isFeatured,
                existing.id,
            ]
        );

        revalidatePath("/");
        revalidatePath("/competitions");

        const row = result.rows[0];
        return NextResponse.json({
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
        });
    } catch (error) {
        console.error("PATCH /api/admin/competitions/[id] error:", error);
        return NextResponse.json(
            { error: "Failed to update competition win." },
            { status: 500 }
        );
    }
}

export async function DELETE(request, { params }) {
    if (!isAdminAuthenticated()) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    try {
        const existing = await getCompetitionWinById(params.id);
        if (!existing) {
            return NextResponse.json(
                { error: "Competition win not found." },
                { status: 404 }
            );
        }

        const pool = await ensureDbReady();
        await pool.query(`DELETE FROM competition_wins WHERE id = $1`, [existing.id]);

        revalidatePath("/");
        revalidatePath("/competitions");

        return NextResponse.json({ ok: true });
    } catch (error) {
        console.error("DELETE /api/admin/competitions/[id] error:", error);
        return NextResponse.json(
            { error: "Failed to delete competition win." },
            { status: 500 }
        );
    }
}
