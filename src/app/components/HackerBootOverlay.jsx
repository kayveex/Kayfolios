"use client";

import { useEffect, useState } from "react";
import HackerLoader from "./HackerLoader";

const BOOT_MS = 1050;
const READY_HOLD_MS = 350;
const FADE_MS = 350;

const HackerBootOverlay = () => {
    const [phase, setPhase] = useState("booting"); // 'booting' | 'ready' | 'fading' | 'done'

    useEffect(() => {
        const readyTimer = setTimeout(() => {
            setPhase("ready");
        }, BOOT_MS);

        const fadeTimer = setTimeout(() => {
            setPhase("fading");
        }, BOOT_MS + READY_HOLD_MS);

        const doneTimer = setTimeout(() => {
            setPhase("done");
        }, BOOT_MS + READY_HOLD_MS + FADE_MS);

        return () => {
            clearTimeout(readyTimer);
            clearTimeout(fadeTimer);
            clearTimeout(doneTimer);
        };
    }, []);

    if (phase === "done") return null;

    return (
        <div
            aria-hidden={phase === "fading"}
            className={`fixed inset-0 z-[70] transition-opacity ease-out ${
                phase === "fading"
                    ? "opacity-0 pointer-events-none"
                    : "opacity-100"
            }`}
            style={{ transitionDuration: `${FADE_MS}ms` }}
        >
            <HackerLoader
                command="boot --kernel=kayfolios --db=supabase"
                statusText="Decrypting & loading modules..."
                ready={phase === "ready" || phase === "fading"}
            />
        </div>
    );
};

export default HackerBootOverlay;
