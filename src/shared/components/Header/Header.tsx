import CategoriesDropdown from "@/shared/components/CategoriesDropdown/CategoriesDropdown";
import Container from "@/shared/components/Container/Container";
import { NavLink } from "react-router";
import styles from "@/shared/components/Header/Header.module.css";
import { useCartStore } from "@/features/cart/store/cartStore";
import { useWishlistStore } from "@/features/wishlist/store/wishlistStore";

export default function Header() {
  const itemCount = useCartStore((state) =>
    state.items.reduce((total, item) => total + item.quantity, 0),
  );
  const wishlistItemsCount = useWishlistStore((state) => state.items.length);

  return (
    <header className={styles.header}>
      <div className={styles.topBar}>
        <p>
          Free shipping on orders over $50 &nbsp;| &nbsp; Easy returns &nbsp;|
          &nbsp; Exceptional everyday finds
        </p>
      </div>
      <Container className={styles.headerContent}>
        <NavLink
          className={styles.brand}
          to="/"
          aria-label="ili e-commerce — home"
        >
          ili <span>e-commerce</span>
        </NavLink>

        <div className={styles.rightSide}>
          <nav className={styles.nav} aria-label="Main navigation">
            <NavLink className={styles.navLink} to="/" end>
              Home
            </NavLink>
            <NavLink className={styles.navLink} to="/shop">
              Shop
            </NavLink>
            <CategoriesDropdown />
          </nav>

          <nav className={styles.userNav} aria-label="Account and shopping">
            <NavLink className={styles.utilityLink} to="/wishlist">
              Wishlist ({wishlistItemsCount})
            </NavLink>
            <NavLink className={styles.utilityLink} to="/cart">
              Cart ({itemCount})
            </NavLink>
            <NavLink className={styles.utilityLink} to="/profile">
              Profile
            </NavLink>
          </nav>
        </div>
      </Container>
    </header>
  );
}
