"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import {
    CaretLeft,
    CaretRight,
    MagnifyingGlass,
    Medal,
    Trophy,
    X,
} from "@phosphor-icons/react";

const CompetitionsList = ({ wins, initialWinId = null }) => {
    const [selectedYear, setSelectedYear] = useState("all");
    const [searchQuery, setSearchQuery] = useState("");
    const [activeWinId, setActiveWinId] = useState(initialWinId);

    const years = useMemo(() => {
        const counts = new Map();
        for (const w of wins) {
            const yr = (w.year || "").trim();
            if (yr) counts.set(yr, (counts.get(yr) || 0) + 1);
        }
        return Array.from(counts.entries())
            .map(([year, count]) => ({ year, count }))
            .sort((a, b) => b.year.localeCompare(a.year));
    }, [wins]);

    const filteredWins = useMemo(() => {
        const q = searchQuery.trim().toLowerCase();
        return wins.filter((w) => {
            if (selectedYear !== "all" && (w.year || "").trim() !== selectedYear) {
                return false;
            }
            if (!q) return true;
            return (
                w.award.toLowerCase().includes(q) ||
                w.competition.toLowerCase().includes(q) ||
                w.level.toLowerCase().includes(q) ||
                w.students.toLowerCase().includes(q) ||
                w.year.toLowerCase().includes(q) ||
                w.summary.toLowerCase().includes(q)
            );
        });
    }, [wins, selectedYear, searchQuery]);

    const activeIndex = useMemo(() => {
        if (!activeWinId) return -1;
        return filteredWins.findIndex((w) => w.id === activeWinId);
    }, [filteredWins, activeWinId]);

    const activeWin = activeIndex >= 0 ? filteredWins[activeIndex] : null;

    useEffect(() => {
        if (!activeWin) return;
        const onKey = (e) => {
            if (e.key === "Escape") {
                setActiveWinId(null);
            } else if (e.key === "ArrowLeft" && activeIndex > 0) {
                setActiveWinId(filteredWins[activeIndex - 1].id);
            } else if (e.key === "ArrowRight" && activeIndex < filteredWins.length - 1) {
                setActiveWinId(filteredWins[activeIndex + 1].id);
            }
        };
        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    }, [activeWin, activeIndex, filteredWins]);

    const resetFilters = () => {
        setSelectedYear("all");
        setSearchQuery("");
    };

    return (
        <div className="flex flex-col gap-6">
            {/* Search & Year Filters */}
            <div className="bg-surface border-2 border-primaryWhite/40 p-4 flex flex-col gap-4">
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
                    <div className="relative flex-1">
                        <MagnifyingGlass
                            size={16}
                            className="absolute left-3 top-1/2 -translate-y-1/2 text-primaryYellow"
                        />
                        <input
                            type="text"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            placeholder="Search by award, competition, student name, level, or year..."
                            aria-label="Search competition wins"
                            className="w-full bg-surfaceDark text-primaryWhite text-xs sm:text-sm pl-9 pr-4 py-2.5 border border-primaryWhite/30 focus:border-primaryYellow focus:outline-none"
                        />
                    </div>
                    <span className="text-xs text-secondaryWhite shrink-0">
                        Showing{" "}
                        <strong className="text-primaryWhite">
                            {filteredWins.length}
                        </strong>{" "}
                        of {wins.length} {wins.length === 1 ? "win" : "wins"}
                    </span>
                </div>

                {years.length > 0 && (
                    <div className="flex flex-wrap items-center gap-2">
                        <button
                            type="button"
                            onClick={() => setSelectedYear("all")}
                            className={`px-3 py-1 text-xs font-semibold border transition-colors ${
                                selectedYear === "all"
                                    ? "bg-primaryYellow text-background border-primaryYellow"
                                    : "bg-surfaceDark text-secondaryWhite border-primaryWhite/25 hover:border-primaryYellow hover:text-primaryWhite"
                            }`}
                        >
                            All Years ({wins.length})
                        </button>
                        {years.map((item) => (
                            <button
                                key={item.year}
                                type="button"
                                onClick={() => setSelectedYear(item.year)}
                                className={`px-3 py-1 text-xs font-semibold border transition-colors ${
                                    selectedYear === item.year
                                        ? "bg-primaryYellow text-background border-primaryYellow"
                                        : "bg-surfaceDark text-secondaryWhite border-primaryWhite/25 hover:border-primaryYellow hover:text-primaryWhite"
                                }`}
                            >
                                {item.year} ({item.count})
                            </button>
                        ))}
                    </div>
                )}
            </div>

            {/* Wins Grid */}
            {filteredWins.length === 0 ? (
                <div className="bg-surface border-2 border-primaryWhite/30 p-12 text-center flex flex-col items-center gap-4">
                    <Trophy size={32} className="text-primaryYellow" />
                    <p className="text-primaryWhite text-sm font-semibold">
                        No competition wins match your current filter.
                    </p>
                    {(selectedYear !== "all" || searchQuery) && (
                        <button
                            type="button"
                            onClick={resetFilters}
                            className="px-4 py-2 bg-primaryYellow text-background font-bold text-xs border-2 border-primaryYellow shadow-brutal-sm"
                        >
                            Reset Filters
                        </button>
                    )}
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {filteredWins.map((item) => (
                        <article
                            key={item.id}
                            className="flex flex-col bg-surface border-2 border-primaryWhite/80 shadow-brutal hover:border-primaryYellow hover:shadow-brutal-yellow transition-colors duration-150"
                        >
                            <button
                                type="button"
                                onClick={() => setActiveWinId(item.id)}
                                aria-label={`View details for ${item.competition}`}
                                className="relative w-full aspect-video border-b-2 border-primaryWhite/80 bg-surfaceDark overflow-hidden flex items-center justify-center focus:outline-none focus:ring-2 focus:ring-primaryYellow"
                            >
                                {item.image ? (
                                    <Image
                                        src={item.image}
                                        alt={item.competition}
                                        fill
                                        sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                                        className="object-cover"
                                    />
                                ) : (
                                    <div className="flex flex-col items-center justify-center text-center px-4 gap-2">
                                        <Medal size={30} className="text-primaryYellow/80" />
                                        <span className="text-xs font-semibold text-primaryWhite/80">
                                            Competition Photo
                                        </span>
                                    </div>
                                )}
                            </button>

                            <div className="flex flex-col p-5 gap-2.5 flex-1">
                                <div className="flex items-center justify-between gap-2">
                                    <span className="text-[11px] font-bold bg-primaryYellow text-background px-2 py-0.5">
                                        {item.award}
                                    </span>
                                    {item.year && (
                                        <span className="text-[11px] text-secondaryWhite">
                                            {item.year}
                                        </span>
                                    )}
                                </div>

                                <h2 className="text-base font-bold text-primaryWhite leading-snug">
                                    <button
                                        type="button"
                                        onClick={() => setActiveWinId(item.id)}
                                        className="text-left hover:text-primaryYellow transition-colors"
                                    >
                                        {item.competition}
                                    </button>
                                </h2>

                                {(item.level || item.students) && (
                                    <p className="text-[11px] text-primaryYellow font-medium">
                                        {[item.level, item.students].filter(Boolean).join(" • ")}
                                    </p>
                                )}

                                {item.summary && (
                                    <p className="text-xs sm:text-sm text-secondaryWhite leading-relaxed flex-1 mt-1">
                                        {item.summary}
                                    </p>
                                )}
                            </div>
                        </article>
                    ))}
                </div>
            )}

            {/* Accessible Detail Modal */}
            {activeWin && (
                <div
                    role="dialog"
                    aria-modal="true"
                    aria-label={activeWin.competition}
                    onClick={() => setActiveWinId(null)}
                    className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4 sm:p-6"
                >
                    <div
                        onClick={(e) => e.stopPropagation()}
                        className="w-full max-w-3xl bg-surface border-2 border-primaryYellow shadow-brutal-yellow overflow-hidden flex flex-col max-h-[90vh]"
                    >
                        <div className="flex items-center justify-between gap-3 px-4 py-3 border-b-2 border-primaryWhite/20 bg-surfaceDark">
                            <div className="flex flex-wrap items-center gap-2 text-xs">
                                <span className="font-bold bg-primaryYellow text-background px-2 py-0.5">
                                    {activeWin.award}
                                </span>
                                {activeWin.year && (
                                    <span className="text-secondaryWhite">{activeWin.year}</span>
                                )}
                            </div>

                            <div className="flex items-center gap-1.5">
                                <button
                                    type="button"
                                    disabled={activeIndex <= 0}
                                    onClick={() =>
                                        setActiveWinId(filteredWins[activeIndex - 1].id)
                                    }
                                    aria-label="Previous win"
                                    className="px-2 py-1 text-[11px] border border-primaryWhite/30 text-primaryWhite hover:border-primaryYellow hover:text-primaryYellow disabled:opacity-30 inline-flex items-center gap-1"
                                >
                                    <CaretLeft size={14} weight="bold" />
                                    <span className="hidden sm:inline">Prev</span>
                                </button>
                                <button
                                    type="button"
                                    disabled={activeIndex >= filteredWins.length - 1}
                                    onClick={() =>
                                        setActiveWinId(filteredWins[activeIndex + 1].id)
                                    }
                                    aria-label="Next win"
                                    className="px-2 py-1 text-[11px] border border-primaryWhite/30 text-primaryWhite hover:border-primaryYellow hover:text-primaryYellow disabled:opacity-30 inline-flex items-center gap-1"
                                >
                                    <span className="hidden sm:inline">Next</span>
                                    <CaretRight size={14} weight="bold" />
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setActiveWinId(null)}
                                    aria-label="Close modal"
                                    className="p-1.5 border border-primaryWhite/30 text-primaryWhite hover:border-primaryYellow hover:text-primaryYellow ml-1"
                                >
                                    <X size={16} weight="bold" />
                                </button>
                            </div>
                        </div>

                        <div className="overflow-y-auto">
                            <div className="relative w-full aspect-video bg-surfaceDark border-b-2 border-primaryWhite/20 flex items-center justify-center">
                                {activeWin.image ? (
                                    <Image
                                        src={activeWin.image}
                                        alt={activeWin.competition}
                                        fill
                                        sizes="(max-width: 768px) 100vw, 768px"
                                        className="object-contain"
                                    />
                                ) : (
                                    <div className="flex flex-col items-center justify-center gap-2 text-secondaryWhite">
                                        <Medal size={36} className="text-primaryYellow/80" />
                                        <span className="text-xs">No photo uploaded yet</span>
                                    </div>
                                )}
                            </div>

                            <div className="p-5 sm:p-6 space-y-2.5">
                                <h3 className="text-lg sm:text-xl font-bold text-primaryWhite leading-snug">
                                    {activeWin.competition}
                                </h3>
                                {(activeWin.level || activeWin.students) && (
                                    <p className="text-xs sm:text-sm text-primaryYellow font-semibold">
                                        {[activeWin.level, activeWin.students]
                                            .filter(Boolean)
                                            .join(" • ")}
                                    </p>
                                )}
                                {activeWin.summary && (
                                    <p className="text-xs sm:text-sm text-secondaryWhite leading-relaxed whitespace-pre-line pt-1">
                                        {activeWin.summary}
                                    </p>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default CompetitionsList;
