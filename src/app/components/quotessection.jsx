import Image from "next/image";

const QuotesSection = () => {
    return (
        <section id="quotes_sec" className="pt-2 pb-10 md:pb-12 flex justify-center">
            <div className="flex flex-col sm:flex-row items-center sm:items-start gap-5 sm:gap-6 w-full max-w-3xl">
                {/* Standalone 1:1 Rounded Avatar on the Left */}
                <div className="relative w-20 h-20 sm:w-24 sm:h-24 rounded-full overflow-hidden border-2 border-primaryYellow bg-surfaceDark shadow-brutal shrink-0 aspect-square">
                    <Image
                        src="/assets/mori-calliope.jpg"
                        alt="Mori Calliope"
                        fill
                        sizes="96px"
                        className="object-cover object-top"
                    />
                </div>

                {/* Quote Card */}
                <figure className="flex flex-col flex-1 w-full">
                    <blockquote className="border-2 border-primaryWhite bg-surface px-6 py-5 sm:px-8 sm:py-6 shadow-brutal">
                        <p className="text-primaryWhite text-sm sm:text-base italic leading-relaxed text-center sm:text-left">
                            <span className="text-primaryYellow font-bold not-italic mr-2">
                                &ldquo;
                            </span>
                            If you quit when you suck, you will suck forever.
                            <span className="text-primaryYellow font-bold not-italic ml-1">
                                &rdquo;
                            </span>
                        </p>
                    </blockquote>
                    <figcaption className="self-end border-2 border-t-0 border-primaryWhite bg-surfaceDark px-4 py-2 text-xs sm:text-sm text-primaryYellow font-semibold">
                        — Mori Calliope
                    </figcaption>
                </figure>
            </div>
        </section>
    );
};

export default QuotesSection;
