import WishlistPageContent from "@features/wishlist/components/WishlistPageContent";
import WishlistModalContent from "@features/wishlist/components/mobile/WishlistModalContent";
import { ResponsiveView } from "@shared/components/ResponsiveView";

export default function WishlistPage() {
  return (
    <ResponsiveView
      desktop={<WishlistPageContent />}
      mobile={<WishlistModalContent />}
    />
  );
}
