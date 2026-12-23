/**
 * Loading: app/(app)/loading — fallback global de transição da área pública da loja.
 *
 * Exibe o StorefrontLoader centralizado enquanto a rota carrega no servidor.
 *
 * Usado em: segmento de rotas src/app/(app).
 */
import { StorefrontLoader } from "@shared/components/ui/StorefrontLoader";

export default function StorefrontLoading() {
  return (
    <StorefrontLoader />
  );
}
