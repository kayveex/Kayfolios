import Link from "next/link";
import { ArrowLeft } from "@phosphor-icons/react/dist/ssr";
import { getAllCertificates, getCertificateCategories } from "@/lib/certificates";
import Navbar from "@/app/components/navbar";
import Footer from "@/app/components/small/footer";
import CertificatesList from "@/app/components/certificateslist";
import MaintenanceView from "@/app/components/MaintenanceView";
import { getMaintenanceConfig } from "@/lib/maintenance";

export const dynamic = "force-dynamic";

export const metadata = {
    title: "Certificates — Kayfolios",
    description:
        "Verified certifications, educator workshops, and technical credentials.",
};

export default async function CertificatesPage({ searchParams }) {
    const maintenance = await getMaintenanceConfig();
    if (maintenance.enabled) {
        return <MaintenanceView message={maintenance.message} />;
    }

    const certificates = await getAllCertificates();
    const categories = getCertificateCategories(certificates);
    const initialCategory =
        typeof searchParams?.category === "string" ? searchParams.category : "all";
    const parsedCertId = Number(searchParams?.cert);
    const initialCertId =
        Number.isInteger(parsedCertId) && parsedCertId > 0 ? parsedCertId : null;

    return (
        <div className="bg-background min-h-screen flex flex-col">
            <Navbar />

            <main className="flex-1 w-full max-w-7xl mx-auto px-6 md:px-12 lg:px-20 py-10 md:py-14">
                <div className="mb-6">
                    <Link
                        href="/#certificates_sec"
                        className="inline-flex items-center gap-1.5 text-xs sm:text-sm text-secondaryWhite hover:text-primaryYellow transition-colors"
                    >
                        <ArrowLeft size={16} />
                        <span>Back to Home</span>
                    </Link>
                </div>

                {/* Editorial Header */}
                <section className="mb-10 border-2 border-primaryWhite bg-surface p-6 sm:p-8 shadow-brutal-yellow">
                    <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                        <span className="text-xs font-bold uppercase tracking-wider bg-primaryYellow text-background px-2.5 py-1">
                            Kayfolios // Credentials
                        </span>
                        <span className="text-xs text-secondaryWhite">
                            {certificates.length}{" "}
                            {certificates.length === 1 ? "certificate" : "certificates"} recorded
                        </span>
                    </div>

                    <h1 className="text-3xl sm:text-4xl font-bold text-primaryWhite flex items-center gap-2">
                        <span className="text-primaryYellow">#</span>
                        My Certificates
                    </h1>

                    <p className="text-secondaryWhite text-sm sm:text-base mt-3 max-w-2xl leading-relaxed">
                        A complete collection of verified certifications, educator training, and
                        technical recognitions. Click any certificate to inspect the full image and
                        credential details.
                    </p>
                </section>

                <CertificatesList
                    certificates={certificates}
                    categories={categories}
                    initialCategory={initialCategory}
                    initialCertId={initialCertId}
                />
            </main>

            <Footer />
        </div>
    );
}
