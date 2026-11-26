const QuotesSection = () => {
    return (
        <section id="quotes_sec" className="py-10 md:py-14 flex justify-center">
            <figure className="flex flex-col w-full max-w-2xl">
                <blockquote className="border-2 border-primaryWhite bg-surface px-6 py-5 sm:px-8 sm:py-6 shadow-brutal">
                    <p className="text-primaryWhite text-sm sm:text-base italic leading-relaxed text-center sm:text-left">
                        <span className="text-primaryYellow font-bold not-italic mr-2">&ldquo;</span>
                        If you quit when you suck, you will suck forever.
                        <span className="text-primaryYellow font-bold not-italic ml-1">&rdquo;</span>
                    </p>
                </blockquote>
                <figcaption className="self-end border-2 border-t-0 border-primaryWhite bg-surfaceDark px-4 py-2 text-xs sm:text-sm text-primaryYellow font-semibold">
                    — Mori Calliope
                </figcaption>
            </figure>
        </section>
    );
};

export default QuotesSection;
