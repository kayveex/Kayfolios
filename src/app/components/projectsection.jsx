import fs from "fs";
import path from "path";
import Title from "./small/title";
import ProjectCard from "./small/projectcard";

function getProjects() {
    const filePath = path.join(process.cwd(), "public/data-static/projects.json");
    const raw = fs.readFileSync(filePath, "utf8");
    return JSON.parse(raw);
}

const ProjectSection = () => {
    const projects = getProjects();

    return (
        <section id="projects_sec" className="py-12 scroll-mt-20">
            <Title
                titleName="Top Projects"
                model={2}
                href="https://github.com/kayveex?tab=repositories"
                linkLabel="View All"
            />
            <div className="pt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                {projects.map((project) => (
                    <ProjectCard key={project.id} projectData={project} />
                ))}
            </div>
        </section>
    );
};

export default ProjectSection;
