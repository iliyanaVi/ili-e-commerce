import { Link } from "react-router";
import styles from "./CategoryCard.module.css";

type Props = {
  name: string;
  image: string;
  to: string;
};

export default function CategoryCard({ name, image, to }: Readonly<Props>) {
  return (
    <Link className={styles.card} to={to}>
      <img className={styles.image} src={image} alt={name} loading="lazy" />
      <span className={styles.content}>
        <span className={styles.title}>{name}</span>
        <span className={styles.cta}>
          Shop {name.toLowerCase()} <span aria-hidden="true">→</span>
        </span>
      </span>
    </Link>
  );
}
