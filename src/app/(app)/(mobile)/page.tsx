export const dynamic = "force-dynamic";

import clsx from "clsx";
import DynamicHomeSections from "@features/home/components/DynamicHomeSections";
import Showcase from "@features/home/components/Showcase";
import MobileHomeFeed from "@features/home/components/mobile/MobileHomeFeed";
import { getPublicHomeSections } from "@features/home/services/homeSectionsPublic.service";
import { getPublicSiteHighlight } from "@features/home/services/siteHighlightPublic.service";
import ProductModal from "@features/products/components/modal/ProductModal";
import { SerenaCollageBackground } from "@shared/components/layout";
import StarsBackground from "@shared/components/layout/Backgrounds/StarsBackground";
import { ResponsiveView } from "@shared/components/ResponsiveView";

export default async function HomePage() {
  const [highlight, homeSections] = await Promise.all([
    getPublicSiteHighlight(),
    getPublicHomeSections(),
  ]);

  const desktopView = (
    <>
      <div className="sticky top-0">
        <SerenaCollageBackground>
          <Showcase />
        </SerenaCollageBackground>
      </div>
      <div className="relative mb-25">
        <div
          className={clsx(
            "absolute inset-0 -top-4 left-0 z-40 h-4 w-screen bg-linear-0 from-brand-light-surface-0 via-brand-light-surface-0/20 to-transparent",
            "dark:from-brand-dark-surface-0 dark:via-brand-dark-surface-0/20",
          )}
        />
        <div
          className="relative overflow-x-hidden h-full w-full bg-brand-light-surface-0 dark:bg-brand-dark-surface-0"
          style={{
            backgroundImage: "url('/backgrounds/bg-grid.svg')",
            backgroundPosition: "center",
            backgroundSize: "cover",
          }}
        >
          <StarsBackground>
            <DynamicHomeSections sections={homeSections} highlight={highlight} />
            <ProductModal />
          </StarsBackground>
        </div>
      </div>
    </>
  );

  return (
    <article className="transition-duration-300 scroll-smooth text-brand-black transition-colors dark:text-brand-white overflow-x-hidden">
      <ResponsiveView
        desktop={desktopView}
        mobile={<MobileHomeFeed sections={homeSections} />}
      />
    </article>
  );
}

