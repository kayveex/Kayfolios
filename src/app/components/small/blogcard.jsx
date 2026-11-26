import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Calendar, Clock } from "@phosphor-icons/react/dist/ssr";

const BlogCard = ({ post }) => {
    const formattedDate = post.date
        ? new Date(post.date).toLocaleDateString("id-ID", {
              day: "numeric",
              month: "short",
              year: "numeric",
          })
        : "";

    return (
        <article className="flex flex-col bg-surface border-2 border-primaryWhite/80 shadow-brutal hover:border-primaryYellow hover:shadow-brutal-yellow hover:-translate-x-0.5 hover:-translate-y-0.5 transition-all duration-150 group">
            {/* Cover Image */}
            {post.coverImage && (
                <Link
                    href={`/blog/${post.slug}`}
                    className="relative block w-full aspect-video overflow-hidden border-b-2 border-primaryWhite/80 group-hover:border-primaryYellow bg-surfaceDark"
                >
                    <Image
                        src={post.coverImage}
                        alt={post.title}
                        fill
                        sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                        className="object-cover"
                    />
                </Link>
            )}

            <div className="flex flex-col p-5 gap-3 flex-1">
                {/* Tags */}
                {post.tags.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                        {post.tags.map((tag) => (
                            <span
                                key={tag}
                                className="text-[11px] font-medium text-primaryYellow bg-surfaceDark border border-primaryYellow/60 px-2 py-0.5"
                            >
                                #{tag}
                            </span>
                        ))}
                    </div>
                )}

                {/* Title */}
                <Link href={`/blog/${post.slug}`} className="focus:outline-none">
                    <h2 className="text-primaryWhite text-lg font-bold leading-snug group-hover:text-primaryYellow transition-colors duration-150">
                        {post.title}
                    </h2>
                </Link>

                {/* Excerpt */}
                <p className="text-secondaryWhite text-xs sm:text-sm leading-relaxed flex-1 line-clamp-3">
                    {post.excerpt}
                </p>

                {/* Meta + CTA */}
                <div className="flex items-center justify-between gap-2 pt-3 mt-auto border-t border-primaryWhite/15">
                    <div className="flex flex-wrap items-center gap-3 text-secondaryWhite text-[11px]">
                        {formattedDate && (
                            <span className="inline-flex items-center gap-1">
                                <Calendar size={13} className="text-primaryYellow" />
                                {formattedDate}
                            </span>
                        )}
                        {post.readTime && (
                            <span className="inline-flex items-center gap-1">
                                <Clock size={13} className="text-primaryYellow" />
                                {post.readTime}
                            </span>
                        )}
                    </div>

                    <Link
                        href={`/blog/${post.slug}`}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-primaryYellow hover:underline shrink-0"
                    >
                        Baca
                        <ArrowRight size={14} />
                    </Link>
                </div>
            </div>
        </article>
    );
};

export default BlogCard;
