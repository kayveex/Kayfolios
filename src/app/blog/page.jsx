import { getAllPosts, getAllTags } from "@/lib/posts";
import Navbar from "@/app/components/navbar";
import Footer from "@/app/components/small/footer";
import BlogList from "@/app/components/bloglist";

export const metadata = {
    title: "Blog — Kayfolios",
    description:
        "Tulisan seputar web development, project management, dan catatan belajar oleh Kornelius Rhesa.",
};

export default function BlogPage() {
    const posts = getAllPosts();
    const tags = getAllTags(posts);

    return (
        <div className="bg-background min-h-screen flex flex-col">
            <Navbar />

            <main className="flex-1 w-full max-w-7xl mx-auto px-6 md:px-12 lg:px-20 py-10 md:py-14">
                {/* Editorial Blog Header */}
                <section className="mb-10 border-2 border-primaryWhite bg-surface p-6 sm:p-8 shadow-brutal-yellow">
                    <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                        <span className="text-xs font-bold uppercase tracking-wider bg-primaryYellow text-background px-2.5 py-1">
                            Kayfolios // Journal
                        </span>
                        <span className="text-xs text-secondaryWhite">
                            {posts.length} artikel dipublikasikan
                        </span>
                    </div>

                    <h1 className="text-3xl sm:text-4xl font-bold text-primaryWhite flex items-center gap-2">
                        <span className="text-primaryYellow">#</span>
                        Blog
                    </h1>

                    <p className="text-secondaryWhite text-sm sm:text-base mt-3 max-w-2xl leading-relaxed">
                        Catatan seputar web development, arsitektur frontend, manajemen proyek, dan
                        hal-hal yang kupelajari sambil membangun produk.
                    </p>
                </section>

                {/* Filterable Posts */}
                <BlogList posts={posts} tags={tags} />
            </main>

            <Footer />
        </div>
    );
}
