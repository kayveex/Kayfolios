import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { isAdminAuthenticated } from "@/lib/auth";
import { ensureDbReady } from "@/lib/db";
import { getCertificateById, normalizeCertCategory } from "@/lib/certificates";

export async function PATCH(request, { params }) {
    if (!isAdminAuthenticated()) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    try {
        const existing = await getCertificateById(params.id);
        if (!existing) {
            return NextResponse.json(
                { error: "Certificate not found." },
                { status: 404 }
            );
        }

        const body = await request.json();
        const title = body?.title !== undefined ? String(body.title).trim() : existing.title;
        if (!title) {
            return NextResponse.json(
                { error: "Certificate title is required." },
                { status: 400 }
            );
        }

        const issuer = body?.issuer !== undefined ? String(body.issuer).trim() : existing.issuer;
        const issuedDate =
            body?.issuedDate !== undefined ? String(body.issuedDate).trim() : existing.issuedDate;
        const category =
            body?.category !== undefined
                ? normalizeCertCategory(body.category)
                : existing.category;
        const credentialId =
            body?.credentialId !== undefined
                ? String(body.credentialId).trim()
                : existing.credentialId;
        const credentialUrl =
            body?.credentialUrl !== undefined
                ? String(body.credentialUrl).trim()
                : existing.credentialUrl;
        const description =
            body?.description !== undefined
                ? String(body.description).trim()
                : existing.description;
        const image = body?.image !== undefined ? String(body.image).trim() : existing.image;
        const sortOrder =
            body?.sortOrder !== undefined && Number.isFinite(Number(body.sortOrder))
                ? Math.trunc(Number(body.sortOrder))
                : existing.sortOrder;
        const isFeatured =
            body?.isFeatured !== undefined ? Boolean(body.isFeatured) : existing.isFeatured;

        const pool = await ensureDbReady();
        const result = await pool.query(
            `UPDATE certificates
             SET title = $1,
                 issuer = $2,
                 issued_date = $3,
                 category = $4,
                 credential_id = $5,
                 credential_url = $6,
                 description = $7,
                 image = $8,
                 sort_order = $9,
                 is_featured = $10,
                 updated_at = NOW()
             WHERE id = $11
             RETURNING id, title, issuer, issued_date, category, credential_id, credential_url, description, image, sort_order, is_featured, created_at, updated_at`,
            [
                title,
                issuer,
                issuedDate,
                category,
                credentialId,
                credentialUrl,
                description,
                image,
                sortOrder,
                isFeatured,
                existing.id,
            ]
        );

        revalidatePath("/");
        revalidatePath("/certificates");

        const row = result.rows[0];
        return NextResponse.json({
            certificate: {
                id: row.id,
                title: row.title,
                issuer: row.issuer,
                issuedDate: row.issued_date,
                category: row.category,
                credentialId: row.credential_id,
                credentialUrl: row.credential_url,
                description: row.description,
                image: row.image,
                sortOrder: row.sort_order,
                isFeatured: row.is_featured,
                createdAt: row.created_at,
                updatedAt: row.updated_at,
            },
        });
    } catch (error) {
        console.error("PATCH /api/admin/certificates/[id] error:", error);
        return NextResponse.json(
            { error: "Failed to update certificate." },
            { status: 500 }
        );
    }
}

export async function DELETE(request, { params }) {
    if (!isAdminAuthenticated()) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    try {
        const existing = await getCertificateById(params.id);
        if (!existing) {
            return NextResponse.json(
                { error: "Certificate not found." },
                { status: 404 }
            );
        }

        const pool = await ensureDbReady();
        await pool.query(`DELETE FROM certificates WHERE id = $1`, [existing.id]);

        revalidatePath("/");
        revalidatePath("/certificates");

        return NextResponse.json({ ok: true });
    } catch (error) {
        console.error("DELETE /api/admin/certificates/[id] error:", error);
        return NextResponse.json(
            { error: "Failed to delete certificate." },
            { status: 500 }
        );
    }
}
