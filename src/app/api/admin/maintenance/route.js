import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { isAdminAuthenticated } from "@/lib/auth";
import { getMaintenanceConfig, setMaintenanceConfig } from "@/lib/maintenance";

export async function GET() {
    if (!isAdminAuthenticated()) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const config = await getMaintenanceConfig();
    return NextResponse.json(config);
}

export async function PATCH(request) {
    if (!isAdminAuthenticated()) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    try {
        const body = await request.json();
        const updates = {};
        if (typeof body?.enabled === "boolean") {
            updates.enabled = body.enabled;
        }
        if (typeof body?.message === "string") {
            updates.message = body.message;
        }

        const config = await setMaintenanceConfig(updates);

        revalidatePath("/");
        revalidatePath("/blog");
        revalidatePath("/projects");
        revalidatePath("/competitions");
        revalidatePath("/school-events");
        revalidatePath("/certificates");

        return NextResponse.json(config);
    } catch (error) {
        console.error("PATCH /api/admin/maintenance error:", error);
        return NextResponse.json(
            { error: "Failed to update maintenance settings." },
            { status: 500 }
        );
    }
}
