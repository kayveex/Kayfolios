import { redirect } from "next/navigation";
import { isAdminAuthenticated } from "@/lib/auth";
import { getAllPosts } from "@/lib/posts";
import { getAllProjects } from "@/lib/projects";
import { getAllSchoolEvents } from "@/lib/schoolEvents";
import { getAllCompetitionWins } from "@/lib/competitions";
import { getAllCertificates } from "@/lib/certificates";
import { getAllHallOfFame } from "@/lib/hallOfFame";
import { getMaintenanceConfig } from "@/lib/maintenance";
import AdminDashboard from "@/app/components/admin/AdminDashboard";

export const dynamic = "force-dynamic";

export const metadata = {
    title: "Admin Dashboard — Kayfolios",
};

export default async function AdminPage() {
    if (!isAdminAuthenticated()) {
        redirect("/admin/login");
    }

    const [
        posts,
        projects,
        schoolEvents,
        competitionWins,
        certificates,
        hallOfFame,
        maintenanceConfig,
    ] = await Promise.all([
        getAllPosts({ includeDrafts: true }),
        getAllProjects(),
        getAllSchoolEvents(),
        getAllCompetitionWins(),
        getAllCertificates(),
        getAllHallOfFame(),
        getMaintenanceConfig(),
    ]);
    return (
        <AdminDashboard
            initialPosts={posts}
            initialProjects={projects}
            initialSchoolEvents={schoolEvents}
            initialCompetitionWins={competitionWins}
            initialCertificates={certificates}
            initialHallOfFame={hallOfFame}
            initialMaintenance={maintenanceConfig}
        />
    );
}
