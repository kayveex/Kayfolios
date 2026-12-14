"use client";

import { useState } from "react";
import { Check, Copy, DiscordLogo, Envelope } from "@phosphor-icons/react";

const ContactSection = () => {
    const [copiedKey, setCopiedKey] = useState(null);

    const handleCopy = async (key, text) => {
        try {
            await navigator.clipboard.writeText(text);
            setCopiedKey(key);
            setTimeout(() => setCopiedKey(null), 2000);
        } catch {
            // Clipboard unavailable
        }
    };

    return (
        <section id="contact_sec" className="py-12 scroll-mt-20">
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 w-full">
                <h2 className="text-primaryWhite text-2xl md:text-3xl font-bold flex items-center gap-2 whitespace-nowrap">
                    <span className="text-primaryYellow">#</span>
                    Contact
                </h2>
                <div className="h-[2px] bg-primaryYellow/80 flex-grow w-full sm:w-auto" />
            </div>

            <div className="pt-8 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8">
                <div className="w-full lg:w-1/2">
                    <p className="text-secondaryWhite text-sm sm:text-base leading-relaxed max-w-lg">
                        Open to collaborations in tech education, IT coaching or workshops, as well
                        as web development projects. Don&apos;t hesitate to reach out via the
                        contacts here.
                    </p>
                </div>

                <div className="w-full lg:w-1/2 flex lg:justify-end">
                    <div className="bg-surface border-2 border-primaryWhite p-6 w-full max-w-md shadow-brutal-yellow">
                        <h3 className="text-primaryWhite text-base sm:text-lg font-bold pb-4 mb-4 border-b border-primaryWhite/15">
                            <span className="text-primaryYellow mr-1.5">#</span>
                            Message Me Here
                        </h3>

                        <div className="flex flex-col gap-3 text-sm">
                            <div className="flex items-center justify-between gap-2">
                                <a
                                    href="https://discord.com/users/243635732617494529"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="flex items-center gap-3 text-secondaryWhite hover:text-primaryYellow transition-colors min-w-0"
                                >
                                    <DiscordLogo
                                        size={20}
                                        weight="fill"
                                        className="text-primaryYellow shrink-0"
                                    />
                                    <span className="truncate">inikayoo</span>
                                </a>
                                <button
                                    type="button"
                                    onClick={() => handleCopy("discord", "inikayoo")}
                                    aria-label="Copy Discord username"
                                    className="px-2 py-1 text-[11px] font-semibold bg-surfaceDark border border-primaryWhite/25 text-secondaryWhite hover:border-primaryYellow hover:text-primaryYellow inline-flex items-center gap-1 shrink-0 transition-colors"
                                >
                                    {copiedKey === "discord" ? (
                                        <>
                                            <Check size={12} className="text-primaryYellow" />
                                            <span className="text-primaryYellow">Copied!</span>
                                        </>
                                    ) : (
                                        <>
                                            <Copy size={12} />
                                            <span>Copy</span>
                                        </>
                                    )}
                                </button>
                            </div>

                            <div className="flex items-center justify-between gap-2">
                                <a
                                    href="mailto:rhesakornelius@gmail.com"
                                    className="flex items-center gap-3 text-secondaryWhite hover:text-primaryYellow transition-colors break-all min-w-0"
                                >
                                    <Envelope
                                        size={20}
                                        weight="fill"
                                        className="text-primaryYellow shrink-0"
                                    />
                                    <span className="truncate">rhesakornelius@gmail.com</span>
                                </a>
                                <button
                                    type="button"
                                    onClick={() =>
                                        handleCopy("email", "rhesakornelius@gmail.com")
                                    }
                                    aria-label="Copy email address"
                                    className="px-2 py-1 text-[11px] font-semibold bg-surfaceDark border border-primaryWhite/25 text-secondaryWhite hover:border-primaryYellow hover:text-primaryYellow inline-flex items-center gap-1 shrink-0 transition-colors"
                                >
                                    {copiedKey === "email" ? (
                                        <>
                                            <Check size={12} className="text-primaryYellow" />
                                            <span className="text-primaryYellow">Copied!</span>
                                        </>
                                    ) : (
                                        <>
                                            <Copy size={12} />
                                            <span>Copy</span>
                                        </>
                                    )}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default ContactSection;
