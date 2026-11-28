import Image from "next/image";
import Link from "next/link";
import { ArrowSquareOut, Calendar, Certificate } from "@phosphor-icons/react/dist/ssr";
import Title from "./small/title";
import { getAllCertificates } from "@/lib/certificates";

const CertificateSection = async () => {
    const certificates = await getAllCertificates({ featuredOnly: true, limit: 3 });

    return (
        <section id="certificates_sec" className="py-12 scroll-mt-20">
            <Title
                titleName="My Certificate"
                model={2}
                href="/certificates"
                linkLabel="View All Certificates"
            />

            <p className="text-secondaryWhite text-xs sm:text-sm mt-3 max-w-2xl">
                Verified certifications, workshops, and educator recognitions in informatics,
                software development, etc.
            </p>

            {certificates.length === 0 ? (
                <div className="mt-6 bg-surface border-2 border-primaryWhite/25 p-8 text-center text-xs sm:text-sm text-secondaryWhite">
                    No featured certificates yet. Add or enable certificates from the admin
                    dashboard.
                </div>
            ) : (
                <div className="pt-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {certificates.map((cert) => (
                        <article
                            key={cert.id}
                            className="flex flex-col bg-surface border-2 border-primaryWhite/80 shadow-brutal hover:border-primaryYellow hover:shadow-brutal-yellow transition-colors duration-150 group"
                        >
                            <Link
                                href={`/certificates?cert=${cert.id}`}
                                className="relative w-full aspect-[4/3] border-b-2 border-primaryWhite/80 group-hover:border-primaryYellow bg-surfaceDark overflow-hidden flex items-center justify-center"
                            >
                                {cert.image ? (
                                    <Image
                                        src={cert.image}
                                        alt={cert.title}
                                        fill
                                        sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                                        className="object-cover"
                                    />
                                ) : (
                                    <div className="flex flex-col items-center justify-center text-center px-4 gap-2">
                                        <Certificate size={32} className="text-primaryYellow/80" />
                                        <span className="text-xs font-semibold text-primaryWhite/80">
                                            Certificate Preview
                                        </span>
                                    </div>
                                )}
                            </Link>

                            <div className="flex flex-col p-5 gap-2.5 flex-1">
                                <div className="flex items-center justify-between gap-2 text-[11px]">
                                    <Link
                                        href={`/certificates?category=${encodeURIComponent(
                                            cert.category
                                        )}`}
                                        className="font-semibold text-primaryYellow bg-surfaceDark border border-primaryYellow/60 px-2 py-0.5 hover:bg-primaryYellow hover:text-background transition-colors"
                                    >
                                        #{cert.category}
                                    </Link>
                                    {cert.issuedDate && (
                                        <span className="inline-flex items-center gap-1 text-secondaryWhite">
                                            <Calendar size={12} className="text-primaryYellow" />
                                            {cert.issuedDate}
                                        </span>
                                    )}
                                </div>

                                <h3 className="text-base font-bold text-primaryWhite leading-snug">
                                    <Link
                                        href={`/certificates?cert=${cert.id}`}
                                        className="hover:text-primaryYellow transition-colors"
                                    >
                                        {cert.title}
                                    </Link>
                                </h3>

                                {cert.issuer && (
                                    <p className="text-xs text-primaryYellow font-medium">
                                        {cert.issuer}
                                    </p>
                                )}

                                {cert.description && (
                                    <p className="text-xs sm:text-sm text-secondaryWhite leading-relaxed flex-1">
                                        {cert.description}
                                    </p>
                                )}

                                <div className="pt-3 mt-auto border-t border-primaryWhite/15 flex items-center justify-between gap-2">
                                    <Link
                                        href={`/certificates?cert=${cert.id}`}
                                        className="text-xs font-semibold text-primaryWhite hover:text-primaryYellow transition-colors"
                                    >
                                        View Detail →
                                    </Link>
                                    {cert.credentialUrl && (
                                        <a
                                            href={cert.credentialUrl}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="text-xs font-semibold text-primaryYellow hover:underline inline-flex items-center gap-1"
                                        >
                                            <span>Verify</span>
                                            <ArrowSquareOut size={13} />
                                        </a>
                                    )}
                                </div>
                            </div>
                        </article>
                    ))}
                </div>
            )}
        </section>
    );
};

export default CertificateSection;
