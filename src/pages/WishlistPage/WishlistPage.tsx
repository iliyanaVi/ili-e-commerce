import Container from "@/shared/components/Container/Container";
import WishlistView from "@/features/wishlist/WishlistView/WishlistView";
import { useWishlistStore } from "@/features/wishlist/store/wishlistStore";

export default function WishlistPage() {
  const items = useWishlistStore((state) => state.items);
  return (
    <Container>
      <WishlistView items={items} />
    </Container>
  );
}
