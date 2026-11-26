import Link from "next/link";
import { ArrowLeft, Calendar, Clock, User } from "@phosphor-icons/react/dist/ssr";

const BlogHeader = ({ title, date, tags, readTime }) => {
    const formattedDate = date
        ? new Date(date).toLocaleDateString("id-ID", {
              day: "numeric",
              month: "long",
              year: "numeric",
          })
        : "";

    return (
        <header className="flex flex-col gap-5 pb-7 border-b-2 border-primaryWhite/20">
            {/* Breadcrumb / Back Navigation */}
            <div className="flex items-center justify-between flex-wrap gap-3">
                <Link
                    href="/blog"
                    className="inline-flex items-center gap-2 text-xs font-semibold text-primaryWhite bg-surface border-2 border-primaryWhite/60 px-3 py-1.5 shadow-brutal-sm hover:border-primaryYellow hover:text-primaryYellow transition-colors duration-150"
                >
                    <ArrowLeft size={14} />
                    Kembali ke Blog
                </Link>

                <span className="text-xs text-secondaryWhite hidden sm:inline">
                    ~/blog/article
                </span>
            </div>

            {/* Tags */}
            {tags && tags.length > 0 && (
                <div className="flex flex-wrap gap-2">
                    {tags.map((tag) => (
                        <Link
                            key={tag}
                            href={`/blog?tag=${encodeURIComponent(tag)}`}
                            className="text-xs font-semibold text-background bg-primaryYellow px-2.5 py-0.5 hover:bg-primaryWhite transition-colors duration-150"
                        >
                            #{tag}
                        </Link>
                    ))}
                </div>
            )}

            {/* Title */}
            <h1 className="text-primaryWhite text-2xl sm:text-3xl md:text-4xl font-bold leading-tight tracking-tight">
                {title}
            </h1>

            {/* Meta Info Bar */}
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 bg-surface border-2 border-primaryWhite/25 px-4 py-3 text-xs text-secondaryWhite">
                <span className="inline-flex items-center gap-1.5 text-primaryWhite font-medium">
                    <User size={15} className="text-primaryYellow" />
                    Kornelius Rhesa
                </span>
                {formattedDate && (
                    <span className="inline-flex items-center gap-1.5">
                        <Calendar size={15} className="text-primaryYellow" />
                        {formattedDate}
                    </span>
                )}
                {readTime && (
                    <span className="inline-flex items-center gap-1.5">
                        <Clock size={15} className="text-primaryYellow" />
                        {readTime}
                    </span>
                )}
            </div>
        </header>
    );
};

export default BlogHeader;
