/**
 * Component: SiteHighlight — banner promocional entre seções da home com suporte claro/escuro via CSS.
 */
import Image from "next/image";
import type { SiteHighlightPublic } from "@features/home/types/siteHighlight.types";

export default function SiteHighlight({ highlight }: { highlight: SiteHighlightPublic | null }) {
  if (!highlight) return null;

  const lightSrc = highlight.image_url_light || highlight.image_url_dark;
  const darkSrc = highlight.image_url_dark || highlight.image_url_light;
  if (!lightSrc && !darkSrc) return null;

  const imgCls =
    "drop-shadow-[4px_-4px_0px] drop-shadow-brand-purple dark:drop-shadow-brand-dark-surface-2 w-full h-auto";

  if (lightSrc === darkSrc && lightSrc) {
    return (
      <div>
        <Image src={lightSrc} alt="Destaque promocional Serena" width={1920} height={520} priority quality={90} className={imgCls} unoptimized />
      </div>
    );
  }

  return (
    <div>
      {lightSrc && (
        <Image src={lightSrc} alt="Destaque promocional Serena" width={1920} height={520} priority quality={90} className={`${imgCls} dark:hidden`} unoptimized />
      )}
      {darkSrc && (
        <Image src={darkSrc} alt="Destaque promocional Serena" width={1920} height={520} priority quality={90} className={`${imgCls} hidden dark:block`} unoptimized />
      )}
    </div>
  );
}
