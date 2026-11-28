"use client";
/* eslint-disable @next/next/no-img-element */
import { useState, useEffect } from "react";
import { List, X } from "@phosphor-icons/react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const NAV_LINKS = [
    { href: "/", label: "home" },
    { href: "/competitions", label: "wins", matchPrefix: "/competitions" },
    { href: "/school-events", label: "moments", matchPrefix: "/school-events" },
    { href: "/projects", label: "projects", matchPrefix: "/projects" },
    { href: "/certificates", label: "certs", matchPrefix: "/certificates" },
    { href: "/blog", label: "blog", matchPrefix: "/blog" },
    { href: "/#contact_sec", label: "contact" },
];

const Navbar = () => {
    const [isOpen, setIsOpen] = useState(false);
    const [scrolled, setScrolled] = useState(false);
    const pathname = usePathname();

    useEffect(() => {
        const handleScroll = () => {
            setScrolled(window.scrollY > 24);
        };

        handleScroll();
        window.addEventListener("scroll", handleScroll, { passive: true });
        return () => window.removeEventListener("scroll", handleScroll);
    }, []);

    const toggleMenu = () => setIsOpen((prev) => !prev);
    const closeMenu = () => setIsOpen(false);

    return (
        <header
            className={`sticky top-0 z-50 w-full bg-background transition-colors duration-150 ${scrolled ? "border-b-2 border-primaryYellow" : "border-b border-primaryWhite/10"
                }`}
        >
            <nav className="flex flex-row w-full max-w-7xl mx-auto h-[72px] px-6 md:px-12 lg:px-20 items-center justify-between">
                {/* Logo Section */}
                <Link href="/" className="shrink-0 focus:outline-none">
                    <img className="w-[115px] h-auto" src="/assets/upscaledkay.png" alt="kaylogo" />
                </Link>

                {/* Desktop Menu */}
                <div className="hidden md:flex flex-row items-center gap-6">
                    {NAV_LINKS.map((item) => {
                        const active = item.matchPrefix
                            ? pathname?.startsWith(item.matchPrefix)
                            : pathname === "/" && item.label === "home";
                        return (
                            <Link
                                key={item.label}
                                href={item.href}
                                className={`text-sm transition-colors duration-150 ${active
                                    ? "text-primaryYellow font-semibold"
                                    : "text-primaryWhite hover:text-primaryYellow"
                                    }`}
                            >
                                <span className="text-primaryYellow mr-1">#</span>
                                {item.label}
                            </Link>
                        );
                    })}
                </div>

                {/* Hamburger Menu for Mobile */}
                <div className="md:hidden flex items-center relative z-50">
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
                            const active = item.matchPrefix
                                ? pathname?.startsWith(item.matchPrefix)
                                : false;
                            return (
                                <Link
                                    key={item.label}
                                    href={item.href}
                                    onClick={closeMenu}
                                    className={`text-xl ${active ? "text-primaryYellow font-bold" : "text-primaryWhite hover:text-primaryYellow"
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
