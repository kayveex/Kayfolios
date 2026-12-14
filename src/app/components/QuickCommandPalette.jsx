"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
    ArrowRight,
    Check,
    Command,
    Copy,
    MagnifyingGlass,
    X,
} from "@phosphor-icons/react";

const QUICK_ITEMS = [
    { id: "home", label: "Home / Introduction", hint: "Section", href: "/#home_sec" },
    { id: "teaching", label: "Teaching & Student Impact", hint: "Section", href: "/#teaching_sec" },
    { id: "portfolio", label: "Projects, Certs & Blog", hint: "Section", href: "/#portfolio_sec" },
    { id: "skills", label: "Skills & Tech Stack", hint: "Section", href: "/#skills_sec" },
    { id: "contact", label: "Contact", hint: "Section", href: "/#contact_sec" },
    { id: "wins", label: "All Student Competition Wins", hint: "/competitions", href: "/competitions" },
    { id: "hof", label: "Student Hall of Fame", hint: "/hall-of-fame", href: "/hall-of-fame" },
    { id: "events", label: "School Moments & Events", hint: "/school-events", href: "/school-events" },
    { id: "projects", label: "All Personal Projects", hint: "/projects", href: "/projects" },
    { id: "certs", label: "All My Certificates", hint: "/certificates", href: "/certificates" },
    { id: "blog", label: "Blog Articles", hint: "/blog", href: "/blog" },
];

const QuickCommandPalette = () => {
    const router = useRouter();
    const [open, setOpen] = useState(false);
    const [query, setQuery] = useState("");
    const [selectedIdx, setSelectedIdx] = useState(0);
    const [copiedEmail, setCopiedEmail] = useState(false);

    useEffect(() => {
        const onKeyDown = (e) => {
            if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
                e.preventDefault();
                setOpen((prev) => !prev);
            } else if (e.key === "Escape") {
                setOpen(false);
            }
        };
        const onOpenEvent = () => setOpen(true);

        window.addEventListener("keydown", onKeyDown);
        window.addEventListener("kayfolios:open-palette", onOpenEvent);
        return () => {
            window.removeEventListener("keydown", onKeyDown);
            window.removeEventListener("kayfolios:open-palette", onOpenEvent);
        };
    }, []);

    const filtered = useMemo(() => {
        const q = query.trim().toLowerCase();
        if (!q) return QUICK_ITEMS;
        return QUICK_ITEMS.filter(
            (item) =>
                item.label.toLowerCase().includes(q) ||
                item.hint.toLowerCase().includes(q)
        );
    }, [query]);

    useEffect(() => {
        setSelectedIdx(0);
    }, [query, open]);

    const handleSelect = (item) => {
        setOpen(false);
        setQuery("");
        if (item.href.startsWith("/#") && window.location.pathname === "/") {
            const targetId = item.href.slice(2);
            const el = document.getElementById(targetId);
            if (el) {
                el.scrollIntoView({ behavior: "smooth" });
                window.history.replaceState(null, "", item.href);
                return;
            }
        }
        router.push(item.href);
    };

    const handleCopyEmail = async () => {
        try {
            await navigator.clipboard.writeText("rhesakornelius@gmail.com");
            setCopiedEmail(true);
            setTimeout(() => setCopiedEmail(false), 1800);
        } catch {
            // Clipboard blocked; ignore
        }
    };

    const onInputKeyDown = (e) => {
        if (filtered.length === 0) return;
        if (e.key === "ArrowDown") {
            e.preventDefault();
            setSelectedIdx((i) => (i + 1) % filtered.length);
        } else if (e.key === "ArrowUp") {
            e.preventDefault();
            setSelectedIdx((i) => (i - 1 + filtered.length) % filtered.length);
        } else if (e.key === "Enter") {
            e.preventDefault();
            handleSelect(filtered[selectedIdx] || filtered[0]);
        }
    };

    if (!open) return null;

    return (
        <div
            role="dialog"
            aria-modal="true"
            aria-label="Quick Navigation Palette"
            onClick={() => setOpen(false)}
            className="fixed inset-0 z-[60] bg-black/80 flex items-start justify-center pt-[12vh] px-4"
        >
            <div
                onClick={(e) => e.stopPropagation()}
                className="w-full max-w-lg bg-surface border-2 border-primaryYellow shadow-brutal-yellow overflow-hidden"
            >
                {/* Search Input */}
                <div className="flex items-center gap-2.5 px-4 py-3 bg-surfaceDark border-b-2 border-primaryWhite/20">
                    <MagnifyingGlass size={18} className="text-primaryYellow shrink-0" />
                    <input
                        autoFocus
                        type="text"
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        onKeyDown={onInputKeyDown}
                        placeholder="Jump to section or page (e.g. hall of fame, blog, projects)..."
                        className="flex-1 bg-transparent text-primaryWhite text-xs sm:text-sm focus:outline-none placeholder:text-secondaryWhite/60"
                    />
                    <button
                        type="button"
                        onClick={() => setOpen(false)}
                        aria-label="Close quick jump"
                        className="p-1 text-secondaryWhite hover:text-primaryYellow"
                    >
                        <X size={16} />
                    </button>
                </div>

                {/* Results */}
                <div className="max-h-72 overflow-y-auto p-2 flex flex-col gap-1">
                    {filtered.length === 0 ? (
                        <p className="text-xs text-secondaryWhite text-center py-6">
                            No matching destinations.
                        </p>
                    ) : (
                        filtered.map((item, idx) => {
                            const active = idx === selectedIdx;
                            return (
                                <button
                                    key={item.id}
                                    type="button"
                                    onMouseEnter={() => setSelectedIdx(idx)}
                                    onClick={() => handleSelect(item)}
                                    className={`w-full flex items-center justify-between px-3 py-2.5 text-left text-xs sm:text-sm transition-colors ${
                                        active
                                            ? "bg-primaryYellow text-background font-bold"
                                            : "text-primaryWhite hover:bg-surfaceDark"
                                    }`}
                                >
                                    <span>{item.label}</span>
                                    <span
                                        className={`inline-flex items-center gap-1.5 text-[11px] ${
                                            active ? "text-background/80" : "text-secondaryWhite"
                                        }`}
                                    >
                                        {item.hint}
                                        <ArrowRight size={13} />
                                    </span>
                                </button>
                            );
                        })
                    )}
                </div>

                {/* Footer Shortcut Bar */}
                <div className="px-4 py-2.5 bg-surfaceDark border-t border-primaryWhite/15 flex flex-wrap items-center justify-between gap-2 text-[11px] text-secondaryWhite">
                    <span className="inline-flex items-center gap-1.5">
                        <Command size={13} className="text-primaryYellow" />
                        Use ↑↓ to navigate, Enter to go, Esc to close
                    </span>
                    <button
                        type="button"
                        onClick={handleCopyEmail}
                        className="inline-flex items-center gap-1 text-primaryYellow hover:underline font-semibold"
                    >
                        {copiedEmail ? <Check size={13} /> : <Copy size={13} />}
                        {copiedEmail ? "Email Copied!" : "Copy Email"}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default QuickCommandPalette;
