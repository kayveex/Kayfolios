import Link from "next/link";
import { ArrowLeft } from "@phosphor-icons/react/dist/ssr";
import {
    getAllHallOfFame,
    getHallOfFameCategories,
} from "@/lib/hallOfFame";
import Navbar from "@/app/components/navbar";
import Footer from "@/app/components/small/footer";
import HallOfFameList from "@/app/components/halloffamelist";
import MaintenanceView from "@/app/components/MaintenanceView";
import { getMaintenanceConfig } from "@/lib/maintenance";

export const dynamic = "force-dynamic";

export const metadata = {
    title: "Student Hall of Fame — Kayfolios",
    description:
        "Curated digital products, web apps, games, and UI/UX case studies crafted by mentored high school students.",
};

export default async function HallOfFamePage({ searchParams }) {
    const maintenance = await getMaintenanceConfig();
    if (maintenance.enabled) {
        return <MaintenanceView message={maintenance.message} />;
    }

    const items = await getAllHallOfFame({ publishedOnly: true });
    const categories = getHallOfFameCategories(items);
    const initialCategory =
        typeof searchParams?.category === "string" ? searchParams.category : "all";
    const parsedWorkId = Number(searchParams?.work);
    const initialWorkId =
        Number.isInteger(parsedWorkId) && parsedWorkId > 0 ? parsedWorkId : null;

    return (
        <div className="bg-background min-h-screen flex flex-col">
            <Navbar />

            <main className="flex-1 w-full max-w-7xl mx-auto px-6 md:px-12 lg:px-20 py-10 md:py-14">
                <div className="mb-6">
                    <Link
                        href="/#hall_of_fame_sec"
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
                            Kayfolios // Student Showcase
                        </span>
                        <span className="text-xs text-secondaryWhite">
                            {items.length} curated{" "}
                            {items.length === 1 ? "student work" : "student works"}
                        </span>
                    </div>

                    <h1 className="text-3xl sm:text-4xl font-bold text-primaryWhite flex items-center gap-2">
                        <span className="text-primaryYellow">#</span>
                        Student Hall of Fame
                    </h1>

                    <p className="text-secondaryWhite text-sm sm:text-base mt-3 max-w-2xl leading-relaxed">
                        A curated showcase of real digital products, web applications, games, and
                        UI/UX prototypes built by my students — separate from competition podiums,
                        focused on craft, execution, and practical problem-solving.
                    </p>
                </section>

                <HallOfFameList
                    items={items}
                    categories={categories}
                    initialCategory={initialCategory}
                    initialWorkId={initialWorkId}
                />
            </main>

            <Footer />
        </div>
    );
}
