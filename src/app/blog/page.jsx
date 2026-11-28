import { getAllPosts, getAllTags } from "@/lib/posts";
import Navbar from "@/app/components/navbar";
import Footer from "@/app/components/small/footer";
import BlogList from "@/app/components/bloglist";
import MaintenanceView from "@/app/components/MaintenanceView";
import { getMaintenanceConfig } from "@/lib/maintenance";

export const dynamic = "force-dynamic";

export const metadata = {
    title: "Blog — Kayfolios",
    description:
        "Notes on web development, informatics teaching, IT competition coaching, and things I learn along the way.",
};

export default async function BlogPage() {
    const maintenance = await getMaintenanceConfig();
    if (maintenance.enabled) {
        return <MaintenanceView message={maintenance.message} />;
    }

    const posts = await getAllPosts();
    const tags = await getAllTags(posts);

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
                            {posts.length} {posts.length === 1 ? "article" : "articles"} published
                        </span>
                    </div>

                    <h1 className="text-3xl sm:text-4xl font-bold text-primaryWhite flex items-center gap-2">
                        <span className="text-primaryYellow">#</span>
                        Blog
                    </h1>

                    <p className="text-secondaryWhite text-sm sm:text-base mt-3 max-w-2xl leading-relaxed">
                        Notes on teaching informatics, coaching student IT teams, web development,
                        and things I learn while building products.
                    </p>
                </section>

                {/* Filterable Posts */}
                <BlogList posts={posts} tags={tags} />
            </main>

            <Footer />
        </div>
    );
}
