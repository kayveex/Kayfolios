import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { MDXRemote } from "next-mdx-remote/rsc";
import { ArrowLeft, ArrowRight, ListBullets } from "@phosphor-icons/react/dist/ssr";
import { getAdjacentPosts, getAllSlugs, getPostBySlug, slugifyHeading } from "@/lib/posts";
import Navbar from "@/app/components/navbar";
import Footer from "@/app/components/small/footer";
import BlogHeader from "@/app/components/small/blogheader";

export async function generateStaticParams() {
    const slugs = getAllSlugs();
    return slugs.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }) {
    try {
        const post = getPostBySlug(params.slug);
        return {
            title: `${post.title} — Kayfolios Blog`,
            description: post.excerpt,
        };
    } catch {
        return { title: "Artikel tidak ditemukan — Kayfolios" };
    }
}

function getTextFromChildren(children) {
    if (typeof children === "string") return children;
    if (Array.isArray(children)) return children.map(getTextFromChildren).join("");
    if (children?.props?.children) return getTextFromChildren(children.props.children);
    return "";
}

const mdxComponents = {
    h2: ({ children, ...props }) => {
        const id = slugifyHeading(getTextFromChildren(children));
        return (
            <h2 id={id} className="scroll-mt-24 group flex items-baseline gap-2" {...props}>
                <span className="text-primaryYellow font-bold select-none">#</span>
                <span>{children}</span>
            </h2>
        );
    },
    h3: ({ children, ...props }) => {
        const id = slugifyHeading(getTextFromChildren(children));
        return (
            <h3 id={id} className="scroll-mt-24" {...props}>
                {children}
            </h3>
        );
    },
    blockquote: ({ children, ...props }) => (
        <blockquote
            className="border-l-4 border-primaryYellow bg-surface px-5 py-3 my-6 not-italic text-secondaryWhite"
            {...props}
        >
            {children}
        </blockquote>
    ),
    table: ({ children, ...props }) => (
        <div className="overflow-x-auto my-6">
            <table className="w-full text-sm" {...props}>
                {children}
            </table>
        </div>
    ),
};

