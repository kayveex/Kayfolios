import { redirect } from "next/navigation";
import { isAdminAuthenticated } from "@/lib/auth";
import { getAllPosts } from "@/lib/posts";
import AdminDashboard from "@/app/components/admin/AdminDashboard";

export const dynamic = "force-dynamic";

export const metadata = {
    title: "Admin Dashboard — Kayfolios",
};

export default async function AdminPage() {
    if (!isAdminAuthenticated()) {
        redirect("/admin/login");
    }

    const posts = await getAllPosts({ includeDrafts: true });
    return <AdminDashboard initialPosts={posts} />;
}
