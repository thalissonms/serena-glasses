import clsx from "clsx";

type BadgeVariant = "new" | "sale" | "outlet" | "soldOut";

const BADGEY2K_STYLES: Record<BadgeVariant, string> = {
  new: "bg-brand-purple text-brand-white/90",
  sale: "bg-brand-blue text-brand-black/80",
  outlet: "bg-brand-yellow text-brand-black/80",
  soldOut: "bg-brand-danger text-white",
};
const BADGEY2K_GLASS_STYLES: Record<BadgeVariant, string> = {
  new: "bg-brand-white/35",
  sale: "bg-brand-white/70",
  outlet: "bg-brand-white/70",
  soldOut: "bg-brand-white/50",
};

interface BadgeProps {
  variant: BadgeVariant;
  size?: "default" | "mobile";
  children: React.ReactNode;
}

export function ProductBadgeY2K({ variant, size = "default", children }: BadgeProps) {
  const isMobile = size === "mobile";
  return (
    <span
      className={clsx(
        "isolate relative font-black font-poppins uppercase border-brand-black/80",
        isMobile 
          ? "text-[9px] py-0.5 px-1.5 rounded-[2px] rounded-br-md border-[1.5px]" 
          : "text-[12px] py-0.75 px-2 rounded-sm rounded-br-lg border-2",
        BADGEY2K_STYLES[variant],
      )}
    >
      <div className={clsx(
        "-z-1 absolute w-[95%] h-[75%] left-0 top-0", 
        isMobile ? "rounded-br-md" : "rounded-br-lg", 
        BADGEY2K_GLASS_STYLES[variant]
      )} />
      {children}
    </span>
  );
}
