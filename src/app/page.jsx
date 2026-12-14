import Navbar from "./components/navbar";
import HeroSection from "./components/herosection";
import QuotesSection from "./components/quotessection";
import EducatorShowcaseSection from "./components/EducatorShowcaseSection";
import PortfolioShowcaseSection from "./components/PortfolioShowcaseSection";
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
                {/* 1. Intro & Philosophy */}
                <HeroSection />
                <QuotesSection />

                {/* 2. Teaching & Student Impact (Tabbed: Wins, Hall of Fame, Moments) */}
                <EducatorShowcaseSection />

                {/* 3. Engineering, Credentials & Writing (Tabbed: Projects, Certificates, Blog) */}
                <PortfolioShowcaseSection />

                {/* 4. Skills */}
                <SkillSection />

                {/* 5. Contact */}
                <ContactSection />
            </main>
            <Footer />
        </div>
    );
}
