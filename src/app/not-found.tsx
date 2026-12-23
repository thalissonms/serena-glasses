/**
 * Página: NotFoundPage — rota global de erro 404 da aplicação no tema Y2K.
 *
 * Server Component fino que delega a renderização visual e i18n para NotFoundContent.
 *
 * Usado em: fallback global 404 do App Router.
 */
import { NotFoundContent } from "@shared/components/NotFoundContent";

export default function NotFoundPage() {
  return <NotFoundContent />;
}
