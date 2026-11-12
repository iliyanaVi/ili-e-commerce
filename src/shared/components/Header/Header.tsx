import Container from "@/shared/components/Container/Container";
import { NavLink } from "react-router";
import styles from "@/shared/components/Header/Header.module.css";

export default function Header() {
  return (
    <header className={styles.header}>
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
          </nav>

          <nav className={styles.userNav} aria-label="Account and shopping">
            <NavLink className={styles.utilityLink} to="/wishlist">
              Wishlist
            </NavLink>
            <NavLink className={styles.utilityLink} to="/cart">
              Cart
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
