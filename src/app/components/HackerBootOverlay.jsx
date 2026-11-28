"use client";

import { useEffect, useState } from "react";
import HackerLoader from "./HackerLoader";

const BOOT_MS = 1050;
const FADE_MS = 350;

const HackerBootOverlay = () => {
    const [phase, setPhase] = useState("booting"); // 'booting' | 'ready' | 'fading' | 'done'

    useEffect(() => {
        const readyTimer = setTimeout(() => {
            setPhase("ready");
        }, BOOT_MS);

        return () => clearTimeout(readyTimer);
    }, []);

    const handleStart = () => {
        if (phase !== "ready") return;
        setPhase("fading");
        setTimeout(() => {
            setPhase("done");
        }, FADE_MS);
    };

    useEffect(() => {
        if (phase !== "ready") return;
        const onKey = (e) => {
            if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                handleStart();
            }
        };
        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [phase]);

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
                onStart={handleStart}
            />
        </div>
    );
};

export default HackerBootOverlay;
