"use client";

import { Play, TerminalWindow } from "@phosphor-icons/react";

const HackerLoader = ({
    command = "boot --kernel=kayfolios --db=supabase",
    statusText = "Initializing interface...",
    ready = false,
    onStart,
}) => {
    return (
        <div
            role="status"
            aria-live="polite"
            aria-label={ready ? "System ready. Press START to enter." : statusText}
            className="min-h-screen bg-background text-primaryWhite flex flex-col items-center justify-center px-6 py-12"
        >
            {/* Top Progress Line */}
            <div className="fixed top-0 left-0 right-0 h-[3px] bg-surfaceDark overflow-hidden z-50">
                <div className="h-full bg-primaryYellow animate-hacker-fill" />
            </div>

            {/* Hacker Terminal Card */}
            <div className="w-full max-w-lg bg-surface border-2 border-primaryYellow shadow-brutal-yellow overflow-hidden">
                {/* Terminal Title Bar */}
                <div className="bg-surfaceDark border-b-2 border-primaryWhite/20 px-4 py-2.5 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2 text-xs font-bold text-primaryWhite">
                        <TerminalWindow size={16} weight="bold" className="text-primaryYellow" />
                        <span>kayfolios@node:~</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                        <span
                            className={`w-2.5 h-2.5 rounded-full ${
                                ready ? "bg-emerald-400" : "bg-primaryYellow animate-pulse"
                            }`}
                        />
                        <span
                            className={`text-[10px] font-bold uppercase tracking-wider ${
                                ready ? "text-emerald-400" : "text-primaryYellow"
                            }`}
                        >
                            {ready ? "READY" : "BOOTING"}
                        </span>
                    </div>
                </div>

                {/* Terminal Body */}
                <div className="p-5 sm:p-6 space-y-3 text-xs sm:text-sm font-mono">
                    <div className="text-primaryWhite flex items-center gap-2">
                        <span className="text-primaryYellow font-bold">$</span>
                        <span className="truncate">{command}</span>
                    </div>

                    <div className="space-y-1.5 text-[11px] sm:text-xs text-secondaryWhite pl-3 border-l-2 border-primaryYellow/40">
                        <p className="animate-hacker-line-1">
                            <span className="text-primaryYellow">[SYS]</span>{" "}
                            Connecting to PostgreSQL pool...{" "}
                            <span className="text-emerald-400 font-semibold">OK</span>
                        </p>
                        <p className="animate-hacker-line-2">
                            <span className="text-primaryYellow">[TLS]</span>{" "}
                            Verifying encrypted channel...{" "}
                            <span className="text-emerald-400 font-semibold">OK</span>
                        </p>
                        <p className="text-primaryWhite flex items-center gap-1.5 animate-hacker-line-3">
                            <span className="text-primaryYellow">[SQL]</span>
                            <span>{statusText}</span>
                            {ready ? (
                                <span className="text-emerald-400 font-semibold">DONE</span>
                            ) : (
                                <span className="inline-block w-2 h-3.5 bg-primaryYellow animate-pulse" />
                            )}
                        </p>
                        {ready && (
                            <p className="text-primaryYellow font-semibold pt-0.5 animate-hacker-line-1">
                                [RDY] All modules loaded. Press START to continue.
                            </p>
                        )}
                    </div>

                    {/* Progress Bar */}
                    <div className="pt-2">
                        <div className="w-full h-2 bg-surfaceDark border border-primaryWhite/25 overflow-hidden">
                            <div className="h-full bg-primaryYellow animate-hacker-fill" />
                        </div>
                    </div>

                    {/* START Button */}
                    <div className="pt-3 flex items-center justify-between gap-3">
                        <span className="text-[11px] text-secondaryWhite">
                            {ready ? "100% complete" : "Loading system..."}
                        </span>
                        <button
                            type="button"
                            disabled={!ready}
                            onClick={onStart}
                            className={`px-5 py-2 text-xs sm:text-sm font-bold border-2 inline-flex items-center gap-2 transition-all duration-150 ${
                                ready
                                    ? "bg-primaryYellow text-background border-primaryYellow shadow-brutal-sm hover:-translate-x-0.5 hover:-translate-y-0.5 cursor-pointer"
                                    : "bg-surfaceDark text-secondaryWhite/50 border-primaryWhite/20 cursor-not-allowed"
                            }`}
                        >
                            <Play size={15} weight="fill" />
                            START
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default HackerLoader;
