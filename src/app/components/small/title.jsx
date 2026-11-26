import Link from "next/link";
import { ArrowRight } from "@phosphor-icons/react/dist/ssr";

const Title = ({ titleName, model = 1, href, linkLabel = "View All" }) => {
    const targetHref = href || "https://github.com/kayveex?tab=repositories";
    const isInternal = targetHref.startsWith("/");

    return (
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 w-full">
            <h2 className="text-primaryWhite text-2xl md:text-3xl font-bold flex items-center gap-2 whitespace-nowrap">
                <span className="text-primaryYellow">#</span>
                {titleName}
            </h2>
            <div className="h-[2px] bg-primaryYellow/80 flex-grow w-full sm:w-auto" />
            {model === 2 && (
                isInternal ? (
                    <Link
                        href={targetHref}
                        className="text-primaryWhite hover:text-primaryYellow inline-flex items-center gap-1.5 text-sm font-medium shrink-0 transition-colors duration-150"
                    >
                        <span>{linkLabel}</span>
                        <ArrowRight size={18} />
                    </Link>
                ) : (
                    <a
                        target="_blank"
                        rel="noopener noreferrer"
                        href={targetHref}
                        className="text-primaryWhite hover:text-primaryYellow inline-flex items-center gap-1.5 text-sm font-medium shrink-0 transition-colors duration-150"
                    >
                        <span>{linkLabel}</span>
                        <ArrowRight size={18} />
                    </a>
                )
            )}
        </div>
    );
};

export default Title;
