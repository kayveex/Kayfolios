import { ensureDbReady } from "./db";

function mapRowToCertificate(row) {
    if (!row) return null;
    return {
        id: row.id,
        title: row.title,
        issuer: row.issuer || "",
        issuedDate: row.issued_date || "",
        category: row.category || "Certification",
        credentialId: row.credential_id || "",
        credentialUrl: row.credential_url || "",
        description: row.description || "",
        image: row.image || "",
        sortOrder: Number.isFinite(row.sort_order) ? row.sort_order : 0,
        isFeatured: Boolean(row.is_featured),
        createdAt: row.created_at ? new Date(row.created_at).toISOString() : null,
        updatedAt: row.updated_at ? new Date(row.updated_at).toISOString() : null,
    };
}

export function normalizeCertCategory(input) {
    const cleaned = String(input || "")
        .trim()
        .replace(/^#/, "")
        .replace(/\s+/g, "");
    return cleaned || "Certification";
}

export async function getAllCertificates({ featuredOnly = false, limit = null } = {}) {
    const pool = await ensureDbReady();
    const whereClause = featuredOnly ? "WHERE is_featured = true" : "";
    const params = [];
    let limitClause = "";
    if (Number.isInteger(limit) && limit > 0) {
        params.push(limit);
        limitClause = `LIMIT $${params.length}`;
    }

    const result = await pool.query(
        `SELECT id, title, issuer, issued_date, category, credential_id, credential_url, description, image, sort_order, is_featured, created_at, updated_at
         FROM certificates
         ${whereClause}
         ORDER BY sort_order ASC, id DESC
         ${limitClause}`,
        params
    );

    return result.rows.map(mapRowToCertificate);
}

export async function getCertificateById(id) {
    const numericId = Number(id);
    if (!Number.isInteger(numericId) || numericId <= 0) return null;

    const pool = await ensureDbReady();
    const result = await pool.query(
        `SELECT id, title, issuer, issued_date, category, credential_id, credential_url, description, image, sort_order, is_featured, created_at, updated_at
         FROM certificates
         WHERE id = $1
         LIMIT 1`,
        [numericId]
    );
    return mapRowToCertificate(result.rows[0]);
}

export function getCertificateCategories(certificates = []) {
    const counts = new Map();
    for (const c of certificates) {
        const cat = c.category || "Certification";
        counts.set(cat, (counts.get(cat) || 0) + 1);
    }
    return Array.from(counts.entries()).map(([name, count]) => ({ name, count }));
}
