import { getAllProjects } from "@/lib/projects";
import Title from "./small/title";
import ProjectCard from "./small/projectcard";

const ProjectSection = async () => {
    const projects = await getAllProjects({ featuredOnly: true, limit: 3 });

    return (
        <section id="projects_sec" className="py-12 scroll-mt-20">
            <Title
                titleName="Top Projects"
                model={2}
                href="/projects"
                linkLabel="View All Projects"
            />
            {projects.length === 0 ? (
                <div className="mt-8 bg-surface border-2 border-primaryWhite/25 p-8 text-center text-xs sm:text-sm text-secondaryWhite">
                    No featured projects yet. Add or enable projects from the admin dashboard.
                </div>
            ) : (
                <div className="pt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                    {projects.map((project) => (
                        <ProjectCard key={project.id} projectData={project} />
                    ))}
                </div>
            )}
        </section>
    );
};

export default ProjectSection;
