/**
 * Page: /checkout/success — tela pós-checkout com normalização segura do parâmetro order.
 *
 * Normaliza query string única ou repetida antes de renderizar SuccessContent.
 *
 * Usado em: redirecionamento de confirmação do checkout.
 */
import { SuccessContent } from "@features/checkout/components/SuccessContent";
import { firstSearchParam } from "@shared/utils/searchParams";

interface Props {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export default async function SuccessPage({ searchParams }: Props) {
  const sp = await searchParams;
  return <SuccessContent orderNumber={firstSearchParam(sp.order)} />;
}
