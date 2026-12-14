"use client";
/* eslint-disable @next/next/no-img-element */
import { useState, useEffect } from "react";
import { List, MagnifyingGlass, X } from "@phosphor-icons/react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const NAV_LINKS = [
    { href: "/", label: "home", sectionId: "home_sec" },
    { href: "/#teaching_sec", label: "teaching", sectionId: "teaching_sec" },
    { href: "/#portfolio_sec", label: "works", sectionId: "portfolio_sec" },
    { href: "/#skills_sec", label: "skills", sectionId: "skills_sec" },
    { href: "/blog", label: "blog", matchPrefix: "/blog" },
    { href: "/#contact_sec", label: "contact", sectionId: "contact_sec" },
];

const SECTION_IDS = ["home_sec", "teaching_sec", "portfolio_sec", "skills_sec", "contact_sec"];

const Navbar = () => {
    const [isOpen, setIsOpen] = useState(false);
    const [scrolled, setScrolled] = useState(false);
    const [activeSection, setActiveSection] = useState("home_sec");
    const pathname = usePathname();

    useEffect(() => {
        const handleScroll = () => {
            setScrolled(window.scrollY > 24);
        };

        handleScroll();
        window.addEventListener("scroll", handleScroll, { passive: true });
        return () => window.removeEventListener("scroll", handleScroll);
    }, []);

    // Scroll-spy for home sections so users always know their current location
    useEffect(() => {
        if (pathname !== "/") return;

        const elements = SECTION_IDS.map((id) => document.getElementById(id)).filter(Boolean);
        if (elements.length === 0) return;

        const observer = new IntersectionObserver(
            (entries) => {
                const visible = entries
                    .filter((e) => e.isIntersecting)
                    .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
                if (visible.length > 0) {
                    setActiveSection(visible[0].target.id);
                }
            },
            {
                rootMargin: "-25% 0px -55% 0px",
                threshold: [0.1, 0.3, 0.6],
            }
        );

        elements.forEach((el) => observer.observe(el));
        return () => observer.disconnect();
    }, [pathname]);

    const toggleMenu = () => setIsOpen((prev) => !prev);
    const closeMenu = () => setIsOpen(false);
    const openPalette = () => window.dispatchEvent(new CustomEvent("kayfolios:open-palette"));

    const isItemActive = (item) => {
        if (item.matchPrefix) {
            return pathname?.startsWith(item.matchPrefix);
        }
        if (pathname === "/" && item.sectionId) {
            return activeSection === item.sectionId;
        }
        return false;
    };

    return (
        <header
            className={`sticky top-0 z-50 w-full bg-background transition-colors duration-150 ${
                scrolled ? "border-b-2 border-primaryYellow" : "border-b border-primaryWhite/10"
            }`}
        >
            <nav className="flex flex-row w-full max-w-7xl mx-auto h-[72px] px-6 md:px-12 lg:px-20 items-center justify-between gap-4">
                {/* Logo Section */}
                <Link href="/" className="shrink-0 focus:outline-none">
                    <img className="w-[115px] h-auto" src="/assets/upscaledkay.png" alt="kaylogo" />
                </Link>

                {/* Desktop Menu */}
                <div className="hidden md:flex flex-row items-center gap-6">
                    {NAV_LINKS.map((item) => {
                        const active = isItemActive(item);
                        return (
                            <Link
                                key={item.label}
                                href={item.href}
                                className={`text-sm transition-colors duration-150 ${
                                    active
                                        ? "text-primaryYellow font-semibold"
                                        : "text-primaryWhite hover:text-primaryYellow"
                                }`}
                            >
                                <span className="text-primaryYellow mr-1">#</span>
                                {item.label}
                            </Link>
                        );
                    })}

                    <button
                        type="button"
                        onClick={openPalette}
                        aria-label="Open quick jump menu (Ctrl+K)"
                        className="ml-1 px-2.5 py-1 text-xs bg-surface border border-primaryWhite/30 hover:border-primaryYellow text-secondaryWhite hover:text-primaryYellow inline-flex items-center gap-1.5 transition-colors"
                    >
                        <MagnifyingGlass size={13} />
                        <span>Jump</span>
                        <kbd className="text-[10px] bg-surfaceDark px-1 py-0.5 border border-primaryWhite/20 text-primaryWhite/80">
                            Ctrl K
                        </kbd>
                    </button>
                </div>

                {/* Mobile Actions */}
                <div className="md:hidden flex items-center gap-2 relative z-50">
                    <button
                        type="button"
                        onClick={openPalette}
                        aria-label="Open quick jump menu"
                        className="p-1.5 border border-primaryWhite/30 hover:border-primaryYellow text-primaryWhite"
                    >
                        <MagnifyingGlass size={20} />
                    </button>
                    <button
                        onClick={toggleMenu}
                        aria-label="Toggle Menu"
                        className="p-1.5 border border-primaryWhite/30 hover:border-primaryYellow text-primaryWhite"
                    >
                        {isOpen ? <X size={24} /> : <List size={24} />}
                    </button>
                </div>
            </nav>

            {/* Off-canvas Menu for Mobile */}
            {isOpen && (
                <div className="fixed inset-0 top-[72px] bg-background border-t-2 border-primaryYellow z-40 md:hidden">
                    <div className="flex flex-col items-start px-8 py-10 space-y-6">
                        {NAV_LINKS.map((item) => {
                            const active = isItemActive(item);
                            return (
                                <Link
                                    key={item.label}
                                    href={item.href}
                                    onClick={closeMenu}
                                    className={`text-xl ${
                                        active
                                            ? "text-primaryYellow font-bold"
                                            : "text-primaryWhite hover:text-primaryYellow"
                                    }`}
                                >
                                    <span className="text-primaryYellow mr-2">#</span>
                                    {item.label}
                                </Link>
                            );
                        })}
                    </div>
                </div>
            )}
        </header>
    );
};

export default Navbar;
