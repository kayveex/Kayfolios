import { redirect } from "next/navigation";
import { isAdminAuthenticated } from "@/lib/auth";
import PostEditor from "@/app/components/admin/PostEditor";

export const dynamic = "force-dynamic";

export const metadata = {
    title: "New Post — Kayfolios Admin",
};

export default function NewPostPage() {
    if (!isAdminAuthenticated()) {
        redirect("/admin/login");
    }

    return <PostEditor mode="create" />;
}
