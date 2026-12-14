import Link from "next/link";
import { ArrowLeft, ArrowSquareOut } from "@phosphor-icons/react/dist/ssr";
import { getAllProjects } from "@/lib/projects";
import Navbar from "@/app/components/navbar";
import Footer from "@/app/components/small/footer";
import ProjectsList from "@/app/components/projectslist";
import MaintenanceView from "@/app/components/MaintenanceView";
import { getMaintenanceConfig } from "@/lib/maintenance";

export const dynamic = "force-dynamic";

export const metadata = {
    title: "Projects — Kayfolios",
    description:
        "Complete collection of personal web applications, software engineering projects, and open-source work.",
};

export default async function ProjectsPage() {
    const maintenance = await getMaintenanceConfig();
    if (maintenance.enabled) {
        return <MaintenanceView message={maintenance.message} />;
    }

    const projects = await getAllProjects();

    return (
        <div className="bg-background min-h-screen flex flex-col">
            <Navbar />

            <main className="flex-1 w-full max-w-7xl mx-auto px-6 md:px-12 lg:px-20 py-10 md:py-14">
                <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
                    <Link
                        href="/#portfolio_sec"
                        className="inline-flex items-center gap-1.5 text-xs sm:text-sm text-secondaryWhite hover:text-primaryYellow transition-colors"
                    >
                        <ArrowLeft size={16} />
                        <span>Back to Home</span>
                    </Link>

                    <a
                        href="https://github.com/kayveex?tab=repositories"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-xs sm:text-sm text-primaryYellow hover:underline"
                    >
                        <span>GitHub Repositories</span>
                        <ArrowSquareOut size={15} />
                    </a>
                </div>

                {/* Editorial Header */}
                <section className="mb-10 border-2 border-primaryWhite bg-surface p-6 sm:p-8 shadow-brutal-yellow">
                    <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                        <span className="text-xs font-bold uppercase tracking-wider bg-primaryYellow text-background px-2.5 py-1">
                            Kayfolios // Portfolio
                        </span>
                        <span className="text-xs text-secondaryWhite">
                            {projects.length}{" "}
                            {projects.length === 1 ? "project" : "projects"} archived
                        </span>
                    </div>

                    <h1 className="text-3xl sm:text-4xl font-bold text-primaryWhite flex items-center gap-2">
                        <span className="text-primaryYellow">#</span>
                        Personal Projects
                    </h1>

                    <p className="text-secondaryWhite text-sm sm:text-base mt-3 max-w-2xl leading-relaxed">
                        A complete archive of web applications, school tools, and full-stack
                        experiments I have built over the years. Filter by technology or search by
                        keyword.
                    </p>
                </section>

                <ProjectsList projects={projects} />
            </main>

            <Footer />
        </div>
    );
}
