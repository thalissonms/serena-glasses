"use client";
/**
 * Item interativo de lista mobile com suporte a swipe para remoção e ajuste de quantidade.
 */

import React, { useCallback, useRef } from "react";
import { useRouter } from "next/navigation";
import clsx from "clsx";
import { m, PanInfo, useAnimation } from "framer-motion";
import { ArrowRight, Trash2 } from "lucide-react";
import { ListItemMobileInfo, ListItemMobileQuantity } from "./ListItemMobileParts";

export interface ListItemMobileProps {
  href?: string;
  onClick?: () => void;
  icon?: React.ReactNode;
  price: number;
  compareAtPrice?: number | null;
  name: string;
  image?: { url: string; alt?: string | null } | null;
  index?: number;
  onSwipeAction?: () => void;
  color?: { name: string; hex: string };
  quantity?: number;
  onChangeQty?: (delta: number) => void;
}

const SWIPE_THRESHOLD = 100;

export function ListItemMobile({
  href,
  onClick,
  icon,
  price,
  compareAtPrice,
  name,
  image,
  index = 0,
  onSwipeAction,
  color,
  quantity,
  onChangeQty,
}: ListItemMobileProps) {
  const controls = useAnimation();
  const swiping = useRef(false);
  const router = useRouter();

  const handleDragEnd = useCallback(
    async (_: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
      if (!onSwipeAction) return;
      if (info.offset.x < -SWIPE_THRESHOLD || info.velocity.x < -600) {
        swiping.current = true;
        await controls.start({ x: "-100%", transition: { duration: 0.18, ease: "easeOut" } });
        onSwipeAction();
        return;
      }
      controls.start({ x: 0, transition: { type: "spring", stiffness: 400, damping: 40 } });
    },
    [onSwipeAction, controls],
  );

  const handleContainerClick = (e: React.MouseEvent | React.KeyboardEvent) => {
    if (swiping.current) {
      e.preventDefault();
      swiping.current = false;
      return;
    }
    if ((e.target as HTMLElement).closest("button")) return;
    onClick?.();
    if (href) router.push(href);
  };

  return (
    <m.li
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, x: -32, transition: { duration: 0.18 } }}
      transition={{ delay: Math.min(index * 0.03, 0.25), duration: 0.2 }}
      className="relative isolate mt-1.5 overflow-hidden rounded-sm"
    >
      {onSwipeAction && (
        <div className="absolute inset-0 flex items-center justify-end px-6 bg-red-500/90 dark:bg-red-600/90 rounded-sm">
          <Trash2 className="w-6 h-6 text-white" strokeWidth={2.5} />
        </div>
      )}

      <m.div
        animate={controls}
        drag={onSwipeAction ? "x" : false}
        dragDirectionLock
        dragConstraints={{ left: 0, right: 0 }}
        dragElastic={{ left: 0.3, right: 0 }}
        dragMomentum={false}
        onDragEnd={onSwipeAction ? handleDragEnd : undefined}
        onDrag={onSwipeAction ? (_, info) => { if (info.offset.x > 0) controls.set({ x: 0 }); } : undefined}
        className={clsx(
          "bg-brand-light-surface-2 dark:bg-brand-dark-surface-2 border-2 border-brand-black relative rounded-sm",
          "shadow-[2px_2px_0px] shadow-brand-pink dark:shadow-brand-purple dark:border-brand-pink",
        )}
      >
        <div
          role={href ? "link" : "button"}
          tabIndex={0}
          className="min-h-20 flex justify-between gap-3 hover:bg-brand-pink/5 active:bg-brand-pink/10 active:translate-x-0.5 transition-all text-left w-full cursor-pointer"
          onClick={handleContainerClick}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              handleContainerClick(e);
            }
          }}
        >
          <ListItemMobileInfo
            name={name}
            price={price}
            compareAtPrice={compareAtPrice}
            image={image}
            color={color}
            quantity={quantity}
            showCompareAt={quantity === undefined && !onChangeQty}
          />
          <div className="flex flex-col items-end justify-center gap-2 py-1 px-2">
            <div className="flex items-center mr-2 shrink-0">
              {icon || <ArrowRight className="w-6 h-6 text-brand-pink dark:text-brand-pink-light shrink-0" />}
            </div>
            {quantity !== undefined && onChangeQty && (
              <div className="pb-1">
                <ListItemMobileQuantity name={name} quantity={quantity} onChangeQty={onChangeQty} />
              </div>
            )}
          </div>
        </div>

        <div
          className={clsx(
            "-z-1 absolute top-0 left-0 rounded-[3px] w-full h-full border-2 pointer-events-none",
            "border-t-brand-white/40 border-l-brand-white/40 border-b-brand-white/75 border-r-brand-white/75",
            "dark:border-t-brand-white/10 dark:border-l-brand-white/10 dark:border-b-brand-white/5 dark:border-r-brand-white/5",
          )}
        />
        <div
          className={clsx(
            "-z-2 absolute top-0.5 left-0.5 w-[98%] h-[80%] pointer-events-none",
            "bg-linear-to-br from-brand-white/75 via-brand-white/50 to-brand-white/5 rounded-br-lg rounded-bl-xs rounded-tl-xs rounded-tr-xs",
            "dark:from-brand-white/10 dark:via-brand-white/5 dark:to-brand-white/2",
          )}
        />
      </m.div>
    </m.li>
  );
}
