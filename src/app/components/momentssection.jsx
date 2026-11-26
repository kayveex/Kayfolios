import Image from "next/image";
import { Calendar, Camera } from "@phosphor-icons/react/dist/ssr";
import Title from "./small/title";
import { SCHOOL_MOMENTS } from "@/data/homeContent";

const MomentsSection = () => {
    return (
        <section id="moments_sec" className="py-12 scroll-mt-20">
            <Title
                titleName="School Moments & Events"
                model={2}
                href="/blog"
                linkLabel="Stories on Blog"
            />

            <p className="text-secondaryWhite text-xs sm:text-sm mt-3 max-w-2xl">
                Snapshots from teaching in the lab, preparing teams for competitions, and memorable
                moments during school events with students.
            </p>

            <div className="pt-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {SCHOOL_MOMENTS.map((moment) => (
                    <article
                        key={moment.id}
                        className="flex flex-col bg-surface border-2 border-primaryWhite/80 shadow-brutal hover:border-primaryYellow hover:shadow-brutal-yellow transition-colors duration-150"
                    >
                        <div className="relative w-full aspect-video border-b-2 border-primaryWhite/80 bg-surfaceDark overflow-hidden flex items-center justify-center">
                            {moment.image ? (
                                <Image
                                    src={moment.image}
                                    alt={moment.title}
                                    fill
                                    sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                                    className="object-cover"
                                />
                            ) : (
                                <div className="flex flex-col items-center justify-center text-center px-4 gap-2">
                                    <Camera size={28} className="text-primaryYellow/80" />
                                    <span className="text-xs font-semibold text-primaryWhite/80">
                                        [{moment.photoHint}]
                                    </span>
                                    <span className="text-[10px] text-secondaryWhite">
                                        Add photo to public/assets/
                                    </span>
                                </div>
                            )}
                        </div>

                        <div className="flex flex-col p-5 gap-2.5 flex-1">
                            <div className="flex items-center justify-between gap-2 text-[11px]">
                                <span className="font-semibold text-primaryYellow bg-surfaceDark border border-primaryYellow/60 px-2 py-0.5">
                                    #{moment.category}
                                </span>
                                <span className="inline-flex items-center gap-1 text-secondaryWhite">
                                    <Calendar size={12} className="text-primaryYellow" />
                                    {moment.date}
                                </span>
                            </div>

                            <h3 className="text-base font-bold text-primaryWhite leading-snug">
                                {moment.title}
                            </h3>

                            <p className="text-xs sm:text-sm text-secondaryWhite leading-relaxed flex-1">
                                {moment.caption}
                            </p>
                        </div>
                    </article>
                ))}
            </div>
        </section>
    );
};

export default MomentsSection;
