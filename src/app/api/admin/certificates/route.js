import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { isAdminAuthenticated } from "@/lib/auth";
import { ensureDbReady } from "@/lib/db";
import { getAllCertificates, normalizeCertCategory } from "@/lib/certificates";

export async function GET() {
    if (!isAdminAuthenticated()) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    try {
        const certificates = await getAllCertificates();
        return NextResponse.json({ certificates });
    } catch (error) {
        console.error("GET /api/admin/certificates error:", error);
        return NextResponse.json(
            { error: "Failed to load certificates." },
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
        const title = String(body?.title || "").trim();
        if (!title) {
            return NextResponse.json(
                { error: "Certificate title is required." },
                { status: 400 }
            );
        }

        const issuer = String(body?.issuer || "").trim();
        const issuedDate = String(body?.issuedDate || "").trim();
        const category = normalizeCertCategory(body?.category);
        const credentialId = String(body?.credentialId || "").trim();
        const credentialUrl = String(body?.credentialUrl || "").trim();
        const description = String(body?.description || "").trim();
        const image = String(body?.image || "").trim();
        const sortOrder = Number.isFinite(Number(body?.sortOrder))
            ? Math.trunc(Number(body.sortOrder))
            : 0;
        const isFeatured = body?.isFeatured !== undefined ? Boolean(body.isFeatured) : true;

        const pool = await ensureDbReady();
        const result = await pool.query(
            `INSERT INTO certificates (title, issuer, issued_date, category, credential_id, credential_url, description, image, sort_order, is_featured)
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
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
            ]
        );

        revalidatePath("/");
        revalidatePath("/certificates");

        const row = result.rows[0];
        return NextResponse.json(
            {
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
            },
            { status: 201 }
        );
    } catch (error) {
        console.error("POST /api/admin/certificates error:", error);
        return NextResponse.json(
            { error: "Failed to save certificate." },
            { status: 500 }
        );
    }
}
