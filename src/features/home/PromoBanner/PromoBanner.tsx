import Container from "@/shared/components/Container/Container";
import Eyebrow from "@/shared/components/Eyebrow/Eyebrow";
import { Link } from "react-router";
import Stack from "@/shared/components/Stack/Stack";
import promoImage from "./assets/promo-banner.jpg";
import styles from "./PromoBanner.module.css";

export default function PromoBanner() {
  return (
    <section className={styles.banner} aria-labelledby="promo-heading">
      <img
        className={styles.image}
        src={promoImage}
        alt="Promo banner"
        loading="lazy"
      />
      <Container className={styles.layout}>
        <Stack className={styles.content} gap="0">
          <Eyebrow color="var(--color-border)">
            A more considered everyday
          </Eyebrow>
          <h2 id="promo-heading" className={styles.heading}>
            Everyday essentials, <em>elevated.</em>
          </h2>
          <p className={styles.description}>
            Timeless pieces for your home, wardrobe and daily routine —
            thoughtfully chosen for modern life.
          </p>
          <Link className={styles.link} to="/shop">
            Shop the collection <span aria-hidden="true">→</span>
          </Link>
        </Stack>
      </Container>
    </section>
  );
}
