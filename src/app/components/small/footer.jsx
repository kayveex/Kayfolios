import Link from "next/link";
import { GithubLogo, LinkedinLogo } from "@phosphor-icons/react/dist/ssr";

const Footer = () => {
    return (
        <footer className="border-t-2 border-primaryWhite/20 bg-surface mt-16">
            <div className="max-w-7xl mx-auto px-6 md:px-12 lg:px-20 py-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div className="flex flex-col gap-1">
                    <p className="text-sm text-primaryWhite font-semibold">
                        <span className="text-primaryYellow">#</span> Kayfolios
                    </p>
                    <p className="text-xs text-secondaryWhite">
                        Made with <span className="text-primaryYellow">&#10084;</span> by Kornelius Rhesa.
                        <br />All rights reserved. &copy; {new Date().getFullYear()}
                    </p>
                </div>

                <div className="flex flex-wrap items-center gap-4 sm:gap-5 text-xs text-secondaryWhite">
                    <Link href="/" className="hover:text-primaryYellow transition-colors">
                        /home
                    </Link>
                    <Link href="/competitions" className="hover:text-primaryYellow transition-colors">
                        /wins
                    </Link>
                    <Link href="/hall-of-fame" className="hover:text-primaryYellow transition-colors">
                        /hall-of-fame
                    </Link>
                    <Link href="/school-events" className="hover:text-primaryYellow transition-colors">
                        /moments
                    </Link>
                    <Link href="/projects" className="hover:text-primaryYellow transition-colors">
                        /projects
                    </Link>
                    <Link href="/certificates" className="hover:text-primaryYellow transition-colors">
                        /certificates
                    </Link>
                    <Link href="/blog" className="hover:text-primaryYellow transition-colors">
                        /blog
                    </Link>
                    <a
                        href="https://github.com/kayveex"
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label="GitHub"
                        className="hover:text-primaryYellow transition-colors inline-flex items-center gap-1"
                    >
                        <GithubLogo size={16} weight="fill" />
                        GitHub
                    </a>
                    <a
                        href="https://www.linkedin.com/in/kornelius-rhesa/"
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label="LinkedIn"
                        className="hover:text-primaryYellow transition-colors inline-flex items-center gap-1"
                    >
                        <LinkedinLogo size={16} weight="fill" />
                        LinkedIn
                    </a>
                </div>
            </div>
        </footer>
    );
};

export default Footer;
