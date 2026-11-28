import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Calendar, Camera, Images } from "@phosphor-icons/react/dist/ssr";
import Title from "./small/title";
import { getAllSchoolEvents } from "@/lib/schoolEvents";

const MomentsSection = async () => {
    const moments = await getAllSchoolEvents({
        publishedOnly: true,
        featuredOnly: true,
        limit: 6,
    });

    return (
        <section id="moments_sec" className="py-12 scroll-mt-20">
            <Title
                titleName="School Moments & Events"
                model={2}
                href="/school-events"
                linkLabel="View All Events"
            />

            <p className="text-secondaryWhite text-xs sm:text-sm mt-3 max-w-2xl">
                Snapshots from teaching in the lab, preparing teams for competitions, and memorable
                moments during school events with students.
            </p>

            {moments.length === 0 ? (
                <div className="mt-6 bg-surface border-2 border-primaryWhite/25 p-8 text-center flex flex-col items-center gap-3">
                    <p className="text-xs sm:text-sm text-secondaryWhite">
                        No featured school moments yet.
                    </p>
                    <Link
                        href="/school-events"
                        className="text-xs font-semibold text-primaryYellow hover:underline inline-flex items-center gap-1"
                    >
                        Browse all school events
                        <ArrowRight size={14} />
                    </Link>
                </div>
            ) : (
                <div className="pt-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {moments.map((moment) => {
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
                                        <p className="text-xs sm:text-sm text-secondaryWhite leading-relaxed flex-1">
                                            {moment.caption}
                                        </p>
                                    )}
                                </div>
                            </article>
                        );
                    })}
                </div>
            )}
        </section>
    );
};

export default MomentsSection;
