# Storefront Y2K System
Interface Design guidelines for Serena Glasses Public Storefront.

## Intent
- **Who is this human?** A young, trend-focused shopper looking for unique eyewear.
- **What must they accomplish?** Browse collections, feel the brand's energetic vibe, and purchase products seamlessly.
- **What should this feel like?** Y2K nostalgia meets modern pop. Bubbly, maximalist, sticker-book aesthetics.

## Direction and feel
- **Aesthetic:** Y2K / Maximalist Pop
- **Geometry:** Rounded edges (`rounded-lg`, `rounded-full`), thick solid borders (`border-4 border-brand-black`).
- **Accents:** Sparkles (`✦`), diamonds (`◆`), floating sticker badges, heavy drop shadows (`shadow-[4px_4px_0px] shadow-brand-purple`).
- **Palette:**
  - Background: `brand-light-surface-0` or `brand-pink-light/60`
  - Primary (Pink): `brand-pink` (`#FF00B6`)
  - Accent (Cyan/Purple/Yellow): `brand-blue`, `brand-purple`, `brand-yellow`
  - Text: `brand-black` for high contrast, or white strokes.

## Depth strategy
- **Solid Offset Shadows:** No soft blurs. Depth is created by solid offset shadows (e.g. `shadow-[4px_4px_0px] shadow-black`).
- **Text Strokes:** Titles use `-webkit-text-stroke` for a sticker/cutout effect.

## Key component patterns
- **Product Cards:** Thick borders, solid colored shadow, offset inner image container with rounded asymmetrical corners.
- **Section Titles:** Monospaced, highly tracked uppercase text with diamond/sparkle decorators (e.g., `◆ ACABOU DE CHEGAR ◆`).
- **Badges:** Pill-shaped with solid colors and thick borders, resembling stickers.
- **Typography:**
  - Headlines/Logos: `font-family-shrikhand` (Bubble/Retro)
  - Text/Descriptions: `font-family-poppins`
  - Labels/Tags/Metadata: `font-mono`
- **Reusable Panel, Button & Price Primitives (`shared/components/ui/`):**
  - `Y2KPanel` + `Y2KPanelHeader` replicate `ProductCardHeader`'s double-offset pink glossy strip (`pt-1 pr-[1.5%]` preserved intentionally) with fixed-pixel specular bevel insets (`left-1.5 bottom-1` mobile / `left-2 bottom-1.5` desktop) keeping all header content strictly inside the lighter-pink area, and standardized square headings via `Y2K_PANEL_TITLE_CLASS` (`font-mono text-base font-black tracking-wider text-brand-black uppercase sm:text-xl`) and `Y2K_PANEL_TITLE_MOBILE_CLASS` (`sm:text-base`).
  - `Y2KButton` provides beveled glossy `primary`/`secondary`/`ghost` CTAs (delegating internal `href` to `SmartLink` for `@modal` compatibility); `Y2KPrice` renders the stacked Jocham yellow/pink price with optional struck-through `compareAtCents` and `sr-only` accessibility text.
  - `StorefrontLoader` (`shared/components/ui/StorefrontLoader.tsx`) provides a full-screen (`fixed inset-0 z-100`) SSR/hydration splash on the `w-screen h-screen bg-grid` canvas with no card frame: optically centered (`translate-x-[6.7%] translate-y-[8.1%]`) animated `/loaders/sparkles-logo-loader.svg` (light mode, `bg-brand-pink/10` glow + layered `1px+1px` solid `drop-shadow` in `brand-dark-surface-0` and `brand-blue`) and `/loaders/sparkles-logo-loader-dark-1.svg` (dark mode, `bg-brand-purple/5` glow + layered `1px+1px` solid `drop-shadow` in `brand-dark-surface-0` and `brand-pink`) over a `blur-[110px]` halo.
  - `ProductModal` is mounted once globally in `StorefrontOverlays` via `createPortal(..., document.body)` (solid `bg-brand-black/65` scrim, GPU `0.18s` transition, `96vw` width, strict `9:16` Instagram Stories media column aligned in height with the right column, fixed bottom `ProductActions` bar inside `ProductModal` only while standalone `/products/[slug]` keeps actions inline, and `ProductDescription` deferred past frame 0) so opening quick view from any `ProductCardY2K` never re-renders the surrounding grid.
  - `NotFoundContent` (`src/app/not-found.tsx` / `shared/components/NotFoundContent.tsx`) mirrors `StorefrontLoader` on `.bg-grid` with a themed glow and layered `drop-shadow` on `EyeglassesBroken`, clickable top `<Logo>` via `<SmartLink href="/">`, side-by-side desktop layout without CTA, and stacked mobile layout (`min-h-dvh`) with a mobile-only (`md:hidden`) `Y2KButton`.
  - Shared grid backdrop utility `.bg-grid` (`styles/utilities.css`) standardizes `bg-grid.svg` across storefront pages and overlays without repeated inline `style={{ backgroundImage }}`.
