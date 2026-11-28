import { ensureDbReady } from "./db";

function mapRowToProject(row) {
    if (!row) return null;
    return {
        id: row.id,
        name: row.name,
        description: row.description || "",
        technologies: Array.isArray(row.technologies) ? row.technologies : [],
        image: row.image || "",
        url: row.url || "",
        sortOrder: Number.isFinite(row.sort_order) ? row.sort_order : 0,
        isFeatured: Boolean(row.is_featured),
        createdAt: row.created_at ? new Date(row.created_at).toISOString() : null,
        updatedAt: row.updated_at ? new Date(row.updated_at).toISOString() : null,
    };
}

export function normalizeTechnologies(input) {
    const rawList = Array.isArray(input)
        ? input
        : typeof input === "string"
        ? input.split(",")
        : [];
    const seen = new Set();
    const cleaned = [];
    for (const raw of rawList) {
        const tech = String(raw || "").trim();
        const key = tech.toLowerCase();
        if (tech && !seen.has(key)) {
            seen.add(key);
            cleaned.push(tech);
        }
    }
    return cleaned;
}

export async function getAllProjects({ featuredOnly = false, limit = null } = {}) {
    const pool = await ensureDbReady();
    const whereClause = featuredOnly ? "WHERE is_featured = true" : "";
    const params = [];
    let limitClause = "";
    if (Number.isInteger(limit) && limit > 0) {
        params.push(limit);
        limitClause = `LIMIT $${params.length}`;
    }

    const result = await pool.query(
        `SELECT id, name, description, technologies, image, url, sort_order, is_featured, created_at, updated_at
         FROM projects
         ${whereClause}
         ORDER BY sort_order ASC, id DESC
         ${limitClause}`,
        params
    );
    return result.rows.map(mapRowToProject);
}

export async function getProjectById(id) {
    const numericId = Number(id);
    if (!Number.isInteger(numericId) || numericId <= 0) return null;

    const pool = await ensureDbReady();
    const result = await pool.query(
        `SELECT id, name, description, technologies, image, url, sort_order, is_featured, created_at, updated_at
         FROM projects
         WHERE id = $1
         LIMIT 1`,
        [numericId]
    );
    return mapRowToProject(result.rows[0]);
}
