"use client";

import { useMemo, useState } from "react";
import { FolderSimple, MagnifyingGlass } from "@phosphor-icons/react";
import ProjectCard from "./small/projectcard";

const ProjectsList = ({ projects }) => {
    const [selectedTech, setSelectedTech] = useState("all");
    const [searchQuery, setSearchQuery] = useState("");

    const techCounts = useMemo(() => {
        const map = new Map();
        for (const p of projects) {
            const techs = Array.isArray(p.technologies) ? p.technologies : [];
            for (const t of techs) {
                map.set(t, (map.get(t) || 0) + 1);
            }
        }
        return Array.from(map.entries())
            .map(([name, count]) => ({ name, count }))
            .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
    }, [projects]);

    const filteredProjects = useMemo(() => {
        const q = searchQuery.trim().toLowerCase();
        return projects.filter((p) => {
            const techs = Array.isArray(p.technologies) ? p.technologies : [];
            if (selectedTech !== "all" && !techs.includes(selectedTech)) {
                return false;
            }
            if (!q) return true;
            return (
                p.name.toLowerCase().includes(q) ||
                p.description.toLowerCase().includes(q) ||
                techs.some((t) => t.toLowerCase().includes(q))
            );
        });
    }, [projects, selectedTech, searchQuery]);

    const resetFilters = () => {
        setSelectedTech("all");
        setSearchQuery("");
    };

    return (
        <div className="flex flex-col gap-6">
            {/* Search & Tech Filters */}
            <div className="bg-surface border-2 border-primaryWhite/40 p-4 flex flex-col gap-4">
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
                    <div className="relative flex-1">
                        <MagnifyingGlass
                            size={16}
                            className="absolute left-3 top-1/2 -translate-y-1/2 text-primaryYellow"
                        />
                        <input
                            type="text"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            placeholder="Search projects by name, description, or tech stack..."
                            aria-label="Search projects"
                            className="w-full bg-surfaceDark text-primaryWhite text-xs sm:text-sm pl-9 pr-4 py-2.5 border border-primaryWhite/30 focus:border-primaryYellow focus:outline-none"
                        />
                    </div>
                    <span className="text-xs text-secondaryWhite shrink-0">
                        Showing{" "}
                        <strong className="text-primaryWhite">
                            {filteredProjects.length}
                        </strong>{" "}
                        of {projects.length}{" "}
                        {projects.length === 1 ? "project" : "projects"}
                    </span>
                </div>

                {techCounts.length > 0 && (
                    <div className="flex flex-wrap items-center gap-2">
                        <button
                            type="button"
                            onClick={() => setSelectedTech("all")}
                            className={`px-3 py-1 text-xs font-semibold border transition-colors ${
                                selectedTech === "all"
                                    ? "bg-primaryYellow text-background border-primaryYellow"
                                    : "bg-surfaceDark text-secondaryWhite border-primaryWhite/25 hover:border-primaryYellow hover:text-primaryWhite"
                            }`}
                        >
                            All ({projects.length})
                        </button>
                        {techCounts.map((tech) => (
                            <button
                                key={tech.name}
                                type="button"
                                onClick={() => setSelectedTech(tech.name)}
                                className={`px-3 py-1 text-xs font-semibold border transition-colors ${
                                    selectedTech === tech.name
                                        ? "bg-primaryYellow text-background border-primaryYellow"
                                        : "bg-surfaceDark text-secondaryWhite border-primaryWhite/25 hover:border-primaryYellow hover:text-primaryWhite"
                                }`}
                            >
                                {tech.name} ({tech.count})
                            </button>
                        ))}
                    </div>
                )}
            </div>

            {/* Projects Grid */}
            {filteredProjects.length === 0 ? (
                <div className="bg-surface border-2 border-primaryWhite/30 p-12 text-center flex flex-col items-center gap-4">
                    <FolderSimple size={32} className="text-primaryYellow" />
                    <p className="text-primaryWhite text-sm font-semibold">
                        No projects match your current filter.
                    </p>
                    {(selectedTech !== "all" || searchQuery) && (
                        <button
                            type="button"
                            onClick={resetFilters}
                            className="px-4 py-2 bg-primaryYellow text-background font-bold text-xs border-2 border-primaryYellow shadow-brutal-sm"
                        >
                            Reset Filters
                        </button>
                    )}
                </div>
            ) : (
                <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                    {filteredProjects.map((project) => (
                        <ProjectCard key={project.id} projectData={project} />
                    ))}
                </div>
            )}
        </div>
    );
};

export default ProjectsList;
