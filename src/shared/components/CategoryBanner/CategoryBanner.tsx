import Container from "@/shared/components/Container/Container";
import styles from "./CategoryBanner.module.css";

type Props = {
  title: string;
  description: string;
};

export default function CategoryBanner({ title, description }: Readonly<Props>) {
  return (
    <section className={styles.hero} aria-labelledby="category-heading">
      <Container className={styles.heroContent}>
        <p className={styles.eyebrow}>Shop</p>
        <h1 id="category-heading" className={styles.heading}>{title}</h1>
        <p className={styles.description}>{description}</p>
      </Container>
    </section>
  );
}
