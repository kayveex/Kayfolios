import { ensureDbReady } from "./db";

export const DEFAULT_MAINTENANCE_MESSAGE =
    "We are currently performing scheduled updates to improve the site. Please check back again soon!";

export async function getMaintenanceConfig() {
    try {
        const pool = await ensureDbReady();
        const result = await pool.query(
            `SELECT key, value FROM app_meta WHERE key IN ('maintenance_enabled', 'maintenance_message')`
        );

        let enabled = false;
        let message = DEFAULT_MAINTENANCE_MESSAGE;

        for (const row of result.rows) {
            if (row.key === "maintenance_enabled") {
                enabled = row.value === "true";
            } else if (row.key === "maintenance_message" && row.value.trim()) {
                message = row.value.trim();
            }
        }

        return { enabled, message };
    } catch (error) {
        console.error("getMaintenanceConfig error:", error);
        return { enabled: false, message: DEFAULT_MAINTENANCE_MESSAGE };
    }
}

export async function setMaintenanceConfig({ enabled, message }) {
    const pool = await ensureDbReady();

    if (typeof enabled === "boolean") {
        await pool.query(
            `INSERT INTO app_meta (key, value)
             VALUES ('maintenance_enabled', $1)
             ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value`,
            [enabled ? "true" : "false"]
        );
    }

    if (typeof message === "string") {
        const cleanMsg = message.trim() || DEFAULT_MAINTENANCE_MESSAGE;
        await pool.query(
            `INSERT INTO app_meta (key, value)
             VALUES ('maintenance_message', $1)
             ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value`,
            [cleanMsg]
        );
    }

    return getMaintenanceConfig();
}
