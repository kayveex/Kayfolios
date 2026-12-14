"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight } from "@phosphor-icons/react";

const TabbedShowcase = ({
    id,
    titleName,
    subtitle,
    headerExtra = null,
    tabs = [],
}) => {
    const [activeTabId, setActiveTabId] = useState(tabs[0]?.id || "");
    const activeTab = tabs.find((t) => t.id === activeTabId) || tabs[0];

    const handleKeyDown = (e, currentIdx) => {
        if (e.key === "ArrowRight") {
            e.preventDefault();
            const nextIdx = (currentIdx + 1) % tabs.length;
            setActiveTabId(tabs[nextIdx].id);
        } else if (e.key === "ArrowLeft") {
            e.preventDefault();
            const prevIdx = (currentIdx - 1 + tabs.length) % tabs.length;
            setActiveTabId(tabs[prevIdx].id);
        }
    };

    return (
        <section id={id} className="py-12 scroll-mt-20">
            {/* Section Title */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 w-full">
                <h2 className="text-primaryWhite text-2xl md:text-3xl font-bold flex items-center gap-2 whitespace-nowrap">
                    <span className="text-primaryYellow">#</span>
                    {titleName}
                </h2>
                <div className="h-[2px] bg-primaryYellow/80 flex-grow w-full sm:w-auto" />
            </div>

            {subtitle && (
                <p className="text-secondaryWhite text-xs sm:text-sm mt-3 max-w-2xl leading-relaxed">
                    {subtitle}
                </p>
            )}

            {headerExtra && <div className="mt-8">{headerExtra}</div>}

            {/* Tab Controls + Consistent View All Link */}
            <div className="mt-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b-2 border-primaryWhite/20 pb-4">
                <div
                    role="tablist"
                    aria-label={titleName}
                    className="--prevent-on-load-init flex flex-wrap items-center gap-2"
                >
                    {tabs.map((tab, idx) => {
                        const isActive = tab.id === activeTab?.id;
                        return (
                            <button
                                key={tab.id}
                                role="tab"
                                aria-selected={isActive}
                                type="button"
                                onClick={() => setActiveTabId(tab.id)}
                                onKeyDown={(e) => handleKeyDown(e, idx)}
                                className={`px-3.5 py-2 text-xs sm:text-sm font-bold border-2 transition-all duration-150 inline-flex items-center gap-2 ${
                                    isActive
                                        ? "bg-primaryYellow text-background border-primaryYellow shadow-brutal-sm"
                                        : "bg-surface text-secondaryWhite border-primaryWhite/30 hover:border-primaryYellow hover:text-primaryWhite"
                                }`}
                            >
                                <span>{tab.label}</span>
                                {typeof tab.count === "number" && (
                                    <span
                                        className={`text-[10px] px-1.5 py-0.5 ${
                                            isActive
                                                ? "bg-background text-primaryYellow"
                                                : "bg-surfaceDark text-primaryWhite/80"
                                        }`}
                                    >
                                        {tab.count}
                                    </span>
                                )}
                            </button>
                        );
                    })}
                </div>

                {activeTab?.href && (
                    <Link
                        href={activeTab.href}
                        className="text-primaryWhite hover:text-primaryYellow inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold shrink-0 transition-colors duration-150"
                    >
                        <span>{activeTab.linkLabel || "View All"}</span>
                        <ArrowRight size={16} />
                    </Link>
                )}
            </div>

            {/* Active Tab Description & Grid Content */}
            {activeTab && (
                <div role="tabpanel" className="pt-6">
                    {activeTab.description && (
                        <p className="text-secondaryWhite text-xs sm:text-sm mb-5 max-w-2xl">
                            {activeTab.description}
                        </p>
                    )}
                    {activeTab.content}
                </div>
            )}
        </section>
    );
};

export default TabbedShowcase;
