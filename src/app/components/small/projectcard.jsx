import Image from "next/image";
import { CaretRight } from "@phosphor-icons/react/dist/ssr";

const ProjectCard = ({ projectData }) => {
    const technologies = Array.isArray(projectData.technologies) ? projectData.technologies : [];

    return (
        <article className="flex flex-col bg-surface border-2 border-primaryWhite/80 shadow-brutal hover:border-primaryYellow hover:shadow-brutal-yellow hover:-translate-x-0.5 hover:-translate-y-0.5 transition-all duration-150 group">
            <div className="relative w-full aspect-video overflow-hidden border-b-2 border-primaryWhite/80 group-hover:border-primaryYellow bg-surfaceDark flex items-center justify-center">
                {projectData.image ? (
                    <Image
                        src={projectData.image}
                        alt={projectData.name}
                        fill
                        sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                        className="object-cover"
                    />
                ) : (
                    <span className="text-xs font-bold text-primaryYellow tracking-wider uppercase">
                        Project Preview
                    </span>
                )}
            </div>

            <div className="flex flex-col p-5 gap-3 flex-1">
                {technologies.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                        {technologies.map((tech) => (
                            <span
                                key={tech}
                                className="text-[11px] font-medium text-primaryYellow bg-surfaceDark border border-primaryYellow/60 px-2 py-0.5"
                            >
                                {tech}
                            </span>
                        ))}
                    </div>
                )}

                <h3 className="text-lg font-bold text-primaryWhite leading-snug group-hover:text-primaryYellow transition-colors duration-150">
                    {projectData.name}
                </h3>

                <p className="text-xs sm:text-sm text-secondaryWhite leading-relaxed flex-1">
                    {projectData.description}
                </p>

                {projectData.url && (
                    <div className="pt-3 mt-auto border-t border-primaryWhite/15">
                        <a
                            target="_blank"
                            rel="noopener noreferrer"
                            href={projectData.url}
                            className="py-2 px-3 inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold border-2 border-primaryYellow text-primaryWhite hover:bg-primaryYellow hover:text-background transition-colors duration-150"
                        >
                            Check Repo
                            <CaretRight size={16} weight="bold" />
                        </a>
                    </div>
                )}
            </div>
        </article>
    );
};

export default ProjectCard;
