"use client";

import { useEffect, useState } from "react";
import { ArrowUp } from "@phosphor-icons/react";

const BackToTop = () => {
    const [visible, setVisible] = useState(false);

    useEffect(() => {
        const onScroll = () => {
            setVisible(window.scrollY > 420);
        };
        onScroll();
        window.addEventListener("scroll", onScroll, { passive: true });
        return () => window.removeEventListener("scroll", onScroll);
    }, []);

    if (!visible) return null;

    const scrollToTop = () => {
        window.scrollTo({ top: 0, behavior: "smooth" });
    };

    return (
        <button
            type="button"
            onClick={scrollToTop}
            aria-label="Back to Top"
            title="Back to Top"
            className="fixed bottom-6 right-6 z-40 px-3 py-2.5 bg-surface border-2 border-primaryYellow text-primaryYellow shadow-brutal-sm hover:bg-primaryYellow hover:text-background transition-colors duration-150 inline-flex items-center gap-1.5 text-xs font-bold"
        >
            <ArrowUp size={16} weight="bold" />
            <span className="hidden sm:inline">Top</span>
        </button>
    );
};

export default BackToTop;
