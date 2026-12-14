import Link from "next/link";
import { ArrowLeft } from "@phosphor-icons/react/dist/ssr";
import { getAllSchoolEvents, getSchoolEventCategories } from "@/lib/schoolEvents";
import Navbar from "@/app/components/navbar";
import Footer from "@/app/components/small/footer";
import SchoolEventsList from "@/app/components/schooleventslist";
import MaintenanceView from "@/app/components/MaintenanceView";
import { getMaintenanceConfig } from "@/lib/maintenance";

export const dynamic = "force-dynamic";

export const metadata = {
    title: "School Moments & Events — Kayfolios",
    description:
        "Gallery of informatics lab sessions, student IT competition coaching, and school events.",
};

export default async function SchoolEventsPage({ searchParams }) {
    const maintenance = await getMaintenanceConfig();
    if (maintenance.enabled) {
        return <MaintenanceView message={maintenance.message} />;
    }

    const events = await getAllSchoolEvents({ publishedOnly: true });
    const categories = getSchoolEventCategories(events);
    const initialCategory =
        typeof searchParams?.category === "string" ? searchParams.category : "all";
    const parsedEventId = Number(searchParams?.event);
    const initialEventId =
        Number.isInteger(parsedEventId) && parsedEventId > 0 ? parsedEventId : null;

    return (
        <div className="bg-background min-h-screen flex flex-col">
            <Navbar />

            <main className="flex-1 w-full max-w-7xl mx-auto px-6 md:px-12 lg:px-20 py-10 md:py-14">
                <div className="mb-6">
                    <Link
                        href="/#teaching_sec"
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
                            Kayfolios // School Gallery
                        </span>
                        <span className="text-xs text-secondaryWhite">
                            {events.length} {events.length === 1 ? "moment" : "moments"} shared
                        </span>
                    </div>

                    <h1 className="text-3xl sm:text-4xl font-bold text-primaryWhite flex items-center gap-2">
                        <span className="text-primaryYellow">#</span>
                        School Moments &amp; Events
                    </h1>

                    <p className="text-secondaryWhite text-sm sm:text-base mt-3 max-w-2xl leading-relaxed">
                        Snapshots from teaching Informatics in the lab, coaching student teams for
                        tech competitions, and celebrating school events together. Click any card
                        to inspect the photo and full story.
                    </p>
                </section>

                <SchoolEventsList
                    events={events}
                    categories={categories}
                    initialCategory={initialCategory}
                    initialEventId={initialEventId}
                />
            </main>

            <Footer />
        </div>
    );
}
