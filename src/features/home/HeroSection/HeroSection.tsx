import Container from "@/shared/components/Container/Container";
import Eyebrow from "@/shared/components/Eyebrow/Eyebrow";
import { Link } from "react-router";
import Stack from "@/shared/components/Stack/Stack";
import heroCollage from "./assets/hero-collage.jpg";
import styles from "./HeroSection.module.css";

export default function HeroSection() {
  return (
    <section className={styles.hero} aria-labelledby="hero-heading">
      <Container className={styles.layout}>
        <Stack className={styles.content} gap="0">
          <Eyebrow color="var(--color-border)">
            A curated shopping destination
          </Eyebrow>
          <h1 id="hero-heading" className={styles.heading}>
            Find something <em>exceptional.</em>
          </h1>
          <p className={styles.description}>
            A curated selection of fashion, home, beauty, technology and
            accessories — for modern living, beautifully considered.
          </p>
          <Stack className={styles.actions} direction="row" gap="1rem">
            <Link className={styles.primaryLink} to="/shop">
              Shop all <span aria-hidden="true">→</span>
            </Link>
            <Link className={styles.secondaryLink} to="/shop">
              Explore categories
            </Link>
          </Stack>
        </Stack>
        <img
          className={styles.collage}
          src={heroCollage}
          alt="Hero collage"
          width="961"
          height="712"
          fetchPriority="high"
        />
      </Container>
    </section>
  );
}
