"use client";
/**
 * Anima entrada/saída apenas das rotas interceptadas em paralelo via `@modal`.
 */

import { AnimatePresence, m } from "framer-motion";
import { usePathname } from "next/navigation";

const EXACT_MODAL_ROUTES = new Set(["/wishlist", "/search", "/cart", "/checkout"]);

export default function ModalPresence({ modal }: { modal: React.ReactNode }) {
  const pathname = usePathname();
  const isInterceptedRoute =
    EXACT_MODAL_ROUTES.has(pathname) || pathname.startsWith("/products/");

  return (
    <AnimatePresence mode="wait">
      {isInterceptedRoute && modal ? (
        <m.div
          key="modal"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          {modal}
        </m.div>
      ) : null}
    </AnimatePresence>
  );
}
