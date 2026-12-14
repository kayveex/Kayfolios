import Image from "next/image";
import Link from "next/link";
import {
    ArrowSquareOut,
    Calendar,
    Camera,
    ChalkboardTeacher,
    GitBranch,
    Images,
    Medal,
    RocketLaunch,
    Student,
    UserCircle,
} from "@phosphor-icons/react/dist/ssr";
import TabbedShowcase from "./TabbedShowcase";
import { TEACHING_EXPERIENCES } from "@/data/homeContent";
import { getAllCompetitionWins } from "@/lib/competitions";
import { getAllSchoolEvents } from "@/lib/schoolEvents";
import {
    getAllHallOfFame,
    HALL_OF_FAME_ORIGIN_LABELS,
} from "@/lib/hallOfFame";

const EducatorShowcaseSection = async () => {
    const [competitionWins, hallOfFame, schoolMoments] = await Promise.all([
        getAllCompetitionWins({ featuredOnly: true, limit: 3 }),
        getAllHallOfFame({ featuredOnly: true, publishedOnly: true, limit: 3 }),
        getAllSchoolEvents({ publishedOnly: true, featuredOnly: true, limit: 3 }),
    ]);

    const teachingCards = (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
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
    );

    const winsTabContent =
        competitionWins.length === 0 ? (
            <div className="bg-surface border-2 border-primaryWhite/25 p-8 text-center text-xs sm:text-sm text-secondaryWhite">
                No featured competition wins yet. Add or enable items from the admin dashboard.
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

                            <h3 className="text-base font-bold text-primaryWhite leading-snug">
                                <Link
                                    href={`/competitions?win=${item.id}`}
                                    className="hover:text-primaryYellow transition-colors"
                                >
                                    {item.competition}
                                </Link>
                            </h3>

                            {(item.level || item.students) && (
                                <p className="text-[11px] text-primaryYellow font-medium">
                                    {[item.level, item.students].filter(Boolean).join(" • ")}
                                </p>
                            )}

                            {item.summary && (
                                <p className="text-xs sm:text-sm text-secondaryWhite leading-relaxed flex-1 mt-1 line-clamp-3">
                                    {item.summary}
                                </p>
                            )}
                        </div>
                    </article>
                ))}
            </div>
        );

    const hallOfFameTabContent =
        hallOfFame.length === 0 ? (
            <div className="bg-surface border-2 border-primaryWhite/25 p-8 text-center text-xs sm:text-sm text-secondaryWhite">
                No featured student works yet. Add or feature works from the admin dashboard.
            </div>
        ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {hallOfFame.map((item) => (
                    <article
                        key={item.id}
                        className="flex flex-col bg-surface border-2 border-primaryWhite/80 shadow-brutal hover:border-primaryYellow hover:shadow-brutal-yellow transition-colors duration-150 group"
                    >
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
                                    {HALL_OF_FAME_ORIGIN_LABELS[item.originType] || item.originType}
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
                                    <UserCircle size={28} className="text-primaryYellow shrink-0" />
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
        );

    const momentsTabContent =
        schoolMoments.length === 0 ? (
            <div className="bg-surface border-2 border-primaryWhite/25 p-8 text-center text-xs sm:text-sm text-secondaryWhite">
                No featured school moments yet.
            </div>
        ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {schoolMoments.map((moment) => {
                    const cover = moment.images?.[0] || moment.image;
                    const photoCount = Array.isArray(moment.images)
                        ? moment.images.length
                        : cover
                        ? 1
                        : 0;

                    return (
                        <article
                            key={moment.id}
                            className="flex flex-col bg-surface border-2 border-primaryWhite/80 shadow-brutal hover:border-primaryYellow hover:shadow-brutal-yellow transition-colors duration-150"
                        >
                            <Link
                                href={`/school-events?event=${moment.id}`}
                                className="relative w-full aspect-video border-b-2 border-primaryWhite/80 bg-surfaceDark overflow-hidden flex items-center justify-center group"
                            >
                                {cover ? (
                                    <>
                                        <Image
                                            src={cover}
                                            alt={moment.title}
                                            fill
                                            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                                            className="object-cover"
                                        />
                                        {photoCount > 1 && (
                                            <span className="absolute bottom-2 right-2 bg-background/90 text-primaryYellow border border-primaryYellow/70 text-[11px] font-bold px-2 py-0.5 inline-flex items-center gap-1">
                                                <Images size={13} weight="bold" />
                                                {photoCount}
                                            </span>
                                        )}
                                    </>
                                ) : (
                                    <div className="flex flex-col items-center justify-center text-center px-4 gap-2">
                                        <Camera size={28} className="text-primaryYellow/80" />
                                        <span className="text-xs font-semibold text-primaryWhite/80">
                                            School Moment
                                        </span>
                                    </div>
                                )}
                            </Link>

                            <div className="flex flex-col p-5 gap-2.5 flex-1">
                                <div className="flex items-center justify-between gap-2 text-[11px]">
                                    <Link
                                        href={`/school-events?category=${encodeURIComponent(
                                            moment.category
                                        )}`}
                                        className="font-semibold text-primaryYellow bg-surfaceDark border border-primaryYellow/60 px-2 py-0.5 hover:bg-primaryYellow hover:text-background transition-colors"
                                    >
                                        #{moment.category}
                                    </Link>
                                    {moment.eventDate && (
                                        <span className="inline-flex items-center gap-1 text-secondaryWhite">
                                            <Calendar size={12} className="text-primaryYellow" />
                                            {moment.eventDate}
                                        </span>
                                    )}
                                </div>

                                <h3 className="text-base font-bold text-primaryWhite leading-snug">
                                    <Link
                                        href={`/school-events?event=${moment.id}`}
                                        className="hover:text-primaryYellow transition-colors"
                                    >
                                        {moment.title}
                                    </Link>
                                </h3>

                                {moment.caption && (
                                    <p className="text-xs sm:text-sm text-secondaryWhite leading-relaxed flex-1 line-clamp-3">
                                        {moment.caption}
                                    </p>
                                )}
                            </div>
                        </article>
                    );
                })}
            </div>
        );

    return (
        <TabbedShowcase
            id="teaching_sec"
            titleName="Teaching & Student Impact"
            subtitle="Classroom roles, mentored student competition podiums, curated student digital products, and everyday lab moments."
            headerExtra={teachingCards}
            tabs={[
                {
                    id: "wins",
                    label: "Competition Wins",
                    count: competitionWins.length,
                    href: "/competitions",
                    linkLabel: "View All Wins",
                    description:
                        "Highlighted podium finishes and informatics olympiad achievements by mentored student teams.",
                    content: winsTabContent,
                },
                {
                    id: "hall-of-fame",
                    label: "Student Hall of Fame",
                    count: hallOfFame.length,
                    href: "/hall-of-fame",
                    linkLabel: "View All Student Works",
                    description:
                        "Curated apps, games, and UI/UX products built by high school students in class and clubs.",
                    content: hallOfFameTabContent,
                },
                {
                    id: "moments",
                    label: "School Moments",
                    count: schoolMoments.length,
                    href: "/school-events",
                    linkLabel: "View All Events",
                    description:
                        "Snapshots from computer lab sessions, coaching briefings, and school showcases.",
                    content: momentsTabContent,
                },
            ]}
        />
    );
};

export default EducatorShowcaseSection;
