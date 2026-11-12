import Container from "@/shared/components/Container/Container";
import { Link } from "react-router";
import styles from "@/shared/components/Footer/Footer.module.css";

export default function Footer() {
  return (
    <footer className={styles.footer}>
      <Container className={styles.content}>
        <div className={styles.topRow}>
          <Link className={styles.brand} to="/" aria-label="ili e-commerce">
            ili <span>e-commerce</span>
          </Link>

          <nav className={styles.navigation} aria-label="Footer navigation">
            <Link to="/shop">Shop</Link>

            <span>About</span>
          </nav>

          <span className={styles.divider} aria-hidden="true" />

          <div className={styles.socials} aria-hidden="true">
            <svg viewBox="0 0 24 24">
              <rect x="3" y="3" width="18" height="18" rx="5" />
              <circle cx="12" cy="12" r="4" />
              <circle className={styles.socialDot} cx="18" cy="6" r="1" />
            </svg>
            <svg viewBox="0 0 24 24">
              <path d="M12 2a10 10 0 1 0 3.1 19.5c-.1-.8-.2-2 .1-2.9l1.1-4.7s-.3-.6-.3-1.5c0-1.4.8-2.4 1.8-2.4.9 0 1.3.7 1.3 1.5 0 .9-.6 2.3-.9 3.6-.3 1.1.5 2 1.6 2 1.9 0 3.4-2 3.4-4.9 0-2.6-1.9-4.5-4.6-4.5-3.1 0-4.9 2.3-4.9 4.7 0 .9.3 1.8.8 2.3.1.2.2.3.1.6l-.3 1.1c0 .2-.2.3-.5.2-1.3-.6-2.1-2.3-2.1-3.8 0-3.1 2.2-6 6.4-6 3.4 0 6.1 2.4 6.1 5.7 0 3.4-2.1 6.2-5 6.2-1 0-2-.5-2.4-1.1l-.7 2.7c-.2 1-.9 2-1.3 2.7A10 10 0 1 0 12 2Z" />
            </svg>
            <svg viewBox="0 0 24 24">
              <path d="M12.5 2C7.6 2 5 5.5 5 9.3c0 1.8.7 3.4 2.1 4 .2.1.4 0 .5-.2l.2-.9c.1-.3 0-.4-.2-.7-.4-.5-.7-1.2-.7-2.2 0-2.9 2.2-5.5 5.8-5.5 3.2 0 5 2 5 4.7 0 3.5-1.5 6.4-3.8 6.4-1.3 0-2.2-1.1-1.9-2.4.4-1.6 1.1-3.3 1.1-4.5 0-1-.5-1.8-1.6-1.8-1.3 0-2.4 1.3-2.4 3 0 1.1.4 1.8.4 1.8l-1.6 6.7c-.5 2-.1 4.4 0 4.6 0 .1.2.2.3.1.1-.1 1.8-2.2 2.4-4.1l.9-3.5c.5 1 1.9 1.8 3.4 1.8 4.5 0 7.5-4.1 7.5-9.5C22.4 5.8 18.5 2 12.5 2Z" />
            </svg>
            <svg viewBox="0 0 24 24">
              <path d="M21.6 7.2a2.5 2.5 0 0 0-1.8-1.8C18.2 5 12 5 12 5s-6.2 0-7.8.4a2.5 2.5 0 0 0-1.8 1.8A26 26 0 0 0 2 12a26 26 0 0 0 .4 4.8 2.5 2.5 0 0 0 1.8 1.8C5.8 19 12 19 12 19s6.2 0 7.8-.4a2.5 2.5 0 0 0 1.8-1.8A26 26 0 0 0 22 12a26 26 0 0 0-.4-4.8Z" />
              <path className={styles.playIcon} d="m10 15.5 5-3.5-5-3.5v7Z" />
            </svg>
          </div>
        </div>

        <div className={styles.bottomRow}>
          <p>
            © {new Date().getFullYear()} ili e-commerce. A personal project.
          </p>
          <p>
            Made with intention and a little inspiration.{" "}
            <span aria-hidden="true">♡</span>
          </p>
        </div>
      </Container>
    </footer>
  );
}
