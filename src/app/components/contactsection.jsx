import { DiscordLogo, Envelope } from "@phosphor-icons/react/dist/ssr";
import Title from "./small/title";

const ContactSection = () => {
    return (
        <section id="contact_sec" className="py-12 scroll-mt-20">
            <Title titleName="Contact" model={1} />

            <div className="pt-8 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8">
                <div className="w-full lg:w-1/2">
                    <p className="text-secondaryWhite text-sm sm:text-base leading-relaxed max-w-lg">
                        Open to collaborations in tech education, IT coaching or workshops, as well
                        as web development projects. Don&apos;t hesitate to reach out via the
                        contacts here.
                    </p>
                </div>

                <div className="w-full lg:w-1/2 flex lg:justify-end">
                    <div className="bg-surface border-2 border-primaryWhite p-6 w-full max-w-md shadow-brutal-yellow">
                        <h3 className="text-primaryWhite text-base sm:text-lg font-bold pb-4 mb-4 border-b border-primaryWhite/15">
                            <span className="text-primaryYellow mr-1.5">#</span>
                            Message Me Here
                        </h3>

                        <div className="flex flex-col gap-3 text-sm">
                            <a
                                href="https://discord.com/users/243635732617494529"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="flex items-center gap-3 text-secondaryWhite hover:text-primaryYellow transition-colors"
                            >
                                <DiscordLogo size={20} weight="fill" className="text-primaryYellow shrink-0" />
                                <span>inikayoo</span>
                            </a>
                            <a
                                href="mailto:rhesakornelius@gmail.com"
                                className="flex items-center gap-3 text-secondaryWhite hover:text-primaryYellow transition-colors break-all"
                            >
                                <Envelope size={20} weight="fill" className="text-primaryYellow shrink-0" />
                                <span>rhesakornelius@gmail.com</span>
                            </a>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default ContactSection;
