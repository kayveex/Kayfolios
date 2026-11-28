import Navbar from "./components/navbar";
import HeroSection from "./components/herosection";
import QuotesSection from "./components/quotessection";
import TeachingSection from "./components/teachingsection";
import MomentsSection from "./components/momentssection";
import HallOfFameSection from "./components/halloffamesection";
import ProjectSection from "./components/projectsection";
import CertificateSection from "./components/certificatesection";
import LatestPostsSection from "./components/latestpostssection";
import SkillSection from "./components/skillsection";
import ContactSection from "./components/contactsection";
import Footer from "./components/small/footer";
import MaintenanceView from "./components/MaintenanceView";
import { getMaintenanceConfig } from "@/lib/maintenance";

export const dynamic = "force-dynamic";

export default async function Home() {
    const maintenance = await getMaintenanceConfig();
    if (maintenance.enabled) {
        return <MaintenanceView message={maintenance.message} />;
    }

    return (
        <div className="bg-background min-h-screen flex flex-col">
            <Navbar />
            <main className="flex-1 w-full max-w-7xl mx-auto px-6 md:px-12 lg:px-20">
                <HeroSection />
                <QuotesSection />
                <TeachingSection />
                <MomentsSection />
                <HallOfFameSection />
                <ProjectSection />
                <CertificateSection />
                <LatestPostsSection />
                <SkillSection />
                <ContactSection />
            </main>
            <Footer />
        </div>
    );
}
