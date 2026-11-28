import Image from "next/image";
import Link from "next/link";
import {
    ArrowSquareOut,
    ChalkboardTeacher,
    GitBranch,
    RocketLaunch,
    UserCircle,
} from "@phosphor-icons/react/dist/ssr";
import Title from "./small/title";
import {
    getAllHallOfFame,
    HALL_OF_FAME_ORIGIN_LABELS,
} from "@/lib/hallOfFame";

const HallOfFameSection = async () => {
    const items = await getAllHallOfFame({
        featuredOnly: true,
        publishedOnly: true,
        limit: 3,
    });

    return (
        <section id="hall_of_fame_sec" className="py-12 scroll-mt-20">
            <Title
                titleName="Student Hall of Fame"
                model={1}
                href="/hall-of-fame"
                linkLabel="Explore All Student Works"
            />

            <p className="text-secondaryWhite text-xs sm:text-sm mt-3 max-w-2xl">
                Curated digital products, apps, games, and UI/UX case studies crafted by my
                students through classroom capstones, extracurriculars, and personal exploration.
            </p>

            {items.length === 0 ? (
                <div className="mt-6 bg-surface border-2 border-primaryWhite/25 p-8 text-center text-xs sm:text-sm text-secondaryWhite">
                    No featured student works yet. Add or feature works from the admin dashboard.
                </div>
            ) : (
                <div className="pt-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {items.map((item) => (
                        <article
                            key={item.id}
                            className="flex flex-col bg-surface border-2 border-primaryWhite/80 shadow-brutal hover:border-primaryYellow hover:shadow-brutal-yellow transition-colors duration-150 group"
                        >
                            {/* 16:9 Cover */}
                            <Link
                                href={`/hall-of-fame?work=${item.id}`}
                                className="relative w-full aspect-video border-b-2 border-primaryWhite/80 group-hover:border-primaryYellow bg-surfaceDark overflow-hidden flex items-center justify-center"
                            >
                                {item.coverImage ? (
                                    <Image
                                        src={item.coverImage}
                                        alt={item.title}
                                        fill
                                        sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                                        className="object-cover"
                                    />
                                ) : (
                                    <div className="flex flex-col items-center justify-center text-center px-4 gap-2">
                                        <RocketLaunch size={32} className="text-primaryYellow/80" />
                                        <span className="text-xs font-semibold text-primaryWhite/80">
                                            Student Product Preview
                                        </span>
                                    </div>
                                )}
                                {item.awardBadge && (
                                    <span className="absolute top-2.5 left-2.5 bg-primaryYellow text-background text-[10px] font-bold uppercase px-2 py-0.5 border border-background shadow-brutal-sm">
                                        ★ {item.awardBadge}
                                    </span>
                                )}
                            </Link>

                            {/* Card Body */}
                            <div className="flex flex-col p-5 gap-3 flex-1">
                                <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                                    <Link
                                        href={`/hall-of-fame?category=${encodeURIComponent(
                                            item.category
                                        )}`}
                                        className="font-semibold text-primaryYellow bg-surfaceDark border border-primaryYellow/60 px-2 py-0.5 hover:bg-primaryYellow hover:text-background transition-colors"
                                    >
                                        #{item.category}
                                    </Link>
                                    <span className="text-secondaryWhite bg-surfaceDark border border-primaryWhite/20 px-2 py-0.5 text-[10px]">
                                        {HALL_OF_FAME_ORIGIN_LABELS[item.originType] ||
                                            item.originType}
                                    </span>
                                </div>

                                <h3 className="text-base font-bold text-primaryWhite leading-snug">
                                    <Link
                                        href={`/hall-of-fame?work=${item.id}`}
                                        className="hover:text-primaryYellow transition-colors"
                                    >
                                        {item.title}
                                    </Link>
                                </h3>

                                {/* Student Creator */}
                                <div className="flex items-center gap-2.5">
                                    {item.studentAvatar ? (
                                        <Image
                                            src={item.studentAvatar}
                                            alt={item.studentName}
                                            width={28}
                                            height={28}
                                            className="w-7 h-7 rounded-full object-cover border border-primaryYellow shrink-0"
                                        />
                                    ) : (
                                        <UserCircle
                                            size={28}
                                            className="text-primaryYellow shrink-0"
                                        />
                                    )}
                                    <div className="min-w-0">
                                        <p className="text-xs font-semibold text-primaryWhite truncate">
                                            {item.studentName}
                                        </p>
                                        {item.studentClass && (
                                            <p className="text-[11px] text-secondaryWhite truncate">
                                                {item.studentClass}
                                            </p>
                                        )}
                                    </div>
                                </div>

                                {item.summary && (
                                    <p className="text-xs sm:text-sm text-secondaryWhite leading-relaxed line-clamp-3">
                                        {item.summary}
                                    </p>
                                )}

                                {item.teacherNote && (
                                    <div className="bg-surfaceDark border-l-2 border-primaryYellow px-3 py-2 text-[11px] text-secondaryWhite/90 italic flex items-start gap-2">
                                        <ChalkboardTeacher
                                            size={15}
                                            className="text-primaryYellow shrink-0 mt-0.5"
                                        />
                                        <span className="line-clamp-2">{item.teacherNote}</span>
                                    </div>
                                )}

                                {item.techStack.length > 0 && (
                                    <div className="flex flex-wrap gap-1.5">
                                        {item.techStack.slice(0, 4).map((tech) => (
                                            <span
                                                key={tech}
                                                className="text-[10px] text-primaryWhite bg-surfaceDark border border-primaryWhite/25 px-2 py-0.5"
                                            >
                                                {tech}
                                            </span>
                                        ))}
                                    </div>
                                )}

                                <div className="pt-3 mt-auto border-t border-primaryWhite/15 flex items-center justify-between gap-2">
                                    <Link
                                        href={`/hall-of-fame?work=${item.id}`}
                                        className="text-xs font-semibold text-primaryWhite hover:text-primaryYellow transition-colors"
                                    >
                                        View Detail →
                                    </Link>
                                    <div className="flex items-center gap-3">
                                        {item.repoUrl && (
                                            <a
                                                href={item.repoUrl}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="text-xs font-semibold text-secondaryWhite hover:text-primaryYellow inline-flex items-center gap-1"
                                            >
                                                <GitBranch size={13} />
                                                <span>Code</span>
                                            </a>
                                        )}
                                        {item.demoUrl && (
                                            <a
                                                href={item.demoUrl}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="text-xs font-semibold text-primaryYellow hover:underline inline-flex items-center gap-1"
                                            >
                                                <span>Live</span>
                                                <ArrowSquareOut size={13} />
                                            </a>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </article>
                    ))}
                </div>
            )}
        </section>
    );
};

export default HallOfFameSection;
