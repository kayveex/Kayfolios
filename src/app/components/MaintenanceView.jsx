/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import {
    EnvelopeSimple,
    GithubLogo,
    LinkedinLogo,
    LockSimple,
    Wrench,
} from "@phosphor-icons/react/dist/ssr";

const MaintenanceView = ({ message }) => {
    return (
        <div className="min-h-screen bg-background text-primaryWhite flex flex-col justify-between px-6 py-10">
            <header className="w-full max-w-4xl mx-auto flex items-center justify-between">
                <img
                    src="/assets/upscaledkay.png"
                    alt="Kayfolios"
                    className="w-[115px] h-auto"
                />
                <span className="text-[11px] font-bold uppercase tracking-wider bg-primaryYellow text-background px-2.5 py-1">
                    Maintenance Mode
                </span>
            </header>

            <main className="w-full max-w-2xl mx-auto my-12">
                <div className="bg-surface border-2 border-primaryYellow p-7 sm:p-10 shadow-brutal-yellow flex flex-col gap-5">
                    <div className="flex items-center gap-3">
                        <div className="w-12 h-12 bg-surfaceDark border-2 border-primaryYellow flex items-center justify-center text-primaryYellow shrink-0">
                            <Wrench size={26} weight="bold" />
                        </div>
                        <div>
                            <p className="text-xs font-bold uppercase tracking-wider text-primaryYellow">
                                System // Updating
                            </p>
                            <h1 className="text-2xl sm:text-3xl font-bold text-primaryWhite mt-0.5">
                                Under Maintenance
                            </h1>
                        </div>
                    </div>

                    <p className="text-sm sm:text-base text-secondaryWhite leading-relaxed border-l-2 border-primaryYellow pl-4 py-1">
                        {message}
                    </p>

                    <div className="pt-4 border-t border-primaryWhite/15 flex flex-wrap items-center justify-between gap-4">
                        <div className="flex flex-wrap items-center gap-3 text-xs text-secondaryWhite">
                            <span>Need to reach out?</span>
                            <a
                                href="mailto:korneliusrhesa@gmail.com"
                                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 bg-surfaceDark border border-primaryWhite/30 text-primaryWhite hover:border-primaryYellow hover:text-primaryYellow transition-colors"
                            >
                                <EnvelopeSimple size={14} />
                                Email
                            </a>
                            <a
                                href="https://github.com/kayveex"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 bg-surfaceDark border border-primaryWhite/30 text-primaryWhite hover:border-primaryYellow hover:text-primaryYellow transition-colors"
                            >
                                <GithubLogo size={14} />
                                GitHub
                            </a>
                            <a
                                href="https://www.linkedin.com/in/kornelius-rhesa/"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 bg-surfaceDark border border-primaryWhite/30 text-primaryWhite hover:border-primaryYellow hover:text-primaryYellow transition-colors"
                            >
                                <LinkedinLogo size={14} />
                                LinkedIn
                            </a>
                        </div>
                    </div>
                </div>
            </main>

            <footer className="w-full max-w-4xl mx-auto flex flex-wrap items-center justify-between gap-3 text-xs text-secondaryWhite">
                <span>Kayfolios - Copyright {new Date().getFullYear()} - All Rights Reserved</span>
                <Link
                    href="/admin"
                    className="inline-flex items-center gap-1 text-secondaryWhite/70 hover:text-primaryYellow transition-colors"
                >
                    <LockSimple size={13} />
                    <span>Admin Access</span>
                </Link>
            </footer>
        </div>
    );
};

export default MaintenanceView;
