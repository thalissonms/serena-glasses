import { CheckoutResponsiveView } from "@features/checkout/components/CheckoutResponsiveView";
import { CheckoutFormProvider } from "@features/checkout/providers/CheckoutFormProvider";

export default function CheckoutPage() {
  return (
    <CheckoutFormProvider>
      <CheckoutResponsiveView />
    </CheckoutFormProvider>
  );
}
