import {
    ArrowSquareOut,
    DiscordLogo,
    Envelope,
    GithubLogo,
    LinkedinLogo,
    WhatsappLogo,
} from "@phosphor-icons/react/dist/ssr";
import Title from "./small/title";

const CONTACT_ITEMS = [
    {
        label: "Email",
        sublabel: "rhesakornelius@gmail.com",
        href: "mailto:rhesakornelius@gmail.com",
        icon: Envelope,
        weight: "fill",
        external: false,
    },
    {
        label: "WhatsApp",
        sublabel: "+62 821-1067-4993",
        href: "https://wa.me/6282110674993",
        icon: WhatsappLogo,
        weight: "regular",
        external: true,
    },
    {
        label: "Discord",
        sublabel: "inikayoo",
        href: "https://discord.com/users/243635732617494529",
        icon: DiscordLogo,
        weight: "fill",
        external: true,
    },
    {
        label: "LinkedIn",
        sublabel: "Kornelius Rhesa",
        href: "https://www.linkedin.com/in/kornelius-rhesa/",
        icon: LinkedinLogo,
        weight: "fill",
        external: true,
    },
    {
        label: "GitHub",
        sublabel: "@kayveex",
        href: "https://github.com/kayveex",
        icon: GithubLogo,
        weight: "fill",
        external: true,
    },
];

const ContactSection = () => {
    return (
        <section id="contact_sec" className="py-12 scroll-mt-20">
            <Title titleName="Contact" model={1} />

            <div className="pt-8 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8">
                <div className="w-full lg:w-5/12">
                    <p className="text-secondaryWhite text-sm sm:text-base leading-relaxed max-w-lg">
                        Open to collaborations in tech education, IT coaching or workshops, as well
                        as web development projects. Don&apos;t hesitate to reach out via any of the
                        channels here.
                    </p>
                </div>

                <div className="w-full lg:w-7/12 flex lg:justify-end">
                    <div className="bg-surface border-2 border-primaryWhite p-6 w-full max-w-xl shadow-brutal-yellow">
                        <h3 className="text-primaryWhite text-base sm:text-lg font-bold pb-4 mb-4 border-b border-primaryWhite/15">
                            <span className="text-primaryYellow mr-1.5">#</span>
                            Message Me Here
                        </h3>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            {CONTACT_ITEMS.map((item) => {
                                const Icon = item.icon;
                                return (
                                    <a
                                        key={item.label}
                                        href={item.href}
                                        {...(item.external
                                            ? { target: "_blank", rel: "noopener noreferrer" }
                                            : {})}
                                        className="group flex items-center justify-between gap-3 px-3.5 py-2.5 bg-surfaceDark border-2 border-primaryWhite/40 hover:border-primaryYellow hover:bg-primaryYellow hover:text-background text-primaryWhite shadow-brutal-sm transition-all duration-150"
                                    >
                                        <div className="flex items-center gap-2.5 min-w-0">
                                            <Icon
                                                size={20}
                                                weight={item.weight}
                                                className="text-primaryYellow group-hover:text-background shrink-0 transition-colors"
                                            />
                                            <div className="min-w-0">
                                                <p className="text-xs font-bold leading-tight">
                                                    {item.label}
                                                </p>
                                                <p className="text-[11px] text-secondaryWhite group-hover:text-background/80 truncate transition-colors">
                                                    {item.sublabel}
                                                </p>
                                            </div>
                                        </div>
                                        <ArrowSquareOut
                                            size={14}
                                            className="text-secondaryWhite group-hover:text-background shrink-0 transition-colors"
                                        />
                                    </a>
                                );
                            })}
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default ContactSection;
