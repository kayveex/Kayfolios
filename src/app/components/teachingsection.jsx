import Image from "next/image";
import Link from "next/link";
import {
    ArrowRight,
    ChalkboardTeacher,
    Medal,
    Student,
    Trophy,
} from "@phosphor-icons/react/dist/ssr";
import Title from "./small/title";
import { TEACHING_EXPERIENCES } from "@/data/homeContent";
import { getAllCompetitionWins } from "@/lib/competitions";

const TeachingSection = async () => {
    const competitionWins = await getAllCompetitionWins({ featuredOnly: true, limit: 3 });

    return (
        <section id="teaching_sec" className="py-12 scroll-mt-20">
            <Title titleName="Teaching & Achievements" model={1} />

            {/* Teaching Experience */}
            <div className="pt-8 grid grid-cols-1 lg:grid-cols-2 gap-6">
                {TEACHING_EXPERIENCES.map((exp, idx) => (
                    <article
                        key={exp.id}
                        className="flex flex-col justify-between bg-surface border-2 border-primaryWhite/80 p-6 shadow-brutal"
                    >
                        <div>
                            <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                                <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider bg-primaryYellow text-background px-2.5 py-0.5">
                                    {idx === 0 ? (
                                        <ChalkboardTeacher size={14} weight="bold" />
                                    ) : (
                                        <Student size={14} weight="bold" />
                                    )}
                                    {exp.badge}
                                </span>
                                <span className="text-xs text-secondaryWhite">{exp.period}</span>
                            </div>

                            <h3 className="text-lg sm:text-xl font-bold text-primaryWhite">
                                {exp.role}
                            </h3>
                            <p className="text-xs sm:text-sm text-primaryYellow font-semibold mt-1">
                                {exp.institution}
                            </p>

                            <p className="text-xs sm:text-sm text-secondaryWhite leading-relaxed mt-3">
                                {exp.description}
                            </p>
                        </div>

                        <div className="flex flex-wrap gap-2 mt-5 pt-4 border-t border-primaryWhite/15">
                            {exp.highlights.map((item) => (
                                <span
                                    key={item}
                                    className="text-[11px] text-primaryWhite bg-surfaceDark border border-primaryWhite/25 px-2.5 py-1"
                                >
                                    {item}
                                </span>
                            ))}
                        </div>
                    </article>
                ))}
            </div>

            {/* Student IT Competition Highlights */}
            <div className="mt-12">
                <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
                    <h3 className="text-base sm:text-lg font-bold text-primaryWhite flex items-center gap-2">
                        <Trophy size={20} weight="fill" className="text-primaryYellow" />
                        Student IT Competition Wins
                    </h3>
                    <Link
                        href="/competitions"
                        className="text-primaryWhite hover:text-primaryYellow inline-flex items-center gap-1.5 text-sm font-medium shrink-0 transition-colors duration-150"
                    >
                        <span>View All Wins</span>
                        <ArrowRight size={17} />
                    </Link>
                </div>

                {competitionWins.length === 0 ? (
                    <div className="bg-surface border-2 border-primaryWhite/25 p-8 text-center text-xs sm:text-sm text-secondaryWhite">
                        No featured competition wins yet. Add or enable items from the admin
                        dashboard.
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {competitionWins.map((item) => (
                            <article
                                key={item.id}
                                className="flex flex-col bg-surface border-2 border-primaryWhite/80 shadow-brutal hover:border-primaryYellow hover:shadow-brutal-yellow transition-colors duration-150"
                            >
                                <Link
                                    href={`/competitions?win=${item.id}`}
                                    className="relative w-full aspect-video border-b-2 border-primaryWhite/80 bg-surfaceDark overflow-hidden flex items-center justify-center"
                                >
                                    {item.image ? (
                                        <Image
                                            src={item.image}
                                            alt={item.competition}
                                            fill
                                            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                                            className="object-cover"
                                        />
                                    ) : (
                                        <div className="flex flex-col items-center justify-center text-center px-4 gap-2">
                                            <Medal size={30} className="text-primaryYellow/80" />
                                            <span className="text-xs font-semibold text-primaryWhite/80">
                                                Competition Photo
                                            </span>
                                        </div>
                                    )}
                                </Link>

                                <div className="flex flex-col p-5 gap-2.5 flex-1">
                                    <div className="flex items-center justify-between gap-2">
                                        <span className="text-[11px] font-bold bg-primaryYellow text-background px-2 py-0.5">
                                            {item.award}
                                        </span>
                                        {item.year && (
                                            <span className="text-[11px] text-secondaryWhite">
                                                {item.year}
                                            </span>
                                        )}
                                    </div>

                                    <h4 className="text-base font-bold text-primaryWhite leading-snug">
                                        <Link
                                            href={`/competitions?win=${item.id}`}
                                            className="hover:text-primaryYellow transition-colors"
                                        >
                                            {item.competition}
                                        </Link>
                                    </h4>

                                    {(item.level || item.students) && (
                                        <p className="text-[11px] text-primaryYellow font-medium">
                                            {[item.level, item.students].filter(Boolean).join(" • ")}
                                        </p>
                                    )}

                                    {item.summary && (
                                        <p className="text-xs sm:text-sm text-secondaryWhite leading-relaxed flex-1 mt-1">
                                            {item.summary}
                                        </p>
                                    )}
                                </div>
                            </article>
                        ))}
                    </div>
                )}
            </div>
        </section>
    );
};

export default TeachingSection;