export default function BlogPostPage({ params }) {
    let post;
    try {
        post = getPostBySlug(params.slug);
    } catch {
        notFound();
    }

    const { prevPost, nextPost } = getAdjacentPosts(params.slug);

    return (
        <div className="bg-background min-h-screen flex flex-col">
            <Navbar />

            <main className="flex-1 w-full max-w-6xl mx-auto px-6 md:px-12 py-10 md:py-14">
                <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,1fr)_250px] gap-10 items-start">
                    {/* Main Article Column */}
                    <article className="min-w-0 max-w-3xl w-full mx-auto xl:mx-0">
                        {/* Cover Image */}
                        {post.coverImage && (
                            <div className="relative w-full aspect-video mb-8 border-2 border-primaryWhite shadow-brutal-lg bg-surfaceDark overflow-hidden">
                                <Image
                                    src={post.coverImage}
                                    alt={post.title}
                                    fill
                                    priority
                                    sizes="(max-width: 768px) 100vw, 768px"
                                    className="object-cover"
                                />
                            </div>
                        )}

                        {/* Header */}
                        <BlogHeader
                            title={post.title}
                            date={post.date}
                            tags={post.tags}
                            readTime={post.readTime}
                        />

                        {/* Mobile Collapsible Table of Contents (0 JS) */}
                        {post.headings.length > 0 && (
                            <details className="xl:hidden mt-6 border-2 border-primaryWhite/30 bg-surface p-4">
                                <summary className="cursor-pointer text-xs font-bold uppercase tracking-wider text-primaryYellow flex items-center gap-2 list-none">
                                    <ListBullets size={16} />
                                    Daftar Isi ({post.headings.length})
                                </summary>
                                <nav aria-label="Daftar isi mobile" className="mt-3 pt-3 border-t border-primaryWhite/15">
                                    <ul className="space-y-2 text-xs">
                                        {post.headings.map((h) => (
                                            <li key={h.id} className={h.level === 3 ? "pl-4" : ""}>
                                                <a
                                                    href={`#${h.id}`}
                                                    className="text-secondaryWhite hover:text-primaryYellow transition-colors block"
                                                >
                                                    {h.level === 2 ? "# " : "└ "}
                                                    {h.text}
                                                </a>
                                            </li>
                                        ))}
                                    </ul>
                                </nav>
                            </details>
                        )}

                        {/* MDX Content */}
                        <div
                            className="mt-8 prose prose-invert prose-kayfolios max-w-none
                            prose-headings:text-primaryWhite prose-headings:font-bold
                            prose-h2:text-xl sm:prose-h2:text-2xl prose-h2:mt-10 prose-h2:mb-4 prose-h2:pb-2 prose-h2:border-b prose-h2:border-primaryWhite/15
                            prose-h3:text-lg sm:prose-h3:text-xl prose-h3:mt-7 prose-h3:mb-3
                            prose-p:text-secondaryWhite prose-p:leading-[1.85] prose-p:text-sm sm:prose-p:text-[15px]
                            prose-a:text-primaryYellow prose-a:no-underline hover:prose-a:underline
                            prose-strong:text-primaryWhite
                            prose-hr:border-primaryWhite/20 prose-hr:my-8
                            prose-li:text-secondaryWhite prose-li:text-sm sm:prose-li:text-[15px] prose-li:leading-relaxed
                            prose-th:text-primaryWhite prose-td:text-secondaryWhite
                            prose-img:border-2 prose-img:border-primaryWhite/40"
                        >
                            <MDXRemote source={post.content} components={mdxComponents} />
                        </div>

                        {/* Prev / Next Navigation */}
                        {(prevPost || nextPost) && (
                            <nav
                                aria-label="Navigasi artikel"
                                className="mt-14 pt-8 border-t-2 border-primaryWhite/20 grid grid-cols-1 sm:grid-cols-2 gap-4"
                            >
                                {prevPost ? (
                                    <Link
                                        href={`/blog/${prevPost.slug}`}
                                        className="flex flex-col gap-1.5 p-4 bg-surface border-2 border-primaryWhite/40 hover:border-primaryYellow hover:shadow-brutal-yellow transition-all duration-150"
                                    >
                                        <span className="inline-flex items-center gap-1.5 text-[11px] text-primaryYellow font-semibold">
                                            <ArrowLeft size={13} />
                                            Artikel Sebelumnya
                                        </span>
                                        <span className="text-sm font-bold text-primaryWhite line-clamp-2">
                                            {prevPost.title}
                                        </span>
                                    </Link>
                                ) : (
                                    <div />
                                )}

                                {nextPost && (
                                    <Link
                                        href={`/blog/${nextPost.slug}`}
                                        className="flex flex-col items-end text-right gap-1.5 p-4 bg-surface border-2 border-primaryWhite/40 hover:border-primaryYellow hover:shadow-brutal-yellow transition-all duration-150"
                                    >
                                        <span className="inline-flex items-center gap-1.5 text-[11px] text-primaryYellow font-semibold">
                                            Artikel Selanjutnya
                                            <ArrowRight size={13} />
                                        </span>
                                        <span className="text-sm font-bold text-primaryWhite line-clamp-2">
                                            {nextPost.title}
                                        </span>
                                    </Link>
                                )}
                            </nav>
                        )}
                    </article>

                    {/* Sticky Desktop Table of Contents */}
                    {post.headings.length > 0 && (
                        <aside className="hidden xl:block sticky top-24 border-2 border-primaryWhite/30 bg-surface p-5 shadow-brutal">
                            <p className="text-xs font-bold uppercase tracking-wider text-primaryYellow flex items-center gap-2 pb-3 mb-3 border-b border-primaryWhite/15">
                                <ListBullets size={15} />
                                Daftar Isi
                            </p>
                            <nav aria-label="Daftar isi">
                                <ul className="space-y-2 text-xs">
                                    {post.headings.map((h) => (
                                        <li key={h.id} className={h.level === 3 ? "pl-3" : ""}>
                                            <a
                                                href={`#${h.id}`}
                                                className="text-secondaryWhite hover:text-primaryYellow transition-colors leading-snug block"
                                            >
                                                {h.level === 2 ? "# " : "└ "}
                                                {h.text}
                                            </a>
                                        </li>
                                    ))}
                                </ul>
                            </nav>
                        </aside>
                    )}
                </div>
            </main>

            <Footer />
        </div>
    );
}
