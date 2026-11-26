import { NextResponse } from "next/server";
import {
    createSessionToken,
    getSessionCookieOptions,
    isValidAdminPassword,
} from "@/lib/auth";

export async function POST(request) {
    try {
        const body = await request.json();
        const password = body?.password;

        if (!isValidAdminPassword(password)) {
            return NextResponse.json(
                { error: "Incorrect password. Please try again." },
                { status: 401 }
            );
        }

        const token = createSessionToken();
        const response = NextResponse.json({ ok: true });
        response.cookies.set({
            ...getSessionCookieOptions(),
            value: token,
        });

        return response;
    } catch {
        return NextResponse.json(
            { error: "Failed to process login request." },
            { status: 400 }
        );
    }
}
