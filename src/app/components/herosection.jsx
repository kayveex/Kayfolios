"use client";
import Image from "next/image";
import Link from "next/link";
import {
    ArrowFatLineDown,
    ArrowRight,
    DiscordLogo,
    GithubLogo,
    LinkedinLogo,
    WhatsappLogo,
} from "@phosphor-icons/react";
import Typewriter from "typewriter-effect";

// const SOCIAL_LINKS = [
//     {
//         href: "https://www.linkedin.com/in/kornelius-rhesa/",
//         label: "LinkedIn",
//         icon: LinkedinLogo,
//         weight: "fill",
//     },
//     {
//         href: "https://github.com/kayveex",
//         label: "GitHub",
//         icon: GithubLogo,
//         weight: "fill",
//     },
//     {
//         href: "https://wa.me/6282110674993",
//         label: "WhatsApp",
//         icon: WhatsappLogo,
//         weight: "regular",
//     },
//     {
//         href: "https://discord.com/users/243635732617494529",
//         label: "Discord",
//         icon: DiscordLogo,
//         weight: "regular",
//     },
// ];

const HeroSection = () => {
    return (
        <section
            id="home_sec"
            className="flex flex-col lg:flex-row items-center justify-between gap-10 lg:gap-8 py-12 md:py-16 lg:py-20 w-full scroll-mt-20"
        >
            {/* Left Intro */}
            <div className="flex flex-col w-full lg:w-1/2 items-start">
                <span className="text-xs font-bold uppercase tracking-wider bg-primaryYellow text-background px-2.5 py-1 mb-5">
                    An Introduction
                </span>

                <div id="typing-text-hero" className="w-full">
                    <h1 className="text-primaryWhite text-3xl sm:text-4xl lg:text-[42px] font-bold leading-tight gradient-orange">
                        Hi There, I am
                    </h1>
                    <div className="text-primaryWhite text-2xl sm:text-4xl lg:text-[38px] font-bold leading-tight mt-1 min-h-[44px] sm:min-h-[52px]">
                        <Typewriter
                            options={{
                                strings: [
                                    "Kornelius Rhesa",
                                    "an Informatics Teacher",
                                    "an IT Coach",
                                    "a Fullstack Dev",
                                ],
                                autoStart: true,
                                loop: true,
                                pauseFor: 2000,
                            }}
                        />
                    </div>
                </div>

                <p className="text-secondaryWhite max-w-lg text-sm sm:text-base leading-relaxed mt-5">
                    Teaching logic and programming to senior high school students, mentoring them to win IT
                    competitions, and continuously building digital products.
                </p>

                {/* Primary & Secondary CTAs */}
                <div className="flex flex-wrap items-center gap-3 mt-7">
                    <a
                        target="_blank"
                        rel="noopener noreferrer"
                        href="https://docs.google.com/document/d/1gxE2OAMCzK0NTLMc6elosmSm8sCnLWRw-eea52o7OUo/edit?usp=sharing"
                        className="py-2.5 px-4 inline-flex items-center gap-2 text-xs sm:text-sm font-bold bg-primaryYellow text-background border-2 border-primaryYellow shadow-brutal-sm hover:-translate-x-0.5 hover:-translate-y-0.5 transition-transform duration-150"
                    >
                        Check My CV
                        <ArrowFatLineDown size={18} weight="bold" />
                    </a>

                    <Link
                        href="/blog"
                        className="py-2.5 px-4 inline-flex items-center gap-2 text-xs sm:text-sm font-semibold bg-surface text-primaryWhite border-2 border-primaryWhite/80 shadow-brutal-sm hover:border-primaryYellow hover:text-primaryYellow hover:-translate-x-0.5 hover:-translate-y-0.5 transition-all duration-150"
                    >
                        Read Blog
                        <ArrowRight size={16} />
                    </Link>
                </div>

                {/* Social Links */}
                {/* <div id="socmed-btn" className="flex flex-row flex-wrap items-center gap-2.5 mt-6">
                    {SOCIAL_LINKS.map((item) => {
                        const Icon = item.icon;
                        return (
                            <a
                                key={item.label}
                                target="_blank"
                                rel="noopener noreferrer"
                                aria-label={item.label}
                                href={item.href}
                                className="p-2 bg-surface border-2 border-primaryWhite/30 text-primaryYellow hover:border-primaryYellow hover:shadow-brutal-sm hover:-translate-x-0.5 hover:-translate-y-0.5 transition-all duration-150"
                            >
                                <Icon size={22} weight={item.weight} />
                            </a>
                        );
                    })}
                </div> */}
            </div>

            {/* Right Visual & Status Badge */}
            <div className="flex flex-col w-full lg:w-1/2 items-center lg:items-end">
                <div className="flex flex-col items-center w-full max-w-[380px]">
                    <div className="relative w-full aspect-square">
                        <Image
                            src="/assets/head_pic.png"
                            alt="Kornelius Rhesa portrait illustration"
                            fill
                            priority
                            sizes="(max-width: 1024px) 90vw, 380px"
                            className="object-contain"
                        />
                    </div>
                    <div className="w-full flex flex-row items-center justify-center gap-2.5 bg-surface border-2 border-primaryWhite px-4 py-2.5 shadow-brutal-yellow">
                        <span className="bg-green-400 w-3.5 h-3.5 shrink-0" />
                        <p className="text-secondaryWhite text-xs sm:text-sm">
                            Currently teaching{" "}
                            <span className="font-bold text-primaryWhite">
                                Informatics
                            </span>
                        </p>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default HeroSection;
