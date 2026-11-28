import Image from "next/image";
import Title from "./small/title";

const SKILL_GROUPS = [
    {
        category: "Teaching & Curriculum",
        items: ["High School Informatics", "Python Basics", "Computational Thinking", "IT Competition Coach"],
    },
    {
        category: "Web Development",
        items: ["PHP", "JavaScript", "Laravel", "Node.js", "React.js", "Next.js"],
    },
    {
        category: "Project Management",
        items: ["Notion", "FigJam", "Trello", "GitLab", "GitHub", "Git"],
    },
    {
        category: "Graphic Design",
        items: ["Figma", "Canva", "Photoshop", "Clip Studio Paint"],
    },
    {
        category: "Database Design",
        items: ["MySQL", "PostgreSQL", "XAMPP", "phpMyAdmin", "Draw.io"],
    },
    {
        category: "Frontend & Hosting",
        items: ["HTML", "CSS", "Tailwind CSS", "Vercel", "Netlify", "cPanel"],
    },
];

const SkillSection = () => {
    return (
        <section id="skills_sec" className="py-12 scroll-mt-20">
            <Title titleName="Skills" model={1} />

            <div className="pt-8 flex flex-col lg:flex-row items-center lg:items-start gap-8">
                {/* Decorative Illustration (Desktop) */}
                <div className="hidden lg:flex w-1/4 justify-center pt-2">
                    <div className="relative w-[200px] aspect-square">
                        <Image
                            src="/assets/leftskill.png"
                            alt="Skills decorative geometric illustration"
                            fill
                            sizes="200px"
                            className="object-contain"
                        />
                    </div>
                </div>

                {/* Skills Grid */}
                <div className="w-full lg:w-3/4 grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
                    {SKILL_GROUPS.map((group) => (
                        <div
                            key={group.category}
                            className="flex flex-col bg-surface border-2 border-primaryWhite/70 shadow-brutal-sm hover:border-primaryYellow transition-colors duration-150"
                        >
                            <h3 className="text-primaryWhite text-sm font-bold px-4 py-2.5 bg-surfaceDark border-b-2 border-primaryWhite/30">
                                <span className="text-primaryYellow mr-1.5">#</span>
                                {group.category}
                            </h3>
                            <div className="p-4 flex flex-wrap gap-2">
                                {group.items.map((skill) => (
                                    <span
                                        key={skill}
                                        className="text-xs text-secondaryWhite bg-background border border-primaryWhite/20 px-2 py-1"
                                    >
                                        {skill}
                                    </span>
                                ))}
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
};

export default SkillSection;
