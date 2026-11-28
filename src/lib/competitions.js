import { ensureDbReady } from "./db";

function mapRowToCompetitionWin(row) {
    if (!row) return null;
    return {
        id: row.id,
        award: row.award,
        competition: row.competition,
        level: row.level || "",
        year: row.year || "",
        students: row.students || "",
        summary: row.summary || "",
        image: row.image || "",
        sortOrder: Number.isFinite(row.sort_order) ? row.sort_order : 0,
        isFeatured: Boolean(row.is_featured),
        createdAt: row.created_at ? new Date(row.created_at).toISOString() : null,
        updatedAt: row.updated_at ? new Date(row.updated_at).toISOString() : null,
    };
}

export async function getAllCompetitionWins({ featuredOnly = false, limit = null } = {}) {
    const pool = await ensureDbReady();
    const whereClause = featuredOnly ? "WHERE is_featured = true" : "";
    const params = [];
    let limitClause = "";
    if (Number.isInteger(limit) && limit > 0) {
        params.push(limit);
        limitClause = `LIMIT $${params.length}`;
    }

    const result = await pool.query(
        `SELECT id, award, competition, level, year, students, summary, image, sort_order, is_featured, created_at, updated_at
         FROM competition_wins
         ${whereClause}
         ORDER BY sort_order ASC, id DESC
         ${limitClause}`,
        params
    );

    return result.rows.map(mapRowToCompetitionWin);
}

export async function getCompetitionWinById(id) {
    const numericId = Number(id);
    if (!Number.isInteger(numericId) || numericId <= 0) return null;

    const pool = await ensureDbReady();
    const result = await pool.query(
        `SELECT id, award, competition, level, year, students, summary, image, sort_order, is_featured, created_at, updated_at
         FROM competition_wins
         WHERE id = $1
         LIMIT 1`,
        [numericId]
    );
    return mapRowToCompetitionWin(result.rows[0]);
}
