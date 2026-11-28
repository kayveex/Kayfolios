"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import {
    ArrowSquareOut,
    Calendar,
    CaretLeft,
    CaretRight,
    Certificate,
    MagnifyingGlass,
    X,
} from "@phosphor-icons/react";

const CertificatesList = ({
    certificates,
    categories,
    initialCategory = "all",
    initialCertId = null,
}) => {
    const [selectedCategory, setSelectedCategory] = useState(
        initialCategory && categories.some((c) => c.name === initialCategory)
            ? initialCategory
            : "all"
    );
    const [searchQuery, setSearchQuery] = useState("");
    const [activeCertId, setActiveCertId] = useState(initialCertId);

    const filteredCerts = useMemo(() => {
        const q = searchQuery.trim().toLowerCase();
        return certificates.filter((c) => {
            if (selectedCategory !== "all" && c.category !== selectedCategory) {
                return false;
            }
            if (!q) return true;
            return (
                c.title.toLowerCase().includes(q) ||
                c.issuer.toLowerCase().includes(q) ||
                c.category.toLowerCase().includes(q) ||
                c.credentialId.toLowerCase().includes(q) ||
                c.issuedDate.toLowerCase().includes(q) ||
                c.description.toLowerCase().includes(q)
            );
        });
    }, [certificates, selectedCategory, searchQuery]);

    const activeIndex = useMemo(() => {
        if (!activeCertId) return -1;
        return filteredCerts.findIndex((c) => c.id === activeCertId);
    }, [filteredCerts, activeCertId]);

    const activeCert = activeIndex >= 0 ? filteredCerts[activeIndex] : null;

    useEffect(() => {
        if (!activeCert) return;
        const onKey = (e) => {
            if (e.key === "Escape") {
                setActiveCertId(null);
            } else if (e.key === "ArrowLeft" && activeIndex > 0) {
                setActiveCertId(filteredCerts[activeIndex - 1].id);
            } else if (e.key === "ArrowRight" && activeIndex < filteredCerts.length - 1) {
                setActiveCertId(filteredCerts[activeIndex + 1].id);
            }
        };
        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    }, [activeCert, activeIndex, filteredCerts]);

    const resetFilters = () => {
        setSelectedCategory("all");
        setSearchQuery("");
    };

    return (
        <div className="flex flex-col gap-6">
            {/* Search & Category Filters */}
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
                            placeholder="Search certificates by title, issuer, credential ID, or keyword..."
                            aria-label="Search certificates"
                            className="w-full bg-surfaceDark text-primaryWhite text-xs sm:text-sm pl-9 pr-4 py-2.5 border border-primaryWhite/30 focus:border-primaryYellow focus:outline-none"
                        />
                    </div>
                    <span className="text-xs text-secondaryWhite shrink-0">
                        Showing{" "}
                        <strong className="text-primaryWhite">
                            {filteredCerts.length}
                        </strong>{" "}
                        of {certificates.length}{" "}
                        {certificates.length === 1 ? "certificate" : "certificates"}
                    </span>
                </div>

                {categories.length > 0 && (
                    <div className="flex flex-wrap items-center gap-2">
                        <button
                            type="button"
                            onClick={() => setSelectedCategory("all")}
                            className={`px-3 py-1 text-xs font-semibold border transition-colors ${
                                selectedCategory === "all"
                                    ? "bg-primaryYellow text-background border-primaryYellow"
                                    : "bg-surfaceDark text-secondaryWhite border-primaryWhite/25 hover:border-primaryYellow hover:text-primaryWhite"
                            }`}
                        >
                            All ({certificates.length})
                        </button>
                        {categories.map((cat) => (
                            <button
                                key={cat.name}
                                type="button"
                                onClick={() => setSelectedCategory(cat.name)}
                                className={`px-3 py-1 text-xs font-semibold border transition-colors ${
                                    selectedCategory === cat.name
                                        ? "bg-primaryYellow text-background border-primaryYellow"
                                        : "bg-surfaceDark text-secondaryWhite border-primaryWhite/25 hover:border-primaryYellow hover:text-primaryWhite"
                                }`}
                            >
                                #{cat.name} ({cat.count})
                            </button>
                        ))}
                    </div>
                )}
            </div>

            {/* Certificates Grid */}
            {filteredCerts.length === 0 ? (
                <div className="bg-surface border-2 border-primaryWhite/30 p-12 text-center flex flex-col items-center gap-4">
                    <Certificate size={32} className="text-primaryYellow" />
                    <p className="text-primaryWhite text-sm font-semibold">
                        No certificates match your current filter.
                    </p>
                    {(selectedCategory !== "all" || searchQuery) && (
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
                    {filteredCerts.map((cert) => (
                        <article
                            key={cert.id}
                            className="flex flex-col bg-surface border-2 border-primaryWhite/80 shadow-brutal hover:border-primaryYellow hover:shadow-brutal-yellow transition-colors duration-150"
                        >
                            <button
                                type="button"
                                onClick={() => setActiveCertId(cert.id)}
                                aria-label={`Inspect certificate ${cert.title}`}
                                className="relative w-full aspect-[4/3] border-b-2 border-primaryWhite/80 bg-surfaceDark overflow-hidden flex items-center justify-center focus:outline-none focus:ring-2 focus:ring-primaryYellow"
                            >
                                {cert.image ? (
                                    <Image
                                        src={cert.image}
                                        alt={cert.title}
                                        fill
                                        sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                                        className="object-cover"
                                    />
                                ) : (
                                    <div className="flex flex-col items-center justify-center text-center px-4 gap-2">
                                        <Certificate size={32} className="text-primaryYellow/80" />
                                        <span className="text-xs font-semibold text-primaryWhite/80">
                                            Certificate Preview
                                        </span>
                                    </div>
                                )}
                            </button>

                            <div className="flex flex-col p-5 gap-2.5 flex-1">
                                <div className="flex items-center justify-between gap-2 text-[11px]">
                                    <button
                                        type="button"
                                        onClick={() => setSelectedCategory(cert.category)}
                                        className="font-semibold text-primaryYellow bg-surfaceDark border border-primaryYellow/60 px-2 py-0.5 hover:bg-primaryYellow hover:text-background transition-colors"
                                    >
                                        #{cert.category}
                                    </button>
                                    {cert.issuedDate && (
                                        <span className="inline-flex items-center gap-1 text-secondaryWhite">
                                            <Calendar size={12} className="text-primaryYellow" />
                                            {cert.issuedDate}
                                        </span>
                                    )}
                                </div>

                                <h2 className="text-base font-bold text-primaryWhite leading-snug">
                                    <button
                                        type="button"
                                        onClick={() => setActiveCertId(cert.id)}
                                        className="text-left hover:text-primaryYellow transition-colors"
                                    >
                                        {cert.title}
                                    </button>
                                </h2>

                                {cert.issuer && (
                                    <p className="text-xs text-primaryYellow font-medium">
                                        {cert.issuer}
                                    </p>
                                )}

                                {cert.credentialId && (
                                    <p className="text-[11px] text-secondaryWhite/80">
                                        Credential ID: {cert.credentialId}
                                    </p>
                                )}

                                {cert.description && (
                                    <p className="text-xs sm:text-sm text-secondaryWhite leading-relaxed flex-1">
                                        {cert.description}
                                    </p>
                                )}

                                <div className="pt-3 mt-auto border-t border-primaryWhite/15 flex items-center justify-between gap-2">
                                    <button
                                        type="button"
                                        onClick={() => setActiveCertId(cert.id)}
                                        className="text-xs font-semibold text-primaryWhite hover:text-primaryYellow transition-colors"
                                    >
                                        View Detail →
                                    </button>
                                    {cert.credentialUrl && (
                                        <a
                                            href={cert.credentialUrl}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="text-xs font-semibold text-primaryYellow hover:underline inline-flex items-center gap-1"
                                        >
                                            <span>Verify</span>
                                            <ArrowSquareOut size={13} />
                                        </a>
                                    )}
                                </div>
                            </div>
                        </article>
                    ))}
                </div>
            )}

            {/* Detailed Certificate Lightbox Modal */}
            {activeCert && (
                <div
                    role="dialog"
                    aria-modal="true"
                    aria-label={activeCert.title}
                    onClick={() => setActiveCertId(null)}
                    className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4 sm:p-6"
                >
                    <div
                        onClick={(e) => e.stopPropagation()}
                        className="w-full max-w-3xl bg-surface border-2 border-primaryYellow shadow-brutal-yellow overflow-hidden flex flex-col max-h-[90vh]"
                    >
                        <div className="flex items-center justify-between gap-3 px-4 py-3 border-b-2 border-primaryWhite/20 bg-surfaceDark">
                            <div className="flex flex-wrap items-center gap-2 text-xs">
                                <span className="font-semibold text-primaryYellow bg-surface border border-primaryYellow/60 px-2 py-0.5">
                                    #{activeCert.category}
                                </span>
                                {activeCert.issuedDate && (
                                    <span className="inline-flex items-center gap-1 text-secondaryWhite">
                                        <Calendar size={13} className="text-primaryYellow" />
                                        {activeCert.issuedDate}
                                    </span>
                                )}
                            </div>

                            <div className="flex items-center gap-1.5">
                                <button
                                    type="button"
                                    disabled={activeIndex <= 0}
                                    onClick={() =>
                                        setActiveCertId(filteredCerts[activeIndex - 1].id)
                                    }
                                    aria-label="Previous certificate"
                                    className="px-2 py-1 text-[11px] border border-primaryWhite/30 text-primaryWhite hover:border-primaryYellow hover:text-primaryYellow disabled:opacity-30 inline-flex items-center gap-1"
                                >
                                    <CaretLeft size={14} weight="bold" />
                                    <span className="hidden sm:inline">Prev</span>
                                </button>
                                <button
                                    type="button"
                                    disabled={activeIndex >= filteredCerts.length - 1}
                                    onClick={() =>
                                        setActiveCertId(filteredCerts[activeIndex + 1].id)
                                    }
                                    aria-label="Next certificate"
                                    className="px-2 py-1 text-[11px] border border-primaryWhite/30 text-primaryWhite hover:border-primaryYellow hover:text-primaryYellow disabled:opacity-30 inline-flex items-center gap-1"
                                >
                                    <span className="hidden sm:inline">Next</span>
                                    <CaretRight size={14} weight="bold" />
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setActiveCertId(null)}
                                    aria-label="Close modal"
                                    className="p-1.5 border border-primaryWhite/30 text-primaryWhite hover:border-primaryYellow hover:text-primaryYellow ml-1"
                                >
                                    <X size={16} weight="bold" />
                                </button>
                            </div>
                        </div>

                        <div className="overflow-y-auto">
                            <div className="relative w-full aspect-[4/3] bg-surfaceDark border-b-2 border-primaryWhite/20 flex items-center justify-center">
                                {activeCert.image ? (
                                    <Image
                                        src={activeCert.image}
                                        alt={activeCert.title}
                                        fill
                                        sizes="(max-width: 768px) 100vw, 768px"
                                        className="object-contain"
                                    />
                                ) : (
                                    <div className="flex flex-col items-center justify-center gap-2 text-secondaryWhite">
                                        <Certificate size={38} className="text-primaryYellow/80" />
                                        <span className="text-xs">No certificate image uploaded yet</span>
                                    </div>
                                )}
                            </div>

                            <div className="p-5 sm:p-6 space-y-3">
                                <h3 className="text-lg sm:text-xl font-bold text-primaryWhite leading-snug">
                                    {activeCert.title}
                                </h3>

                                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs">
                                    {activeCert.issuer && (
                                        <span className="text-primaryYellow font-semibold">
                                            Issuer: {activeCert.issuer}
                                        </span>
                                    )}
                                    {activeCert.credentialId && (
                                        <span className="text-secondaryWhite">
                                            Credential ID: {activeCert.credentialId}
                                        </span>
                                    )}
                                </div>

                                {activeCert.description && (
                                    <p className="text-xs sm:text-sm text-secondaryWhite leading-relaxed whitespace-pre-line">
                                        {activeCert.description}
                                    </p>
                                )}

                                {activeCert.credentialUrl && (
                                    <div className="pt-2">
                                        <a
                                            href={activeCert.credentialUrl}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="px-4 py-2 inline-flex items-center gap-2 text-xs font-bold bg-primaryYellow text-background border-2 border-primaryYellow shadow-brutal-sm hover:-translate-x-0.5 hover:-translate-y-0.5 transition-transform duration-150"
                                        >
                                            <span>Verify Credential</span>
                                            <ArrowSquareOut size={15} weight="bold" />
                                        </a>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default CertificatesList;
