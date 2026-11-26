import { getAllPosts } from "@/lib/posts";
import Title from "./small/title";
import BlogCard from "./small/blogcard";

const LatestPostsSection = async () => {
    const posts = await getAllPosts();
    const latestPosts = posts.slice(0, 3);

    if (latestPosts.length === 0) return null;

    return (
        <section id="latest_blog_sec" className="py-12 scroll-mt-20">
            <Title titleName="Latest Posts" model={2} href="/blog" linkLabel="All Articles" />
            <div className="pt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                {latestPosts.map((post) => (
                    <BlogCard key={post.slug} post={post} />
                ))}
            </div>
        </section>
    );
};

export default LatestPostsSection;
