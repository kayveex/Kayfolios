import { notFound, redirect } from "next/navigation";
import { isAdminAuthenticated } from "@/lib/auth";
import { getPostById } from "@/lib/posts";
import PostEditor from "@/app/components/admin/PostEditor";

export const dynamic = "force-dynamic";

export const metadata = {
    title: "Edit Post — Kayfolios Admin",
};

export default async function EditPostPage({ params }) {
    if (!isAdminAuthenticated()) {
        redirect("/admin/login");
    }

    const post = await getPostById(params.id);
    if (!post) {
        notFound();
    }

    return <PostEditor mode="edit" initialPost={post} />;
}
